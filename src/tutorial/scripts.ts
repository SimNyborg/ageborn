/**
 * Onboarding scripts (DESIGN A8, A3 unlock order, A2.11): the data the tutorial director, Old
 * Grogg's scripted brain and the dev autopilot run on. Rules live in `director.ts`, `hints.ts`,
 * `grogg.ts` and `autopilot.ts`; everything tunable is here.
 *
 * Ticks are 50 ms (B3). The beats of match 1 were retimed from a scripted run of the real sim
 * (`test/retime.test.ts` replays it and pins the measured ticks in `MATCH1_TIMING`), as A8 asks.
 * On-screen text is at most 8 words (A8; a test counts the EN strings).
 *
 * Layering (B2): `tutorial` may import contracts, core and i18n only, so content arrives as a
 * `CompiledContent` argument and card ids here are plain data.
 */
import type { AgeId, CardId, CompiledContent, Loadout, Side, SimEvent, StanceMode, TrainingEvent } from '@/contracts';

/** 20 ticks per second (B3). */
export const TICKS_PER_SEC = 20;
export const sec = (s: number): number => Math.round(s * TICKS_PER_SEC);

/** HUD elements a prompt can point at. Mount targets name the mount index. */
export type PromptTarget =
  | 'card0'
  | 'card1'
  | 'card2'
  | 'card3'
  | 'card4'
  | 'card5'
  | 'card6'
  | 'gold'
  | 'mount0'
  | 'mount1'
  | 'mountBuy'
  | 'evolve'
  | 'power'
  | 'stance'
  /** The Charge button of the stance control (MVP fix 2026-10-01: never the middle Hold button). */
  | 'stanceCharge'
  /** The stance control's Hold button (the turret hint's "hold, then push together"). */
  | 'stanceHold'
  /** The War Council button right of the gold; while its sheet is open, the Economy income pick. */
  | 'council'
  | 'lastStand'
  /** The minimap strip under the clock (A17.5). */
  | 'minimap';

/** When a beat may show (evaluated every tick once the previous beat is over, if sequential). */
export type BeatTrigger =
  | { k: 'start' }
  | { k: 'atTick'; tick: number }
  /** The player's side killed an enemy unit (latched). */
  | { k: 'firstKill' }
  | { k: 'evolveReady' }
  /** The player's Age Power is fully charged. */
  | { k: 'powerReady' }
  | { k: 'ageUp'; age: AgeId }
  /**
   * The next Economy income research is affordable (from `afterTick`), or `latestTick` has come whether it is or not
   * (R7 flows review, finding 2: a beginner who keeps spending never banked its price, and the beat came at 6:14).
   * Shown unaffordable, the beat ends after `poorTicks` unless the player followed it to the pick (`follow`): then its
   * own timeout applies and the bubble says `pickTextKey` (R6 leftovers review, findings 2 and 3).
   */
  | { k: 'treasuryAffordable'; afterTick: number; latestTick?: number; poorTicks?: number; pickTextKey?: string }
  /** A second mount is affordable and every owned mount is built on. */
  | { k: 'mountAffordable'; minAgeIndex: number }
  | { k: 'lastStandArmed' }
  /**
   * An enemy Heavy-group unit is alive on the lane within `viewLu` of the player's front (the follow
   * camera frames the front, A17.4), so the prompt shows while the Heavy is on screen.
   */
  | { k: 'foeHeavy'; viewLu: number }
  /**
   * The player's stance has not been Charge for this long (MVP fix 2026-10-01: match 1 has no clock,
   * so an army parked on Hold or Fall back would stall the training match forever). `calm`: only while the base has
   * half its health or more and Last Stand is not armed (match 2: below that, Hold and Back are right).
   */
  | { k: 'offCharge'; ticks: number; calm?: boolean };

/** What ends a shown beat. */
export type BeatDone =
  /** A sim event of the player's side (for example `turretBuildStart`, `ascendStart`, `powerTelegraph`). */
  | { k: 'event'; e: SimEvent['e'] }
  /** The player trained the card in this tray slot. */
  | { k: 'trained'; slot: number }
  /** A unit of the card in this tray slot spawned on the lane (queued is not enough). */
  | { k: 'spawned'; slot: number }
  /** Shown for a fixed time. */
  | { k: 'shownFor'; ticks: number }
  /** The player's stance is this one. */
  | { k: 'stance'; stance: StanceMode };

export interface Beat {
  id: string;
  /** i18n key in `tutorial.en.json`; null = a silent beat (logged only). */
  textKey: string | null;
  target: PromptTarget | null;
  /** An animated hand demonstrating a drag (A8 Arrow Storm). */
  hand?: 'powerDrag';
  trigger: BeatTrigger;
  done: BeatDone;
  /** A shown beat retires after this long even if not done (logged as a drop-off). */
  timeoutTicks?: number;
  /**
   * The beat only makes sense in this age of the player (its text names a card of that age). If the
   * player leaves the age before the beat is over, it is skipped.
   */
  onlyInAge?: number;
  /**
   * Shows as soon as its trigger holds, even while an earlier beat of a sequential script still
   * waits for the player (audit: "Evolve!" must never hide behind a stuck turret step).
   */
  jumpQueue?: boolean;
  /**
   * Once done, the beat waits for its trigger again (a guard such as the match 1 stall prompt). Put
   * re-arming beats last in a sequential script, so they never hold up a later beat.
   */
  rearm?: boolean;
  /** A re-arming beat is over once it has been shown this many times (default: no limit). */
  maxShows?: number;
}

/** Old Grogg's scripted sends (A7.4, A8): train commands through the normal command API (B10). */
export interface GroggSend {
  /** Tick the train command is issued. */
  tick: number;
  /** Grogg's tray slot: 0 = Training Dummy, 1 = Tuskback. */
  slot: 0 | 1 | 2 | 3 | 4;
}

export interface GroggScript {
  sends: GroggSend[];
  /** Grogg skips a send while this many of his units are alive, so an idle player is not swamped. */
  maxAlive: number;
}

export interface MatchScript {
  id: 'match1' | 'match2';
  /** Beats show one after another, in order (A8, C5 #2). */
  sequential: boolean;
  beats: Beat[];
}

// ---------------------------------------------------------------------------------------------
// Match 1: Tutorial format vs Old Grogg (A8 0:00-3:00)
// ---------------------------------------------------------------------------------------------

/** Tray slots of the starter loadout: infantry, ranged, heavy, Anti-heavy (A3), support. */
export const SLOT = { infantry: 0, ranged: 1, heavy: 2, antiHeavy: 3 } as const;

/** The seed of match 1: fixed, so every new player gets the retimed match. */
export const MATCH1_SEED = 1;

/** Grogg's plan slots (content `generals.grogg`): 0 Training Dummy, 1 Tuskback. */
const DUMMY = 0 as const;
const TUSKBACK = 1 as const;

/**
 * Retimed from the scripted run (A8 targets in brackets). With the Tutorial thresholds (610 / 580 /
 * 390 / 900 XP since the A18.3.2 XP sources; 680 / 690 / 520 / 700 before) and Grogg's base at 90% (content, `docs/requests/wp1-tutorial-pacing.md`) the match
 * follows the A8 draft: Medieval at ~0:57, Gunpowder ~1:24, Modern ~1:43, Future ~2:06 and Grogg
 * falls at ~2:10 (A17's longer lane with faster walking and the three-wide front end it about 35 s
 * before A8's 3:00, and base HP 8,000 × P, MVP balance pass 2026-10-01, another 14 s). Grogg sends three dummies before his Tuskback,
 * so the four Stone lessons (Bonker, first kill, Pebbler, Rock Thrower) come before the first evolve.
 */
function groggSends(): GroggSend[] {
  const sends: GroggSend[] = [
    // Meets the first Bonker for the first kill at ~0:15 [0:17].
    { tick: sec(2), slot: DUMMY },
    { tick: sec(12), slot: DUMMY },
    { tick: sec(22), slot: DUMMY },
    // The Tuskback trains for 4 s and walks on at ~0:37 [0:40].
    { tick: sec(33), slot: TUSKBACK },
    // A second Tuskback walks on at ~0:59, as the player's Spear Hunter (trained at ~0:40) reaches
    // Grogg's gate: the first one fights the Bonkers camped there and falls before any Spear Hunter
    // can walk the lane, so this one is the Heavy the Spear Hunter is seen to beat (review 2026-09-30).
    { tick: sec(55), slot: TUSKBACK },
  ];
  for (let t = sec(42); t <= sec(600); t += sec(8)) sends.push({ tick: t, slot: DUMMY });
  sends.sort((a, b) => a.tick - b.tick);
  return sends;
}

export const GROGG_SCRIPT: GroggScript = { sends: groggSends(), maxAlive: 3 };

/** Grogg's gold comes from the script, so his sends never depend on his economy (one tick ahead). */
function groggGrants(content: CompiledContent, groggUnits: readonly (CardId | null)[]): TrainingEvent[] {
  return GROGG_SCRIPT.sends.map((s) => {
    const card = groggUnits[s.slot];
    const cost = card ? (content.units[card]?.cost ?? 0) : 0;
    return { tick: Math.max(1, s.tick - 1), side: 1 as Side, grantGold: cost };
  });
}

/**
 * The Pebbler slides in at 0:24 [0:20], after "Kills earn gold" (the first kill lands at ~0:18 on the
 * 2,000 lu lane and its beat stays 5 s; an earlier unlock let a quick player train the Pebbler before
 * its beat could show).
 */
export const MATCH1_PEBBLER_TICK = sec(24);
/** 150 gold for the Rock Thrower when Grogg's Tuskback walks on, 0:38 [0:40]. */
export const MATCH1_TURRET_GRANT_TICK = sec(38);
export const MATCH1_TURRET_GRANT = 150;
/**
 * The Anti-heavy beat (A8, owner feedback 2026-09-29): as Grogg's Tuskback walks on (~0:37), the
 * Spear Hunter card slides in with its "Beats Heavy" chip and the script grants its price, so the
 * prompt (after the Rock Thrower beat, while the Tuskback is in view) can always be followed at once.
 * Review 2026-09-30: without the gold the prompt showed with 7 gold and timed out before the card was
 * affordable, and the Tuskback died before the queued Spear Hunter walked on.
 */
export const MATCH1_SPEAR_TICK = sec(37);
/** The Spear Hunter's price, granted with its unlock. */
export const MATCH1_SPEAR_GOLD = 100;
/** How close to the player's front Grogg's Heavy must be for the prompt (the follow camera's frame). */
export const MATCH1_HEAVY_VIEW_LU = 500;
/**
 * Grogg's card levels in match 1 (the rest stay at level 1): his one Tuskback is a level-10 veteran
 * (+45% HP and damage, A5.1), so it holds against the Bonkers camping at his gate until the player's
 * Spear Hunter walks up to it, and the extra 100 gold does not topple Grogg before the Future beat.
 */
export const MATCH1_GROGG_LEVELS: Readonly<Record<CardId, number>> = { tuskback: 10 };
/**
 * Arrow Storm is charged at 1:04 [1:20], about 9 s into Medieval. The natural charge (50 s, halved
 * on evolve) would only finish just before Gunpowder, so the script fills it.
 */
export const MATCH1_POWER_TICK = sec(64);
/**
 * Gold the match 1 script grants with the Arrow Storm beat: its price, so the beat is free (A2.9.10).
 * MVP balance pass: Arrow Storm costs 125 (was 100); a test pins this to the content price.
 */
export const MATCH1_POWER_GOLD = 125;

/** Match 1 prompts Charge after this long off Charge (the stall guard). */
export const MATCH1_STALL_TICKS = sec(10);

/** "Kills earn gold" stays this long: long enough to read and to watch the coins land. */
export const KILLS_EARN_GOLD_TICKS = sec(5);

/**
 * The training script of match 1 (B15 `TrainingEvent`): the Pebbler unlock, the turret gold and
 * Grogg's gold. Sorted by tick.
 */
export function match1TrainingScript(content: CompiledContent, groggUnits: readonly (CardId | null)[]): TrainingEvent[] {
  const events: TrainingEvent[] = [
    { tick: MATCH1_PEBBLER_TICK, side: 0, unlockSlot: SLOT.ranged },
    { tick: MATCH1_TURRET_GRANT_TICK, side: 0, grantGold: MATCH1_TURRET_GRANT },
    // A8 ~0:37: the Spear Hunter slides in (the Anti-heavy beat), with its price.
    { tick: MATCH1_SPEAR_TICK, side: 0, unlockSlot: SLOT.antiHeavy, grantGold: MATCH1_SPEAR_GOLD },
    // A2.9.10 match 1: the Arrow Storm beat; the script grants its price and readies the Home slot at once.
    { tick: MATCH1_POWER_TICK, side: 0, grantGold: MATCH1_POWER_GOLD, setPowerPpm: { slot: 'home', ppm: 1_000_000 } },
    ...groggGrants(content, groggUnits),
  ];
  return events.sort((a, b) => a.tick - b.tick || a.side - b.side);
}

/** Tray slots per age in match 1 (A3 "Match 1 uses scripted trays", A8). */
export const MATCH1_TRAYS: Partial<Record<AgeId, number[]>> = {
  stone: [SLOT.infantry],
  medieval: [SLOT.infantry, SLOT.ranged],
  gunpowder: [SLOT.infantry, SLOT.ranged],
  modern: [SLOT.infantry, SLOT.ranged],
  future: [SLOT.infantry, SLOT.ranged],
};

/**
 * The match the stance control first appears in (item 61 P1; the owner chose 2 on 2027-01-02): 1 keeps today's match 1 with
 * the stance (owner feedback 2026-09-28: "the stance is there from match 1"); 2 makes match 1 a pure Charge war (the
 * sim starts every side on Charge) and moves the stance hint and the stall guard to match 2.
 *
 * Setting it to 2 is a one-line flip: the tests read this value or test both (SWITCH-READY), and match 2's stance hint
 * says match 1's voiced line (`tutorial.m1.stance`), so no narrator line needs rendering. Two e2e specs
 * (`tests/e2e/onboarding.spec.ts`, `simple-hud.spec.ts`) read `STAGES.stanceFromMatch` too.
 */
export const STANCE_FROM_MATCH: 1 | 2 = 2;

/** Match 1's beats; the stance beats ride along only when the stance is there from match 1. */
export function match1Script(stanceFrom: number = STANCE_FROM_MATCH): MatchScript {
  const stance = stanceFrom <= 1;
  return {
    id: 'match1',
    sequential: true,
    beats: MATCH1_BEATS.filter((b) => stance || (b.id !== 'm1.stance' && b.id !== 'm1.charge')),
  };
}

const MATCH1_BEATS: readonly Beat[] = [
    { id: 'm1.sendBonker', textKey: 'tutorial.m1.sendBonker', target: 'card0', trigger: { k: 'start' }, done: { k: 'trained', slot: SLOT.infantry }, timeoutTicks: sec(30) },
    { id: 'm1.killsEarnGold', textKey: 'tutorial.m1.killsEarnGold', target: 'gold', trigger: { k: 'firstKill' }, done: { k: 'shownFor', ticks: KILLS_EARN_GOLD_TICKS } },
    // An action prompt: it asks for the Pebbler and stays until one is trained (or Stone is over).
    { id: 'm1.pebbler', textKey: 'tutorial.m1.pebbler', target: 'card1', trigger: { k: 'atTick', tick: MATCH1_PEBBLER_TICK }, done: { k: 'trained', slot: SLOT.ranged }, timeoutTicks: sec(30), onlyInAge: 0 },
    { id: 'm1.buildTurret', textKey: 'tutorial.m1.buildTurret', target: 'mount0', trigger: { k: 'atTick', tick: MATCH1_TURRET_GRANT_TICK }, done: { k: 'event', e: 'turretBuildStart' }, timeoutTicks: sec(30), onlyInAge: 0 },
    // ~0:39: "Spear Hunters beat Heavies" (the Anti-heavy class, A2.6): shows while Grogg's Tuskback is
    // in view and ends when the Spear Hunter walks on (not when it is queued).
    { id: 'm1.spearHunter', textKey: 'tutorial.m1.spearHunter', target: 'card3', trigger: { k: 'foeHeavy', viewLu: MATCH1_HEAVY_VIEW_LU }, done: { k: 'spawned', slot: SLOT.antiHeavy }, timeoutTicks: sec(20), onlyInAge: 0 },
    { id: 'm1.evolve', textKey: 'tutorial.m1.evolve', target: 'evolve', trigger: { k: 'evolveReady' }, done: { k: 'event', e: 'ascendStart' }, timeoutTicks: sec(30), onlyInAge: 0, jumpQueue: true },
    // ~0:55: the Ascension show speaks for itself.
    { id: 'm1.ascension', textKey: null, target: null, trigger: { k: 'ageUp', age: 'medieval' }, done: { k: 'shownFor', ticks: 1 } },
    { id: 'm1.arrowStorm', textKey: 'tutorial.m1.arrowStorm', target: 'power', hand: 'powerDrag', trigger: { k: 'powerReady' }, done: { k: 'event', e: 'powerTelegraph' }, timeoutTicks: sec(20), onlyInAge: 1 },
    // Owner feedback 2026-09-28: the stance is there from match 1, with this one hint in Gunpowder
    // (~1:33, a calm stretch after Arrow Storm). It points at Charge for 6 s and never waits for a
    // tap, so a player who ignores it is not held up (the retimed run never taps it). MVP fix
    // 2026-10-01: it pointed at the whole control, so the hand sat on Hold and players who tapped
    // where it pointed parked their army for good.
    { id: 'm1.stance', textKey: 'tutorial.m1.stance', target: 'stanceCharge', trigger: { k: 'ageUp', age: 'gunpowder' }, done: { k: 'shownFor', ticks: sec(6) } },
    { id: 'm1.modern', textKey: null, target: null, trigger: { k: 'ageUp', age: 'modern' }, done: { k: 'shownFor', ticks: 1 } },
    { id: 'm1.future', textKey: 'tutorial.m1.future', target: null, trigger: { k: 'ageUp', age: 'future' }, done: { k: 'shownFor', ticks: sec(3) } },
    // The stall guard (MVP fix 2026-10-01): match 1 has no clock, so whenever the army has not been on
    // Charge for 10 s the hand points at Charge until the player taps it. It re-arms after each Charge.
    { id: 'm1.charge', textKey: 'tutorial.m1.charge', target: 'stanceCharge', trigger: { k: 'offCharge', ticks: MATCH1_STALL_TICKS }, done: { k: 'stance', stance: 'charge' }, jumpQueue: true, rearm: true },
];

export const MATCH1: MatchScript = match1Script();

/**
 * Measured beat times of match 1 in ticks, from the scripted run (`test/retime.test.ts`: the
 * autopilot taps every 1.5 s from 0:02.5 and follows each prompt, as a quick new player would).
 * The A8 draft times are in brackets; the order of the beats is the A8 order.
 */
export const MATCH1_TIMING = {
  firstKill: 366, // 0:18.3 [0:17]
  evolveReady: 1048, // 0:52.4 [0:50]
  medieval: 1131, // 0:56.6 [0:55]
  arrowStormReady: 1280, // 1:04.0 [1:20]
  gunpowder: 1671, // 1:23.6 [1:30]; the Spear Hunter's 100 gold (review 2026-09-30) speeds the middle ages; base HP 8,000 × P (MVP balance pass) pays base-damage XP sooner
  modern: 2061, // 1:43.1 [2:00]
  future: 2511, // 2:05.6 [2:35]; the Spear Hunter beat (owner feedback 2026-09-29, review 2026-09-30); MVP balance pass: 2:19.1 before base HP 8,000 × P
  groggFalls: 2600, // 2:10.0 [3:00]; 2:24.3 before the MVP balance pass (base HP 8,000 × P); the 2,000 lu lane and three-wide front (SIM 2.0.0) end it sooner; A18 XP (SIM 3.0.0); the Spear Hunter beat; his level-10 Tuskbacks keep it 4-6 s after Future
} as const;

/**
 * The same run's beat times once signature drop 1 is live (R4-PREP, measured 2027-01-01; the orchestrator accepted them,
 * match 1's numbers unchanged): the opening holds, the middle ages stretch, and Grogg falls at 2:22.1. The retiming test
 * reads the table of the live drop.
 */
export const MATCH1_TIMING_DROP1: { readonly [K in keyof typeof MATCH1_TIMING]: number } = {
  firstKill: 379, // 0:19.0
  evolveReady: 1111, // 0:55.6
  medieval: 1191, // 0:59.6
  arrowStormReady: 1280, // 1:04.0
  gunpowder: 1851, // 1:32.6
  modern: 2271, // 1:53.6
  future: 2751, // 2:17.6
  groggFalls: 2842, // 2:22.1
};

/** How far a replayed beat may drift from `MATCH1_TIMING` before the retiming test fails. */
export const MATCH1_TIMING_TOLERANCE = sec(3);

// ---------------------------------------------------------------------------------------------
// Match 2 (Short War vs Pip, tier 0), with the manual Last Stand (owner feedback 2026-09-28)
// ---------------------------------------------------------------------------------------------

/**
 * The stance beats of match 2 when the stance first appears there (`STANCE_FROM_MATCH` 2): match 1's hint, at 0:30
 * (a calm moment after the scroll beat, before a Short War's first age-up), and match 1's stall guard.
 */
export const MATCH2_STANCE_TICK = sec(30);
/** The latest the Economy beat waits for its price to be banked (R7 flows review, finding 2). */
export const MATCH2_TREASURY_LATEST = sec(75);
const MATCH2_STANCE_BEATS: readonly Beat[] = [
  // the ring frames the whole control, since the line names two of its choices and Charge is already the one chosen
  // (review round 1, nit 6; the stall guard below still points at Charge, never Hold alone: MVP fix 2026-10-01). It
  // says match 1's line, so the narrator reuses that line's voice files and nothing needs rendering for the flip
  // (docs/feedback/item61-p1.md round 2), as the stall guard reuses `tutorial.m1.charge`.
  { id: 'm2.stance', textKey: 'tutorial.m1.stance', target: 'stance', trigger: { k: 'atTick', tick: MATCH2_STANCE_TICK }, done: { k: 'shownFor', ticks: sec(6) } },
  // Unlike match 1's guard (R11 delta review, two rounds) it waits its turn, lets go after 8 s, shows once in the match
  // and never at a low base: a Short War has a clock, Hold is right when the base is low, a player who gathers and then
  // charges goes off Charge all match, and a guard that never ended hid every later lesson, Last Stand's too.
  { id: 'm2.charge', textKey: 'tutorial.m1.charge', target: 'stanceCharge', trigger: { k: 'offCharge', ticks: MATCH1_STALL_TICKS, calm: true }, done: { k: 'stance', stance: 'charge' }, timeoutTicks: sec(8), rearm: true, maxShows: 1 },
];

/** Match 2's beats, with the stance beats when the stance first appears in match 2. */
export function match2Script(stanceFrom: number = STANCE_FROM_MATCH): MatchScript {
  return { id: 'match2', sequential: false, beats: stanceFrom === 2 ? [...MATCH2_BEATS, ...MATCH2_STANCE_BEATS] : [...MATCH2_BEATS] };
}

const MATCH2_BEATS: readonly Beat[] = [
    // A17.6: the long lane scrolls. The first real battle shows how to look around once the armies are out.
    { id: 'm2.scroll', textKey: 'tutorial.m2.scroll', target: 'minimap', trigger: { k: 'atTick', tick: sec(20) }, done: { k: 'shownFor', ticks: sec(5) } },
    // "Stone teaches Treasury" (A8), now the War Council's Economy track (A18.5.4). The ring follows the
    // player (MVP fix 2026-10-01: it stayed on the gold): the Council button, then the Economy track,
    // then the first income pick, then "tap again". The beat ends when research starts. It shows by 1:15 at the
    // latest (R7 flows review, finding 2); a player who cannot pay yet and does not follow it is let go after 12 s; one who
    // follows it to the pick gets the pick's own line and the full 30 s.
    { id: 'm2.treasury', textKey: 'tutorial.m2.treasury', target: 'council', trigger: { k: 'treasuryAffordable', afterTick: sec(15), latestTick: MATCH2_TREASURY_LATEST, poorTicks: sec(12), pickTextKey: 'tutorial.m2.treasuryPick' }, done: { k: 'event', e: 'researchStarted' }, timeoutTicks: sec(30) },
    // "Medieval teaches the second mount" (A8).
    { id: 'm2.secondMount', textKey: 'tutorial.m2.secondMount', target: 'mountBuy', trigger: { k: 'mountAffordable', minAgeIndex: 1 }, done: { k: 'event', e: 'mountBought' }, timeoutTicks: sec(12) },
    // The manual Last Stand button arrives in match 2 (was match 5), shown when it is first armed.
    { id: 'm2.lastStand', textKey: 'tutorial.m2.lastStand', target: 'lastStand', trigger: { k: 'lastStandArmed' }, done: { k: 'event', e: 'lastStandCharge' }, timeoutTicks: sec(8) },
];

export const MATCH2: MatchScript = match2Script();

/**
 * Staged unlocks by match number (A3 "Unlock order", A2.11, A8). Match n is the n-th match of the
 * profile (1 = the tutorial), i.e. `save.matchesPlayed + 1` before it starts.
 */
export const STAGES = {
  /** Match 2 onwards uses the full starter plan (match 1 uses scripted trays). */
  fullTrayFromMatch: 2,
  /**
   * Owner feedback 2026-09-28: Home, the War Plan screen, Customize and Skirmish open right after
   * match 1 (A8 had "after match 3").
   */
  warPlanAfterMatch: 1,
  skirmishAfterMatch: 1,
  /** The stance control's first match (`STANCE_FROM_MATCH`: 2 since the owner's choice of 2027-01-02, with one hint; was match 1, before that match 4). */
  stanceFromMatch: STANCE_FROM_MATCH,
  /** The manual Last Stand button appears in match 2 (was match 5); before that it is automatic only (A2.11). */
  lastStandFromMatch: 2,
  /**
   * In-battle adaptive hints stop after the onboarding matches (A8: "only their in-battle hints
   * stop"); the detectors keep running for the Result tip.
   */
  hintsUntilMatch: 5,
  /**
   * MVP fix 2026-10-01 (FTUE audit #6): match 1 is fully scripted, so adaptive hints start in match 2;
   * inside a scripted match they were noise (and the Hold hint parked armies in a match with no clock).
   */
  hintsFromMatch: 2,
} as const;

/** The scripted beats for match `n`, if any (`stanceFrom`: the stance's first match, for tests of both values). */
export function scriptForMatch(n: number, stanceFrom: number = STAGES.stanceFromMatch): MatchScript | null {
  if (n === 1) return stanceFrom === STANCE_FROM_MATCH ? MATCH1 : match1Script(stanceFrom);
  if (n === 2) return stanceFrom === STANCE_FROM_MATCH ? MATCH2 : match2Script(stanceFrom);
  return null;
}

/** `MatchConfig.training` flags for the player in match `n` (side 0 = the player; bots keep both). */
export function stagedTraining(n: number, stanceFrom: number = STAGES.stanceFromMatch): { manualLastStand: [boolean, boolean]; stanceEnabled: [boolean, boolean] } {
  return {
    manualLastStand: [n >= STAGES.lastStandFromMatch, true],
    stanceEnabled: [n >= stanceFrom, true],
  };
}

/**
 * The HUD's staged controls by match (item 61 P1, finding 2): a control shows from the match that teaches it. Match n
 * counts as in `STAGES`; the replay viewer and the gallery pass nothing and show everything. Plain data, so the app
 * hands it to the HUD (`HudStage` in `src/ui/hud`) without the tutorial knowing the UI.
 */
export const HUD_STAGES = {
  /** The minimap's base and follow buttons (match 2 teaches the scroll, `m2.scroll`); the strip shows from match 1. */
  cameraButtonsFromMatch: 2,
  /** The emote button (vs AI too: the Generals answer). */
  emotesFromMatch: 3,
  /** "Enemy cards seen" on the foe's HP block and in Pause (was the Scouted chip, audit #11). */
  foeSeenFromMatch: 3,
  /** A foe power ring before its first cast (the "?"): before this match a ring waits for the foe's first cast. */
  foeRingUnseenFromMatch: 3,
} as const;

/** The staged HUD for match `n`. */
export function hudStage(n: number): { cameraButtons: boolean; emotes: boolean; foeSeen: boolean; foeRingUnseen: boolean } {
  return {
    cameraButtons: n >= HUD_STAGES.cameraButtonsFromMatch,
    emotes: n >= HUD_STAGES.emotesFromMatch,
    foeSeen: n >= HUD_STAGES.foeSeenFromMatch,
    foeRingUnseen: n >= HUD_STAGES.foeRingUnseenFromMatch,
  };
}


// ---------------------------------------------------------------------------------------------
// Adaptive hints (A8): at most once per 30 s, only on failure patterns, at most 3 times each
// ---------------------------------------------------------------------------------------------

export type AdaptiveHintId = 'crumbling' | 'turretShredsMelee' | 'heaviesStopInfantry' | 'powerReady' | 'evolveFirst' | 'buyMount' | 'hold' | 'modernise' | 'trickle';

export interface AdaptiveHintDef {
  id: AdaptiveHintId;
  textKey: string;
  target: PromptTarget | null;
  /** Text variables whose values are i18n keys, translated before they fill `textKey` ("{card}"). */
  varKeys?: Record<string, string>;
}

export const ADAPTIVE = {
  /** Minimum gap between two adaptive hints (A8). */
  gapTicks: sec(30),
  /** Each hint shows at most this often per profile (A8). */
  maxPerHint: 3,
  /** How long an adaptive hint stays on screen. */
  showTicks: sec(4),
  /** Sliding window for death-based patterns. */
  windowTicks: sec(20),
  /** Deaths inside the window that make a pattern. */
  deaths: 3,
  /** Power full and unused this long with enemies on our half. */
  powerIdleTicks: sec(15),
  /** Enemies on our half (p < 600 lu) for the power hint. */
  powerCrowd: 3,
  /** Evolve available and unused this long. */
  evolveIdleTicks: sec(10),
  /** Own base damaged within this many ticks (mount hint). */
  baseHitTicks: sec(10),
  /** Old turret with the Modernise option affordable this long. */
  outdatedTicks: sec(15),
  /** Own losses inside the window for the Hold hint, while outnumbered. */
  holdDeaths: 4,
  /** At most this many adaptive hints in one match (FTUE audit 2026-10-01: too many new things at once). */
  maxPerMatch: 2,
  /** Rope beats on our base inside the window before the crumbling hint (A2.10.1, A2.10.2). */
  crumbleBeats: 4,
} as const;

export const ADAPTIVE_HINTS: readonly AdaptiveHintDef[] = [
  // The Siege rope (A2.10.2; Last Base Standing's Crumble, A2.10.1): our base crumbles because the fight
  // is in our half. First in the list: it costs base health every second.
  { id: 'crumbling', textKey: 'tutorial.hint.crumbling', target: 'stance' },
  { id: 'turretShredsMelee', textKey: 'tutorial.hint.turretShredsMelee', target: 'card1' },
  // A9.2 counter hint (owner feedback 2026-09-29): "Heavies! Send {card}." while the enemy fields
  // Heavies and the tray holds an Anti-heavy card; it points at that card (target set when it fires).
  { id: 'heaviesStopInfantry', textKey: 'tutorial.hint.heaviesStopInfantry', target: null },
  { id: 'powerReady', textKey: 'tutorial.hint.powerReady', target: 'power' },
  { id: 'evolveFirst', textKey: 'tutorial.hint.evolveFirst', target: 'evolve' },
  { id: 'buyMount', textKey: 'tutorial.hint.buyMount', target: 'mountBuy' },
  { id: 'hold', textKey: 'tutorial.hint.hold', target: 'stance' },
  { id: 'modernise', textKey: 'tutorial.hint.modernise', target: null },
  // A16.6: units sent one by one (the app's trickle detector reports the pattern).
  { id: 'trickle', textKey: 'tutorial.hint.trickle', target: 'gold' },
];

// ---------------------------------------------------------------------------------------------
// Loadouts for match 1 (derived from content: the starter commons of each age, A3)
// ---------------------------------------------------------------------------------------------

/**
 * The starter loadout of an age (A3 starter kit): the Infantry, Ranged and Heavy commons in slots
 * 0-2 and the age's Anti-heavy Rare in slot 3 (owner feedback 2026-09-29), both Common turrets and
 * the age's two starter powers (A2.9.8).
 */
export function starterLoadout(content: CompiledContent, age: AgeId): Loadout {
  // Content without the X0 `starter` flags (the fakes, older tables) treats every Common as a starter.
  const flagged = Object.values(content.units).some((u) => u.starter !== undefined);
  const turretsFlagged = Object.values(content.turrets).some((t) => t.starter !== undefined);
  const units = Object.values(content.units).filter((u) => u.age === age && u.rarity === 'common' && !u.hidden && u.released !== false && (!flagged || u.starter === true));
  const byGroup = (g: string): CardId | null => units.find((u) => u.group === g)?.id ?? null;
  const antiHeavy = Object.values(content.units).find((u) => u.age === age && u.group === 'antiArmor' && u.rarity === 'rare' && !u.hidden && u.released !== false)?.id ?? null;
  const turrets = Object.values(content.turrets)
    .filter((t) => t.age === age && t.rarity === 'common' && (!turretsFlagged || t.starter === true))
    .map((t) => t.id);
  const starter = (slot: 'home' | 'field'): CardId | null =>
    Object.values(content.powers).find((p) => p.age === age && p.slot === slot && p.source === 'starter')?.id ?? null;
  return {
    // A18.9: seven troop slots; the starter kit fills four.
    units: [byGroup('infantry'), byGroup('ranged'), byGroup('heavy'), antiHeavy, null, null, null],
    turrets: [turrets[0] ?? null, turrets[1] ?? null],
    powers: { home: starter('home'), field: starter('field') },
  };
}

/**
 * Match 1 loadouts for every age of the Tutorial format. The first age carries no power: the power
 * beat is the Medieval Arrow Storm as built (A8), so no Stone power may reload and spend the turret
 * gold before it (A2.9.2: powers cost gold).
 */
export function match1Loadouts(content: CompiledContent): Partial<Record<AgeId, Loadout>> {
  const out: Partial<Record<AgeId, Loadout>> = {};
  (content.formats.tutorial?.ages ?? []).forEach((age, i) => {
    const l = starterLoadout(content, age);
    out[age] = i === 0 ? { ...l, powers: { home: null, field: null } } : l;
  });
  return out;
}
