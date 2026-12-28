/**
 * The show plan: the A10 storyboard as data (DESIGN A10, A15.3, A15.6).
 *
 * `planCapsuleShow`, `planOpenAll` and `planWardrobeShow` turn reveal data into an ordered list of
 * timed steps with their sound cues. The plan is pure, so the time limits, the back-loaded climb
 * and the skip rules are tested without a renderer (`checkPlan`), and the runner and the Pixi stage
 * only play it back. The result is rolled and saved before any of this runs (A6.4, B8).
 *
 * There is no reel (A15.3): the Wardrobe Crate is revealed with the card flip. Quick reveal
 * (Settings, A15.6) starts every capsule at the burst, as Trophy Road capsules do; the rarity
 * pre-signals, walkouts and skips stay as they are.
 */
import type { CapsuleReveal, CapsuleTier, Foil, Rarity, SoundId, WardrobeReveal } from '@/contracts';
import {
  buildSummary,
  buildWardrobeSummary,
  crateCard,
  RARITY_RANK,
  revealCards,
  type RevealCard,
  type SummaryModel,
} from './summaryModel';
import { burstLevel, RARITY_BURST, RARITY_BURST_LIMIT_MS, RARITY_RISER_MS, type BurstLevel } from './rarityBurst';
import { isBackLoaded, isSummitTier, resolveStrikes, stagingRank, STRIKES, summitGemCount, tierIndex } from './tiers';
import type { CapsuleCatalog, CardProgress, ProgressLookup } from './types';

/** Step durations (A10 table). All in ms. */
export const SHOW_TIMING = {
  arrivalMs: 500,
  /** The capsule touches the pedestal (thud, dust ring). */
  arrivalImpactMs: 220,
  chargeMs: 1500,
  /**
   * A strike is one bar of four beats on a steady clock (A10 step 3, owner request 2026-09-29): three
   * rising count-in ticks while the hammer cocks, the hit on the fourth beat, and the rebound into the
   * next count-in. It lands by itself; a tap on the hit only changes its feel (`strikeTiming.ts`).
   */
  strikeMs: 800,
  /** The beat: one count-in tick every 200 ms (0, 200, 400), the hit on the fourth. */
  strikeBeatMs: 200,
  strikeTicks: 3,
  /** The hammer lands this far into the strike (3 beats of count-in). */
  strikeImpactMs: 600,
  /** A summit gem grinds up out of the cap and settles, unlit (A10 step 3b). */
  summitRiseMs: 400,
  /**
   * A summit strike: the same count-in (ticks at 0, 200 and 400 ms) over the white-hot hammer, a
   * slow descent landing on the fourth beat, a 120 ms hold, then the transmutation (300 ms).
   */
  summitStrikeMs: 1020,
  summitImpactMs: 600,
  summitHoldMs: 120,
  summitTransmuteMs: 300,
  /** "Your first Gold Capsule" after the pop (A10 step 4b), skippable. */
  firstTierMs: 1000,
  /** Music ducks this much through a Platinum or Aeon burst (A10 step 4). */
  summitDuckDb: -6,
  /** A batch holding a summit tier ends its volley with that tier's stinger and a flare. */
  volleyFlareMs: 600,
  /**
   * The burst builds before it pops: the drum swells, rattles and pours light from its cracks, and the
   * build grows with the tier already shown (honest: the climb has revealed it). Then a short
   * freeze and the explosion (`burstPopMs`).
   */
  // The 2026-09-29 ladder (A10 step 4): Gold keeps the old Aeon build; Platinum and Aeon build longer.
  burstBuildMs: { clay: 200, bronze: 260, silver: 360, jade: 560, gold: 820, platinum: 1000, aeon: 1200 } as Readonly<Record<CapsuleTier, number>>,
  burstPopMs: 360,
  /** Freeze frame at the pop (the drum held white) before it explodes. */
  burstHoldMs: 70,
  fanBaseMs: 350,
  fanPerCardMs: 70,
  /** The honest rarity pre-signal grows with the rarity (a longer build for Epic and Legendary). */
  signalMs: { common: 260, rare: 380, epic: 640, legendary: 700 } as Readonly<Record<Rarity, number>>,
  flipMs: { common: 150, rare: 400, epic: 800, legendary: 400 } as Readonly<Record<Rarity, number>>,
  /** After the flip lands: the snap settles while the copies badge counts up (both overlap the stamp and foil). */
  settleMs: { common: 120, rare: 200, epic: 300, legendary: 300 } as Readonly<Record<Rarity, number>>,
  countMs: { common: 220, rare: 300, epic: 360, legendary: 360 } as Readonly<Record<Rarity, number>>,
  foilMs: { none: 0, bronze: 500, silver: 500, holo: 1000 } as Readonly<Record<Foil, number>>,
  stampMs: 450,
  miniWalkoutMs: 2000,
  walkoutFirstMs: 9000,
  walkoutRepeatMs: 3000,
  duplicateMs: 500,
  volleyPerCapsuleMs: 150,
  volleyMinMs: 600,
  volleyMaxMs: 2000,
  crateArrivalMs: 500,
  /** The crate rattles, light leaks from its seams, then the lid bursts off. */
  crateOpenMs: 700,
} as const;

/** Upper bounds per step (A10). `checkPlan` enforces them for every plan. */
export const SHOW_LIMITS = {
  arrival: 500,
  charge: 1500,
  strike: 800,
  summitRise: 400,
  summitStrike: 1100,
  firstTier: 1000,
  /** Build (up to 1,200 ms for Aeon, A10 step 4 since the 2026-09-29 ladder) plus the pop. */
  burst: 1600,
  fan: 1000,
  signal: 800,
  flip: 800,
  /** The rarity burst after a Rare, Epic or Legendary pre-signal (owner request 2026-10-07). */
  rarityBurst: RARITY_BURST_LIMIT_MS,
  foil: 1000,
  stamp: 500,
  count: 500,
  miniWalkout: 2000,
  walkoutFirstMin: 8000,
  walkoutFirstMax: 10000,
  walkoutRepeat: 3000,
  duplicates: 500,
  volley: 2000,
  crateArrival: 500,
  crateOpen: 800,
  /** A10 Rules: nothing runs longer than 10 s without a skip. */
  unskippable: 10000,
} as const;

/** Beats of a Legendary walkout, ms from its start (A10 step 6). */
export interface WalkoutBeats {
  /** Screen dims to a spotlight, rings spin. */
  dim: [number, number];
  /** Legendary rarity flare. */
  flare: [number, number];
  /** Gold-rimmed silhouette grows from 20% to full size. */
  grow: [number, number];
  /** Bass drop: the unit bursts into colour. */
  drop: number;
  /** Signature move across a lane backdrop. */
  move: [number, number];
  /** Victory pose. */
  pose: [number, number];
  /** Age glyph and name banner, "LEGENDARY", confetti, NEW or the copies bar. */
  banner: [number, number];
}

export const WALKOUT_BEATS: Readonly<{ first: WalkoutBeats; repeat: WalkoutBeats }> = {
  first: { dim: [0, 700], flare: [700, 1500], grow: [1500, 4000], drop: 4000, move: [4150, 6600], pose: [6600, 7500], banner: [7500, 9000] },
  repeat: { dim: [0, 150], flare: [150, 450], grow: [450, 1000], drop: 1000, move: [1080, 2000], pose: [2000, 2400], banner: [2150, 3000] },
};

/** Beats of the NEW Epic mini-walkout (A10 step 5). */
export const MINI_BEATS = { pop: [0, 450], act: [450, 1250], pose: [1250, 1600], out: [1600, 2000] } as const;

/**
 * The onboarding script's first capsule (A6.5 `scriptIndex`, 1-based as the meta writes it). A8:
 * "Capsule 1: ... Spear Hunter NEW (short walkout)", so its NEW cards get the mini-walkout too.
 */
export const INTRO_SCRIPT_CAPSULE = 1;

/**
 * How long after a first Legendary walkout's flare the announcer says "Legendary!" (ms; docs/requests/p7-announcer-hooks.md),
 * as the cue `announce_legendary`.
 */
export const LEGENDARY_ANNOUNCE_MS = 400;

export interface Cue {
  atMs: number;
  sound: SoundId;
  /** Playback rate in bp, 10,000 = unchanged (same convention as the battle view). */
  pitchBp?: number;
  volumeDb?: number;
}

interface StepBase {
  /** Unique within a plan, e.g. `strike-2`, `flip-c:bonker`. */
  id: string;
  durationMs: number;
  /** The Skip button may pass over this step (A10: everything but a first-ever Legendary walkout). */
  skippable: boolean;
  /** Holding fast-forwards this step. */
  fastForward: boolean;
  cues: Cue[];
}

export type ArrivalStep = StepBase & { kind: 'arrival'; tier: CapsuleTier };
export type ChargeStep = StepBase & { kind: 'charge'; tier: CapsuleTier };
export type StrikeStep = StepBase & {
  kind: 'strike';
  /** 0..3 */
  index: number;
  climb: boolean;
  from: CapsuleTier;
  to: CapsuleTier;
  /** The hammer lands this far in, on the fourth beat, whether or not the player taps. */
  impactMs: number;
};
/**
 * A summit gem rises out of the cap (A10 step 3b). Only planned when the strike after it climbs; the
 * gem rises clear and colourless, so nothing here shows the tier its strike will reach.
 */
export type SummitRiseStep = StepBase & { kind: 'summitRise'; /** The gem's slot in the cap band: 0 = the first summit gem. */ index: number };
/** A summit strike: always a climb, into the next tier above Gold (A10 step 3b). */
export type SummitStrikeStep = StepBase & {
  kind: 'summitStrike';
  index: number;
  from: CapsuleTier;
  to: CapsuleTier;
  /** The hammer lands this far in (a slow descent on the fourth beat), then holds and transmutes the drum. */
  impactMs: number;
};
export type BurstStep = StepBase & {
  kind: 'burst';
  tier: CapsuleTier;
  fixed: boolean;
  amber: number;
  /** The pop happens this far in. */
  buildMs: number;
  /** Music duck in dB through the burst (Platinum and Aeon); 0 = none. */
  duckDb: number;
};
/** The first capsule of a Legendary tier a save opens (A10 step 4b). */
export type FirstTierStep = StepBase & { kind: 'firstTier'; tier: CapsuleTier };
export type VolleyStep = StepBase & {
  kind: 'volley';
  tiers: CapsuleTier[];
  amber: number;
  /** The highest summit tier in the batch: its stinger and a 600 ms flare end the volley. */
  flare: CapsuleTier | null;
  flareAtMs: number;
  /** One combined "first" banner for the highest first-of-tier capsule in the batch. */
  firstTier: CapsuleTier | null;
};
export type FanStep = StepBase & { kind: 'fan'; cards: RevealCard[] };
export type SignalStep = StepBase & { kind: 'signal'; card: RevealCard };
/**
 * The rarity burst (A10 step 5a, owner request 2026-10-07): right after a Rare, Epic or Legendary
 * card's pre-signal, the face-down card explodes in its rarity colour, scaled with the rarity. It
 * shows the rarity the pre-signal already showed (never more), before the flip or the walkout shows
 * who it is. Timing comes from `RARITY_BURST`; the stage scales the effects for Reduce motion and Lite.
 */
export type RarityBurstStep = StepBase & {
  kind: 'rarityBurst';
  card: RevealCard;
  /** Always the card's own rarity (tested). */
  level: BurstLevel;
  /** The pop happens this far in, after the windup. */
  popMs: number;
  /** The view-only freeze at the pop (motion on). */
  hitStopMs: number;
  /** The card slams back into place this long after the hit-stop. */
  slamMs: number;
};
export type FlipStep = StepBase & {
  kind: 'flip';
  card: RevealCard;
  flipMs: number;
  foilMs: number;
  stampMs: number;
  /** The copies badge counts up from the landing (0 without copies). */
  countMs: number;
};
export type WalkoutStep = StepBase & { kind: 'walkout'; card: RevealCard; first: boolean; beats: WalkoutBeats };
export type MiniWalkoutStep = StepBase & { kind: 'miniWalkout'; card: RevealCard };
export type DuplicatesStep = StepBase & { kind: 'duplicates'; card: RevealCard; progress: CardProgress | null; ticks: number };
export type CrateArrivalStep = StepBase & { kind: 'crateArrival' };
export type CrateOpenStep = StepBase & { kind: 'crateOpen' };
export type SummaryStep = StepBase & { kind: 'summary' };

export type ShowStep =
  | ArrivalStep
  | ChargeStep
  | StrikeStep
  | SummitRiseStep
  | SummitStrikeStep
  | BurstStep
  | FirstTierStep
  | VolleyStep
  | FanStep
  | SignalStep
  | RarityBurstStep
  | FlipStep
  | WalkoutStep
  | MiniWalkoutStep
  | DuplicatesStep
  | CrateArrivalStep
  | CrateOpenStep
  | SummaryStep;

export type StepKind = ShowStep['kind'];

export interface ShowPlan {
  mode: 'single' | 'openAll' | 'wardrobe';
  steps: ShowStep[];
  /** Cards in the fan, in reveal order (rarest last). */
  cards: RevealCard[];
  summary: SummaryModel;
  /** Tier the drum shows first; null without a drum (wardrobe). */
  startTier: CapsuleTier | null;
  finalTier: CapsuleTier | null;
  /** Data inconsistencies noticed while planning (dev log only; the show stays honest). */
  issues: string[];
}

export interface PlanOptions {
  catalog: CapsuleCatalog;
  progress?: ProgressLookup;
  /** `Settings.quickReveal` (A15.6): open at the burst, with no arrival, charge or strikes. */
  quickReveal?: boolean;
}

function step<T extends ShowStep>(s: Omit<T, 'skippable' | 'fastForward' | 'cues'> & Partial<StepBase>): T {
  const cues = (s.cues ?? []).slice().sort((a, b) => a.atMs - b.atMs);
  return { skippable: true, fastForward: true, ...s, cues } as T;
}

/** Playback rate (bp) that makes the rendered riser peak `ms` after it starts. */
export function riserPitchBp(ms: number): number {
  return Math.round((10000 * RARITY_RISER_MS) / Math.max(1, ms));
}

function signalSound(r: Rarity, kind: RevealCard['kind']): SoundId | null {
  // A Legendary card's sound belongs to its walkout flare; a Legendary skin has no walkout.
  if (r === 'legendary') return kind === 'skin' ? 'rarity_legendary' : null;
  return `rarity_${r}`;
}

/**
 * The 2 s mini-walkout: every NEW Epic (A10 step 5) and, in the first onboarding capsule, every NEW
 * card below Legendary (A8). Legendaries get the full walkout; skins never walk out.
 */
export function hasMiniWalkout(card: RevealCard, intro: boolean): boolean {
  if (card.kind !== 'card' || !card.isNew || card.rarity === 'legendary') return false;
  return card.rarity === 'epic' || intro;
}

function cardSteps(card: RevealCard, intro = false): ShowStep[] {
  const T = SHOW_TIMING;
  const out: ShowStep[] = [];
  const sig = signalSound(card.rarity, card.kind);
  const level = burstLevel(card.rarity);
  const burst = level ? RARITY_BURST[level] : null;
  const signalCues: Cue[] = sig ? [{ atMs: 0, sound: sig, ...(card.rarity === 'common' ? { volumeDb: -4 } : {}) }] : [];
  // The rising tone under the anticipation: pitched so it peaks exactly at the pop (Epic, Legendary).
  if (burst && level !== 'rare') signalCues.push({ atMs: 0, sound: 'rarity_riser', pitchBp: riserPitchBp(T.signalMs[card.rarity] + burst.popMs), volumeDb: level === 'legendary' ? -3 : -5 });
  out.push(
    step<SignalStep>({
      kind: 'signal',
      id: `signal-${card.key}`,
      durationMs: T.signalMs[card.rarity],
      card,
      cues: signalCues,
    }),
  );
  if (level && burst) {
    out.push(
      step<RarityBurstStep>({
        kind: 'rarityBurst',
        id: `burst-${card.key}`,
        durationMs: burst.durationMs,
        card,
        level,
        popMs: burst.popMs,
        hitStopMs: burst.hitStopMs,
        slamMs: burst.slamMs,
        cues: [{ atMs: burst.popMs, sound: `rarity_burst_${level}` }],
      }),
    );
  }
  const legendaryWalkout = card.kind === 'card' && card.rarity === 'legendary';
  if (legendaryWalkout) {
    const first = card.firstLegendary;
    const beats = first ? WALKOUT_BEATS.first : WALKOUT_BEATS.repeat;
    out.push(
      step<WalkoutStep>({
        kind: 'walkout',
        id: `walkout-${card.key}`,
        durationMs: first ? T.walkoutFirstMs : T.walkoutRepeatMs,
        card,
        first,
        beats,
        // A10 step 6: skippable only after the first time that card is revealed.
        skippable: !first,
        fastForward: !first,
        cues: [
          { atMs: beats.flare[0], sound: 'rarity_legendary' },
          // The announcer says "Legendary!" on the card's first reveal, a beat after the flare so it lands on the card
          // and not on the riser. The audio service says it only where the announcer is on (P7, `audio/announcer.ts`).
          ...(first ? [{ atMs: beats.flare[0] + LEGENDARY_ANNOUNCE_MS, sound: 'announce_legendary' }] : []),
          { atMs: beats.drop, sound: 'walkout_bass' },
          { atMs: beats.drop + 60, sound: 'spawn_legendary' },
          // The name slams down.
          { atMs: beats.banner[0] + 330, sound: 'upgrade_slam', volumeDb: -4 },
        ],
      }),
    );
  }
  const flipMs = card.kind === 'skin' && card.rarity === 'legendary' ? T.flipMs.epic : T.flipMs[card.rarity];
  const foilMs = T.foilMs[card.foil];
  const stamped = card.isNew || card.kind === 'skin';
  const stampMs = stamped ? T.stampMs : 0;
  const counted = card.kind === 'card' && card.copies > 1;
  const countMs = counted ? T.countMs[card.rarity] : 0;
  const settleMs = T.settleMs[card.rarity];
  const flipCues: Cue[] = [{ atMs: 0, sound: 'card_flip' }];
  // The snap as the face lands: brighter for rarer cards.
  if (card.rarity !== 'common') flipCues.push({ atMs: flipMs, sound: 'flare_pop', volumeDb: card.rarity === 'rare' ? -8 : -3, pitchBp: card.rarity === 'rare' ? 11500 : 9500 });
  if (foilMs > 0) flipCues.push({ atMs: flipMs, sound: 'foil_shine', ...(card.foil === 'holo' ? { pitchBp: 11000 } : {}) });
  if (stamped) flipCues.push({ atMs: flipMs + foilMs + 60, sound: 'ui_confirm' });
  if (counted) {
    // A few ticks climbing in pitch while the copies badge counts up.
    const ticks = Math.min(4, card.copies);
    for (let i = 0; i < ticks; i++) {
      flipCues.push({ atMs: flipMs + 30 + Math.round((i * (countMs - 60)) / ticks), sound: 'xp_tick', pitchBp: 9000 + i * 900, volumeDb: -8 });
    }
  }
  out.push(
    step<FlipStep>({
      kind: 'flip',
      id: `flip-${card.key}`,
      durationMs: flipMs + Math.max(foilMs + stampMs, countMs, settleMs),
      card,
      flipMs,
      foilMs,
      stampMs,
      countMs,
      cues: flipCues,
    }),
  );
  if (hasMiniWalkout(card, intro)) {
    out.push(
      step<MiniWalkoutStep>({
        kind: 'miniWalkout',
        id: `mini-${card.key}`,
        durationMs: T.miniWalkoutMs,
        card,
        cues: [
          { atMs: 150, sound: card.rarity === 'epic' ? 'spawn_heavy' : 'spawn_pop' },
          { atMs: 700, sound: 'swing_whoosh' },
        ],
      }),
    );
  }
  return out;
}

function duplicateStep(card: RevealCard, progress: ProgressLookup | undefined): DuplicatesStep {
  const p = card.kind === 'card' && progress ? progress(card.card, card.rarity) : null;
  const ticks = Math.max(1, Math.min(10, card.copies));
  const cues: Cue[] = [];
  const span = 280;
  for (let i = 0; i < ticks; i++) {
    cues.push({ atMs: 120 + Math.round((i * span) / ticks), sound: 'copy_tick', pitchBp: 10000 + i * 350 });
  }
  const becameReady = p !== null && p.need !== null && p.after >= p.need && p.before < p.need;
  if (becameReady) cues.push({ atMs: 420, sound: 'upgrade_ready' });
  return step<DuplicatesStep>({
    kind: 'duplicates',
    id: `dup-${card.key}`,
    durationMs: SHOW_TIMING.duplicateMs,
    card,
    progress: p,
    ticks,
    cues,
  });
}

function fanStep(cards: RevealCard[]): FanStep {
  const T = SHOW_TIMING;
  const durationMs = Math.min(SHOW_LIMITS.fan, T.fanBaseMs + T.fanPerCardMs * cards.length);
  const per = cards.length > 0 ? Math.min(T.fanPerCardMs, (durationMs - 200) / cards.length) : 0;
  return step<FanStep>({
    kind: 'fan',
    id: 'fan',
    durationMs,
    cards,
    cues: cards.map((_, i) => ({ atMs: Math.round(i * per), sound: 'card_flip', pitchBp: 8200 + i * 150, volumeDb: -9 })),
  });
}

function summaryStep(): SummaryStep {
  return step<SummaryStep>({ kind: 'summary', id: 'summary', durationMs: Infinity, fastForward: false });
}

/**
 * The tier stinger at the pop: Clay to Gold replay the final climb note (cap_climb_1 = Bronze ...
 * 4 = Gold, the {@link stagingRank} scale); each summit tier has its own stinger over `cap_burst` (`cap_burst_<tier>`, A13).
 */
export function stingerFor(tier: CapsuleTier): SoundId | null {
  if (isSummitTier(tier)) return `cap_burst_${tier}`;
  const idx = stagingRank(tier);
  return idx > 0 ? `cap_climb_${idx}` : null;
}

function burstCues(tier: CapsuleTier, buildMs: number): Cue[] {
  const idx = stagingRank(tier);
  const cues: Cue[] = [
    // The build: a riser that climbs with the tier.
    idx >= 2
      ? { atMs: 0, sound: 'evolve_riser', volumeDb: -6, pitchBp: 9000 + idx * 800 }
      : { atMs: 0, sound: 'cap_riser', volumeDb: -8, pitchBp: 11000 + idx * 1000 },
    { atMs: buildMs, sound: 'cap_burst' },
    { atMs: buildMs + SHOW_TIMING.burstHoldMs, sound: idx >= 3 ? 'explosion_l' : 'explosion_m', volumeDb: idx >= 3 ? -4 : -9 },
  ];
  const sting = stingerFor(tier);
  if (sting) cues.push({ atMs: buildMs + 60, sound: sting, volumeDb: isSummitTier(tier) ? -1 : -3 });
  return cues;
}

/** Tick pitches of the count-in: root, +2 and +4 semitones (a rising "ta-ta-ta" before the hit). */
export const COUNT_IN_PITCH_BP = [10000, 11225, 12599] as const;

/** The count-in before a hammer blow: one tick per beat, rising (A10 step 3). */
export function countIn(): Cue[] {
  const T = SHOW_TIMING;
  return COUNT_IN_PITCH_BP.slice(0, T.strikeTicks).map((pitchBp, k) => ({ atMs: k * T.strikeBeatMs, sound: 'cap_strike_tick', pitchBp, volumeDb: -4 + 2 * k }));
}

/** The full A10 storyboard for one capsule. */
export function planCapsuleShow(reveal: CapsuleReveal, o: PlanOptions): ShowPlan {
  const T = SHOW_TIMING;
  const cap = reveal.capsule;
  const steps: ShowStep[] = [];
  const climbs = o.catalog.hasClimb(cap.kind) && o.quickReveal !== true;
  const strikes = resolveStrikes(reveal);
  const issues = strikes.issues.slice();
  if (climbs) {
    steps.push(
      step<ArrivalStep>({
        kind: 'arrival',
        id: 'arrival',
        durationMs: T.arrivalMs,
        tier: strikes.startShown,
        cues: [
          { atMs: T.arrivalImpactMs, sound: 'cap_thud' },
          { atMs: T.arrivalImpactMs, sound: 'step_heavy', volumeDb: -6, pitchBp: 7000 },
        ],
      }),
      step<ChargeStep>({
        kind: 'charge',
        id: 'charge',
        durationMs: T.chargeMs,
        tier: strikes.startShown,
        cues: [{ atMs: 0, sound: 'cap_riser' }],
      }),
    );
    let from = strikes.startShown;
    for (let i = 0; i < STRIKES; i++) {
      const climb = strikes.strikes[i] === true;
      const to = strikes.tiersAfter[i] ?? from;
      steps.push(
        step<StrikeStep>({
          kind: 'strike',
          id: `strike-${i}`,
          durationMs: T.strikeMs,
          index: i,
          climb,
          from,
          to,
          impactMs: T.strikeImpactMs,
          // Each climb is a step higher: the note of the tier reached (cap_climb_1 = Bronze ... 4 = Gold).
          // A non-climb is never a penalty sound; its clunk rises with each strike, so every strike builds.
          // The count-in ticks are the same for every strike, climb or not (they never hint at the result).
          cues: [
            climb ? { atMs: T.strikeImpactMs, sound: `cap_climb_${stagingRank(to)}` } : { atMs: T.strikeImpactMs, sound: 'cap_clunk', pitchBp: 10000 + i * 900 },
            { atMs: T.strikeImpactMs, sound: 'hit_heavy', volumeDb: climb ? -9 : -13, pitchBp: 8500 + i * 700 },
            ...countIn(),
          ],
        }),
      );
      from = to;
    }
    // Summit strikes (A10 step 3b): only when the rolled tier is above Gold, each one a climb. The
    // step after strike 4 starts at the same moment for every tier (this rise, or the burst build).
    strikes.summitTiers.forEach((to, k) => {
      // The gem's slot in the cap band (0 = the first summit gem; a drum shown above Gold has some).
      const gem = summitGemCount(from);
      steps.push(
        step<SummitRiseStep>({
          kind: 'summitRise',
          id: `summitRise-${k}`,
          durationMs: T.summitRiseMs,
          index: gem,
          cues: [{ atMs: 0, sound: 'cap_summit_rise' }],
        }),
        step<SummitStrikeStep>({
          kind: 'summitStrike',
          id: `summitStrike-${k}`,
          durationMs: T.summitStrikeMs,
          index: gem,
          from,
          to,
          impactMs: T.summitImpactMs,
          cues: [
            ...countIn(),
            { atMs: T.summitImpactMs, sound: `cap_climb_${stagingRank(to)}` },
            { atMs: T.summitImpactMs, sound: 'upgrade_slam', volumeDb: -6 },
            { atMs: T.summitImpactMs, sound: 'hit_heavy', volumeDb: -8, pitchBp: 7200 },
          ],
        }),
      );
      from = to;
    });
  } else if (!o.catalog.hasClimb(cap.kind) && cap.startTier !== cap.tier) {
    issues.push(`fixed-tier ${cap.kind} capsule has start tier ${cap.startTier} and tier ${cap.tier}; showing ${cap.tier}`);
  }
  const buildMs = T.burstBuildMs[cap.tier];
  steps.push(
    step<BurstStep>({
      kind: 'burst',
      id: 'burst',
      durationMs: buildMs + T.burstPopMs,
      tier: cap.tier,
      fixed: !climbs,
      amber: cap.contents.amber,
      buildMs,
      duckDb: isSummitTier(cap.tier) ? T.summitDuckDb : 0,
      cues: burstCues(cap.tier, buildMs),
    }),
  );
  if (reveal.firstOfTier) {
    steps.push(step<FirstTierStep>({ kind: 'firstTier', id: 'firstTier', durationMs: T.firstTierMs, tier: cap.tier }));
  }
  const cards = revealCards([reveal], o.catalog);
  const intro = cap.scriptIndex === INTRO_SCRIPT_CAPSULE;
  if (cards.length > 0) steps.push(fanStep(cards));
  for (const c of cards) steps.push(...cardSteps(c, intro));
  for (const c of cards) if (c.kind === 'card' && (c.copies > 0 || c.dust > 0)) steps.push(duplicateStep(c, o.progress));
  steps.push(summaryStep());
  return {
    mode: 'single',
    steps,
    cards,
    summary: buildSummary([reveal], cards, o.progress),
    startTier: climbs ? strikes.startShown : cap.tier,
    finalTier: cap.tier,
    issues,
  };
}

/** "Open all": the summary plus any Epic-or-better reveals (A10 Rules). */
export function planOpenAll(reveals: readonly CapsuleReveal[], o: PlanOptions): ShowPlan {
  if (reveals.length === 1 && reveals[0]) return planCapsuleShow(reveals[0], o);
  const T = SHOW_TIMING;
  const all = revealCards(reveals, o.catalog);
  const shown = all.filter((c) => RARITY_RANK[c.rarity] >= RARITY_RANK.epic);
  shown.forEach((c, i) => (c.slot = i));
  const tiers = reveals.map((r) => r.capsule.tier);
  const amber = reveals.reduce((s, r) => s + r.capsule.contents.amber, 0);
  const highest = (list: CapsuleTier[]): CapsuleTier | null => list.reduce<CapsuleTier | null>((a, b) => (a === null || tierIndex(b) > tierIndex(a) ? b : a), null);
  // A Platinum or Aeon in the batch ends the volley with its stinger and a 600 ms flare (A10 Rules).
  const flare = highest(tiers.filter(isSummitTier));
  const firstTier = highest(reveals.filter((r) => r.firstOfTier).map((r) => r.capsule.tier));
  const tail = flare || firstTier ? T.volleyFlareMs + 100 : 300;
  const per = Math.min(T.volleyPerCapsuleMs, (T.volleyMaxMs - tail) / Math.max(1, reveals.length));
  const flareAtMs = Math.round(per * reveals.length);
  const volleyMs = Math.max(T.volleyMinMs, Math.min(T.volleyMaxMs, Math.round(tail + per * reveals.length)));
  const cues: Cue[] = tiers.map((_, i) => ({ atMs: Math.round(i * per), sound: 'cap_burst', pitchBp: Math.min(12000, 9000 + i * 250), volumeDb: -2 }));
  const sting = flare ? stingerFor(flare) : null;
  if (sting) cues.push({ atMs: flareAtMs, sound: sting, volumeDb: -1 });
  const steps: ShowStep[] = [
    step<VolleyStep>({
      kind: 'volley',
      id: 'volley',
      durationMs: volleyMs,
      tiers,
      amber,
      flare,
      flareAtMs,
      firstTier,
      cues,
    }),
  ];
  if (shown.length > 0) steps.push(fanStep(shown));
  for (const c of shown) steps.push(...cardSteps(c));
  steps.push(summaryStep());
  const issues = reveals.flatMap((r, i) => resolveStrikes(r).issues.map((s) => `capsule ${i}: ${s}`));
  // Summary covers everything; its slots follow the full reveal order.
  const summaryCards = revealCards(reveals, o.catalog);
  return {
    mode: 'openAll',
    steps,
    cards: shown,
    summary: buildSummary(reveals, summaryCards, o.progress),
    startTier: null,
    finalTier: null,
    issues,
  };
}

export interface WardrobePlanOptions {
  catalog: CapsuleCatalog;
}

/**
 * Wardrobe Crate: the card-flip reveal everywhere (A10, A15.3). The crate lands, rattles and bursts
 * open, then its one skin card rises face down, pre-signals its rarity and flips. There is no reel.
 */
export function planWardrobeShow(reveal: WardrobeReveal, o: WardrobePlanOptions): ShowPlan {
  const T = SHOW_TIMING;
  const card = crateCard(reveal, o.catalog);
  const steps: ShowStep[] = [
    step<CrateArrivalStep>({
      kind: 'crateArrival',
      id: 'crateArrival',
      durationMs: T.crateArrivalMs,
      cues: [{ atMs: T.arrivalImpactMs, sound: 'cap_thud' }],
    }),
  ];
  steps.push(
    step<CrateOpenStep>({
      kind: 'crateOpen',
      id: 'crateOpen',
      durationMs: T.crateOpenMs,
      cues: [
        { atMs: 0, sound: 'cap_riser', volumeDb: -4 },
        { atMs: T.crateOpenMs - 80, sound: 'cap_burst' },
      ],
    }),
  );
  steps.push(...cardSteps(card));
  steps.push(summaryStep());
  return {
    mode: 'wardrobe',
    steps,
    cards: [card],
    summary: buildWardrobeSummary(card),
    startTier: null,
    finalTier: null,
    issues: [],
  };
}

/** Every step's A10 limit; returns human-readable violations (empty = the plan is within the rules). */
export function checkPlan(plan: ShowPlan): string[] {
  const L = SHOW_LIMITS;
  const out: string[] = [];
  const over = (s: ShowStep, what: string, v: number, max: number) => {
    if (v > max) out.push(`${s.id}: ${what} ${v} ms exceeds ${max} ms`);
  };
  const strikes: boolean[] = [];
  let unskippable = 0;
  let lastShown: CapsuleTier | null = plan.startTier;
  let summitRises = 0;
  let summitStrikes = 0;
  let burstTier: CapsuleTier | null = null;
  let prev: ShowStep | null = null;
  for (const s of plan.steps) {
    if (!s.skippable) unskippable++;
    if (!s.skippable && s.durationMs > L.unskippable) out.push(`${s.id}: ${s.durationMs} ms without a skip`);
    if (s.kind !== 'summary' && !Number.isFinite(s.durationMs)) out.push(`${s.id}: endless step`);
    for (const c of s.cues) if (c.atMs < 0 || c.atMs > s.durationMs) out.push(`${s.id}: cue ${c.sound} at ${c.atMs} ms is outside the step`);
    switch (s.kind) {
      case 'arrival':
        over(s, 'arrival', s.durationMs, L.arrival);
        break;
      case 'charge':
        over(s, 'charge', s.durationMs, L.charge);
        break;
      case 'strike':
        over(s, 'strike', s.durationMs, L.strike);
        if (s.impactMs <= 0 || s.impactMs >= s.durationMs) out.push(`${s.id}: the hit at ${s.impactMs} ms is outside the step`);
        strikes.push(s.climb);
        if (s.climb) lastShown = s.to;
        if (summitRises > 0) out.push(`${s.id}: a main strike after a summit strike`);
        break;
      case 'summitRise':
        over(s, 'summit rise', s.durationMs, L.summitRise);
        if (strikes.length - summitStrikes !== STRIKES) out.push(`${s.id}: a summit gem rises before the 4 main strikes are done`);
        if (summitRises !== summitStrikes) out.push(`${s.id}: a summit gem rises before the last one was struck`);
        summitRises++;
        break;
      case 'summitStrike':
        over(s, 'summit strike', s.durationMs, L.summitStrike);
        if (s.impactMs <= 0 || s.impactMs >= s.durationMs) out.push(`${s.id}: the hit at ${s.impactMs} ms is outside the step`);
        summitStrikes++;
        if (summitStrikes !== summitRises) out.push(`${s.id}: a summit strike without its rising gem`);
        if (!isSummitTier(s.to) || tierIndex(s.to) !== tierIndex(s.from) + 1) out.push(`${s.id}: a summit strike must climb one tier above Gold (${s.from} → ${s.to})`);
        lastShown = s.to;
        strikes.push(true);
        break;
      case 'firstTier':
        over(s, 'first-of-tier', s.durationMs, L.firstTier);
        if (!s.skippable) out.push(`${s.id}: the first-of-tier step must be skippable`);
        break;
      case 'burst':
        over(s, 'burst', s.durationMs, L.burst);
        burstTier = s.tier;
        if (!s.fixed && lastShown !== s.tier) out.push(`${s.id}: the climb shows ${String(lastShown)} but the capsule is ${s.tier}`);
        if (!s.fixed && summitStrikes !== summitGemCount(s.tier) - summitGemCount(plan.startTier ?? s.tier)) out.push(`${s.id}: ${summitStrikes} summit strikes for a ${s.tier} capsule`);
        if (s.fixed && summitStrikes > 0) out.push(`${s.id}: a fixed-tier capsule has no summit strikes`);
        if (s.buildMs < 0 || s.buildMs >= s.durationMs) out.push(`${s.id}: the pop at ${s.buildMs} ms is outside the step`);
        break;
      case 'volley':
        over(s, 'volley', s.durationMs, L.volley);
        if ((s.flare || s.firstTier) && s.flareAtMs + SHOW_TIMING.volleyFlareMs > s.durationMs) out.push(`${s.id}: the flare runs past the volley`);
        break;
      case 'fan':
        over(s, 'fan', s.durationMs, L.fan);
        break;
      case 'signal':
        over(s, 'pre-signal', s.durationMs, L.signal);
        break;
      case 'rarityBurst': {
        over(s, 'rarity burst', s.durationMs, L.rarityBurst);
        // Honest (A10, A15.3): only right after this card's own pre-signal, at its own rarity, never Common.
        if (prev?.kind !== 'signal' || prev.card.key !== s.card.key) out.push(`${s.id}: a rarity burst must follow its card's pre-signal`);
        if (s.level !== s.card.rarity) out.push(`${s.id}: a ${s.level} burst for a ${s.card.rarity} card`);
        if (s.popMs <= 0 || s.popMs >= s.durationMs) out.push(`${s.id}: the pop at ${s.popMs} ms is outside the step`);
        if (!s.skippable || !s.fastForward) out.push(`${s.id}: a rarity burst must be skippable and fast-forwardable`);
        break;
      }
      case 'flip':
        over(s, 'flip', s.flipMs, L.flip);
        over(s, 'foil sweep', s.foilMs, L.foil);
        over(s, 'NEW stamp', s.stampMs, L.stamp);
        over(s, 'count-up', s.countMs, L.count);
        if (s.card.rarity === 'common' && s.card.kind === 'card' && s.flipMs !== SHOW_TIMING.flipMs.common) out.push(`${s.id}: common flip must be 150 ms`);
        break;
      case 'walkout':
        if (s.first) {
          if (s.durationMs < L.walkoutFirstMin || s.durationMs > L.walkoutFirstMax) out.push(`${s.id}: first walkout ${s.durationMs} ms is outside 8-10 s`);
          if (s.skippable) out.push(`${s.id}: a first-ever walkout is not skippable`);
        } else {
          over(s, 'repeat walkout', s.durationMs, L.walkoutRepeat);
          if (!s.skippable) out.push(`${s.id}: a repeat walkout must be skippable`);
        }
        break;
      case 'miniWalkout':
        over(s, 'mini-walkout', s.durationMs, L.miniWalkout);
        break;
      case 'duplicates':
        over(s, 'duplicates', s.durationMs, L.duplicates);
        break;
      case 'crateArrival':
        over(s, 'crate arrival', s.durationMs, L.crateArrival);
        break;
      case 'crateOpen':
        over(s, 'crate open', s.durationMs, L.crateOpen);
        break;
      case 'summary':
        break;
    }
    if (s.kind === 'signal' && burstLevel(s.card.rarity) !== null) {
      const next = plan.steps[plan.steps.indexOf(s) + 1];
      if (next?.kind !== 'rarityBurst') out.push(`${s.id}: a ${s.card.rarity} pre-signal without its rarity burst`);
    }
    prev = s;
  }
  if (!isBackLoaded(strikes)) out.push(`strikes [${strikes.join(',')}]: a climb is followed by a non-climb`);
  if (unskippable > 1) out.push(`${unskippable} steps cannot be skipped (at most one full walkout per opening)`);
  if (plan.finalTier !== null && burstTier !== null && burstTier !== plan.finalTier) out.push(`the burst shows ${burstTier}, the capsule is ${plan.finalTier}`);
  if (plan.steps[plan.steps.length - 1]?.kind !== 'summary') out.push('the plan does not end in the summary');
  return out;
}

/** Longest stretch of consecutive steps the player cannot skip (A10 Rules). */
export function longestUnskippableMs(plan: ShowPlan): number {
  let best = 0;
  let run = 0;
  for (const s of plan.steps) {
    if (s.skippable || s.kind === 'summary') run = 0;
    else run += s.durationMs;
    best = Math.max(best, run);
  }
  return best;
}

/** Nominal duration at 1× (strikes land on their beat, taps or not), summary excluded. */
export function nominalDurationMs(plan: ShowPlan): number {
  return plan.steps.reduce((s, st) => (st.kind === 'summary' ? s : s + st.durationMs), 0);
}
