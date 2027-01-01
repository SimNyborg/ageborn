/**
 * Bot tiers (DESIGN A7.3). Six listed rows (0, I, III, V, VII, X); the tiers in between interpolate.
 *
 * - Numeric columns interpolate linearly between the listed tiers and truncate toward the lower tier's
 *   side for counts (actions, Treasury levels).
 * - Counter depth takes the lower listed tier's value.
 * - Yes/no columns switch on at the listed tier.
 * - No bot reacts faster than 300 ms (snapshot delay floor).
 *
 * Tiers are numbers 0-10 (I = 1, X = 10). Fractional tiers are accepted and resolved to 1/100 tier.
 */
import type { FortKind } from '@/contracts';
import { BP, clamp, msToTicks } from '@/core';

/** "all" in the counter depth column. */
export const COUNTER_DEPTH_ALL = 1000;

/** The resolved A7.3 parameters of one tier. Times are in ticks, money in whole gold. */
export interface TierParams {
  /** The tier the row was resolved for (0-10, may be fractional). */
  tier: number;
  decisionTicks: number;
  snapshotDelayTicks: number;
  /** Chance per decision to make a plausible human error instead of the best action (bp). */
  mistakeBp: number;
  maxActionsPer10s: number;
  /** How many enemies (nearest to the bot's gate first) the counter term looks at; 0 = random pick. */
  counterDepth: number;
  remembersComposition: boolean;
  predictsNextAge: boolean;
  evolveDelayTicks: number;
  /**
   * VII and above evolve only in a safe window: no enemy ground unit can reach 300 lu of the own gate
   * before the Ascension ends (brain.ts). Their evolve delay (2 s at VII, 0.5 s at X) is the reaction time.
   */
  safeWindowEvolve: boolean;
  /** ± lu added to the aim of area powers (A2.9.9: unchanged; strikes use `strikeK`). */
  powerAimErrorLu: number;
  /**
   * The power ROI bar (A2.9.9, replaces the old gold threshold): a cast needs value × 10,000 ÷ effective
   * cost ≥ this, in bp (6,000 at tier 0 to 18,000 at X).
   */
  powerRoiBp: number;
  /** Strike aim (A2.9.9): the bot picks among its best k strike targets (3 at 0-II, 2 at III-VI, 1 from VII). */
  strikeK: number;
  /** Casts its Field slot too (A2.9.9: tiers 0-II use the Home slot only). */
  fieldSlot: boolean;
  /** Keeps its Home power's cost in reserve while the Home slot is ≥ 75% reloaded and an army comes (V+). */
  homeReserve: boolean;
  /** Reads the enemy's rings: the push gate wants 20% more while a scouted enemy Home damage power is ready (V+). */
  readsRings: boolean;
  /** Bait discipline (VII+): no Home cast on covered targets worth < 200 unless the base was just hit. */
  baitDiscipline: boolean;
  /** Bait, then wave (VII+): lure the enemy's Home power with cheap units, then send the banked wave. */
  bait: boolean;
  /** Counter-timing (X): the Home bar rises by 3,000 while the enemy banks, saving it for their wave. */
  counterTiming: boolean;
  /** X: any zone value qualifies when the own base is below 25%. */
  powerAnyWhenLowBase: boolean;
  treasuryMax: number;
  /** Gold the bot lets pile up before it starts training (DESIGN A7.3 "Gold float target"). */
  goldFloat: number;
  /** Hold stance allowed (A7.3 "Hold / turret rebuild"). */
  hold: boolean;
  /** Rebuilds outdated turrets by modernising them (A7.3 "Hold / turret rebuild"). */
  turretRebuild: boolean;
  maxTurrets: number;
  /** Turret paths (queue item 12 prototype): the highest turret rank the tier buys (0-II: I, III-IV: II, V+: III). */
  turretRankMax: number;
  /** VII and up time their ranks: before a gathering enemy wave crosses mid-lane, never while their own wave is out. */
  turretRankTiming: boolean;
  /**
   * Owner feedback 2026-09-28 ("too easy"): the craft of the upper tiers, all fair play on the same
   * observation. Off below tier VI, so tiers 0-V play as A7.3 lists them.
   *
   * - `econPlan`: a Treasury goal is not spent into a push-gate wave, and against a passive foe (no
   *   enemy on the bot's half) a level is bought while it still pays back before the Final Bell.
   * - `waveCommit`: a wave that passed the push gate keeps charging until it has lost half its value
   *   or is worth less than the defence it faces, and a held army goes again only with a 15% margin
   *   over the gate (no charge/hold flapping).
   * - `baseTurrets`: turrets built on spare gold from Bronze on without waiting for pressure.
   */
  econPlan: boolean;
  waveCommit: boolean;
  baseTurrets: number;
  /**
   * Reads a held enemy line (MVP balance pass 2026-10-01, the `flag_ball` row of A18.12): while the
   * enemy Holds, its ground army standing in its own half counts in the push gate's D, so the bot masses
   * to beat the ball (or meets its charge at home) instead of feeding it units one wave at a time.
   */
  readsHeldLine: boolean;
  /**
   * Answers a held long-range ball (SIG-AI job 2, 2026-12-21; GATES' live finding: a Long range and Ranged ball
   * held at the flag beat tier VII 78% in Short War). From tier V, against an enemy army with Long range troops: a
   * held ball is fought early (its D is its plain value; a wave goes at 0.6 of it), a set one is matched by training
   * with no War Council item bought, no bait goes into it, and healers and splash train against it (`balls.ts`).
   * SIG-AI job 3 (2026-12-22) adds the held shield ball, read after a 20 s hold and remembered 2 minutes: waves at
   * parity with a held line, Infantry in the train scores, and one base turret, not two.
   */
  answersBall: boolean;
  /**
   * War Council use (A18.5.8): the first research start, the least time between two starts, and how
   * the pick is made (0-I at random, II-IV by `aiHint`, V and up by counter scoring on the visible army).
   */
  researchFromTicks: number;
  researchGapTicks: number;
  researchMode: 'random' | 'hint' | 'counter';
  /**
   * How the tier uses research timing (A18.5.8 "Uses enemy research"): `none` (0-IV); `own` (V-VI)
   * pushes when its own Troops rank completes; `both` (VII-X) also strikes while the enemy's Troops item
   * is still running and waits out the first seconds after it lands, and times evolves away from it.
   */
  researchTiming: 'none' | 'own' | 'both';
  /** Moves the Hold flag (A18.4.2: tiers 0-II never move it). */
  movesFlag: boolean;
  /** Uses Fall back (A18.4.2: tiers V and up). */
  fallback: boolean;
  /**
   * Punishes a thin army (A18.6, from Normal = tier IV): pushes when its army value is ≥ 1.5× the
   * enemy's, even if the push gate would bank, so "a few soldiers, then evolve" loses.
   */
  punishThin: boolean;
  /**
   * The fort kinds the tier places (A16.14.7): none at 0-I, walls and traps at II-IV, every kind at V-X.
   * A General's preferred kinds join a non-empty list (personalities.ts).
   */
  fortKinds: readonly FortKind[];
  /** VII-X place no fort while banking for a wave: the gold goes to the wave (A16.14.7). */
  fortNoBank: boolean;
  /**
   * The Mint (queue item 42, `mint.ts`): `mint` (III+) adds it to the kinds a bot places (`fortKindsFor`; the live
   * content has no Mint, so the kinds in play are unchanged). `mintRaid` (V+): a standing enemy Mint
   * lowers the push threshold; `mintRaidParity` (VII+): only while the bot's army is at least D.
   */
  mint: boolean;
  mintRaid: boolean;
  mintRaidParity: boolean;
  /**
   * Signatures (DESIGN A18.17.11 "Tiers", docs/signatures/ai-1.md task 5). They act only on drop-1 content (the
   * cards' signature facts and the sim's formation reports), so live play is unchanged at every tier.
   *
   * - `sigCoverFirst` (III+): a banked wave trains its Cover troop before its shooters, and Mama Moss's
   *   walls-and-shooters style applies (F1d item 4).
   * - `sigFormations` (V+): builds formations (formation cards in pairs, Hold to form up before a push, chargers
   *   released onto a clear lane) and breaks them (×1.25 for splash, arcs, Shatter, shoves and divers against an
   *   observed formation). Tiers 0-II never plan one; their troops still form by chance.
   * - `sigLegion` (V+): against a scouted Legion, turrets its shields do not stop and powers on closed legionaries;
   *   pushes behind its own Legion into turrets the shields stop. VII+ also remember a Legion seen before.
   * - `sigWarCry` (VII+): times a push to its own War Cry.
   */
  sigCoverFirst: boolean;
  sigFormations: boolean;
  sigLegion: boolean;
  sigWarCry: boolean;
  /**
   * Signatures drop 2 (DESIGN A18.17.17, docs/signatures/PLAN-2.md 6.6; `signatures2.ts`). They act only on drop-2
   * facts (the cards' drop-2 fields and the sim's `burrowed` report), so live and drop-1 play are unchanged.
   *
   * - `sig2Answers` (III+): an enemy tunneler is a base threat for the turrets and the wanted turret is one that can
   *   hit at the surfacing point; Burn cards against scouted healers (the `vsHeal` hint).
   * - `sig2Plans` (V+): one melee troop at the gate as an enemy tunneler nears it; Tunnel against turtles and forts
   *   (and never wasted off Charge); a marker kept alive behind own Spotting guns; Firing Lines built like walls (the
   *   same card in pairs, Hold to form up); no charge or leap into an enemy Square, guns first against one.
   */
  sig2Answers: boolean;
  sig2Plans: boolean;
  /** DROP2-BOTS: the near-tie band of the train choice (bp); absent: `NEAR_TIE_BP`. Only the AI rules set it. */
  nearTieBp?: number;
  /**
   * Signatures drop 3 (DESIGN A18.17.18 "The AI", docs/signatures/PLAN-3.md 6.5; `sig3.ts`). They act only on drop-3
   * facts (`CardBook.sig3Active`, the cards' drop-3 fields and the sim's drop-3 reports), so live, drop-1 and drop-2
   * play are unchanged.
   *
   * - `sig3Answers` (III+): the Sticky Bomber trains with or after a front; anti-air ×1.25 against a scouted diver and
   *   the EMP Saboteur ×1.25 against an observed hardlight wall in counter scoring; a tagged healer only for an army
   *   it can treat; an unblocked overrunner is a base threat for the turrets.
   * - `sig3Plans` (V+): a planter ×1.5 in a power's value; no Hold to form up under an enemy diver without own
   *   anti-air; Charge for at most 4 s into a switched-off wall; living troops ahead of mechs into a scouted EMP; a
   *   banked wave split in two against a primed diver or Clock Titan or a Moon Whale; a power on enemies its own Sky
   *   Hermit's pulse marked.
   * - `sig3Timing` (VII+): break the hold under a locked bomb; no held ball behind its own hardlight near a scouted EMP
   *   Saboteur; bait a primed Time Stop, EMP or pulse with the cheapest card before the wave.
   */
  sig3Answers: boolean;
  sig3Plans: boolean;
  sig3Timing: boolean;
  /**
   * The First Cut (the Samurai Age, item15-samurai-age.md 4.8; `firstCut.ts`). They act only on the `draw` ability and
   * the sim's `ready` report, so every content without the age is unchanged at every tier.
   *
   * - `cutBait`: bait before the hit. The next big hitter waits for a cheap bait to take the ready cuts. Off at every tier
   *   (the orchestrator's ruling 2 on push 37's review: it helped the player where it fired); the `first-cut-bait`
   *   experiment rule (`rules.ts`) turns it on from tier V. The Hold of a big hitter already on the lane is dropped.
   * - `cutHold` (VII+): Hold while two or more enemy chargers or leapers are scouted, so the own samurai stay ready.
   * - `cutHints` (every tier): a ready enemy Draw troop counts ×1.5 against big hitters in the counter term, and a drop of
   *   a Draw troop is valued at its cut. The `first-cut-off` experiment rule turns these and `cutHold` off (4d's rows).
   */
  cutBait: boolean;
  cutHold: boolean;
  cutHints: boolean;
}

interface Row {
  tier: number;
  decisionMs: number;
  snapshotMs: number;
  mistakeBp: number;
  maxActions: number;
  counterDepth: number;
  evolveDelayMs: number;
  aimErrorLu: number;
  powerRoiBp: number;
  strikeK: number;
  treasuryMax: number;
  goldFloat: number;
  maxTurrets: number;
}

/** DESIGN A7.3, one row per listed tier. Counter depth "all" is COUNTER_DEPTH_ALL. */
const ROWS: readonly Row[] = [
  { tier: 0, decisionMs: 2000, snapshotMs: 1000, mistakeBp: 4500, maxActions: 2, counterDepth: 0, evolveDelayMs: 10000, aimErrorLu: 250, powerRoiBp: 6000, strikeK: 3, treasuryMax: 0, goldFloat: 450, maxTurrets: 1 },
  { tier: 1, decisionMs: 1600, snapshotMs: 900, mistakeBp: 3500, maxActions: 3, counterDepth: 0, evolveDelayMs: 8000, aimErrorLu: 200, powerRoiBp: 8000, strikeK: 3, treasuryMax: 0, goldFloat: 400, maxTurrets: 4 },
  { tier: 3, decisionMs: 1350, snapshotMs: 770, mistakeBp: 2500, maxActions: 5, counterDepth: 1, evolveDelayMs: 5000, aimErrorLu: 140, powerRoiBp: 10000, strikeK: 2, treasuryMax: 1, goldFloat: 250, maxTurrets: 4 },
  { tier: 5, decisionMs: 1100, snapshotMs: 640, mistakeBp: 1600, maxActions: 7, counterDepth: 3, evolveDelayMs: 3000, aimErrorLu: 90, powerRoiBp: 12000, strikeK: 2, treasuryMax: 2, goldFloat: 180, maxTurrets: 4 },
  { tier: 7, decisionMs: 850, snapshotMs: 510, mistakeBp: 900, maxActions: 9, counterDepth: COUNTER_DEPTH_ALL, evolveDelayMs: 2000, aimErrorLu: 50, powerRoiBp: 15000, strikeK: 1, treasuryMax: 3, goldFloat: 120, maxTurrets: 4 },
  { tier: 10, decisionMs: 500, snapshotMs: 300, mistakeBp: 300, maxActions: 12, counterDepth: COUNTER_DEPTH_ALL, evolveDelayMs: 500, aimErrorLu: 20, powerRoiBp: 18000, strikeK: 1, treasuryMax: 3, goldFloat: 80, maxTurrets: 4 },
];

/** Tiers where the yes/no columns switch on (A7.3). */
const HOLD_FROM = 5;
const REMEMBER_FROM = 7;
const SAFE_WINDOW_FROM = 7;
const PREDICT_FROM = 10;
/** A18.4.2: tiers 0-II never move the Hold flag. */
const FLAG_FROM = 3;
/** A18.6: Normal (tier IV) and up punish a thin army. */
const PUNISH_THIN_FROM = 4;
/** Owner feedback 2026-09-28: the upper-tier craft (`econPlan`, `waveCommit`, turrets). */
const CRAFT_FROM = 6;
/** A2.9.9 power columns: Field slot from III; reserve and ring reading from V; bait from VII; counter-timing at X. */
const FIELD_SLOT_FROM = 3;
const POWER_READ_FROM = 5;
const BAIT_FROM = 7;
const COUNTER_TIMING_FROM = 10;
/** A16.14.7 fort columns: walls and traps from II, every kind from V, no fort while banking from VII. */
const FORT_FROM = 2;
const FORT_ALL_FROM = 5;
const FORT_NO_BANK_FROM = 7;
/** Queue item 42: the Mint from III, raids on an enemy Mint from V, with parity from VII. */
const MINT_FROM = 3;
const MINT_RAID_FROM = 5;
const MINT_RAID_PARITY_FROM = 7;
/** A18.17.11 signature columns: Cover first from III; formations and the Legion answers from V; War Cry timing from VII. */
const SIG_COVER_FROM = 3;
const SIG_FORMATIONS_FROM = 5;
/** The First Cut's rules (item 15 4.8): bait before the hit from tier V (only under `first-cut-bait`), Hold against scouted chargers from tier VII. */
export const CUT_BAIT_FROM = 5;
const CUT_HOLD_FROM = 7;
const SIG_WAR_CRY_FROM = 7;
/** Drop-2 signature columns (PLAN-2 6.6): answers from III, plans from V (drop 1's Cover-first and formation tiers). */
const SIG2_ANSWERS_FROM = 3;
const SIG2_PLANS_FROM = 5;
/** Drop-3 signature columns (PLAN-3 6.5, A18.17.18's tier table): answers from III, plans from V, timing from VII. */
const SIG3_ANSWERS_FROM = 3;
const SIG3_PLANS_FROM = 5;
const SIG3_TIMING_FROM = 7;
const FORT_BASIC: readonly FortKind[] = ['wall', 'trap'];
const FORT_ALL: readonly FortKind[] = ['wall', 'tower', 'camp', 'trap'];
/** "No bot reacts faster than 300 ms" (A7.3). */
const MIN_REACTION_MS = 300;

/** The tier's position in 1/100 tier, clamped to 0-10. */
function centiTier(tier: number): number {
  const t = Number.isFinite(tier) ? Math.round(tier * 100) : 0;
  return clamp(t, 0, 1000);
}

/** Linear interpolation of an integer column between rows a and b at `t` (1/100 tier), truncated. */
function lerp(a: number, b: number, t: number, ta: number, tb: number): number {
  if (tb === ta) return a;
  return a + Math.trunc(((b - a) * (t - ta)) / (tb - ta));
}

/** Resolves the A7.3 parameters for a tier (0-10). */
export function tierParams(tier: number): TierParams {
  const t = centiTier(tier);
  let lo = ROWS[0] as Row;
  let hi = lo;
  for (const r of ROWS) {
    if (r.tier * 100 <= t) lo = r;
  }
  hi = ROWS.find((r) => r.tier * 100 >= t) ?? lo;
  const ta = lo.tier * 100;
  const tb = hi.tier * 100;
  const num = (k: keyof Omit<Row, 'tier' | 'counterDepth' | 'maxTurrets'>): number => lerp(lo[k], hi[k], t, ta, tb);
  // A2.9.9: k interpolates and rounds down (a lower k is the sharper aim, so "down" favours the lower tier).
  const strikeK = Math.max(1, Math.floor(lerp(lo.strikeK * 100, hi.strikeK * 100, t, ta, tb) / 100));
  const snapshotMs = Math.max(MIN_REACTION_MS, num('snapshotMs'));
  const snapshotDelayTicks = msToTicks(snapshotMs);
  // The decision interval always exceeds the snapshot delay in A7.3; keep that true after rounding, so
  // every earlier command of the bot is visible when it decides again.
  const decisionTicks = Math.max(snapshotDelayTicks + 1, msToTicks(num('decisionMs')));
  return {
    tier: t / 100,
    decisionTicks,
    snapshotDelayTicks,
    mistakeBp: clamp(num('mistakeBp'), 0, BP),
    maxActionsPer10s: Math.max(1, num('maxActions')),
    counterDepth: lo.counterDepth,
    remembersComposition: t >= REMEMBER_FROM * 100,
    predictsNextAge: t >= PREDICT_FROM * 100,
    evolveDelayTicks: msToTicks(num('evolveDelayMs')),
    safeWindowEvolve: t >= SAFE_WINDOW_FROM * 100,
    powerAimErrorLu: num('aimErrorLu'),
    powerRoiBp: num('powerRoiBp'),
    strikeK,
    fieldSlot: t >= FIELD_SLOT_FROM * 100,
    homeReserve: t >= POWER_READ_FROM * 100,
    readsRings: t >= POWER_READ_FROM * 100,
    baitDiscipline: t >= BAIT_FROM * 100,
    bait: t >= BAIT_FROM * 100,
    counterTiming: t >= COUNTER_TIMING_FROM * 100,
    powerAnyWhenLowBase: t >= PREDICT_FROM * 100,
    treasuryMax: num('treasuryMax'),
    goldFloat: num('goldFloat'),
    hold: t >= HOLD_FROM * 100,
    turretRebuild: t >= HOLD_FROM * 100,
    maxTurrets: lo.maxTurrets,
    turretRankMax: t < 300 ? 1 : t < 500 ? 2 : 3,
    turretRankTiming: t >= 700,
    econPlan: t >= CRAFT_FROM * 100,
    waveCommit: t >= CRAFT_FROM * 100,
    baseTurrets: t >= 800 ? 2 : t >= CRAFT_FROM * 100 ? 1 : 0,
    readsHeldLine: t >= CRAFT_FROM * 100,
    answersBall: t >= HOLD_FROM * 100,
    // A18.5.8 tier columns: first research after 1:30 (0-I), 1:00 (II-IV), 0:45 (V-VI), 0:30 (VII-X)
    researchFromTicks: msToTicks(t < 200 ? 90000 : t < 500 ? 60000 : t < 700 ? 45000 : 30000),
    researchGapTicks: msToTicks(t < 200 ? 90000 : t < 500 ? 65000 : t < 700 ? 50000 : 45000),
    researchMode: t < 200 ? 'random' : t < 500 ? 'hint' : 'counter',
    researchTiming: t < 500 ? 'none' : t < 700 ? 'own' : 'both',
    movesFlag: t >= FLAG_FROM * 100,
    fallback: t >= HOLD_FROM * 100,
    punishThin: t >= PUNISH_THIN_FROM * 100,
    fortKinds: t >= FORT_ALL_FROM * 100 ? FORT_ALL : t >= FORT_FROM * 100 ? FORT_BASIC : [],
    mint: t >= MINT_FROM * 100,
    fortNoBank: t >= FORT_NO_BANK_FROM * 100,
    mintRaid: t >= MINT_RAID_FROM * 100,
    mintRaidParity: t >= MINT_RAID_PARITY_FROM * 100,
    sigCoverFirst: t >= SIG_COVER_FROM * 100,
    sigFormations: t >= SIG_FORMATIONS_FROM * 100,
    sigLegion: t >= SIG_FORMATIONS_FROM * 100,
    sigWarCry: t >= SIG_WAR_CRY_FROM * 100,
    sig2Answers: t >= SIG2_ANSWERS_FROM * 100,
    sig2Plans: t >= SIG2_PLANS_FROM * 100,
    sig3Answers: t >= SIG3_ANSWERS_FROM * 100,
    sig3Plans: t >= SIG3_PLANS_FROM * 100,
    sig3Timing: t >= SIG3_TIMING_FROM * 100,
    cutBait: false,
    cutHold: t >= CUT_HOLD_FROM * 100,
    cutHints: true,
  };
}

/**
 * Item 58 change 3 step 4a (phase B), the lead's decision 4 (docs/design-history/item58-board-decisions.md): tier VIII
 * builds one base turret, not two (its second measured −6.6 points against itself without it). Off in the game: only the
 * `step-4a` experiment rule (`rules.ts`) applies it, until step 4a ships. Tiers IX and X keep their second turret.
 */
export function step4aTier(base: TierParams): TierParams {
  const t: TierParams = { ...base };
  if (t.tier >= 8 && t.tier < 9) t.baseTurrets = Math.min(t.baseTurrets, 1);
  return t;
}

/**
 * A counter depth drawn per decision (item 58 step 4a): `hi` with chance `hiBp`, else `lo`. A fixed depth has
 * `hiBp` 0 and `lo` = `hi`.
 */
export interface CounterSpan {
  lo: number;
  hi: number;
  hiBp: number;
}

/**
 * Item 58 change 3 step 4a (phase B, behind `DEPTH_B_LIVE`): the counter depth per whole tier, spread over the paired
 * tiers. Today a tier takes the lower listed row's depth, so the even tiers add nothing (II = I = random pick, IV = III,
 * VI = V); the A/B found counter depth to be the one lever that splits a pair. The odd pairs (III over II, V over IV)
 * are wide from the tiers' other numbers (77% and 74% at 800 a pair), so tiers II and IV take the depth of the tier
 * above them, which lifts the even pairs into the band and narrows the odd ones; tier VI draws between 5 and all, as
 * VII over V spans only 57.5%. No tier's depth falls. Data; measured in `docs/reports/cloud-depth-b.md` (step 4a).
 */
export const STEP_4A_COUNTER: readonly CounterSpan[] = [
  { lo: 0, hi: 0, hiBp: 0 },
  { lo: 0, hi: 0, hiBp: 0 },
  { lo: 0, hi: 1, hiBp: 5000 },
  { lo: 1, hi: 1, hiBp: 0 },
  { lo: 3, hi: 3, hiBp: 0 },
  { lo: 3, hi: 3, hiBp: 0 },
  { lo: 5, hi: COUNTER_DEPTH_ALL, hiBp: 5000 },
  { lo: COUNTER_DEPTH_ALL, hi: COUNTER_DEPTH_ALL, hiBp: 0 },
  { lo: COUNTER_DEPTH_ALL, hi: COUNTER_DEPTH_ALL, hiBp: 0 },
  { lo: COUNTER_DEPTH_ALL, hi: COUNTER_DEPTH_ALL, hiBp: 0 },
  { lo: COUNTER_DEPTH_ALL, hi: COUNTER_DEPTH_ALL, hiBp: 0 },
];

/**
 * Arena 1's step 4a (the AI rule `depth-b-a1`): the tiers below this one keep today's counter depth, 0. Tier II at
 * step 4a's depth took the new player from 61% to 43% against it (SK9b, `docs/reports/cloud-depth-b.md`); from Arena 2
 * the counter floor gives those tiers counters anyway.
 */
export const STEP_4A_ARENA1_FROM_TIER = 3;

/** Step 4a's counter depth span of a tier (whole tiers; a fractional tier takes its whole part); `arena1`: Arena 1's. */
export function step4aCounterSpan(tier: number, arena1 = false): CounterSpan {
  const t = clamp(Math.trunc(Number.isFinite(tier) ? tier : 0), 0, 10);
  if (arena1 && t < STEP_4A_ARENA1_FROM_TIER) return { lo: 0, hi: 0, hiBp: 0 };
  return STEP_4A_COUNTER[t] ?? { lo: 0, hi: 0, hiBp: 0 };
}

/**
 * The whole of step 4a on a tier row (the AI rule `depth-b`, and the game once `DEPTH_B_LIVE` is on): tier VIII's one
 * base turret ({@link step4aTier}) and the spread counter depth. A span that draws per decision starts at its `lo`; the
 * controller draws each decision's depth.
 */
export function depthBTier(base: TierParams, arena1 = false): TierParams {
  const t = step4aTier(base);
  t.counterDepth = step4aCounterSpan(t.tier, arena1).lo;
  return t;
}

/** Roman numeral label for a tier (0 stays "0"), for dev pages and logs. */
export function tierLabel(tier: number): string {
  const t = Math.trunc(clamp(tier, 0, 10));
  return ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][t] ?? String(t);
}
