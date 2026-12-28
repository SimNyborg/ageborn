/**
 * Card view models: ownership, levels, upgrade costs (A6.6), tile data, and the stats sheet of the
 * card detail screen (A9 #11) with the +5% per level scaling (A5.1, A6.6; same formula as the sim:
 * multiplier = 10,000 + levelStepBp × (level − 1) bp).
 */
import type { Content } from '@/content/types';
import type { AgeId, CardId, DamageMod, Foil, FortDef, PowerDef, Rarity, SaveDoc, SkinDef, TurretDef, UnitDef } from '@/contracts';
import { counterClasses as classCounters, isLegendaryUnit, takesCounterFloor, UNIT_CLASSES, unitClass, type CardClass, type UnitClass } from '@/core/cardClass';
import type { CardTileData } from '../../components/CardTile';
import { roleGlyph, type GlyphKind } from '../../components/icons';
import { reachGlyph, reloadSeconds } from '../../components/powerInfo';
import type { Translate } from '../../components/kit';

export type CardKind = 'unit' | 'turret' | 'power' | 'fort';

export type AnyCardDef = UnitDef | TurretDef | PowerDef | FortDef;

/** A card's definition. A fort shares its id with its hidden twin unit (A16.14.8), so forts come first. */
export function cardDef(content: Content, id: CardId): AnyCardDef | null {
  return content.forts?.[id] ?? content.units[id] ?? content.turrets[id] ?? content.powers[id] ?? null;
}

/** A card's rarity; powers are Common, Rare or Epic (A5.7: rarity marks the source, a sidegrade). */
export function cardRarity(def: AnyCardDef): Rarity | null {
  return def.rarity ?? null;
}

export function cardGlyph(def: AnyCardDef): GlyphKind {
  if (def.kind === 'unit') return roleGlyph(def.role, def.group);
  return def.kind;
}

/** The class badge of a card (owner feedback 2026-09-28; A2.6 roles and tags). */
export function cardClassOf(def: AnyCardDef): CardClass {
  return def.kind === 'unit' ? unitClass(def) : def.kind;
}

/** The classes a unit beats and loses to, from the compiled counter lists (B4), with the triangle as a floor (A18.9.1). */
export function counterClasses(content: Pick<Content, 'units'>, def: AnyCardDef): { strong: UnitClass[]; weak: UnitClass[] } {
  // A fort's Strong vs / Weak vs are its kind rows per age (A16.14.1), with no triangle floor.
  if (def.kind === 'fort') return classCounters(def.strongVs, def.weakVs, content.units);
  if (def.kind !== 'unit') return { strong: [], weak: [] };
  return classCounters(def.strongVs, def.weakVs, content.units, unitClass(def), takesCounterFloor(def));
}

/**
 * The class rows every card screen shows (the card detail beside a signature's "Strong:" and "Weak:" lines, F1, PLAN
 * 10.3; the card tips of the Album and every tile, and the battle tray's tip, R2F UI S2-4): `counterClasses` without the
 * classes those lines contradict. A class the line calls a strength goes when the Weak line names a card of it (the
 * signature's `counters`), and a class it calls a weakness goes when the Strong line names one (a troop of the card's
 * age whose name the line reads), so "Strong vs Infantry" never sits above "Weak: the Sabertooth", and the tip a
 * player hovers in battle says what the card detail says. The Weak row itself is the classes of the named counters
 * (DROP2-FIX), so it never names a class the Weak line does not back. The class table (`@/core/cardClass`) stays as it is; a card
 * without a signature (every live card) keeps its rows.
 */
export function detailCounterClasses(content: Pick<Content, 'units'>, def: AnyCardDef, t: Translate): { strong: UnitClass[]; weak: UnitClass[] } {
  const base = counterClasses(content, def);
  if (def.kind !== 'unit' || !def.signature) return base;
  const weakNamed = new Set<UnitClass>();
  for (const id of def.signature.counters) {
    const u = content.units[id];
    if (u) weakNamed.add(unitClass(u));
  }
  const strongNamed = new Set(namedTroops(content, def, t(def.signature.strongKey), t).map((u) => unitClass(u)));
  // DROP2-FIX (UI review S2-1, S3-1): the Weak row is built from the named counters' classes, so it agrees with the
  // Weak line (the Sapper's "Riveter or Coal Miners" read Weak vs Infantry, never the table's Ranged, which cannot reach
  // it underground); a class the Strong line names, or one the measured table calls a strength (review round 1, F3:
  // the Cuirassier's named Hussar is Infantry, which it beats), stays out of it
  return {
    strong: base.strong.filter((c) => !weakNamed.has(c)),
    weak: UNIT_CLASSES.filter((c) => weakNamed.has(c) && !strongNamed.has(c) && !base.strong.includes(c)),
  };
}

/** The troops of a card's age (itself and hidden ones aside) that a line of text names, as one or several. */
export function namedTroops(content: Pick<Content, 'units'>, def: UnitDef, line: string, t: Translate): UnitDef[] {
  return Object.values(content.units).filter((u) => u.age === def.age && u.id !== def.id && !u.hidden && readsName(line, t(u.nameKey)));
}

/**
 * Whether `line` reads `name` as whole words: the name itself, or its plural (-s, -es, -man to -men). A name the line
 * gives as the player's own ("Slowing a Tuskback for your Spear Hunters") is a partner, not a troop the line is about,
 * so it does not count. The possessive is English, like every line today; Danish strings (v1.1) need their own.
 */
function readsName(line: string, name: string): boolean {
  if (name.length === 0) return false;
  const forms = [name, `${name}s`, `${name}es`, ...(name.endsWith('man') ? [`${name.slice(0, -3)}men`] : [])];
  for (const f of forms) {
    for (let i = line.indexOf(f); i >= 0; i = line.indexOf(f, i + 1)) {
      if (!isLetter(line[i - 1] ?? ' ') && !isLetter(line[i + f.length] ?? ' ') && !OWN_BEFORE.test(line.slice(0, i))) return true;
    }
  }
  return false;
}

/** The player's own troop, named right after "your". */
const OWN_BEFORE = /\byour\s+$/i;

/** A letter of any cased script (a name ends where a word ends). */
const isLetter = (ch: string): boolean => ch.toLowerCase() !== ch.toUpperCase();

export function isOwned(save: SaveDoc, id: CardId, content: Content): boolean {
  // Forts have no copies or levels: owned or not (A16.14.6, `fortsOwned`).
  if (content.forts?.[id]) return (save.fortsOwned ?? []).includes(id);
  if (content.powers[id]) return save.powersOwned.includes(id);
  const e = save.collection[id];
  return !!e && e.level >= 1;
}

export function levelOf(save: SaveDoc, id: CardId): number {
  return Math.max(1, save.collection[id]?.level ?? 1);
}

/** Level multiplier in bp (A6.6: +5% per level, linear). */
export function levelMultBp(content: Content, level: number): number {
  return 10000 + content.economy.levelStepBp * (Math.max(1, level) - 1);
}

/** Scales a level-1 value to `level` (A5.1: HP, damage, heals and shields). */
export function atLevel(content: Content, base: number, level: number): number {
  return Math.trunc((base * levelMultBp(content, level)) / 10000);
}

export interface UpgradeCost {
  copies: number;
  amber: number;
}

/** Copies and Amber to go from `level` to `level + 1`, or null at the level cap (A6.6). */
export function upgradeCost(content: Content, rarity: Rarity, level: number): UpgradeCost | null {
  if (level >= content.economy.maxLevel) return null;
  const copies = content.rarities.cards[rarity].upgradeCopies[level - 1];
  const amber = content.rarities.upgradeAmber[level - 1];
  if (copies === undefined || amber === undefined) return null;
  return { copies, amber };
}

export interface UpgradeState {
  cost: UpgradeCost | null;
  copies: number;
  /** Enough copies (the "UPGRADE READY" badge, A10 step 7). */
  copiesReady: boolean;
  /** Enough copies and Amber: the Upgrade button works. */
  affordable: boolean;
  maxed: boolean;
  /** The card already holds every copy it needs for max level: more copies would only turn into Dust (A6.6), so no Craft. */
  copiesFull: boolean;
}

export function upgradeState(save: SaveDoc, content: Content, id: CardId): UpgradeState | null {
  const def = cardDef(content, id);
  const entry = save.collection[id];
  if (!def || def.kind === 'power' || def.kind === 'fort' || !entry) return null;
  const cost = upgradeCost(content, def.rarity, entry.level);
  const copiesReady = cost !== null && entry.copies >= cost.copies;
  const stillNeeded = content.rarities.cards[def.rarity].upgradeCopies.slice(Math.max(0, entry.level - 1)).reduce((a, b) => a + b, 0);
  return {
    cost,
    copies: entry.copies,
    copiesReady,
    affordable: copiesReady && cost !== null && save.currencies.amber >= cost.amber,
    maxed: cost === null,
    copiesFull: entry.copies >= stillNeeded,
  };
}

export function equippedSkin(save: SaveDoc, id: CardId): string | null {
  return save.skins.equipped[id] ?? null;
}

/** Everything a card tile shows. */
export function cardTile(save: SaveDoc, content: Content, id: CardId, t: Translate): CardTileData | null {
  const def = cardDef(content, id);
  if (!def) return null;
  const owned = isOwned(save, id, content);
  const entry = save.collection[id];
  const level = owned ? levelOf(save, id) : 1;
  const rarity = cardRarity(def);
  // Powers and forts have no copies or levels (A2.9, A16.14.6).
  const levelled = def.kind !== 'power' && def.kind !== 'fort';
  const cost = levelled && rarity ? upgradeCost(content, rarity, level) : null;
  const copies = entry?.copies ?? 0;
  return {
    id,
    kind: def.kind,
    name: t(def.nameKey),
    age: def.age,
    rarity,
    glyph: cardGlyph(def),
    owned,
    level,
    copies,
    needed: !levelled ? null : cost ? cost.copies : null,
    upgradeReady: owned && cost !== null && copies >= cost.copies,
    foil: (entry?.foil ?? 'none') as Foil,
    isNew: entry?.isNew ?? false,
    skin: equippedSkin(save, id),
    cost: def.kind === 'power' ? (def.cost ?? null) : def.cost,
    cls: cardClassOf(def),
    ...(def.kind === 'power' && def.slot ? { power: { slot: def.slot, reach: reachGlyph(def), reloadS: reloadSeconds(def) } } : {}),
    ...(def.kind === 'fort' ? { fort: { kind: def.fortKind, pop: def.pop, pads: def.pads } } : {}),
    legendary: def.kind === 'unit' && isLegendaryUnit(def),
    // the tip's rows say what the card detail says (R2F UI S2-4)
    ...detailCounterClasses(content, def, t),
  };
}

/** Collectable cards of one age in display order: units, then turrets, then powers. */
export function cardsOfAge(content: Content, age: AgeId): { units: CardId[]; turrets: CardId[]; powers: CardId[]; forts: CardId[] } {
  return {
    units: content.order.units.filter((id) => content.units[id]?.age === age),
    turrets: content.order.turrets.filter((id) => content.turrets[id]?.age === age),
    powers: content.order.powers.filter((id) => content.powers[id]?.age === age),
    forts: (content.order.forts ?? []).filter((id) => content.forts?.[id]?.age === age),
  };
}

/** Skins that target a card (A5.8). */
export function skinsFor(content: Content, target: string): SkinDef[] {
  return content.order.skins.map((id) => content.skins[id]!).filter((s) => s.target === target);
}

// ---------------------------------------------------------------------------------------------
// Stats sheet (A9 #11)
// ---------------------------------------------------------------------------------------------

export type StatId = 'hp' | 'heal' | 'damage' | 'baseDamage' | 'interval' | 'dps' | 'range' | 'speed' | 'pop' | 'train' | 'cost' | 'splash';

export interface StatRow {
  id: StatId;
  /** Display value at the current level. */
  value: number | string;
  /** Value at the next level when it changes (the next-level preview), else null. */
  next: number | null;
  /** Unit for the i18n formatter: 'lu', 'ms', 'lus' (lu/s), or null. */
  unit: 'lu' | 'ms' | 'lus' | null;
}

/**
 * The three numbers that decide, per class (item 55, T-U7): the card detail shows them large and keeps the other rows
 * behind "More". Each list is in order of preference; a card shows the first three it has (a siege engine without
 * splash falls back to its damage per second, a unit without an attack to its HP, speed and cost).
 */
const KEY_STATS: Readonly<Record<CardClass | 'unit', readonly StatId[]>> = {
  unit: ['hp', 'dps', 'range', 'speed', 'cost'],
  infantry: ['hp', 'dps', 'speed', 'range', 'cost'],
  ranged: ['dps', 'range', 'hp', 'speed', 'cost'],
  heavy: ['hp', 'dps', 'speed', 'range', 'cost'],
  antiArmor: ['dps', 'hp', 'range', 'speed', 'cost'],
  siege: ['baseDamage', 'range', 'splash', 'dps', 'hp', 'cost'],
  support: ['heal', 'hp', 'range', 'speed', 'dps', 'cost'],
  air: ['hp', 'dps', 'speed', 'range', 'cost'],
  turret: ['dps', 'range', 'splash', 'damage', 'cost'],
  power: ['cost'],
  fort: ['cost'],
};

/** The ids of the (up to) three key figures for a card of class `cls` with these rows. */
export function keyStatIds(cls: CardClass | null | undefined, rows: readonly StatRow[]): StatId[] {
  const have = new Set(rows.map((r) => r.id));
  return (KEY_STATS[cls ?? 'unit'] ?? KEY_STATS.unit).filter((id) => have.has(id)).slice(0, 3);
}

function dps(damage: number, intervalMs: number, volley: number): number {
  return intervalMs > 0 ? Math.round((damage * volley * 1000) / intervalMs) : 0;
}

export function unitStats(content: Content, u: UnitDef, level: number): StatRow[] {
  const nextLevel = level < content.economy.maxLevel ? level + 1 : null;
  const at = (v: number, l: number) => atLevel(content, v, l);
  const a = u.attacks[0];
  const rows: StatRow[] = [{ id: 'hp', value: at(u.hp, level), next: nextLevel ? at(u.hp, nextLevel) : null, unit: null }];
  // A healer's pool per second grows with its level like HP (the sim's `healPool`; in-battle research is not shown).
  const heal = u.abilities.find((x) => x.kind === 'heal');
  if (heal?.kind === 'heal') {
    rows.push({ id: 'heal', value: at(heal.hpPerSec, level), next: nextLevel ? at(heal.hpPerSec, nextLevel) : null, unit: 'lus' });
  }
  if (a) {
    const volley = a.volley ?? 1;
    rows.push({ id: 'damage', value: at(a.damage, level), next: nextLevel ? at(a.damage, nextLevel) : null, unit: null });
    if (a.vsBaseDamage !== undefined) {
      rows.push({ id: 'baseDamage', value: at(a.vsBaseDamage, level), next: nextLevel ? at(a.vsBaseDamage, nextLevel) : null, unit: null });
    }
    rows.push({ id: 'interval', value: a.intervalMs, next: null, unit: 'ms' });
    rows.push({
      id: 'dps',
      value: dps(at(a.damage, level), a.intervalMs, volley),
      next: nextLevel ? dps(at(a.damage, nextLevel), a.intervalMs, volley) : null,
      unit: null,
    });
    rows.push({ id: 'range', value: a.range, next: null, unit: 'lu' });
    if (a.splashRadius) rows.push({ id: 'splash', value: a.splashRadius, next: null, unit: 'lu' });
  }
  rows.push({ id: 'speed', value: u.speed, next: null, unit: 'lus' });
  rows.push({ id: 'pop', value: u.pop, next: null, unit: null });
  rows.push({ id: 'train', value: u.trainMs, next: null, unit: 'ms' });
  rows.push({ id: 'cost', value: u.cost, next: null, unit: null });
  return rows;
}

export function turretStats(content: Content, d: TurretDef, level: number): StatRow[] {
  const nextLevel = level < content.economy.maxLevel ? level + 1 : null;
  const at = (v: number, l: number) => atLevel(content, v, l);
  const a = d.attack;
  const volley = a.volley ?? 1;
  const rows: StatRow[] = [
    { id: 'damage', value: at(a.damage, level), next: nextLevel ? at(a.damage, nextLevel) : null, unit: null },
    { id: 'interval', value: a.intervalMs, next: null, unit: 'ms' },
    {
      id: 'dps',
      value: dps(at(a.damage, level), a.intervalMs, volley),
      next: nextLevel ? dps(at(a.damage, nextLevel), a.intervalMs, volley) : null,
      unit: null,
    },
    { id: 'range', value: a.range, next: null, unit: 'lu' },
  ];
  if (a.splashRadius) rows.push({ id: 'splash', value: a.splashRadius, next: null, unit: 'lu' });
  rows.push({ id: 'cost', value: d.cost, next: null, unit: null });
  return rows;
}

/** Which targets an attack can hit. */
export function hitsOf(def: AnyCardDef): { ground: boolean; air: boolean } | null {
  if (def.kind === 'unit') {
    const a = def.attacks[0];
    return a ? { ground: a.hitsGround, air: a.hitsAir } : null;
  }
  if (def.kind === 'turret') return { ground: def.attack.hitsGround, air: def.attack.hitsAir };
  // A field tower shoots like its age's Ranged Common (A16.14.3).
  if (def.kind === 'fort' && def.attack) return { ground: def.attack.hitsGround, air: def.attack.hitsAir };
  return null;
}

export function modsOf(def: AnyCardDef): DamageMod[] {
  if (def.kind === 'unit') return def.attacks[0]?.mods ?? [];
  if (def.kind === 'turret') return def.attack.mods ?? [];
  return [];
}

/** Collection completion over collectable units and turrets (A6.1 "collection %"). */
export function collectionProgress(save: SaveDoc, content: Content): { owned: number; total: number } {
  const ids = [...content.order.units, ...content.order.turrets];
  const owned = ids.filter((id) => isOwned(save, id, content)).length;
  return { owned, total: ids.length };
}
