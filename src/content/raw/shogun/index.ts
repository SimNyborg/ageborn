/**
 * The Samurai Age as a content overlay (`docs/design-history/item15-samurai-age.md` 4.9, 9.1 step 5): the age's raw
 * tables, its `ageScale` row (index 3; Gunpowder to the Future shift one up), the eight-age windows, its roster shape,
 * card arenas and AI Commander names. `contentFor({ signatures, merge15: true, shogun: true })` compiles it on top of
 * item 15's merged tables (`src/content/drops.ts`); the live game, its content hash, stored replays, the counter
 * matrix and the goldens stay unchanged until one switch-on commit turns it on and folds `PendingAgeId` into `AgeId`.
 *
 * The overlay also holds the Generals' Samurai loadouts, the Trophy Road items (and the 4,350 node), the arenas' drop
 * ages, the War Path region (10 levels and 2 side nodes between the Medieval and Gunpowder regions, which shifts the
 * later regions' windows one age) and Lady Angler (`angler.ts`). Elsewhere: her AI rules (`ai/personalities.ts`,
 * `ambush`), the planned save step (`save/shogun/step.ts`). The per-age visual and UI tables and the Album rows come
 * with phase 3c. The First Cut's sim kind (`draw`) is SIM-C3's (drop 3's K3c): until it lands the Foot Samurai fight
 * without their cut.
 */
import type { AgeId, CardId } from '@/contracts/ids';
import type { Loadout } from '@/contracts/sim';
import { cloneData } from '../../util';
import { NEW_CARD_ARENA } from '../../cardArena';
import type { GeneralId, MetaTables, RoadReward } from '../../types';
import { formatsFor } from '../economy';
import { mergedRegionRows, mergedWarPath } from '../merge15';
import type { RegionRow } from '../warPath';
import { ANGLER, anglerGeneral } from './angler';
import type { RawAgeScale, RawAgeTables, RawContent } from '../types';
import { SHOGUN, SHOGUN_AFTER, SHOGUN_POWERS, SHOGUN_SCALE, SHOGUN_TABLES } from './table';

export { ANGLER, ANGLER_PLANS, anglerGeneral } from './angler';
export { FIRST_CUT, SHOGUN, SHOGUN_AFTER, SHOGUN_POWERS, SHOGUN_SCALE, SHOGUN_TABLES, SHOGUN_TURRETS, SHOGUN_UNITS } from './table';

/**
 * Is the Samurai Age live? False until its switch-on commit (9.1 step 6). While false, only builds that ask for it
 * (`shogun: true`) have it.
 */
export const SHOGUN_LIVE = false;

/**
 * The lowest signature drop a build with the age may sit on: the age's cards carry their signatures in their rows and
 * read drop 1's formations and drop 2's Spotting (`economy.spotting`). The design plays it on drop 3 (9.1 step 5).
 */
export const SHOGUN_MIN_DROP = 2;

/**
 * The eight-age window's XP thresholds (1.3, item 15 4.1): the Samurai Age arrives about 4:10-4:30 and the Future about
 * 10:45-11:00 (to measure). Shorter windows keep `WINDOW_XP`'s first entries.
 */
export const WINDOW_XP_8: readonly number[] = [620, 1200, 1350, 1500, 1600, 1650, 1700];

/**
 * The AI Commanders' names of the age (5.5). The copy pass (decisions, "Item 15 phase 4e: the first tuning pass, the
 * copy pass and SIM-C3") added Zenbei, a commoner man's -bei name in place of Gonbei (common in Issendai's Edo merchant data of the 1820s; the -bei form is
 * attested in the period, but Issendai has no men's list for it), and Masa, from Issendai's Azuchi-Momoyama women's
 * list (1568-1600), in place of Tome. Kame and Haru are on that list; Ume is on the early-Edo list (the
 * Azuchi-Momoyama list spells it Mume).
 */
export const SHOGUN_COMMANDERS = {
  given: ['Kihei', 'Jiro', 'Saburo', 'Yohei', 'Kichibei', 'Zenbei', 'Ume', 'Kame', 'Haru', 'Masa'],
  surnames: ['Saltboiler', 'Strawplaiter', 'Inkgrinder', 'Stonestacker', 'Cordtwister', 'Flagstitcher', 'Kilnstoker', 'Tilelayer', 'Ricepounder', 'Bowstringer'],
} as const;

function plan(units: readonly CardId[], turrets: readonly [CardId, CardId], home: CardId, field: CardId): Loadout {
  if (units.length !== 7) throw new Error(`shogun: a War Plan needs 7 troops (${units.join(', ')})`);
  return { units: [...units], turrets: [...turrets], powers: { home, field } };
}

/**
 * Every General's Samurai loadout (7.3): seven troops, two turrets, the named power, and the age's starter in the other
 * slot. No General brings the Wall Miners (4.9); only The Warden brings a Legendary. Lady Angler's eight plans are in
 * `angler.ts`.
 */
export const SHOGUN_GENERAL_PLANS: Readonly<Partial<Record<GeneralId, Loadout>>> = {
  // No Anti-heavy (A8 match 2's rule, kept in every age)
  pip: plan(['whistle_archer', 'foot_samurai', 'stirrup_spear', 'gate_mallet', 'wound_doctor', 'pike_pair', 'pot_lobber'], ['arrow_slit', 'stone_drop'], 'powder_pots', 'reed_beds'),
  // Raids and charges
  kettle: plan(['pike_pair', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'lineage_reciter', 'horo_rider', 'foot_samurai'], ['stone_drop', 'arrow_slit'], 'powder_pots', 'reed_beds'),
  // Walls and shooters
  moss: plan(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'conch_signaller', 'taketaba_bearer', 'far_shot'], ['bomb_sling', 'stone_drop'], 'powder_pots', 'reed_beds'),
  ledger: plan(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'rice_steward', 'province_breaker', 'gate_mallet'], ['arrow_slit', 'fence_volley'], 'powder_pots', 'war_fan'),
  // Artillery
  boomsworth: plan(['foot_samurai', 'far_shot', 'stirrup_spear', 'teppo_gunner', 'province_breaker', 'war_kite', 'whistle_archer'], ['bomb_sling', 'arrow_slit'], 'powder_pots', 'reed_beds'),
  twins: plan(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'wound_doctor', 'naginata_sweeper', 'pot_lobber'], ['arrow_slit', 'fence_volley'], 'powder_pots', 'reed_beds'),
  // Shatter and braced answers
  rook: plan(['foot_samurai', 'whistle_archer', 'gate_mallet', 'teppo_gunner', 'province_breaker', 'pike_pair', 'naginata_sweeper'], ['gun_loophole', 'bomb_sling'], 'powder_pots', 'reed_beds'),
  // Two powers
  tempest: plan(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'wound_doctor', 'war_kite', 'conch_signaller'], ['arrow_slit', 'fence_volley'], 'big_drum', 'first_arrows'),
  // Legendaries (L9)
  warden: plan(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'castle_lord', 'province_breaker', 'lineage_reciter'], ['arrow_slit', 'fence_volley'], 'powder_pots', 'reed_beds'),
};

/** The Generals whose `signatureCards` gain a Samurai card (7.3). */
const SHOGUN_SIGNATURE_CARDS: Readonly<Partial<Record<GeneralId, CardId>>> = { warden: 'castle_lord', boomsworth: 'province_breaker' };

/**
 * The Trophy Road items (7.4's fallbacks): extra items on plain nodes, and the region set tile on a new node at 4,350
 * between Medieval's 4,300 and Gunpowder's 4,400 (its Amber by the formula: 100 + 20 × 43.5 = 970).
 */
const SHOGUN_ROAD: Readonly<Record<number, readonly RoadReward[]>> = {
  300: [{ kind: 'power', card: 'war_fan' }],
  1100: [{ kind: 'power', card: 'flooded_paddies' }],
  1150: [{ kind: 'power', card: 'morning_fog' }],
  1200: [{ kind: 'power', card: 'pikes_down' }],
  2400: [{ kind: 'fort', card: 'barracks_row' }, { kind: 'fort', card: 'water_chestnuts' }, { kind: 'fort', card: 'corner_tower' }],
  3600: [{ kind: 'power', card: 'first_arrows' }],
};

/** The new region set tile (7.4). */
export const SHOGUN_ROAD_TILE = {
  trophies: 4350,
  rewards: [
    { kind: 'amber', amount: 970 },
    { kind: 'power', card: 'big_drum' },
    { kind: 'fort', card: 'horse_fence' },
    { kind: 'fort', card: 'covered_pit' },
  ] as readonly RoadReward[],
} as const;

/** The age's roster shape (3.4): the full wave with two walls and two traps. */
const SHOGUN_FORTS = { wall: 2, tower: 1, camp: 1, trap: 2 } as const;

/** Every card the overlay adds, in table order (troops, turrets, powers, forts; the hidden units left out). */
export function shogunCards(): CardId[] {
  const t = SHOGUN_TABLES;
  return [
    ...t.units.filter((u) => !u.hidden).map((u) => u.id),
    ...t.turrets.map((x) => x.id),
    ...SHOGUN_POWERS.map((p) => p.id),
    ...(t.forts ?? []).map((f) => f.id),
  ];
}

/** The scale rows with the Samurai Age inserted at its index and every later age one index up (1.1). */
function scaleWith(scale: RawContent['ageScale']): RawContent['ageScale'] {
  const out: Partial<Record<AgeId, RawAgeScale>> = {};
  for (const [id, s] of Object.entries(scale) as [AgeId, RawAgeScale | undefined][]) {
    if (!s) continue;
    out[id] = s.index >= SHOGUN_SCALE.index ? { ...s, index: s.index + 1 } : { ...s };
  }
  out[SHOGUN] = { ...SHOGUN_SCALE };
  return out as RawContent['ageScale'];
}

/** The ages in index order. */
function ageOrder(scale: RawContent['ageScale']): AgeId[] {
  return (Object.values(scale) as (RawAgeScale | undefined)[])
    .filter((s): s is RawAgeScale => s !== undefined)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.id);
}

/** Insert `row` after the last element that matches `after` (at the end when none does). */
function insertAfter<T>(list: readonly T[], row: readonly T[], after: (x: T) => boolean): T[] {
  let at = -1;
  list.forEach((x, i) => {
    if (after(x)) at = i;
  });
  const i = at < 0 ? list.length : at + 1;
  return [...list.slice(0, i), ...row, ...list.slice(i)];
}

/** The raw tables with the Samurai Age (see the module doc). Pass merged tables (the Cosmic Age folded). */
export function shogunRaw(r: RawContent): RawContent {
  if (r.ages.some((t) => t.age === SHOGUN)) throw new Error('shogun: the tables already have the Samurai Age');
  if (r.ages.some((t) => t.age === 'cosmic')) throw new Error('shogun: apply item 15\'s merge first (the Samurai Age comes with eight ages, 1.3)');
  const ages: RawAgeTables[] = insertAfter(r.ages, [SHOGUN_TABLES], (t) => t.age === SHOGUN_AFTER);
  const powers = insertAfter(r.powers, SHOGUN_POWERS, (p) => p.age === SHOGUN_AFTER);
  const ageScale = scaleWith(r.ageScale);
  return { ...r, ages, powers, ageScale, formats: formatsFor(ageOrder(ageScale), { fullXp: WINDOW_XP_8 }) };
}

/**
 * The arenas (item 15 5.6): Arena 1 drops Stone, Bronze, Medieval and the Samurai Age (so Gunpowder's capsule cards
 * start at Arena 2, which drops them already), every later arena drops the age too, and Arena 2's gate adds Samurai and
 * Gunpowder Age Unlocks beside Industrial's and Modern's: the Samurai Age's Support Rare, the Wound Doctor, arrives
 * there (A3, 3.5), and players past that gate need Gunpowder's cards no longer from Arena 1.
 */
function shogunArenas(a: MetaTables['arenas']): MetaTables['arenas'] {
  const out = cloneData(a);
  out.list.forEach((arena, i) => {
    if (arena.dropAges.includes(SHOGUN_AFTER) && !arena.dropAges.includes(SHOGUN)) {
      arena.dropAges = insertAfter(arena.dropAges, [SHOGUN], (x) => x === SHOGUN_AFTER);
    }
    if (i === 0) arena.dropAges = arena.dropAges.filter((x) => x !== 'gunpowder');
    if (i === 1) {
      const g = arena.gateRewards.find((r) => r.kind === 'ageUnlock');
      if (g && g.kind === 'ageUnlock') g.ages = [SHOGUN, 'gunpowder', ...g.ages.filter((x) => x !== SHOGUN && x !== 'gunpowder')];
    }
  });
  return out;
}

/** The Trophy Road with the age's items (7.4). */
function shogunRoad(r: MetaTables['trophyRoad']): MetaTables['trophyRoad'] {
  const rows = r.nodes.map((n) => ({ trophies: n.trophies, rewards: [...cloneData(n.rewards), ...cloneData(SHOGUN_ROAD[n.trophies] ?? [])] }));
  const tile = { trophies: SHOGUN_ROAD_TILE.trophies, rewards: cloneData([...SHOGUN_ROAD_TILE.rewards]) };
  const all = insertAfter(rows, [tile], (n) => n.trophies < tile.trophies);
  return { ...r, nodes: all.map((n, index) => ({ index, ...n })) };
}

/**
 * The region row (7.2), between the Medieval and Gunpowder regions: base tier III and bot level 4 as Gunpowder's (item
 * 15's rows), modifiers that repeat neither neighbour, Lady Angler as the boss. Level and side ids are stable forever
 * (`wp.shogun.l01`-`l10`, `s1`, `s2`).
 */
export const SHOGUN_REGION: RegionRow = {
  age: SHOGUN,
  baseTier: 3,
  botLevel: 4,
  generals: ['moss', 'kettle', 'twins', 'boomsworth', 'ledger', 'pip', 'kettle', 'rook', 'tempest', ANGLER],
  relief: 'power_hour',
  ramp: 'sudden_siege',
  rare: 'wound_doctor',
  epic: 'war_kite',
  bossCapsule: 'silver',
  bossTurret: 'arrow_slit',
  sides: { s1: 'tempest', s2: 'moss' },
};

/** What the region's levels teach (A18.7.5 gains the row "Samurai L1: the First Cut", 4.11). */
const SHOGUN_TEACHES: Readonly<Record<string, string>> = { 'wp.shogun.l01': 'firstCut' };

/**
 * Bot levels that differ from the region row's rule (boss = the region's level + 1). Lady Angler's L10 read under the
 * Boss band (25-40%) with both decks at 80 seeds a side on push 36 (GATES' stand-in 15.6% [10.8, 22.0], the starter deck
 * 22.5% [16.7, 29.6]), so the orchestrator's ruling 5 on push 35's review lowers her from level 5 to 4. Here only, never
 * in `raw/warPath.ts`, which holds the live region rows.
 */
const SHOGUN_BOT_LEVELS: Readonly<Record<string, number>> = { 'wp.shogun.l10': 4 };

/**
 * The War Path with the Samurai region after the Medieval one. The regions after it play windows one age later (their
 * neighbour's shift: Gunpowder's practice levels are `w2.shogun`, not `w2.medieval`); every level keeps its id, so
 * progress stays where it is (the save step maps nothing). The Moon chapter stays the Future's second chapter.
 */
function shogunWarPath(w: MetaTables['warPath']): MetaTables['warPath'] {
  const rows = insertAfter(mergedRegionRows(), [SHOGUN_REGION], (x) => x.age === SHOGUN_AFTER);
  const out = mergedWarPath(w, { ...(w.cardChapter ?? {}) }, rows);
  // a teaching node a signature drop set on the tables below keeps its tip (drop 3's Dive on Modern L2, UI-3)
  for (const [id, l] of Object.entries(out.levels)) {
    const was = w.levels[id]?.teaches;
    if (l.teaches === null && was) l.teaches = was;
  }
  for (const [id, teach] of Object.entries(SHOGUN_TEACHES)) {
    const l = out.levels[id];
    if (l) l.teaches = teach;
  }
  for (const [id, level] of Object.entries(SHOGUN_BOT_LEVELS)) {
    const l = out.levels[id];
    if (l) l.botLevel = level;
  }
  return out;
}

/**
 * The Generals with the age: every War Plan gains its Samurai loadout (7.3), two signature lists a Samurai card, and
 * Lady Angler joins before Echo (7.1). `r` is the raw table with the age (her plans' starter powers).
 */
function shogunGenerals(g: MetaTables['generals'], r: RawContent): MetaTables['generals'] {
  const generals = cloneData(g);
  for (const x of Object.values(generals.list)) {
    const p = SHOGUN_GENERAL_PLANS[x.id];
    if (p && x.warPlan) x.warPlan[SHOGUN] = cloneData(p);
    const extra = SHOGUN_SIGNATURE_CARDS[x.id];
    if (extra && !x.signatureCards.includes(extra)) x.signatureCards = [...x.signatureCards, extra];
  }
  generals.list[ANGLER] = anglerGeneral(r);
  const echo = generals.order.indexOf('echo');
  generals.order = echo < 0 ? [...generals.order, ANGLER] : [...generals.order.slice(0, echo), ANGLER, ...generals.order.slice(echo)];
  return generals;
}

/**
 * The meta tables with the Samurai Age: roster shape, card arenas, Commander names, War Plans and Lady Angler, arenas,
 * the Road and the War Path region. `r` is the raw table with the age.
 */
export function shogunMeta(m: MetaTables, r: RawContent): MetaTables {
  const medieval = m.rosterShape[SHOGUN_AFTER];
  const rosterShape = { ...m.rosterShape, [SHOGUN]: { ...cloneData(medieval), forts: { ...SHOGUN_FORTS } } } as MetaTables['rosterShape'];
  const cardArena: Record<CardId, number> = { ...m.cardArena };
  const t = SHOGUN_TABLES;
  for (const u of t.units) if (!u.hidden && !u.starter) cardArena[u.id] = NEW_CARD_ARENA[u.rarity];
  for (const x of t.turrets) if (!x.starter) cardArena[x.id] = NEW_CARD_ARENA[x.rarity];
  const names = cloneData(m.names);
  names.commanders[SHOGUN] = { given: [...SHOGUN_COMMANDERS.given], surnames: [...SHOGUN_COMMANDERS.surnames] };
  const generals = shogunGenerals(m.generals, r);
  return { ...m, rosterShape, cardArena, names, generals, arenas: shogunArenas(m.arenas), trophyRoad: shogunRoad(m.trophyRoad), warPath: shogunWarPath(m.warPath) };
}

/**
 * The raw and meta tables with the Samurai Age, as patched copies (inputs never mutated; untouched rows shared). Pass
 * item 15's merged tables, with or without signature drops: the age's cards carry their signatures in their rows.
 */
export function applyShogun(r: RawContent, m: MetaTables): { raw: RawContent; meta: MetaTables } {
  const raw = shogunRaw(r);
  return { raw, meta: shogunMeta(m, raw) };
}
