/**
 * Signature drop 2 (DESIGN A18.17.17, docs/signatures/PLAN-2.md 6.3, milestone C2): Gunpowder and Industrial, the
 * Mammoth Matriarch's Overrun, the Hydra's Rampage and the Lindworm's Burn, on top of drop 1. The rows follow the
 * roster, every key the drop names exists, card texts that spell numbers match the data, and nothing outside the
 * drop moves: not the live content, not drop 1's.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts/content';
import { flattenStrings } from '@/i18n';
import strings from '@/i18n/content.en.json';
import tutorial from '@/i18n/tutorial.en.json';
import { compileContent } from '../compile';
import { albumFor, ageFlavourKeyFor, applySignatures, contentFor, counterFileFor, dropFlavourKeys, signatureStringKeys } from '../drops';
import { baseMetaTables, counterFile, formationsIn, formationsOfRole, LIVE_SIGNATURE_DROP, type SignatureOverlay } from '../index';
import { raw } from '../raw';
import { applyOverlays } from '../raw/signatures';
import { drop1 } from '../raw/signatures/drop1';
import { drop2 } from '../raw/signatures/drop2';
import { validateContent } from '../schema';
import { skinList } from '../skins';
import { stripPresentation } from '../util';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const c = contentFor({ signatures: 2 });
const d1 = contentFor({ signatures: 1 });
const table = flattenStrings(strings);
const DROP2_AGES = ['gunpowder', 'industrial'] as const;
const SHOWPIECES = ['mammoth_matriarch', 'hydra', 'lindworm'] as const;
const inDrop2Ages = (u: UnitDef): boolean => (DROP2_AGES as readonly string[]).includes(u.age);

function unit(id: string): UnitDef {
  const u = c.units[id];
  if (!u) throw new Error(id);
  return u;
}

function ability<K extends AbilityDef['kind']>(id: string, kind: K): Extract<AbilityDef, { kind: K }> {
  const a = unit(id).abilities.find((x) => x.kind === kind);
  if (!a) throw new Error(`${id} has no ${kind}`);
  return a as Extract<AbilityDef, { kind: K }>;
}

const kinds = (id: string): string[] => unit(id).abilities.map((a) => a.kind);
const a0 = (id: string) => unit(id).attacks[0];
/** The card as drop 1 plays it (for the two drop-2 ages, today's row). */
const before = (id: string): UnitDef => {
  const u = d1.units[id];
  if (!u) throw new Error(id);
  return u;
};

/** Every family of the roster (item51 7.4 and 7.5, A18.17.17), by card. */
const FAMILIES: Record<string, string> = {
  corsair: 'hook', fusilier: 'firingLine', cuirassier: 'momentum', grenadier: 'lob', field_surgeon: 'heal',
  bronze_cannon: 'siegeRange', balloon_admiral: 'flying', highlander: 'frenzy', powder_monkey: 'raider', voltigeurs: 'backstep',
  blunderbuss: 'cone', dragoon: 'hardened', coehorn_crew: 'longRange', wall_gunner: 'aimedShot', drummer_boy: 'aura',
  bagpiper: 'dread', rocket_cart: 'volley', hussar: 'leap', mesmerist: 'daze', grand_marshal: 'warCry',
  riveter: 'shatter', carbineer: 'firingLine', steam_golem: 'momentum', harpoon_gunner: 'hook', flare_spotter: 'spotting',
  sapper: 'tunnel', land_dreadnought: 'riders', coal_miners: 'squad', iron_mantlet: 'cover', dispatch_rider: 'raider',
  bomb_bowler: 'lob', steam_tractor: 'shove', trench_mortar: 'longRange', steam_driller: 'focus', bandmaster: 'aura',
  clockwork_tinker: 'summon', armoured_car: 'hardened', alpine_climber: 'leap', spark_scientist: 'daze', armoured_train: 'frenzy',
  mammoth_matriarch: 'overrun', hydra: 'rampage', lindworm: 'burn',
};

/** The cards whose row or text drop 2 changes (a new `card.<id>.sig.desc`); every other drop-2 card keeps its text. */
const CHANGED = [
  'fusilier', 'cuirassier', 'bronze_cannon', 'highlander', 'voltigeurs', 'dragoon', 'wall_gunner', 'grand_marshal',
  'riveter', 'carbineer', 'steam_golem', 'flare_spotter', 'sapper', 'iron_mantlet', 'steam_tractor', 'steam_driller', 'armoured_car',
  ...SHOWPIECES,
];

describe('drop 2 holds the roster (A18.17.17, item51 7.4-7.5)', () => {
  const cards = Object.values(c.units).filter((u) => inDrop2Ages(u) && !u.hidden && !u.fort && !u.levy);

  it('gives every collectable card of Gunpowder and Industrial its signature, no family twice in an age', () => {
    expect(cards).toHaveLength(40);
    expect(cards.filter((u) => !u.signature).map((u) => u.id)).toEqual([]);
    for (const age of DROP2_AGES) {
      const fams = cards.filter((u) => u.age === age).map((u) => u.signature?.family);
      expect(fams, age).toHaveLength(20);
      expect(new Set(fams).size, age).toBe(fams.length);
    }
  });

  it('shows each card as the roster family, the three showpieces included', () => {
    const got = Object.fromEntries(Object.keys(FAMILIES).map((id) => [id, unit(id).signature?.family]));
    expect(got).toEqual(FAMILIES);
    expect(Object.keys(drop2.units).sort()).toEqual(Object.keys(FAMILIES).sort());
  });

  it('keeps every drop-1 card but the showpieces, and every turret, power, fort and hidden summon, as drop 1 plays them', () => {
    for (const u of Object.values(d1.units)) {
      if (inDrop2Ages(u) && !u.levy && !u.hidden && !u.fort) continue;
      if ((SHOWPIECES as readonly string[]).includes(u.id)) continue;
      expect(stripPresentation(c.units[u.id]), u.id).toEqual(stripPresentation(u));
      expect(c.units[u.id]?.signature, u.id).toEqual(u.signature);
      expect(c.units[u.id]?.descKey, u.id).toBe(u.descKey);
    }
    expect(stripPresentation(c.turrets)).toEqual(stripPresentation(d1.turrets));
    expect(stripPresentation(c.powers)).toEqual(stripPresentation(d1.powers));
    expect(stripPresentation(c.forts)).toEqual(stripPresentation(d1.forts));
    expect(c.units.clockwork_soldier).toEqual(d1.units.clockwork_soldier);
    expect(c.order).toEqual(d1.order);
    expect(c.rosterShape).toEqual(d1.rosterShape);
    expect(c.cardArena).toEqual(d1.cardArena);
    expect(c.generals).toEqual(d1.generals);
  });

  it('keeps every number the drop does not change (patches name only what changes)', () => {
    const allowed = new Set(['attacks', 'abilities', 'formation', 'signature', 'descKey', 'strongVs', 'weakVs', 'hp']);
    for (const [id, patch] of Object.entries(drop2.units)) {
      const was = before(id) as unknown as Record<string, unknown>;
      const now = unit(id) as unknown as Record<string, unknown>;
      for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) {
        if (!allowed.has(k) && !(k in patch)) expect(now[k], `${id}.${k}`).toEqual(was[k]);
      }
      // No drop-2 patch tunes a stat outside attacks, abilities and HP (F2's G1 tuning, as drop 1's raiders and beasts)
      expect(Object.keys(patch).filter((k) => !allowed.has(k) && k !== 'attackPatches'), id).toEqual([]);
      if (patch.hp !== undefined) expect(patch.hp, `${id}.hp`).not.toBe(before(id).hp);
      if (!patch.attackPatches) expect(now.attacks, id).toEqual(was.attacks);
      if (!patch.abilities) expect(now.abilities, id).toEqual(was.abilities);
      // An attack patch keeps every other field of the attack
      for (const [i, ap] of Object.entries(patch.attackPatches ?? {})) {
        const a = before(id).attacks[Number(i)] as unknown as Record<string, unknown>;
        const b = unit(id).attacks[Number(i)] as unknown as Record<string, unknown>;
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!(k in ap)) expect(b[k], `${id}.attacks.${i}.${k}`).toEqual(a[k]);
      }
    }
  });

  it('keeps a levy plain: no signature, formation role or signature attack field (A16.14.3)', () => {
    const levies = Object.values(c.units).filter((u) => inDrop2Ages(u) && u.levy === true);
    expect(levies.length).toBeGreaterThan(0);
    for (const u of levies) {
      expect([u.signature, u.formation, u.abilities], u.id).toEqual([undefined, undefined, []]);
      expect(u.attacks.some((a) => a.shove !== undefined || a.shatter !== undefined || a.aim !== undefined || a.focus !== undefined), u.id).toBe(false);
      expect(stripPresentation(u), u.id).toEqual(stripPresentation(before(u.id)));
    }
  });
});

describe('the formations (A18.17.5, A18.17.17)', () => {
  it('gives drop 1\'s roles and drop 2\'s: line, cover, shove, charger and reach', () => {
    const roles = (x: typeof c) => Object.fromEntries(Object.values(x.units).filter((u) => u.formation).map((u) => [u.id, u.formation]));
    expect(roles(c)).toEqual({
      ...roles(d1),
      fusilier: 'line', carbineer: 'line',
      iron_mantlet: 'cover', steam_tractor: 'shove',
      cuirassier: 'charger', steam_golem: 'charger',
      steam_driller: 'reach',
    });
  });

  it('switches the Firing Line and the Square on, beside drop 1\'s links', () => {
    expect(c.economy.formation?.links).toEqual({
      ...d1.economy.formation?.links,
      firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
      // F2 (PLAN-2 8.1 item 6): trigger 200, +100% against the attacker, no fire-rate penalty
      square: { min: 2, triggerLu: 200, holdMs: 2000, vsChargeBp: 10000, fireRateBp: 10000, speedBp: 5000 },
    });
    expect({ ...c.economy.formation, links: null }).toEqual({ ...d1.economy.formation, links: null });
    expect(formationsIn(c)).toEqual(['testudo', 'square', 'shieldWall', 'phalanx', 'firingLine', 'wedge', 'pack']);
    expect(formationsOfRole(c, 'line')).toEqual(['firingLine', 'square']);
    expect(formationsOfRole(d1, 'line')).toEqual([]);
  });

  it('gives Burn and Spotting their economy rules, and nothing else in the economy moves', () => {
    expect(c.economy.burn).toEqual({ healBp: 5000 });
    expect(c.economy.spotting).toEqual({ extraLu: 100, marks: ['mark'] });
    const { burn: _b, spotting: _s, formation: _f, ...rest } = c.economy;
    const { formation: _f1, ...rest1 } = d1.economy;
    expect(rest).toEqual(rest1);
    expect(d1.economy.burn).toBeUndefined();
    expect(d1.economy.spotting).toBeUndefined();
  });

  it('lets the Steam Driller strike from the second rank, as every reach troop (A18.17.5)', () => {
    const reach = Object.values(d1.units).filter((u) => u.formation === 'reach').map((u) => u.attacks[0]?.range ?? 0);
    expect(a0('steam_driller')?.range).toBe(50);
    expect(a0('steam_driller')?.range).toBeLessThanOrEqual(Math.min(...reach));
    expect(a0('steam_driller')?.range).toBeGreaterThan(before('steam_driller').attacks[0]?.range ?? 0);
  });
});

describe('the drop-2 mechanics (A18.17.3, A18.17.17)', () => {
  it('builds the seven new kinds with their numbers (the design\'s start; Burn and Focus at F2\'s G1 tuning)', () => {
    expect(a0('lindworm')?.onHit).toEqual([{ kind: 'burn', magnitudeBp: 400, durationMs: 3000 }]);
    expect(a0('steam_driller')?.focus).toEqual({ stepBp: 2000, maxBp: 20000, resetMs: 2000 });
    expect(unit('voltigeurs').abilities).toEqual([{ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }]);
    expect(unit('sapper').abilities).toEqual([...before('sapper').abilities, { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 }]);
    expect(unit('mammoth_matriarch').abilities).toEqual([...before('mammoth_matriarch').abilities, { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }]);
    expect(unit('hydra').abilities).toEqual([{ kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 }]);
    expect(a0('hydra')?.cleave?.count).toBe(3);
    expect(c.economy.spotting?.marks).toEqual(a0('flare_spotter')?.onHit?.map((s) => s.kind));
    // The showpieces keep their rows otherwise (A18.17.17): stomp and riders, bites and venom, breath
    for (const id of SHOWPIECES) {
      const { abilities: _a, attacks: _t, ...rest } = stripPresentation(unit(id)) as Record<string, unknown>;
      const { abilities: _b, attacks: _u, ...was } = stripPresentation(before(id)) as Record<string, unknown>;
      expect(rest, id).toEqual(was);
    }
    expect(unit('hydra').attacks).toEqual(before('hydra').attacks);
    expect(unit('mammoth_matriarch').attacks).toEqual(before('mammoth_matriarch').attacks);
    expect({ ...a0('lindworm'), onHit: undefined }).toEqual({ ...before('lindworm').attacks[0], onHit: undefined });
  });

  it('builds the drop-1 families on drop-2 cards', () => {
    // F2 rounds 2-3: the Cuirassier charges at +25% pace, the Steam Golem at today's (drop 1's chargers keep +50%)
    for (const [id, pace] of [['cuirassier', 2500], ['steam_golem', 0]] as const) {
      expect(unit(id).abilities, id).toEqual([{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: pace }]);
      const was = before(id).abilities[0];
      expect(was?.kind === 'firstHitBonus' && [was.multBp, was.knockback], id).toEqual([20000, 30]);
    }
    expect(ability('dragoon', 'hardened').perHit).toBe(3);
    expect(ability('armoured_car', 'hardened').perHit).toBe(11);
    expect([a0('wall_gunner')?.windupPct, a0('wall_gunner')?.aim]).toEqual([70, true]);
    expect(a0('wall_gunner')?.mods).toEqual(before('wall_gunner').attacks[0]?.mods);
    // F2 round 3 (the owner's option b): drop 2's two raiders are held back, today's row and text under the Raider chip
    for (const id of ['powder_monkey', 'dispatch_rider']) {
      expect(stripPresentation(unit(id)), id).toEqual(stripPresentation(before(id)));
      expect(unit(id).descKey, id).toBe(before(id).descKey);
      expect(unit(id).signature?.family, id).toBe('raider');
    }
    expect(kinds('grand_marshal')).toEqual(['periodicShieldAura', 'callStrike']);
    expect(ability('grand_marshal', 'periodicShieldAura')).toEqual({
      kind: 'periodicShieldAura', everyMs: 7000, radius: 200, maxTargets: 8, shield: 0, durationMs: 4000,
      statuses: [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }],
    });
    expect(a0('grand_marshal')).toEqual(before('grand_marshal').attacks[0]);
    expect(a0('riveter')?.shatter).toBe(true);
    expect(unit('riveter').abilities).toEqual([]);
    expect(unit('iron_mantlet').abilities).toEqual([{ kind: 'cover', behindLu: 60, bp: 1500, stops: ['bullet', 'pierce'] }]);
    // Shove staggers only; the Plough drops its cleave and hits harder for it (A18.17.17; F2's G1 tuning: 78, today's 65)
    expect(a0('steam_tractor')?.shove).toEqual({ every: 3, knockback: 0 });
    expect(a0('steam_tractor')?.cleave).toBeUndefined();
    expect([before('steam_tractor').attacks[0]?.damage, a0('steam_tractor')?.damage]).toEqual([65, 78]);
    // Siege range (A18.17.3): 560-600, minimum 150, 5-6 s, splash 50-60, a quarter to bases, ground only
    const cannon = a0('bronze_cannon');
    expect(cannon).toMatchObject({ range: 600, minRange: 150, splashRadius: 50, damage: before('bronze_cannon').attacks[0]?.damage, hitsAir: false });
    expect(cannon?.intervalMs).toBeGreaterThanOrEqual(5000);
    expect(cannon?.intervalMs).toBeLessThanOrEqual(6000);
    expect(cannon?.vsBaseDamage).toBe(Math.trunc((cannon?.damage ?? 0) / 4));
    // F2: the Corsair keeps today's hook (20 lu) and text; its patch is its signature only
    expect(unit('corsair').abilities).toEqual(before('corsair').abilities);
    expect(unit('corsair').descKey).toBe(before('corsair').descKey);
    expect(unit('highlander').abilities).toEqual([{ kind: 'frenzy', belowHpBp: 5000, damageBp: 3000, attackSpeedBp: 2000 }]);
  });

  it('holds a raider back with one change: today\'s row and text under its Raider chip (A18.17.12)', () => {
    for (const id of ['powder_monkey', 'dispatch_rider']) {
      const held: SignatureOverlay = { ...drop2, units: { ...drop2.units, [id]: { signature: drop2.units[id]?.signature } } };
      const t = applyOverlays(raw, baseMetaTables, 2, [drop1, held]);
      const hc = compileContent({ raw: t.raw, meta: t.meta, skins: skinList, counters: counterFileFor(2) });
      expect(validateContent(hc), id).toEqual([]);
      expect(stripPresentation(hc.units[id]), id).toEqual(stripPresentation(before(id)));
      expect(hc.units[id]?.descKey, id).toBe(before(id).descKey);
      expect(hc.units[id]?.signature?.family, id).toBe('raider');
    }
  });

  it('names the melee troops that stop a raider as its counters (A18.17.14)', () => {
    const line = c.economy.formation?.meleeRangeLu ?? 0;
    expect(line).toBeGreaterThan(0);
    for (const id of ['powder_monkey', 'dispatch_rider', 'sapper']) {
      for (const x of unit(id).signature?.counters ?? []) {
        const u = unit(x);
        const stops = !u.fort && !u.abilities.some((a) => a.kind === 'followSupport') && (u.attacks[0]?.range ?? 0) < line;
        expect(stops, `${id}: ${x}`).toBe(true);
      }
    }
  });

  it('keeps the showpieces\' named counters from drop 1', () => {
    for (const id of SHOWPIECES) expect(unit(id).signature?.counters, id).toEqual(before(id).signature?.counters);
  });

  it('names counters that win on X2\'s final matrix (F2 job 3, sig2-745cfbe2)', () => {
    // The named counters that lost on X2 gave way to same-age cards that win there (≥ 60), none of them a card that
    // names the card back, and none a Legendary against a Common; the line cards' lobs, the Corsair's Blunderbuss, two
    // of the Land Dreadnought's and the Armored Car's Riveter went with no card to take their place
    const file = counterFileFor(2);
    const renamed: [string, string][] = [
      ['dragoon', 'cuirassier'], ['hussar', 'cuirassier'],
      ['coehorn_crew', 'voltigeurs'], ['powder_monkey', 'voltigeurs'],
      ['hussar', 'dragoon'],
      ['cuirassier', 'powder_monkey'], ['dragoon', 'powder_monkey'],
      ['armoured_car', 'riveter'],
      ['steam_tractor', 'coal_miners'],
      ['steam_golem', 'dispatch_rider'], ['steam_tractor', 'dispatch_rider'],
      ['steam_tractor', 'alpine_climber'],
      ['bomb_bowler', 'spark_scientist'],
    ];
    for (const [x, card] of renamed) {
      expect(unit(card).signature?.counters, card).toContain(x);
      expect(file.matrixBp[x]?.[card], `${x} vs ${card}`).toBeGreaterThanOrEqual(6000);
      expect(unit(x).signature?.counters, `${x} names ${card} back`).not.toContain(card);
    }
    const gone: [string, string][] = [
      ['blunderbuss', 'corsair'], ['grenadier', 'fusilier'], ['fusilier', 'cuirassier'], ['bagpiper', 'cuirassier'],
      ['blunderbuss', 'voltigeurs'], ['grenadier', 'voltigeurs'], ['wall_gunner', 'dragoon'], ['wall_gunner', 'grand_marshal'],
      ['grenadier', 'grand_marshal'], ['voltigeurs', 'grand_marshal'], ['corsair', 'powder_monkey'], ['highlander', 'powder_monkey'],
      ['carbineer', 'riveter'], ['bomb_bowler', 'carbineer'], ['harpoon_gunner', 'land_dreadnought'], ['steam_driller', 'land_dreadnought'],
      ['bomb_bowler', 'coal_miners'], ['riveter', 'dispatch_rider'], ['coal_miners', 'dispatch_rider'], ['riveter', 'armoured_car'],
      ['spark_scientist', 'alpine_climber'], ['alpine_climber', 'spark_scientist'],
    ];
    for (const [x, card] of gone) expect(unit(card).signature?.counters, card).not.toContain(x);
  });
});

describe('the drop-2 strings (A18.17.9)', () => {
  const keys = signatureStringKeys(c, 2);
  const s = (k: string): string => table[k] ?? `(missing ${k})`;
  const name = (id: string): string => s(`card.${id}.name`);
  const d = (id: string): string => s(`card.${id}.sig.desc`);
  const pct = (bp: number): string => `${bp / 100}%`;
  const secs = (ms: number): string => `${ms / 1000} s`;
  const WORDS: Record<number, string> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
  const Word = (n: number): string => (WORDS[n] ?? String(n)).replace(/^./, (x) => x.toUpperCase());

  it('has every key drop 2 names, and only adds keys beside drop 1\'s', () => {
    expect(keys.filter((k) => table[k] === undefined)).toEqual([]);
    const k1 = new Set(signatureStringKeys(d1, 1));
    const added = keys.filter((k) => !k1.has(k));
    for (const k of ['kw.burn.name', 'kw.focus.rule', 'kw.backstep.name', 'kw.tunnel.rule', 'kw.overrun.name', 'kw.rampage.rule', 'kw.spotting.name', 'kw.firingLine.rule', 'kw.hook.name', 'kw.lob.name', 'kw.volley.name', 'kw.flying.name']) {
      expect(added, k).toContain(k);
    }
    for (const k of ['formation.firingLine.name', 'formation.firingLine.rule', 'formation.square.name', 'formation.square.rule']) expect(added, k).toContain(k);
    expect(dropFlavourKeys(2)).toEqual(dropFlavourKeys(1));
    for (const age of ['gunpowder', 'industrial'] as const) expect(ageFlavourKeyFor(age, 2), age).toBe(ageFlavourKeyFor(age, 1));
    expect(albumFor(2)).toEqual(albumFor(1));
  });

  it('points exactly the changed cards at a new text, and keeps every name', () => {
    const now = Object.values(c.units).filter((u) => u.descKey !== before(u.id).descKey).map((u) => u.id).sort();
    expect(now).toEqual([...CHANGED].sort());
    for (const id of CHANGED) expect(unit(id).descKey, id).toBe(`card.${id}.sig.desc`);
    for (const u of Object.values(c.units)) expect(u.nameKey, u.id).toBe(before(u.id).nameKey);
  });

  it('keeps keyword and formation names short enough for a chip', () => {
    for (const k of keys.filter((x) => /^(kw|formation)\.\w+\.name$/.test(x))) expect(s(k).length, k).toBeLessThanOrEqual(12);
  });

  it('names each counter of a "Weak:" line by its display name', () => {
    for (const u of Object.values(c.units)) {
      if (!u.signature || !(inDrop2Ages(u) || (SHOWPIECES as readonly string[]).includes(u.id))) continue;
      const weak = s(u.signature.weakKey);
      for (const x of u.signature.counters) expect(weak, `${u.id} names ${x}`).toContain(name(x).replace(/^the /i, ''));
    }
  });

  it('gives no two cards one text, and leaves drop 1\'s strings and the live texts as they are', () => {
    // Today's shared pairs (the copy lint's allowlist) stay as they are; a drop-2 text is its card's own
    const others = Object.values(c.units).filter((u) => !(CHANGED as readonly string[]).includes(u.id)).map((u) => s(u.descKey));
    const mine = CHANGED.map((id) => d(id));
    expect(new Set(mine).size).toBe(mine.length);
    expect(mine.filter((t) => others.includes(t))).toEqual([]);
    const lines = Object.values(c.units).filter((u) => u.signature && inDrop2Ages(u)).flatMap((u) => [s(u.signature?.strongKey ?? ''), s(u.signature?.weakKey ?? '')]);
    const d1Lines = new Set(Object.values(d1.units).filter((u) => u.signature).flatMap((u) => [s(u.signature?.strongKey ?? ''), s(u.signature?.weakKey ?? '')]));
    expect(lines.filter((l) => d1Lines.has(l))).toEqual([]);
    for (const id of SHOWPIECES) {
      expect(unit(id).signature?.strongKey, id).toBe(before(id).signature?.strongKey);
      expect(unit(id).signature?.weakKey, id).toBe(before(id).signature?.weakKey);
    }
  });

  it('names in the Strong lines job 3 rewrote only cards each one beats on X2 (F2 job 3, sig2-745cfbe2)', () => {
    // Each card a rewritten line names scores ≥ 60 against it in X2, but a partner it fights beside (the Carbineer's
    // Iron Mantlet). A line that says "supports" loses to none of its age's supports: the Carbineer names two it beats
    // instead, as it scores 27.2 against the Clockwork Tinker. The Bagpiper's line names a partner, in the slows' form
    const file = counterFileFor(2);
    const partners: Record<string, string[]> = {
      fusilier: [], carbineer: ['iron_mantlet'], grenadier: [], blunderbuss: [], wall_gunner: [], voltigeurs: [], riveter: [], bomb_bowler: [],
    };
    for (const [id, beside] of Object.entries(partners)) {
      const line = s(unit(id).signature?.strongKey ?? '');
      const age = Object.values(c.units).filter((u) => u.age === unit(id).age && u.id !== id);
      const named = age.filter((u) => line.includes(name(u.id).replace(/^the /i, '')) && !beside.includes(u.id));
      expect(named.length, `${id} names a card`).toBeGreaterThan(0);
      for (const u of named) expect(file.matrixBp[id]?.[u.id] ?? 0, `${id} vs ${u.id}`).toBeGreaterThanOrEqual(6000);
      if (!/\bsupports\b/i.test(line)) continue;
      for (const u of age.filter((x) => x.role === 'support')) expect(file.matrixBp[id]?.[u.id] ?? 0, `${id} vs ${u.id}`).toBeGreaterThanOrEqual(5000);
    }
    expect(s('card.carbineer.strong')).not.toMatch(/\bsupports\b/i);
  });

  it('tells where and when a tunneler is stopped: standing at the gate as it comes up (item 8 section 3.4, F2)', () => {
    // A melee wall held 80 lu out lets the Sapper come up behind it (measured), so the line says "at your gate" and when
    const weak = s(unit('sapper').signature?.weakKey ?? '');
    expect(weak).toContain('standing at your gate as it comes up');
    expect(weak).toContain('when the ground cracks');
    expect(weak).not.toMatch(/kept at/);
    // The first-seen caption is card-neutral (every tunneler shows it) and names the moment and the answer
    const caption = flattenStrings(tutorial)['hint.sig.tunnel'] ?? '';
    expect(caption.startsWith(`${s('kw.tunnel.name')}:`)).toBe(true);
    expect(caption).toContain('at your gate');
    expect(caption).toContain('Train a melee troop now');
    const names = Object.values(c.units).map((u) => table[u.nameKey] ?? '').filter((n) => n.length > 0);
    expect(names.filter((n) => caption.includes(n))).toEqual([]);
  });

  it('spells out the numbers the data holds', () => {
    const links = c.economy.formation?.links;
    const fl = links?.firingLine;
    const sq = links?.square;
    // Burn and the Lindworm
    const burn = a0('lindworm')?.onHit?.[0];
    expect(d('lindworm')).toContain(`${pct(burn?.magnitudeBp ?? 0)} of the hit each second for ${secs(burn?.durationMs ?? 0)}`);
    expect(d('lindworm')).toContain(`up to ${WORDS[(a0('lindworm')?.maxTargets ?? 0) - 1]} more behind it`);
    expect(c.economy.burn?.healBp).toBe(5000);
    expect(d('lindworm')).toContain('heal half as much');
    expect(s('kw.burn.rule')).toContain('heals half as much');
    // Focus and the Steam Driller
    const focus = a0('steam_driller')?.focus;
    expect(d('steam_driller')).toContain(`${pct(focus?.stepBp ?? 0)} more per hit, up to ×${(focus?.maxBp ?? 0) / 10000}`);
    // Backstep and the Voltigeurs
    const hop = ability('voltigeurs', 'backstep');
    expect(d('voltigeurs')).toContain(`Squad ×${unit('voltigeurs').squad?.count}: ${WORDS[unit('voltigeurs').squad?.count ?? 0]} skirmishers`);
    expect(d('voltigeurs')).toContain(`hops back ${hop.hopLu}, every ${secs(hop.everyMs)} at most`);
    // Tunnel and the Sapper
    const tunnel = ability('sapper', 'tunnel');
    expect(d('sapper')).toContain(`after a ${secs(tunnel.telegraphMs)} warning`);
    expect(tunnel.powerBp).toBe(5000);
    expect(d('sapper')).toContain('at half strength');
    expect(d('sapper')).toContain('Trained on Charge');
    expect(s('kw.tunnel.rule')).toContain('Trained on Charge');
    // Overrun and the Mammoth Matriarch
    const overrun = ability('mammoth_matriarch', 'overrun');
    expect(overrun.maxSize).toBe('medium');
    expect(d('mammoth_matriarch')).toContain('Small and medium troops cannot stop her');
    expect(overrun.trampleBp).toBe(5000);
    expect(d('mammoth_matriarch')).toContain('half her stomp');
    expect(d('mammoth_matriarch')).toContain(`${Word(ability('mammoth_matriarch', 'riders').count)} riders`);
    // Rampage and the Hydra
    const rampage = ability('hydra', 'rampage');
    expect(d('hydra')).toContain(`${pct(rampage.perKillBp)} more damage and ${WORDS[rampage.targetsPerStack]} more bite, up to ${WORDS[rampage.maxStacks]} kills`);
    expect(d('hydra')).toContain(`${Word(a0('hydra')?.cleave?.count ?? 0)} heads bite ${WORDS[a0('hydra')?.cleave?.count ?? 0]} enemies`);
    // Spotting and the Flare Spotter
    const mark = a0('flare_spotter')?.onHit?.find((x) => x.kind === 'mark');
    expect(d('flare_spotter')).toContain(`${pct(mark?.magnitudeBp ?? 0)} more damage`);
    expect(d('flare_spotter')).toContain(`fire at them first, even from ${c.economy.spotting?.extraLu} further away`);
    // F2 (PLAN-2 8.1 item 9): a mark draws a spotter's fire
    expect(s('kw.spotting.rule')).toContain('fire at what it marks first');
    // The Firing Line and the Square
    for (const id of ['fusilier', 'carbineer']) {
      expect(d(id), id).toContain(`${WORDS[fl?.min ?? 0]} side by side form a Firing Line`);
      expect(d(id), id).toContain(`both hit ${pct(fl?.damageBp ?? 0)} harder`);
    }
    expect(s('formation.firingLine.rule')).toContain(`${Word(fl?.min ?? 0)} or more`);
    expect(s('formation.firingLine.rule')).toContain(`both hit ${pct(fl?.damageBp ?? 0)} harder`);
    expect(s('kw.firingLine.rule')).toContain(`${Word(fl?.min ?? 0)} or more`);
    expect(s('formation.square.rule')).toContain(`${pct(sq?.vsChargeBp ?? 0)} harder against the attacker`);
    expect(sq?.speedBp).toBe(5000);
    expect(s('formation.square.rule')).toContain('move at half speed');
    // F2: the Square fires at its full rate, so its rule names no slower fire
    expect(sq?.fireRateBp).toBe(10000);
    expect(s('formation.square.rule')).not.toMatch(/\bfire/i);
    // The drop-1 families on drop-2 cards
    for (const id of ['cuirassier', 'steam_golem']) expect(d(id), id).toContain('deals double');
    expect(d('bronze_cannon')).toContain(`closer than ${a0('bronze_cannon')?.minRange}`);
    expect(d('bronze_cannon')).toContain('Quarter damage to bases');
    expect(d('highlander')).toContain(`${pct(ability('highlander', 'frenzy').damageBp)} more damage`);
    expect(d('dragoon')).toContain(`is ${ability('dragoon', 'hardened').perHit} weaker`);
    expect(d('dragoon')).toContain(`range ${a0('dragoon')?.range}`);
    expect(d('armoured_car')).toContain(`is ${ability('armoured_car', 'hardened').perHit} weaker`);
    expect(d('armoured_car')).toContain(`range ${a0('armoured_car')?.range}`);
    const aim = ((a0('wall_gunner')?.intervalMs ?? 0) * (a0('wall_gunner')?.windupPct ?? 0)) / 100 / 1000;
    expect(Math.abs(aim - 1.4)).toBeLessThan(0.1);
    expect(d('wall_gunner')).toContain('about 1.4 s');
    const cry = ability('grand_marshal', 'periodicShieldAura');
    const [pace, hit] = cry.statuses ?? [];
    expect(d('grand_marshal')).toContain(`Every ${secs(cry.everyMs)}`);
    expect(d('grand_marshal')).toContain(`move ${pct(pace?.magnitudeBp ?? 0)} faster and hit ${pct(hit?.magnitudeBp ?? 0)} harder for ${secs(pace?.durationMs ?? 0)}`);
    expect(d('grand_marshal')).toContain(`sweeps ${WORDS[a0('grand_marshal')?.cleave?.count ?? 0]}`);
    const strike = ability('grand_marshal', 'callStrike');
    // F2 round 2: the cry (8 s) and the call-in (10 s) keep their own periods, so the text names both
    expect(d('grand_marshal')).toContain(`every ${secs(strike.everyMs)} he calls a cannonball onto the nearest enemy within ${strike.searchRange}`);
    // Momentum's rule is shared with drop 1's chargers (+50%), the Cuirassier (+25%) and the Steam Golem (today's pace),
    // so it names no pace; each card's own line says "faster" exactly when it charges faster
    expect(s('kw.momentum.rule')).not.toMatch(/\d+%|faster/);
    for (const x of [d1, c, contentFor({ signatures: 3 })]) {
      for (const u of Object.values(x.units).filter((v) => v.signature?.family === 'momentum')) {
        const m = u.abilities.find((a) => a.kind === 'firstHitBonus');
        const pace = m?.kind === 'firstHitBonus' ? (m.chargeSpeedBp ?? 0) : 0;
        expect(/\bfaster\b/.test(s(u.descKey)), `${u.id}: ${s(u.descKey)}`).toBe(pace > 0);
      }
    }
    expect(unit('iron_mantlet').abilities[0]).toMatchObject({ stops: ['bullet', 'pierce'] });
    expect(d('iron_mantlet')).toContain('from bullets and harpoons');
    expect(a0('harpoon_gunner')?.dmgType).toBe('pierce');
    expect(d('steam_tractor')).toBe('Every third scoop of its plow staggers the target and spoils its swing.');
    expect(s('kw.shove.rule')).toContain('Every third blow');
  });
});

describe('drop 2 moves neither the live content nor drop 1 (A18.17.13, PLAN-2 rule 2)', () => {
  it('keeps the live content hash and plays no drop live', () => {
    // re-pinned for the A2.7 reach retarget (SIM_VERSION 10.1.0; it was 7261ed9b)
    expect(content.hash).toBe('ae96420f');
    expect(compileContent({ raw, meta: baseMetaTables, skins: skinList, counters: counterFile }).hash).toBe(content.hash);
  });

  it('compiles drop 1 exactly as drop 1\'s overlay alone does', () => {
    const t = applyOverlays(raw, baseMetaTables, 1, [drop1]);
    const alone = compileContent({ raw: t.raw, meta: t.meta, skins: skinList, counters: counterFileFor(1) });
    expect(d1.hash).toBe(alone.hash);
    expect(stripPresentation(d1.units)).toEqual(stripPresentation(alone.units));
    expect(d1.economy).toEqual(alone.economy);
    expect(applySignatures(raw, baseMetaTables, 1).raw.ages.map((a) => a.units)).toEqual(t.raw.ages.map((a) => a.units));
  });

  it('compiles drop 2 as drop 1 plus drop 2, validated, with its own matrix (X2, PLAN-2 8.1 item 1)', () => {
    expect(validateContent(c)).toEqual([]);
    expect(c.hash).not.toBe(d1.hash);
    // drop 2's own file while it is above the live drop; counters.json (no prefix) once it is live
    expect(counterFileFor(2).inputHash).toMatch(LIVE_SIGNATURE_DROP >= 2 ? /^[0-9a-f]+$/ : /^sig2-/);
    expect(counterFileFor(2).inputHash).not.toBe(counterFileFor(1).inputHash);
  });

  it('never mutates the raw tables or drop 1\'s overlay', () => {
    const snapshot = JSON.stringify([raw, drop1]);
    applySignatures(raw, baseMetaTables, 2);
    expect(JSON.stringify([raw, drop1])).toBe(snapshot);
  });
});
