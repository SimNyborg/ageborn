/**
 * The utility brain (DESIGN A7.2). Each decision it scores every legal action from the bot's view,
 * then takes the best one, or, with the tier's mistake rate, a plausible human error.
 *
 * | Action | Score (A7.2) |
 * |---|---|
 * | Train card c | 1.0 · f_counter(c) + 0.6 · m_aggr · f_push + 0.4 · f_role(c) + 0.3 · m_legendary · [c is Legendary] + 0.3 · [banking and c's range ≥ 250] − 0.8 · f_save(c) |
 * | Build turret on an empty mount | m_turret · f_pressure · f_spare |
 * | Buy mount (all owned mounts filled) | 0.8 · m_turret · f_pressure · f_spare |
 * | Modernise | 0.8 · m_turret · [turret age < current age] · f_spare |
 * | Economy income research (was Treasury, A18.5.4) | m_econ · [before 3:00] · [no enemy on its own half (A17.13; 600 lu on the old 1,200 lu lane)] · [level < tier max] · f_spare |
 * | Other research (A18.5.8) | a saving goal once the tier's research time has come and enough match is left, then the goal bonus; picked at random weighted by the General's style (0-I), by `aiHint` against its own situation (II-IV) or by counter scoring on the enemy army (V+; Rook also reads the Scouted list) |
 * | Research timing (A18.5.8) | V-VI: the push gate eases for 20 s after an own Troops item lands; VII-X also while the enemy's Troops item is past half, stiffens for 15 s after it lands, and evolves away from it |
 * | Thin army (A18.6) | Normal (IV) and up push whenever myArmy ≥ 1.5 × foeArmy (and can soak the turrets) |
 * | Evolve | 1.2 when XP ≥ threshold and (no enemy ground unit within 300 lu of own gate, or m_greed ≥ 1.3), after the tier's evolve delay |
 * | Power | 1.0 per slot (A2.9.9) when value × 10,000 ÷ effective cost ≥ the tier's ROI bar + (patience − 50) × 40, or own base took damage in the last 3 s and value ≥ 100; the best value − cost wins; aim error on area powers, best-k pick on strikes |
 * | Stance | Hold when the tier allows it, myArmy < 0.7 × foeArmy and ≥ 2 turrets are built (A17.13: or the foe army is one type), or when the push gate fails; Fall back (V+, before Overdrive) when myArmy < 0.5 × foeArmy and the enemy is past mid-lane, within 200 lu of the turret cover; otherwise Charge. The Hold flag (III+, A18.4.2) goes where the turrets cover when defending, or forward where the army gathers for a wave |
 * | Last Stand | When armed and ≥ 4 enemies are within 450 lu |
 * | Fort (A16.14.7) | forts.ts: walls, towers and traps against a wave in the bot's half (not in front of Heavies), camps while Charging; inside the gold ledger, safe pads only |
 *
 * Plus the push gate, the attack clock, saving goals, the gold float target (A7.3), openings and the
 * personality rules (personalities.ts). The brain is deterministic given (view, memory, RNG, profile,
 * content); the little it keeps between decisions (saving goal, spending mode, opening progress, stance
 * dwell) is itself derived from earlier inputs. Rules the DESIGN leaves open are logged in
 * docs/decisions.md under WP3.
 */
import type { CardId, FormationRole, Observation, ResearchClass, ResearchPickDef, RoleGroup } from '@/contracts';
import {
  BP,
  LANE_MLU,
  MILLI,
  PPM,
  TICKS_PER_SECOND,
  chanceBp,
  clamp,
  msToTicks,
  nextIncomePick,
  pickIncomeMilliPerSec,
  pickWeighted,
  randInt,
  randRange,
  reachBand,
  researchCost,
  startablePicks,
  type Sfc32State,
} from '@/core';
import type { BotAction } from './actions';
import {
  ballMixBonus,
  isLineBall,
  isShieldBall,
  LINE_BALL_MIN_VALUE,
  LINE_BALL_READ_TICKS,
  lineAnswers,
  lineFrontValue,
  LONG_RANGE_BALL_MIN,
  LR_BALL_WAVE_BP,
  longRangeValue,
  SHIELD_BALL_BASE_TURRETS,
  SHIELD_BALL_MEMORY_TICKS,
  SHIELD_BALL_READ_TICKS,
  SHIELD_BALL_WAVE_BP,
  shieldMixBonus,
  shieldRunCap,
  shieldWallValue,
} from './balls';
import { observedClock, stopsShot, type CardBook, type MatchClock, type ShieldFacts, type UnitCard } from './book';
import { baitCountOf, bigHitter, CUT_REST_TICKS, cutBaitEnd, cutBaitSlot, cutHoldWanted, drawOn, readyDraws, type CutBaitState, type CutBaitTally } from './firstCut';
import {
  COUNTER_RADIUS,
  counterScore,
  counterTargets,
  fCounter,
  PREDICT_FROM_XP_BP,
  sampleOfAge,
  sampleOfForts,
  sampleOfMemory,
  sampleOfUnits,
  type CounterContext,
} from './counters';
import { gateThreat, raidThreat } from './estimate';
import { fortDefence, fortGoal, planFort, type FortPlanInput } from './forts';
import { mintRaidGate } from './mint';
import { isTroops, type BotMemory } from './memory';
import { pickMistake, type MistakeKind, type MistakeOptions } from './mistakes';
import { parseOpenings, resolveStep, type OpeningPlan } from './openings';
import type { Personality } from './personalities';
import {
  atFlag,
  chargerComing,
  coverAnswers,
  coverBurst,
  coverOut,
  FLAG_NEAR,
  FORM_UP_TICKS,
  heldChargers,
  isShooter,
  LEGION_TURRET_BONUS_BP,
  legionShields,
  PAIR_BONUS,
  PAIR_TICKS,
  partnerRoles,
  RAID_OPEN_BONUS,
  raidOpen,
  scoutedFamilies,
  SHELL_POWER_BP,
  sigStyleBonus,
  turretAnswersShell,
  turretDefence,
  unformedAtFlag,
  WAR_CRY_WAIT_TICKS,
} from './signatures';
import {
  BURN_VS_HEAL_BONUS,
  MARKER_BONUS,
  TUNNEL_GUARD_BONUS,
  foeHeals,
  foeSquare,
  lineCard,
  lineGathering,
  markerWanted,
  squareAhead,
  squareTrainBonus,
  guardCard,
  raidGuardWanted,
  tunnelGuardWanted,
  tunnelThreat,
  tunnelTrainBonus,
  tunnelTurretValue,
} from './signatures2';
import {
  baitableCycle,
  commitTap,
  diverOverhead,
  diveThreatExtra,
  empBallSpot,
  fuseTrainBonus,
  healTagsBonus,
  livingFirstOrder,
  livingFirstWanted,
  overrunThreat,
  Sig3Track,
  sig3On,
  sig3PowerWeight,
  sig3Taps,
  splitWanted,
  TAP_LAST_STAND_SCORE,
  type Sig3Read,
} from './sig3';
import {
  BANKING_RANGE,
  fPressure,
  fPush,
  fRole,
  fSpare,
  mulBp,
  powerOption,
  PRESSURE_RADIUS,
  SCORE,
  TRAIN,
  type PowerContext,
  type PowerOption,
} from './scoring';
import type { HomeTraceEntry, RuleKit } from './rules';
import type { TierParams } from './tiers';
import { foeValueIn, type PowerSlotView, type View, type WeightsBp } from './view';
import { calmRankScore, chooseTurretRank, foeWaveGathering, pairDraw, RANK3_HORIZON_TICKS, RANK_BEFORE_WAVE_BONUS, researchGapWith, turretRankScore } from './paths';

/** A scored candidate action. */
export interface Scored {
  action: BotAction;
  /** Score in bp (10,000 = 1.0). */
  score: number;
}

/**
 * What the bot is saving for; `amount` is milli-gold. `counter` is A16.3 rule 1: a counter card the bot
 * cannot afford yet (it shares the Legendary goal's code: the card itself is exempt from f_save).
 */
export type SavingGoal =
  | { kind: 'treasury'; amount: number }
  /** A War Council item the bot is saving for (A18.5.8). */
  | { kind: 'research'; amount: number; pick: string }
  | { kind: 'legendary'; amount: number; card: CardId }
  | { kind: 'counter'; amount: number; card: CardId }
  /** A7.2 "Answer Heavy with Anti-heavy": a first turret against Heavies camped near the gate. */
  | { kind: 'turret'; amount: number; card: CardId }
  /** A16.14.7: a wall, tower or trap for the wave about to cross mid-lane (price + gold float). */
  | { kind: 'fort'; amount: number };

/** Why the chosen action was chosen. */
export type ChoiceReason = 'opening' | 'best' | 'mistake' | 'wait';

/** One decision, with the numbers behind it (for tests and the dev bot viewer). */
export interface DecisionTrace {
  tick: number;
  action: BotAction | null;
  reason: ChoiceReason;
  mistake: MistakeKind | null;
  /** The legal candidates, best first. */
  candidates: Scored[];
  myArmy: number;
  foeArmy: number;
  /** Push-gate defence value D (A7.2). */
  defence: number;
  pushOk: boolean;
  banking: boolean;
  goal: SavingGoal | null;
  spending: boolean;
  pressureBp: number;
  /** The pressure the base's own defence reads (turrets, mounts): with unblocked raiders as base threats (A18.17.11). */
  turretPressureBp: number;
  /** Estimated foe gold, whole gold. */
  foeGold: number;
  /** Attack-clock multiplier on train scores, bp. */
  clockBp: number;
  /**
   * SIG-AI jobs 2 and 3 (`balls.ts`): the enemy's ball as this decision read it: a long-range ball held or set, or a
   * shield ball (read in the last 2 minutes); null: none.
   */
  ball: 'held' | 'set' | 'shield' | 'line' | null;
  /**
   * Drop 2 (`signatures2.ts`): the drop-2 reads of this decision that moved a score (a gate guard wanted against an
   * enemy tunneler, an enemy Square seen, a marker wanted, Burn against healers); absent when none did.
   */
  sig2?: { guard?: true; square?: true; marker?: true; burn?: true };
  /**
   * Drop 3 (`sig3.ts`): the drop-3 reads of this decision that moved a score or a command (a split wave's phase, a
   * Charge tap from Hold for the EMP window or a locked bomb, a primed cycle baited); absent when none did.
   */
  sig3?: Sig3Read;
}

export interface BrainConfig {
  book: CardBook;
  tier: TierParams;
  persona: Personality;
  weights: WeightsBp;
  /** Extra mistake rate from the profile, bp (added to the tier's rate). */
  mistakeBonusBp: number;
  openings: readonly string[];
  /** Item 58 experiment rules (`rules.ts`); absent in the game, where none of the rule blocks below runs. */
  kit?: RuleKit;
}

/** `floor-counter`'s chance in bp for the largest group's share s: (m − 1) × 50%, m = 1 + 2.5 × max(0, s − 0.4) capped at 2. */
export function floorCounterChanceBp(shareBp: number): number {
  return Math.trunc(Math.min(BP, Math.trunc((Math.max(0, shareBp - FLOOR_SHARE_FROM_BP) * FLOOR_SLOPE_X10) / 10)) / 2);
}

/**
 * `floor-counter`'s plan: the largest enemy role group by visible troop value, its share, the chance to answer it, and the
 * train among `trains` that counters it best (null without enemy troops or trains).
 */
export function floorCounterPlan(
  book: CardBook,
  foes: View['foes'],
  trains: readonly BotAction[],
): { group: RoleGroup; shareBp: number; chanceBp: number; action: BotAction } | null {
  const troops = foes.filter((u) => !u.summoned && !u.levy && u.def !== undefined);
  const total = troops.reduce((a, u) => a + u.value, 0);
  if (total <= 0) return null;
  const byGroup = new Map<RoleGroup, number>();
  for (const u of troops) byGroup.set((u.def as UnitCard).group, (byGroup.get((u.def as UnitCard).group) ?? 0) + u.value);
  let group: RoleGroup | null = null;
  let top = 0;
  for (const [g, val] of byGroup) if (val > top) [group, top] = [g, val];
  if (group === null) return null;
  const sample = sampleOfUnits(troops.filter((u) => (u.def as UnitCard).group === group));
  let best: BotAction | null = null;
  let bestScore = -1;
  for (const a of trains) {
    if (a.kind !== 'train') continue;
    const sc = counterScore(book, a.card, sample);
    if (sc > bestScore) [best, bestScore] = [a, sc];
  }
  if (best === null) return null;
  const shareBp = Math.trunc((top * BP) / total);
  return { group, shareBp, chanceBp: floorCounterChanceBp(shareBp), action: best };
}

/** Item 58 change 3 (`rules.ts`): the gate counts as threatened with 2+ enemy troops within 450 lu or a hit in the last 2 s. */
const GATE_WATCH = 450 * MILLI;
const GATE_WATCH_TROOPS = 2;
const GATE_HIT_TICKS = 2 * TICKS_PER_SECOND;
/** `floor-home`: tiers 0-VI. */
const FLOOR_HOME_TO_TIER = 6;
/** `floor-counter`: m = 1 + 2.5 × max(0, s − 0.4), capped at 2; the counter goes with chance (m − 1) × 50%. */
const FLOOR_SHARE_FROM_BP = 4000;
const FLOOR_SLOPE_X10 = 25;
/** `floor-turrets`: the turret count a lone troop never walks into (tiers 0-II may take on one turret). */
const LONE_TURRETS_LOW = 2;
const LONE_TURRETS_HIGH = 1;
const LONE_LOW_TO_TIER = 2;
/** `last-stand` (III+): more than 6 own troops in the horn's band; hold at most 15 s; charge at a 15% enemy base. */
const LS_PLAY_FROM_TIER = 3;
const LS_BAND_TROOPS = 6;
const LS_HOLD_TICKS = 15 * TICKS_PER_SECOND;
const LS_FINISH_BP = 1500;
/** The farthest Hold flag the sim allows (commands.ts: clamped to 320-800 lu). */
const LS_FLAG_LU = 800;
/** `age-window` (change 1's AI term, V+): the press after an age lead lasts 20 s at 0.75 of the push gate. */
const AGE_WINDOW_FROM_TIER = 5;
const AGE_PRESS_TICKS = 20 * TICKS_PER_SECOND;
const AGE_PRESS_GATE_BP = 7500;

/** "within 500 lu of their gate" (push gate). */
const GATE_ZONE = 500 * MILLI;
/** Push gate: each enemy turret counts as 300 gold of defence. */
const TURRET_DEFENCE = 300;
/**
 * Income research while the lane is quiet: before 3:00 and paying back by 6:00 in a format without
 * clocks. With clocks (A18.3.4) both follow the match: before 3/5 of the Overdrive time, and paid back
 * by a minute into Overdrive (Short 3:00 / 6:00 as before, Standard 4:48 / 9:00, Full 7:12 / 13:00).
 */
const TREASURY_BEFORE_TICKS = 180 * TICKS_PER_SECOND;
const TREASURY_PAYBACK_BY_TICKS = 360 * TICKS_PER_SECOND;
const PAYBACK_AFTER_OVERDRIVE = 60 * TICKS_PER_SECOND;
/** No new research with less than this left before the Final Bell: it would not pay (A18.5.8 "value over the rest"). */
const RESEARCH_HORIZON_TICKS = 90 * TICKS_PER_SECOND;
/** Research timing (A18.5.8): the push gate × 0.8 for 20 s after an own Troops item lands (V+) ... */
const OWN_DONE_TICKS = 20 * TICKS_PER_SECOND;
const OWN_DONE_GATE_BP = 8000;
/** ... × 0.9 while the enemy's Troops item is past half (strike before it lands, VII+) ... */
const FOE_STRIKE_FROM_BP = 5000;
const FOE_STRIKE_GATE_BP = 9000;
/** ... and × 1.15 for 15 s after it lands (let the fresh enemy wave come, VII+). */
const FOE_FRESH_TICKS = 15 * TICKS_PER_SECOND;
const FOE_FRESH_GATE_BP = 11500;
/** The timed gate never drops below 0.8 × D. */
const TIMED_GATE_MIN_BP = 8000;
/** A18.6 thin army: myArmy ≥ 1.5 × foeArmy, worth at least 250 gold. */
const THIN_RATIO_BP = 15000;
const THIN_MIN_ARMY = 250;
/** A18.4.2 Fall back: myArmy < 0.5 × foeArmy (foe worth 300+) with the enemy past mid-lane. */
const FALLBACK_RATIO_BP = 5000;
const FALLBACK_MIN_FOE = 300;
/**
 * ... and only once the enemy front is within 200 lu of the turret cover (past mid-lane, and close): falling
 * back from anything past mid-lane added 10 points of Final Bells to the tier V mirror (Standard 26% →
 * 36%, 600 matches); this keeps the win-rate gain over lower tiers at 29.5%.
 */
const FALLBACK_REACH = 200 * MILLI;
/** Hold flag spots: this far inside the turret cover when defending ... */
const FLAG_COVER_MARGIN = 80 * MILLI;
/** ... and, gathering a wave, this far short of mid-lane and of the nearest enemy ground unit. */
const FLAG_STAGE_GAP = 200 * MILLI;
/**
 * A2.10.2 the Siege rope: this long before a rope that runs from Siege, a Holding bot stages forward
 * (short of mid-lane and of the enemy) instead of inside its turret cover, so Siege's charge meets the
 * enemy near mid-lane and not at its own gate, where the rope would take its base. Against `flag_ball`
 * (Short War, n = 200) the turret-cover hold lost 52% under the rope (29% without it).
 */
const ROPE_STAGE_TICKS = 30 * TICKS_PER_SECOND;
/** A flag move smaller than this is not worth a command. */
const FLAG_MIN_MOVE = 60 * MILLI;
/**
 * The Hold flag's switch between defending and the army's centre (F1-AI, review 9's S2 "the Hold flag hunts": 3.6
 * reversals within 3 s a match at tier VII, e.g. 400 → 720 → 320 in 1.7 s): once it defends because the enemy front
 * is in the bot's half, it goes back to the army's centre only when that front is this far past mid-lane ...
 */
const FLAG_MODE_MARGIN = 100 * MILLI;
/** ... and no flag move goes the opposite way of the bot's last one within this long. */
const FLAG_REVERSE_TICKS = 4 * TICKS_PER_SECOND;
/** The over-commit mistake (Hold → Charge) only after holding this long. */
const OVERCOMMIT_AFTER_TICKS = 15 * TICKS_PER_SECOND;
/** Evolve only while no enemy ground unit is within 300 lu of the own gate (unless greedy). */
const EVOLVE_SAFE = 300 * MILLI;
/** m_greed ≥ 1.3 ignores the evolve safety check. */
const GREEDY_BP = 13000;
/** Last Stand: ≥ 4 enemies within 450 lu. */
const LAST_STAND_FOES = 4;
/**
 * A manual Last Stand needs the base this far (bp) above the automatic trigger, plus twice the worst
 * burst of base damage seen over the bot's reaction time.
 */
const LAST_STAND_MARGIN_BP = 150;
/** Power: own base took damage in the last 3 s and value ≥ 100 gold casts whatever the bar (A2.9.9). */
const POWER_HURT_TICKS = 3 * TICKS_PER_SECOND;
const POWER_MIN_VALUE = 100 * MILLI;
/** Personality shift of the ROI bar: (power patience − 50) × 40 bp = (m_patience − 1) × 0.4 (A2.9.9). */
const PATIENCE_SHIFT_NUM = 2;
const PATIENCE_SHIFT_DEN = 5;
/** A cast that would break an active saving goal needs this much more ROI (A2.9.9 gold ledger). */
const GOAL_BAR_BP = 5000;
/** Counter-timing (X): the Home bar rises this much while the enemy banks (army on the lane < 300, gold estimate ≥ 300). */
const COUNTER_TIMING_BP = 3000;
const FOE_BANKING_ARMY = 300;
/** Bait discipline (VII+): no Home cast on covered targets worth less than this (whole gold). */
const BAIT_DISCIPLINE_VALUE = 200;
/** Home reserve (V+): while the Home slot is this far reloaded and the enemy army is worth this much. */
const RESERVE_PPM = 750000;
const RESERVE_FOE_ARMY = 300;
/** Ring reading (V+): the push gate × 1.2 while a scouted enemy Home damage power is ready. */
const RING_GATE_BP = 12000;
/**
 * Bait, then wave (A2.9.9): needs this much banked (milli), sends at most 150 gold of bait, releases after 12 s.
 * Calibrated 500 → 300 (fix pass 2026-09-30): a tier VII bot held 500 in 1 of 5,290 decisions, so the
 * bait fired in 1 of 12 matches; with 300 it fires in every match (28 baits in 12, 5 drew the cast).
 */
const BAIT_BANK = 300 * MILLI;
const BAIT_SPEND = 150 * MILLI;
const BAIT_RELEASE_TICKS = 12 * TICKS_PER_SECOND;
/** No new bait for this long after a release (one bait per enemy reload). */
const BAIT_COOLDOWN_TICKS = 30 * TICKS_PER_SECOND;
/** A bait train outranks every other candidate but Last Stand. */
const BAIT_TRAIN_SCORE = 16000;
/** X: any zone value when the own base is below 25%. */
const LOW_BASE_BP = 2500;
/** Tempest casts into the burst right after the foe evolves. */
const FOE_EVOLVE_WINDOW = 5 * TICKS_PER_SECOND;
/**
 * Lady Angler (`Personality` `ambush`, the Samurai Age's build; item15-samurai-age.md 7.1). Rule 2, the lure: a foe Heavy,
 * charger or Legendary within 300 lu of her front makes her fall back for 4 s, then hold again; at most one lure every
 * 12 s, so she gives ground without running. Rule 4: from 85% of the foe's XP bar she banks (no training or other
 * spending) for at most 15 s per foe age, and for 20 s after the foe evolves she charges, unless outnumbered two to one.
 */
const LURE_REACH = 300 * MILLI;
const LURE_TICKS = 4 * TICKS_PER_SECOND;
const LURE_COOLDOWN_TICKS = 12 * TICKS_PER_SECOND;
const EVOLVE_PUSH_TICKS = 20 * TICKS_PER_SECOND;
const BANK_FROM_XP_BP = 8500;
const BANK_MAX_TICKS = 15 * TICKS_PER_SECOND;
/** Rule 3, the ambush: her drop power waits for the foe's front to pass mid-lane with this many shooters behind it. */
const AMBUSH_SHOOTERS = 2;
/** A shooter for the ambush: its first attack reaches 100 lu or more (the coverage rule's ranged line). */
const AMBUSH_SHOOTER_RANGE = 100 * MILLI;
/**
 * Stance: Hold when myArmy < 0.7 × m_hold × foeArmy with ≥ 2 turrets, or, on the 2,000 lu lane (A17.13
 * retune), against a one-type army (A16.3 rule 3 factor ≥ ×1.5, a 60% role-group share) with any turrets:
 * falling back to the hold line keeps the defender's short walk, where trickling units one by one across
 * 1,000+ lu fed Heavy spam (mono Heavy 63% → 36% vs tier VII in Short War with the three-wide front).
 */
const HOLD_RATIO_BP = 7000;
const HOLD_MIN_TURRETS = 2;
const HOLD_MONO_BP = 20000;
const HOLD_MONO_ARMY = 450;
/** A held enemy line worth this much (whole gold) is a ball (`readsHeldLine`) ... */
const BALL_MIN_VALUE = 300;
/** ... remembered this long once it releases ... */
const BALL_MEMORY_TICKS = 30 * TICKS_PER_SECOND;
/** ... and met at home unless the bot's army is this much bigger (bp). */
const BALL_OUTMATCH_BP = 13000;
/**
 * A line the enemy has held this long is a set ball (a flag ball, not a pause between waves): it has
 * massed in place and fights on its own ground, so it counts this much over its card value (bp).
 */
const BALL_SET_TICKS = 20 * TICKS_PER_SECOND;
const BALL_SET_BP = 15000;
/** Holding on a failed push gate needs a Hold weight of at least 20 (m_hold 0.7). */
const HOLD_ON_GATE_BP = 7000;
/** Attack clock: after 60 s without passing mid-lane, train scores +10% per 5 s (capped at ×3). */
const CLOCK_START = 60 * TICKS_PER_SECOND;
const CLOCK_STEP = 5 * TICKS_PER_SECOND;
const CLOCK_STEP_BP = 1000;
const CLOCK_MAX_BP = 30000;
/** Pop within this much of the cap counts as full for the push gate. */
const POP_FULL_MARGIN = 6;
/**
 * A2.7: pop follows cost in 25-gold steps, so a bank of G gold buys about G ÷ 25 pop. A bank that already
 * buys the rest of the pop cap is the biggest wave the bot can ever field, so it stops banking and goes
 * (the power rework, A2.9: with no free power to thin a turtle's pop-capped defence, a bot banked for an
 * unreachable wave against 4 turrets until the Final Bell).
 */
const GOLD_PER_POP = 25;
/** Kettle's all-in starts at 80% of the XP threshold and adds this to train scores. */
const ALL_IN_XP_BP = 8000;
const ALL_IN_BONUS = 3000;
/** Pressure (bp) at which saving, floating and the opening give way to defence. */
const URGENT_PRESSURE_BP = 5000;
/** The opening is abandoned after 30 s. */
const OPENING_TICKS = 30 * TICKS_PER_SECOND;
/** A Commander's favourite card bonus. */
const FAVORITE_BONUS = 1500;
/** A "float gold" mistake: the bot forgets its tray for this long. */
const FLOAT_IDLE_TICKS = 3 * TICKS_PER_SECOND;
/** Mistake rate ceiling, bp (a bot always plays mostly on purpose). */
const MAX_MISTAKE_BP = 9000;
/** A saving goal's own action gets this bonus once affordable, bp of score. */
const GOAL_BONUS = 15000;
/** A bot keeps a stance at least this long before toggling again (on top of its own 3 s gap, `book.ts`). */
const STANCE_DWELL = 8 * TICKS_PER_SECOND;
/** Pressure (bp) from which a bot below its wanted turret count wants a turret or mount. */
const DEFENCE_PRESSURE_BP = 2500;
/** Bonus for a wanted turret, mount or modernise once affordable, bp of score. */
const WANT_BONUS = 8000;
/** Legendary saving goal: needs m_legendary ≥ 1.0 (weight ≥ 50). */
const LEGENDARY_GOAL_BP = 10000;
/** Turret choice: anti-air turrets are worth this much more while enemy air is on the lane, bp. */
const AIR_TURRET_BONUS_BP = 5000;
/**
 * A16.3 rule 1 (save for a counter): the best counter over the whole tray, gold ignored, must beat the
 * best affordable counter by this much (0.15) to set a saving goal for it.
 */
const COUNTER_GOAL_EDGE_BP = 1500;
/** The counter goal lapses after 8 s ... */
const COUNTER_GOAL_TICKS = 8 * TICKS_PER_SECOND;
/** ... or when an enemy unit comes within 300 lu of the own gate. */
const COUNTER_GOAL_LAPSE = 300 * MILLI;
/**
 * A7.2 "Answer Heavy with Anti-heavy" (owner feedback 2026-09-29, build phase H5; tiers III+): the rule
 * holds while Heavy-group units are at least half the visible enemy army's value and that army is
 * worth at least this much (gold).
 */
const HEAVY_ANSWER_MIN_VALUE = 300;
/** While it holds, a card whose counter score is below 0.40 is not trained ... */
const HEAVY_ANSWER_SKIP_BELOW_BP = 4000;
/** ... as long as a tray card scores 0.65 or more against that army. */
const HEAVY_ANSWER_HAVE_BP = 6500;
/**
 * (c) Heavies within this distance of the gate are camping it: with no turret up, the bot banks for
 * one on a free mount first, since units trained one at a time die at the gate (the mono Heavy trace).
 */
const HEAVY_CAMP_LU = 600 * MILLI;
/**
 * A16.3 rule 3 (answer one-type armies): the counter weight is multiplied by
 * 1 + 2.5 × max(0, s − 0.4), capped at 2, where s is the largest role-group share of the visible enemy
 * army value. The diversity term and the gold float target shrink by the same factor.
 */
const MONO_FROM_BP = 4000;
const MONO_SLOPE = 25;
const MONO_MAX_BP = 20000;
/**
 * `waveCommit`: a committed wave ends once it has lost half its peak value, or once it is worth less
 * than the defence D it faces (A18 retune: charging on below D fed the defender, and tier VI lost 65% of
 * Standard Wars to tier V) ...
 */
const WAVE_END_BP = 5000;
/** ... and a new one needs the push gate plus this margin. */
const WAVE_MARGIN_BP = 11500;
/** `econPlan`: the foe counts as passive after this long without a ground unit on the bot's half ... */
const PASSIVE_FOE_TICKS = 20 * TICKS_PER_SECOND;
/** ... and a Treasury level bought then must pay back within this long (A2.3: levels 1 and 2). */
const PASSIVE_PAYBACK_TICKS = 240 * TICKS_PER_SECOND;
/** `baseTurrets`: a missing base turret or its mount scores this × f_spare (so it waits for spare gold). */
const BASE_TURRET_BONUS = 20000;
/** Research (A18.5.8) scores this once affordable, plus the goal bonus (below a wanted base turret). */
const RESEARCH_SCORE = 3000;
/** Research hint weights (bp): the base preference and how much a matching situation adds. */
const HINT_BASE_BP = 5000;
const HINT_MATCH_BP = 10000;
/** A group share of the visible enemy army (bp) from which a hint counts as matching. */
const HINT_SHARE_BP = 3500;
/** A Troops pick scores up to this much more for the class's share of the bot's own army. */
const HINT_OWN_BP = 8000;
/** m_aggr from which "push" picks suit the bot's style (aggression weight ≥ 80, Kettle). */
const AGGRESSIVE_BP = 13000;
/** Deepening an open line (rank II) scores this much more; a third Troops line this much less. */
const HINT_DEEPEN_BP = 6000;
const MAX_OPEN_LINES = 2;

/** Research picks the bot could start (the view counts a pending research as in progress). */
function startableFor(content: CardBook['content'], v: View): ResearchPickDef[] {
  return startablePicks(content, v.research);
}

/** A16.3 rule 3 factor for the visible enemy army, bp (10,000 = ×1, capped at ×2). */
export function monoFactorBp(foes: readonly { value: number; def?: { group: RoleGroup } | undefined }[]): number {
  let total = 0;
  const by = new Map<RoleGroup, number>();
  for (const u of foes) {
    if (!u.def || u.value <= 0) continue;
    total += u.value;
    by.set(u.def.group, (by.get(u.def.group) ?? 0) + u.value);
  }
  if (total <= 0) return BP;
  let top = 0;
  for (const x of by.values()) top = Math.max(top, x);
  const shareBp = Math.trunc((top * BP) / total);
  return Math.min(MONO_MAX_BP, BP + Math.trunc((MONO_SLOPE * Math.max(0, shareBp - MONO_FROM_BP)) / 10));
}

/**
 * A7.2 "Answer Heavy with Anti-heavy": the visible enemy army is mostly Heavy (Heavy-group value ≥ 50%)
 * and worth at least {@link HEAVY_ANSWER_MIN_VALUE}.
 */
export function heavyDominant(foes: readonly { value: number; def?: { group: RoleGroup } | undefined }[]): boolean {
  let all = 0;
  let heavy = 0;
  for (const u of foes) {
    all += u.value;
    if (u.def?.group === 'heavy') heavy += u.value;
  }
  return all >= HEAVY_ANSWER_MIN_VALUE && heavy * 2 >= all;
}

/**
 * The value of a held enemy line: trained enemy ground units (no summons, levies or air) standing in
 * the enemy's half from mid-lane up to `to` (bot frame, milli-lu). The gate zone beyond `to` is already
 * in the push gate's D.
 */
export function heldLineValue(v: View, mid: number, to: number): number {
  let sum = 0;
  for (const u of v.foes) if (!u.air && !u.summoned && !u.levy && u.p >= mid && u.p < to) sum += u.value;
  return sum;
}

/**
 * The base HP (bp) the falling gate could take at once (A17.3): the max HP of the own trained ground units
 * standing within `gateFall` of the own gate, as a share of the base's max HP.
 */
export function gateFallRiskBp(v: View, book: CardBook): number {
  const e = book.econ;
  const baseHp = v.age ? (book.content.ages[v.age]?.baseHp ?? 0) * 100 : 0;
  if (e.gateFall <= 0 || e.gateFallHpBp <= 0 || baseHp <= 0) return 0;
  let hp = 0;
  for (const u of v.mine) if (!u.air && !u.summoned && u.p <= e.gateFall) hp += u.maxHp;
  // It is base damage, so Siege's multiplier applies (the Last Base Standing step's when there is one).
  const esc = v.obs.escalation;
  const step = esc && esc.step > 0 ? esc.steps[esc.step - 1] : undefined;
  const siegeBp = v.phase !== 'siege' ? BP : step ? step.baseDamageBp : book.content.economy.siege.baseDamageBp;
  return Math.trunc((Math.trunc((Math.trunc((hp * e.gateFallHpBp) / BP) * siegeBp) / BP) * BP) / baseHp);
}

/** When income research is worth buying on a quiet lane (see TREASURY_BEFORE_TICKS). */
function incomeTiming(clock: MatchClock): { before: number; paybackBy: number } {
  const od = clock.overdrive;
  if (od === null) return { before: TREASURY_BEFORE_TICKS, paybackBy: TREASURY_PAYBACK_BY_TICKS };
  return { before: Math.trunc((od * 3) / 5), paybackBy: od + PAYBACK_AFTER_OVERDRIVE };
}

/** A2.10.2: a Siege rope that runs from Siege starts within {@link ROPE_STAGE_TICKS} (Overdrive only). */
function ropeSoon(obs: Observation, now: number): boolean {
  const first = obs.escalation?.steps[0];
  return obs.phase === 'overdrive' && first !== undefined && first.crumbleBpPerSec > 0 && first.tick - now <= ROPE_STAGE_TICKS;
}

export class Brain {
  goal: SavingGoal | null = null;
  spending = true;
  /** A16.3 rule 1: the counter the bot is saving for, and when that goal lapses. */
  private counterGoal: { card: CardId; amount: number; until: number } | null = null;
  /** A7.2 (c): the nearest camping Heavy's distance from the gate (milli-lu) while the camp turret goal holds. */
  private campReach: number | null = null;
  /** When the brain last chose a stance change (a mistaken one included, F1-AI). */
  private stanceTick = -1000000;
  /** The Hold flag's last spot was a defending one (F1-AI: the switch's margin, `flagSpot`). */
  private flagDefends = false;
  /** The bot's last Hold flag move: when, and which way (+1 forward, -1 back; F1-AI: `flagReverses`). */
  private flagMove: { tick: number; dir: number } | null = null;
  /** When the brain last started a research item (A18.5.8 research gap). */
  private researchTick = -1000000;
  /** The research pick the bot is saving for. */
  private researchPlan: string | null = null;
  /** A "float gold" mistake leaves the tray untouched until this tick. */
  private idleUntil = 0;
  /** `waveCommit`: the peak army value of the wave now charging, or null while none is. */
  private wavePeak: number | null = null;
  /** The wave now charging started at the pop cap: it ends only on losing half its peak, not on D. */
  private waveCapped = false;
  /**
   * Bait, then wave (A2.9.9): when the bait started, the observation tick it was decided on (an enemy
   * telegraph seen after it is the cast the bait drew) and the gold (milli) spent on it; null when not baiting.
   */
  private bait: { start: number; seenAt: number; spent: number; cycle?: true } | null = null;
  private baitCooldownUntil = 0;
  /** The age a camp was last placed in (A16.14.7: once per age stay), or null. */
  private campAge: number | null = null;
  /** When a held enemy line worth {@link BALL_MIN_VALUE} or more was last seen (`readsHeldLine`). */
  private ballSeenTick = -1000000;
  /** When the enemy's current Hold began (null while it is not Holding). */
  private foeHoldSince: number | null = null;
  /** When the bot last read a held shield ball (SIG-AI job 3, `balls.ts`). */
  private shieldSeen = -1000000;
  /** When the bot last read a held line ball behind a stagger or Cover front (SIG-AI job 5, `balls.ts`). */
  private lineSeen = -1000000;
  /**
   * The card the bot trained last, how many times in a row, and the run's length against a shield ball once drawn (0
   * before; SIG-AI job 4: the shield answer keeps the bot's card variety).
   */
  private lastTrain: { card: CardId; run: number; cap: number } | null = null;
  /**
   * The bot's last four trains, newest last (F1-AI: a raider's bonuses wait while one of the last two was a raider;
   * Cover's answers halve per answer among them).
   */
  private recentTrains: CardId[] = [];
  /** Own camp ids already seen (`trackCamps`). */
  private readonly seenCamps = new Set<number>();
  /**
   * Signatures (A18.17.11): the shields of the Legion cards scouted this decision (V+), the partner roles a
   * formation card trained in a banked wave wants next and until when (V+), and when the bot began holding a
   * passed push gate to form up or wait for its War Cry (V+, VII+). Drop-1 facts only: empty on live content.
   */
  private shields: ShieldFacts[] = [];
  private pairOpen: { roles: readonly FormationRole[]; until: number } | null = null;
  private formUpSince: number | null = null;
  /** Drop 2: a Firing Line card trained in a banked wave wants its own card next (V+), and until when. */
  private lineOpen: { card: CardId; until: number } | null = null;
  /** Drop 2: what this decision's train rules read (for the trace), or null. */
  private sig2Read: NonNullable<DecisionTrace['sig2']> | null = null;
  /** Drop 3 (`sig3.ts`): the pulse marks, the Charge tap and the split wave, and this decision's reads (for the trace). */
  private readonly sig3 = new Sig3Track();
  private sig3Read: Sig3Read = {};
  private readonly opening: OpeningPlan;
  private openingIndex = 0;
  /** Item 58 `trace` rule: the threatened-gate decisions (empty without the rule). */
  readonly homeTrace: HomeTraceEntry[] = [];
  /** Item 58 `last-stand` rule: when the current hold around the enemy horn began, and when the next may start. */
  private lsHoldSince: number | null = null;
  private lsNextHold = 0;
  /** Lady Angler (`ambush`): the lure under way and when the next may start; the bank before the foe's evolve. */
  private lureSince: number | null = null;
  private lureNext = 0;
  private bankSince: number | null = null;
  private bankDoneAge = -1;
  /** The First Cut (item 15 4.8; `firstCut.ts`): the bait episode under way and when the next may start (V+). */
  private cutBait: CutBaitState | null = null;
  private cutBaitRest = 0;
  /** The bait episodes opened and how each ended (the tools' firing rows read it; no decision does). */
  readonly cutTally: CutBaitTally = { episodes: 0, drawn: 0, none: 0, wait: 0, cut: 0 };
  /** Item 58 `age-window` rule: the bot's age at its last decision and when it last reached a new age. */
  private ageSeen = 0;
  private ageUpTick = -1000000;

  constructor(
    private readonly cfg: BrainConfig,
    rng: Sfc32State,
  ) {
    this.opening = parseOpenings(cfg.openings, rng);
  }

  /** True while opening steps remain. */
  get inOpening(): boolean {
    return this.openingIndex < this.opening.steps.length;
  }

  /** Decides at most one action for the view (the controller only asks while the action cap has room). */
  decide(v: View, mem: BotMemory, rng: Sfc32State): DecisionTrace {
    const { book, tier: t, persona: P, weights: W } = this.cfg;
    const e = book.econ;
    const obs = v.obs;
    const siege = v.phase === 'siege';
    const hot = v.phase === 'overdrive' || siege;

    // Signatures (A18.17.11, V+): the Legion cards scouted (their shields steer the turret choice).
    this.shields = legionShields(v, mem, book, t);
    this.sig2Read = null;
    // Drop 3 (`sig3.ts`): every drop-3 rule sleeps unless the content carries drop-3 facts (live, drops 1 and 2: never).
    const s3 = sig3On(book);
    this.sig3Read = {};
    if (s3 && t.sig3Plans) this.sig3.observe(v, t.decisionTicks);

    // Situation (A7.2). The pressure reads threats (A18.17.11, `estimate.ts`): a charging troop counts double. An
    // unblocked raider in the bot's half is a base threat wherever it stands, for the base's own defence (turrets and
    // mounts). On live content both are the plain value sum.
    // Drop 3 (A18.17.18 "Estimates"): a diver in its telegraph counts ×1.5 when own troops stand under its point.
    const pressureValue = gateThreat(v, PRESSURE_RADIUS) + (s3 ? diveThreatExtra(v, PRESSURE_RADIUS) : 0);
    const pressure = fPressure(pressureValue);
    const urgent = pressure >= URGENT_PRESSURE_BP;
    // Drop 2 (III+, `signatures2.ts`): an enemy tunneler on its way is a base threat for the same defence.
    // Drop 3 (III+, `sig3.ts`): an unblocked overrunner is a base threat for the same defence, as a raider is.
    const turretPressure = fPressure(
      pressureValue + raidThreat(v, PRESSURE_RADIUS, e.midLane) + (t.sig2Answers ? tunnelThreat(v) : 0) + (s3 && t.sig3Answers ? overrunThreat(v, PRESSURE_RADIUS, e.midLane) : 0),
    );
    const foeTurrets = obs.foe.turrets.filter((x) => x !== null).length;
    const foeGold = Math.trunc(mem.estimator.gold / MILLI);
    // A17.13: enemy units in their gate zone count only after the opening (30 s). Freshly spawned units
    // stand there on their way out, and on the 2,000 lu lane holding back for them delayed the first clash
    // to ~0:38 (A17.14 wants 0:11-0:16). Turrets always count.
    const gateUnits = v.now >= OPENING_TICKS ? foeValueIn(v, LANE_MLU - GATE_ZONE, LANE_MLU) : 0;
    // A16.14.7: enemy walls and towers near their gate add 2 × their price, camps and traps 1 × (forts
    // are never in `v.foes`, so `gateUnits` never counts them twice).
    // A held enemy line (VI+, `readsHeldLine`): while the enemy Holds, its ground army in its own half
    // short of the gate zone also stands between the wave and the gate (the `flag_ball` row, A18.12).
    // It only holds the charge back: the bank is sized on the fixed defence (an army that can march at any
    // moment is met by training up at home, not by banking), and the pop cap goes only at parity with it.
    if (obs.foe.stance !== 'hold') this.foeHoldSince = null;
    else if (this.foeHoldSince === null) this.foeHoldSince = v.now;
    // A held long-range ball (SIG-AI job 2, V+, `balls.ts`): the enemy army fields Long range troops worth
    // LONG_RANGE_BALL_MIN or more; its held line is read from tier V for it (the push gate reads other held lines from
    // VI as before), and it is set once held BALL_SET_TICKS with BALL_MIN_VALUE or more on the line.
    const ballRaw = (t.readsHeldLine || t.answersBall) && obs.foe.stance === 'hold' ? heldLineValue(v, e.midLane, LANE_MLU - GATE_ZONE) : 0;
    const heldRaw = t.readsHeldLine ? ballRaw : 0;
    const setBall = this.foeHoldSince !== null && v.now - this.foeHoldSince >= BALL_SET_TICKS;
    const lrBall = t.answersBall && longRangeValue(v) >= LONG_RANGE_BALL_MIN;
    const lrSet = lrBall && setBall && ballRaw >= BALL_MIN_VALUE;
    // A held shield ball (SIG-AI job 3, V+, `balls.ts`): a held line worth BALL_MIN_VALUE or more with Shield Wall troops
    // in front, read once the enemy has held it SHIELD_BALL_READ_TICKS. The reading lasts SHIELD_BALL_MEMORY_TICKS after
    // the bot last saw it, as a player remembers how the enemy plays: its front thins as the fight goes on, it charges at
    // the pop cap and holds again below half.
    const readSince = this.foeHoldSince !== null && v.now - this.foeHoldSince >= SHIELD_BALL_READ_TICKS;
    if (t.answersBall && readSince && ballRaw >= BALL_MIN_VALUE && isShieldBall(shieldWallValue(v, e.midLane, LANE_MLU - GATE_ZONE), ballRaw)) this.shieldSeen = v.now;
    const shieldBall = t.answersBall && v.now - this.shieldSeen <= SHIELD_BALL_MEMORY_TICKS;
    const shieldHeld = shieldBall && obs.foe.stance === 'hold' && ballRaw > 0;
    // A held line ball (SIG-AI job 5, V+, `balls.ts`, drop facts only): a held line worth LINE_BALL_MIN_VALUE or more with
    // a stagger or Cover front, read after LINE_BALL_READ_TICKS, remembered as the shield ball is, and fought as one.
    const lineSince = this.foeHoldSince !== null && v.now - this.foeHoldSince >= LINE_BALL_READ_TICKS;
    if (t.answersBall && lineSince && ballRaw >= LINE_BALL_MIN_VALUE && isLineBall(lineFrontValue(v, e.midLane, LANE_MLU - GATE_ZONE), ballRaw)) this.lineSeen = v.now;
    const lineBall = t.answersBall && v.now - this.lineSeen <= SHIELD_BALL_MEMORY_TICKS;
    const lineHeld = lineBall && obs.foe.stance === 'hold' && ballRaw > 0;
    const heldLine = setBall ? mulBp(heldRaw, BALL_SET_BP) : heldRaw;
    // A18.17.11 (V+): an enemy turret the shields of the bot's leading legionary stop counts half.
    const fixedDefence = gateUnits + turretDefence(v, book, t.sigLegion, TURRET_DEFENCE) + fortDefence(v.foeForts, v.foeTraps);
    // SIG-AI job 2 (V+): a held long-range ball is fought early and often, before it masses (traced: tier V, which
    // goes at it whenever its army can, kept it small; the held-line reading let it mass to the pop cap, where it
    // beat an army of equal value). Its D is its own plain value, not its turrets: it holds at its flag, outside
    // their reach.
    const lrHeld = lrBall && obs.foe.stance === 'hold' && ballRaw > 0;
    // SIG-AI job 3: a held shield ball's D is its plain value too.
    const defence = lrHeld || shieldHeld || lineHeld ? ballRaw : fixedDefence + heldLine;
    // Attack clock (A7.2): after 60 s without a ground unit past mid-lane, train scores rise 10% per 5 s,
    // and the push gate relaxes by 0.1 per 5 s down to parity, so two banking bots cannot stall a match.
    const quiet = v.now - mem.pastMidTick;
    const clockSteps = quiet >= CLOCK_START ? Math.trunc((quiet - CLOCK_START) / CLOCK_STEP) : 0;
    const clockBp = Math.min(CLOCK_MAX_BP, BP + CLOCK_STEP_BP * clockSteps);
    const clock = observedClock(book, obs);
    const baseGateBp = Math.max(BP, P.pushGateBp - CLOCK_STEP_BP * clockSteps);
    let gateBp = hot ? BP : Math.max(TIMED_GATE_MIN_BP, mulBp(baseGateBp, this.researchTimingBp(v, mem)));
    // A2.9.9 ring reading (V+): a scouted enemy Home bombard or sweep that is ready asks 20% more army
    // (the ring and the card are public once cast; the enemy's gold is not, so it is a read, not a certainty).
    const foeHome = obs.foe.powers.home;
    const foeHomeInfo = foeHome?.card ? book.powerInfo[foeHome.card] : undefined;
    const foeHomeArea = foeHomeInfo !== undefined && (foeHomeInfo.def.family === 'bombard' || foeHomeInfo.def.family === 'sweep');
    const foeHomeReady = foeHomeArea && (foeHome?.ppm ?? 0) >= PPM;
    if (t.readsRings && foeHomeReady && !hot) gateBp = mulBp(gateBp, RING_GATE_BP);
    // Queue item 42 (mint.ts, V+): a standing enemy Mint with payouts left is worth raiding: the gate drops 10% (Rook 15%),
    // from VII only while the army is worth at least D. Without Mints the gate is unchanged.
    if (!hot) gateBp = mintRaidGate(gateBp, { raid: t.mintRaid, parity: t.mintRaidParity, answer: P.fortAnswer, foeForts: v.foeForts, myArmy: v.myArmy, defence, floorBp: TIMED_GATE_MIN_BP });
    // Item 58 `age-window` (change 1's AI term; experiment rule, never on in the game): press an age lead, hold out a
    // deficit until the own Ascension.
    const ageRule = this.cfg.kit?.rules.ageWindow === true && t.tier >= AGE_WINDOW_FROM_TIER;
    if (v.ageIndex > this.ageSeen) this.ageUpTick = v.now;
    this.ageSeen = v.ageIndex;
    const agePress = ageRule && !hot && v.ageIndex > obs.foe.ageIndex && v.now - this.ageUpTick <= AGE_PRESS_TICKS;
    const ageBehind = ageRule && !hot && obs.foe.ageIndex > v.ageIndex;
    if (agePress) gateBp = mulBp(gateBp, AGE_PRESS_GATE_BP);
    // A new wave goes at LR_BALL_WAVE_BP of a long-range ball's value and at SHIELD_BALL_WAVE_BP of a shield ball's (the
    // wave margin included): a shield front needs parity, where 0.6 breaks a thin one (SIG-AI job 3).
    if (lrHeld && !hot) gateBp = Math.trunc((LR_BALL_WAVE_BP * BP) / WAVE_MARGIN_BP);
    else if ((shieldHeld || lineHeld) && !hot) gateBp = Math.trunc((SHIELD_BALL_WAVE_BP * BP) / WAVE_MARGIN_BP);
    // An army at the pop cap cannot grow by banking, so it goes.
    const popFull = v.popCommitted + POP_FULL_MARGIN >= e.popCap && v.myArmy >= heldLine;
    // A18.6 (Normal and up): an army 1.5× the enemy's that can soak its turrets goes, whatever the gate.
    const thin = t.punishThin && v.myArmy >= THIN_MIN_ARMY && v.myArmy * BP >= THIN_RATIO_BP * v.foeArmy && v.myArmy >= TURRET_DEFENCE * foeTurrets;
    let pushOk = siege || popFull || thin || v.myArmy * BP >= gateBp * defence;
    if (t.waveCommit) {
      // Waves, not trickles (owner feedback 2026-09-28): a wave that passed the gate keeps going until it
      // has lost half its peak value or is worth less than D; a new wave needs a 15% margin over the gate.
      // A wave from the pop cap cannot be topped up by waiting, so it is not called off on D alone.
      if (this.wavePeak !== null && (v.myArmy < mulBp(this.wavePeak, WAVE_END_BP) || (!this.waveCapped && v.myArmy < defence))) this.wavePeak = null;
      if (this.wavePeak === null && (siege || popFull || thin || v.myArmy * BP >= mulBp(gateBp, WAVE_MARGIN_BP) * defence)) {
        this.wavePeak = v.myArmy;
        this.waveCapped = popFull && !siege;
      }
      if (this.wavePeak !== null) this.wavePeak = Math.max(this.wavePeak, v.myArmy);
      pushOk = siege || this.wavePeak !== null;
    }
    // A16.14.3/A16.14.7: summons (levies always march; drops, riders, the Vanguard) never count as the
    // enemy on the bot's half.
    const foeOnMyHalf = v.foes.some((u) => u.p < e.midLane && !u.summoned && !u.levy);
    // A2.10.1 Last Base Standing: a bot whose base crumbles while the enemy's does not (the fight is in its
    // own half) goes all-in, the same branch Kettle uses before an evolve: Charge, no saving, every coin
    // into its strongest affordable wave.
    const esc = obs.escalation;
    // Not in a timed war's Siege rope (A2.10.2): there the Final Bell still ends the war, and feeding every
    // coin into a stronger line only lost faster (flag_ball, Short War, n = 200: 47% with the all-in, 41.5%
    // without it).
    const crumblingAlone = esc !== undefined && esc.finalBellTick === null && esc.crumbling[obs.side] && !esc.crumbling[obs.side === 0 ? 1 : 0];
    const allIn = crumblingAlone || (P.allInBeforeEvolve && !siege && (v.evolveReady || (obs.me.xpBp >= ALL_IN_XP_BP && obs.me.xpBp < BP)));
    // Push gate (A7.2 anti-turtle): the bot charges past mid-lane only with myArmy ≥ gate × D. When the
    // gate fails it banks instead of feeding units into the turrets one by one: a Treasury saving goal
    // (below its cap), a preference for range ≥ 250, a Hold at the line where the tier allows it, and no
    // training until its gold can lift the army over the gate in one wave, which it then spends at once.
    const gateFailed = !pushOk && !foeOnMyHalf && !allIn;
    const waveGold = mulBp(t.waveCommit ? mulBp(gateBp, WAVE_MARGIN_BP) : gateBp, fixedDefence) - v.myArmy;
    // Facing a held line it cannot beat yet: hold inside the turret cover and train up to meet its charge.
    const facingBall = heldLine > 0 && gateFailed;
    if (heldRaw >= BALL_MIN_VALUE) this.ballSeenTick = v.now;
    // The ball released (its army comes into the bot's half within 30 s of holding its line): unless
    // clearly stronger, meet it inside the turret cover instead of charging out into the open field.
    const ballCharging = foeOnMyHalf && v.now - this.ballSeenTick <= BALL_MEMORY_TICKS && v.myArmy * BP < BALL_OUTMATCH_BP * v.foeArmy;
    const capGold = Math.max(0, e.popCap - POP_FULL_MARGIN - v.popCommitted) * GOLD_PER_POP;
    // SIG-AI job 2 (V+, `balls.ts`): a set long-range ball is matched by training, not by banking for a wave: while the
    // bot's army is worth less than the ball, the failed gate neither banks nor sends a bank-up wave nor starts a
    // Treasury goal (traced: the bot sat on a 100-300 gold army for three minutes while the ball massed to 1,300).
    const keepPace = lrSet && gateFailed && v.myArmy < ballRaw;
    const banking = gateFailed && !keepPace && v.gold < Math.min(waveGold, capGold) * MILLI;
    let wave = gateFailed && !banking && !keepPace;

    // Bait, then wave (A2.9.9, VII+; Tempest from V): with a wave's gold banked and the enemy's Home
    // bombard or sweep ready, send ≤ 150 gold of the cheapest units first, train nothing else, and release
    // the bank when the enemy casts (their telegraph) or after 12 s.
    // Not into a held long-range ball (SIG-AI job 2): every bait charged the whole army at it.
    const baitOn = (t.bait || t.tier >= P.baitFromTier) && !lrHeld;
    // The bait also goes into a full ring whose card is not scouted yet (in a new age the enemy's power
    // is unknown until its first cast; waiting for the scout left the bait unused in 11 of 12 matches).
    const foeHomeLoaded = foeHomeReady || (foeHome !== null && foeHome.card === null && foeHome.ppm >= PPM);
    // Drop 3 (VII+, `sig3.ts`): a primed Time Stop, EMP or pulse is baited with the cheapest card the same way, and
    // released once its glint goes out (the cycle is spent).
    const cycleBaitOn = s3 && t.sig3Timing && !lrHeld;
    if (this.bait) {
      const b = this.bait;
      const drawn = b.cycle ? !baitableCycle(v) : mem.foeCastTick.home > b.seenAt;
      if (drawn || v.now - b.start >= BAIT_RELEASE_TICKS || urgent || foeOnMyHalf || siege) {
        this.bait = null;
        this.baitCooldownUntil = v.now + BAIT_COOLDOWN_TICKS;
        wave = true;
        this.spending = true;
      }
    } else if (baitOn && v.now >= this.baitCooldownUntil && foeHomeLoaded && (pushOk || wave) && v.gold >= BAIT_BANK && !foeOnMyHalf && !urgent && !siege && !allIn) {
      this.bait = { start: v.now, seenAt: obs.tick, spent: 0 };
    } else if (cycleBaitOn && v.now >= this.baitCooldownUntil && baitableCycle(v) && (pushOk || wave) && v.gold >= BAIT_BANK && !foeOnMyHalf && !urgent && !siege && !allIn) {
      this.bait = { start: v.now, seenAt: obs.tick, spent: 0, cycle: true };
    }
    // The bank comes first (A2.9.9: a 40 s Home reload is shorter than banking a wave, so the bait only
    // works with the gold already saved): while the enemy's Home area power is ready, a wave the gate
    // would send waits until 500 is banked (measured: tier VII vs V Standard Bell 41% → 31%, same wins).
    let baitHold = false;
    if (baitOn && !this.bait && v.now >= this.baitCooldownUntil && foeHomeLoaded && (pushOk || wave) && !facingBall && v.gold < BAIT_BANK && !foeOnMyHalf && !urgent && !hot && !allIn) {
      wave = false;
      baitHold = true;
    }
    const baiting = this.bait !== null;
    if (this.bait?.cycle) this.sig3Read.cycleBait = true;
    // Drop 3 (V+, `sig3.ts`): a banked wave against a primed diver or Clock Titan, or a Moon Whale, goes in two halves at
    // least 3 s apart: the first half, a wait, then the rest, each spent as a wave.
    const split = s3 && t.sig3Plans && !baiting && !allIn && !urgent && !siege ? this.sig3.splitGate(v.now, v.gold, wave && splitWanted(v, book), this.spending || wave) : null;
    if (split?.force) wave = true;
    const splitPhase = s3 ? this.sig3.splitPhase : null;
    if (splitPhase) this.sig3Read.split = splitPhase;

    // Saving goals (A7.2: "Bank 350 for a Legendary" or "bank for Treasury"): trains that would dip
    // below the goal wait, and the goal's own action gets a bonus once affordable, so the bot visibly
    // saves and then buys.
    // The Treasury is the Economy track's income picks now (A18.5.4): Granary, then Market.
    const treasuryMax = Math.max(t.treasuryMax, P.treasuryRushLevel);
    const incomePick = nextIncomePick(book.content, v.research);
    const nextTreasury = incomePick ? researchCost(book.content, incomePick) * MILLI : null;
    const incomePerSec = incomePick ? Math.max(1, pickIncomeMilliPerSec(incomePick)) : 1;
    const incomeWindow = incomeTiming(clock);
    const rushing = P.treasuryRushLevel > 0 && v.treasury < P.treasuryRushLevel && v.now < msToTicks(P.treasuryRushByMs);
    const legendaryCard = v.tray.find((s) => s.card.legendary)?.card ?? null;
    const mono = monoFactorBp(v.foes);
    // A16.3 rule 1: a counter goal lives 8 s, or until an enemy unit reaches 300 lu of the own gate.
    // A7.2 "Answer Heavy with Anti-heavy" (a): against a Heavy-dominant army the goal does not lapse
    // when enemies near the gate (the 8 s limit still applies), so the bot banks for the answer
    // instead of trickling cheap units into the Heavies.
    const heavyAnswer = t.counterDepth > 0 && heavyDominant(v.foes);
    const cg = this.counterGoal;
    if (cg && (v.now >= cg.until || allIn || (!heavyAnswer && v.foes.some((u) => u.p <= COUNTER_GOAL_LAPSE)) || !v.tray.some((s) => s.card.id === cg.card))) this.counterGoal = null;
    if (this.counterGoal && v.gold >= this.counterGoal.amount) this.counterGoal = null;
    this.goal = null;
    // A7.2 "Answer Heavy with Anti-heavy" (c): Heavies camp near the gate and no turret is up: bank for
    // the first turret on a free mount (it shoots every Heavy at the gate; units trickle into them).
    // The turret must reach the campers: a mortar's minimum range misses Heavies at the gate (the
    // Industrial trace: the goal picked the Mortar Pit, min 60 lu, while Steam Golems stood 24 lu out).
    let campReach = Number.MAX_SAFE_INTEGER;
    if (heavyAnswer && !allIn && v.turretsBuilt === 0) {
      for (const u of v.foes) if (!u.air && u.def?.group === 'heavy' && u.p <= HEAVY_CAMP_LU) campReach = Math.min(campReach, u.p);
    }
    this.campReach = campReach < Number.MAX_SAFE_INTEGER ? campReach : null;
    const campTurret = this.campReach !== null ? this.chooseTurretAt(v, Number.MAX_SAFE_INTEGER) : null;
    this.trackCamps(v);
    // A16.14.7: the fort is planned inside the gold ledger, after the camp turret and counter goals.
    const fortIn: FortPlanInput | null = this.opening.noFort
      ? null
      : {
          book,
          tier: t,
          persona: P,
          banking,
          goal: null,
          urgent,
          afterOpening: v.now >= OPENING_TICKS,
          campAge: this.campAge,
          force: this.opening.fortForce,
          siegeTick: clock.siege,
        };
    const fortSave = fortIn && !allIn ? fortGoal(v, fortIn) : null;
    if (campTurret) this.goal = { kind: 'turret', amount: campTurret.cost, card: campTurret.card };
    else if (fortSave?.why === 'defend') this.goal = { kind: 'fort', amount: fortSave.amount };
    else if (this.counterGoal) this.goal = { kind: 'counter', amount: this.counterGoal.amount, card: this.counterGoal.card };
    else if (!urgent && !allIn) {
      // Treasury pays back in 133-367 s (A2.3), so a bot banks for it while the lane near its gate is
      // quiet in the first 3:00, up to its tier's Treasury max, and whenever the push gate says bank.
      const quietGate = !v.foes.some((u) => u.p <= e.midLane);
      // In a quiet moment a level is only worth it while it still pays back by 6:00.
      const paysBack = nextTreasury !== null && v.now + Math.trunc((nextTreasury * TICKS_PER_SECOND) / incomePerSec) <= incomeWindow.paybackBy;
      // SIG-AI job 2 (V+): no War Council item while a set long-range ball masses; the gold goes into the army.
      const research = !lrSet && this.researchDue(v, clock) ? this.plannedResearch(v, mem, rng, clock) : null;
      if (nextTreasury !== null && v.treasury < treasuryMax && (rushing || (((gateFailed && !keepPace) || (quietGate && paysBack)) && v.now < incomeWindow.before) || (quietGate && this.passiveTreasury(v, mem, nextTreasury, incomePerSec)))) {
        this.goal = { kind: 'treasury', amount: nextTreasury };
      } else if (fortSave?.why === 'camp' || fortSave?.why === 'mint') {
        this.goal = { kind: 'fort', amount: fortSave.amount };
      } else if (legendaryCard && !v.legendaryInField && W.legendary >= LEGENDARY_GOAL_BP && !gateFailed) {
        // A16.3 rule 4: no Legendary saving goal while the push gate fails.
        this.goal = { kind: 'legendary', amount: legendaryCard.cost, card: legendaryCard.id };
      } else if (research) {
        // A18.5.8: the War Council item comes after the Treasury (income) and Legendary goals.
        this.goal = { kind: 'research', amount: researchCost(book.content, research) * MILLI, pick: research.id };
      }
    }
    const goalBonus = (kind: SavingGoal['kind']): number => (this.goal?.kind === kind ? GOAL_BONUS : 0);
    // `econPlan`: a Treasury goal is bought before the push-gate wave spends the gold.
    if (t.econPlan && this.goal?.kind === 'treasury' && v.gold < this.goal.amount && !urgent) wave = false;

    // Wanted turrets (docs/decisions.md, WP3): a bot below its wanted turret count for the age buys a
    // turret or a mount under pressure, and a rebuilding tier modernises when things are calm. These do
    // not pause training; the bonus only makes them win when the gold is there.
    const mountCap = Math.min(e.mountCount, t.maxTurrets);
    const wantedTurrets = Math.min(t.maxTurrets, 1 + Math.trunc((v.ageIndex * W.turret) / BP));
    // `baseTurrets` (owner feedback 2026-09-28): from Bronze on the upper tiers keep 1-2 turrets up on
    // spare gold, without waiting for pressure (the turrets pay for themselves in bounties). SIG-AI job 3: no more than
    // SHIELD_BALL_BASE_TURRETS while a shield ball is read; it holds out of their reach, and the gold goes to the army.
    const baseTurrets = v.ageIndex >= 1 && !allIn && this.goal?.kind !== 'treasury' ? (shieldBall || lineBall ? Math.min(t.baseTurrets, SHIELD_BALL_BASE_TURRETS) : t.baseTurrets) : 0;
    const wantTurret = v.turretsBuilt < wantedTurrets && !allIn && turretPressure >= DEFENCE_PRESSURE_BP ? WANT_BONUS : 0;
    const baseWant = v.turretsBuilt < baseTurrets ? BASE_TURRET_BONUS : 0;
    const wantModernise = !urgent && !allIn ? WANT_BONUS : 0;

    // Gold float (A7.3): let gold pile up to the float target, then spend it down.
    // An active saving goal raises the float to the goal, so the bot visibly banks (A7.2 "pause training").
    const cheapest = v.tray.reduce((m, s) => Math.min(m, s.card.cost), Number.MAX_SAFE_INTEGER);
    // A16.3 rule 3: the float target shrinks against a one-type army.
    // A2.9.9 gold ledger (V+): the Home power's cost joins the float target while its slot is ≥ 75%
    // reloaded and an enemy army worth 300+ is on the lane.
    const home = v.powerSlots.find((x) => x.slot === 'home');
    const reserve = t.homeReserve && home && home.info.harmful && home.ppm >= RESERVE_PPM && v.foeArmy >= RESERVE_FOE_ARMY ? home.cost : 0;
    // Item 58 change 3 (experiment rules, `rules.ts`; never on in the game). The trace found the Home power short of gold at
    // a threatened gate (the bot spent every coin on troops), so under `floor-home` its cost is kept back from the trains
    // while the gate is threatened and the slot is 75% or more reloaded (tiers 0-VI).
    const kit = this.cfg.kit;
    const watch = kit ? this.gateWatch(v, mem) : null;
    const floorSave = kit?.rules.floorHome === true && watch?.threatened === true && t.tier <= FLOOR_HOME_TO_TIER && home !== undefined && home.info.harmful && home.ppm >= RESERVE_PPM ? home.cost : 0;
    const floatTarget = Math.trunc((t.goldFloat * MILLI * BP) / mono) + reserve;
    if (v.gold >= Math.max(floatTarget, this.goal?.amount ?? 0) || wave) this.spending = true;
    else if (v.gold < cheapest) this.spending = false;
    // A7.2 (c): while banking for the camp turret, the trains wait even under pressure (a unit trained
    // alone spawns into the campers and dies; `urgent` would otherwise spend the goal away).
    const campBank = campTurret !== null && v.gold < campTurret.cost;
    const mayTrain = (!banking || split?.force === true) && split?.train !== false && !baiting && !baitHold && !campBank && v.now >= this.idleUntil && (this.spending || urgent || allIn);
    if (split?.force && v.gold < cheapest) this.sig3.endSplit();
    const guardTrain = !baiting && t.sig2Plans && book.sigActive && (tunnelGuardWanted(v, book) || raidGuardWanted(v, book));

    const cand: Scored[] = [];
    const add = (action: BotAction, score: number): void => {
      cand.push({ action, score });
    };
    const opts: MistakeOptions = {};

    // Train. Against a shield ball, the length of the current run of one card is drawn once (SIG-AI job 4).
    if (shieldBall && this.lastTrain && this.lastTrain.cap === 0) this.lastTrain.cap = shieldRunCap(rng);
    let trains = this.trainCandidates(v, mem, { banking: gateFailed && !keepPace, allIn, clockBp, mono, wave, ballMix: lrHeld, shieldMix: shieldBall, lineMix: lineBall });
    // A16.3 rule 1: the best counter is out of reach but clearly better than anything affordable: save
    // for it (the goal replaces a Treasury or Legendary goal, and the trains are scored again under it).
    // A defensive fort goal (A16.14.7) is not replaced by a counter goal: the wall is for the wave now coming.
    const fortDefendGoal = fortSave?.why === 'defend' && this.goal?.kind === 'fort';
    if (!this.counterGoal && !allIn && !fortDefendGoal && trains.counterGoal && (heavyAnswer || !v.foes.some((u) => u.p <= COUNTER_GOAL_LAPSE))) {
      const c = trains.counterGoal;
      this.counterGoal = { card: c.card, amount: c.cost, until: v.now + COUNTER_GOAL_TICKS };
      this.goal = { kind: 'counter', amount: c.cost, card: c.card };
      this.spending = false;
      trains = this.trainCandidates(v, mem, { banking: gateFailed && !keepPace, allIn, clockBp, mono, wave, ballMix: lrHeld, shieldMix: shieldBall, lineMix: lineBall });
    }
    // Item 58 `floor-turrets`: no lone troop into the enemy turrets (a train goes only when two of the card are paid for).
    const lone =
      this.cfg.kit?.rules.floorTurrets === true && !urgent && !allIn && !siege && !foeOnMyHalf && v.mine.every((u) => u.summoned || u.levy) && v.queue.length === 0 && foeTurrets >= (t.tier <= LONE_LOW_TO_TIER ? LONE_TURRETS_LOW : LONE_TURRETS_HIGH);
    if (mayTrain) {
      for (const s of trains.scored) {
        if (s.action.kind !== 'train' || ((!lone || v.gold >= 2 * s.action.cost) && v.gold - s.action.cost >= floorSave)) add(s.action, s.score);
      }
    } else if (guardTrain) {
      // Drop 2 (V+): the gate guard against an enemy tunneler or an unblocked raider (F2) trains through a bank or a
      // float, one melee troop only.
      for (const s of trains.scored) if (s.action.kind === 'train' && guardCard(book.units[s.action.card])) add(s.action, s.score);
    }
    if (this.bait && !v.ageUncertain) {
      // The bait: the cheapest tray unit while the bait stays within 150 gold.
      const b = this.bait;
      const cheap = v.tray.filter((x) => !x.card.legendary && v.popCommitted + x.card.pop <= e.popCap).sort((a, c) => a.card.cost - c.card.cost || a.slot - c.slot)[0];
      if (cheap && b.spent + cheap.card.cost <= BAIT_SPEND && v.gold >= cheap.card.cost && v.queue.length < v.queueMax) {
        add({ kind: 'train', slot: cheap.slot, card: cheap.card.id, cost: cheap.card.cost }, BAIT_TRAIN_SCORE);
      }
    }
    // The First Cut (item 15 4.8, V+): bait before the hit; the big hitter's train waits for the cut to be drawn.
    if (t.cutBait && drawOn(book) && !allIn && !siege && !urgent && !v.ageUncertain) this.cutBaitTrains(v, cand, add, e.popCap);
    else this.endCutBait();
    // Over-commit (mistake): keep feeding units forward while the push gate says bank.
    if (banking && trains.eager) opts.overCommit = trains.eager;
    if (trains.noAntiAir) opts.forgetAntiAir = trains.noAntiAir;

    // Turrets.
    const turret = this.chooseTurret(v);
    // A18.17.11 mistake (V+): against a scouted Legion, the turret its shields stop instead of the one that answers it.
    if (turret && v.turretsBuilt < t.maxTurrets && turretAnswersShell(this.shields, turret.card, book)) {
      const arrow = this.arrowTurret(v, turret.mount);
      if (arrow) opts.arrowTurretVsLegion = arrow;
    }
    if (turret && v.turretsBuilt < t.maxTurrets) {
      add(turret, mulBp(W.turret, mulBp(turretPressure, fSpare(v.gold, turret.cost))) + Math.max(wantTurret, mulBp(baseWant, fSpare(v.gold, turret.cost))) + goalBonus('turret'));
    }
    const filled = v.turrets.every((x, m) => m >= v.mountsOwned || x !== null);
    if (filled && v.mountsOwned < mountCap) {
      const cost = e.mountCosts[v.mountsOwned] ?? 0;
      if (v.gold >= cost) add({ kind: 'mount', cost }, mulBp(SCORE.mount, mulBp(W.turret, mulBp(turretPressure, fSpare(v.gold, cost)))) + Math.max(wantTurret, mulBp(baseWant, fSpare(v.gold, cost))));
    }
    if (t.turretRebuild && !v.ageUncertain) {
      const mod = this.chooseModernise(v, v.gold);
      if (mod) add(mod, mulBp(SCORE.modernise, mulBp(W.turret, fSpare(v.gold, mod.cost))) + wantModernise);
    }
    // Turret paths (queue item 12 prototype, paths.ts): rank a turret beside Modernise; none on live content.
    // VII+ time it: never while their own wave is out (a wave going with troops past mid-lane), and sooner while an
    // enemy wave gathers in its half.
    const waveOut = this.wavePeak !== null && v.mine.some((u) => !u.air && !u.summoned && u.p >= e.midLane);
    if (!v.ageUncertain && !P.neverRanksTurrets && !(t.turretRankTiming && waveOut)) {
      const rank = chooseTurretRank(book, v, t.turretRankMax, t.turretRebuild);
      const before = t.turretRankTiming && rank !== null && foeWaveGathering(v.foes, e.midLane) ? mulBp(RANK_BEFORE_WAVE_BONUS, fSpare(v.gold, rank.cost)) : 0;
      // Gate 2 option (a) (A.7; only on an overlay that carries it): a rank in a calm moment, no enemy on the bot's half.
      const calm = rank !== null ? calmRankScore(book.content, rank, v.gold, !v.foes.some((u) => u.p <= e.midLane)) : 0;
      if (rank) add(rank, turretRankScore(rank, v.gold, W.turret, P.turretRankBiasBp, this.popCapped(v)) + before + calm);
    }

    // Economy income research (the Treasury before A18.5.4).
    if (incomePick && nextTreasury !== null && v.treasury < treasuryMax && v.gold >= nextTreasury && (v.now < incomeWindow.before || rushing || this.passiveTreasury(v, mem, nextTreasury, incomePerSec))) {
      const safe = !v.foes.some((u) => u.p <= e.midLane);
      if (safe) add({ kind: 'research', pick: incomePick, cost: nextTreasury }, mulBp(W.economy, fSpare(v.gold, nextTreasury)) + goalBonus('treasury'));
    }
    // Other War Council research (A18.5.8): the goal's pick once affordable.
    const g = this.goal;
    if (g?.kind === 'research' && v.gold >= g.amount && v.research.current === null) {
      const pick = book.content.research.picks.find((q) => q.id === g.pick);
      if (pick) add({ kind: 'research', pick, cost: g.amount }, RESEARCH_SCORE + GOAL_BONUS);
    }

    // Evolve.
    // Evolve on time (A7.3, A16.3 rule 2). Below tier VII the evolve delay applies as written, with no
    // safety check. From tier VII the bot waits for a safe window, but never longer than the tier's cap
    // (the evolve-delay column: 2 s at VII, 0.5 s at X); then it evolves anyway.
    const evolveWaited = mem.evolveSince === null ? -1 : obs.tick - mem.evolveSince;
    // XP at exactly 100% can also be the final age (memory.ts `evolveVisible`), so a safe-window tier
    // acts at once only on XP above the threshold, and otherwise after its cap as before.
    const earlyOk = t.safeWindowEvolve && obs.me.xpBp > BP;
    if (v.evolveReady && !P.neverEvolves && evolveWaited >= 0 && (earlyOk || evolveWaited >= t.evolveDelayTicks)) {
      // VII-X evolve away from the enemy's research (A18.5.8): not while its fresh Troops wave is on the bot's half.
      const foeFresh = t.researchTiming === 'both' && obs.tick - mem.foeTroopsDoneTick <= FOE_FRESH_TICKS && v.foes.some((u) => !u.air && u.p < e.midLane);
      const safe = t.safeWindowEvolve ? (this.safeWindow(v) && !foeFresh) || evolveWaited >= t.evolveDelayTicks : true;
      if (safe || W.greed >= GREEDY_BP) {
        // Kettle pushes first: Evolve waits while units can still be trained into the all-in.
        const waitForAllIn = allIn && trains.scored.length > 0 && v.queue.length < 3;
        if (!waitForAllIn) add({ kind: 'evolve' }, SCORE.evolve);
      } else {
        opts.evolveBeforePush = { kind: 'evolve' };
      }
    }

    // Power (A2.9.9): per reloaded, affordable slot, value per gold against the tier's ROI bar.
    const hurt = obs.tick - mem.baseDamagedTick <= POWER_HURT_TICKS;
    const pw = this.powerChoice(v, mem, rng, hurt);
    if (pw.cast) add(pw.cast, SCORE.power);
    if (pw.onFew) opts.powerOnFew = pw.onFew;
    // Item 58 change 3 (experiment rules, `rules.ts`; never on in the game): the threatened-gate trace and the Home floor.
    if (kit && watch) {
      if (kit.rules.trace && watch.threatened) this.traceHome(v, mem, watch, hurt);
      const homeCast = pw.cast !== null && pw.cast.kind === 'power' && (pw.cast.slot ?? 'home') === 'home';
      if (kit.rules.floorHome && watch.threatened && !homeCast && t.tier <= FLOOR_HOME_TO_TIER) {
        const sv = v.powerSlots.find((x) => x.slot === 'home');
        if (sv && sv.reloaded && sv.affordable && sv.info.harmful) add({ kind: 'power', slot: 'home', p: null, cost: sv.cost }, SCORE.power);
      }
    }

    // Stance (A18.4.2). A7.3 allows Hold from tier V; Mama Moss's signature Hold (A7.4) applies at her
    // tiers too. Fall back from tier V when badly outnumbered with the enemy past mid-lane; the Hold flag
    // moves from tier III (tiers 0-II keep it at the default).
    // Item 58 `last-stand` (III+): wait out the enemy's armed horn instead of walking the army into it.
    const lsHold = this.cfg.kit?.rules.lastStand === true && t.tier >= LS_PLAY_FROM_TIER && this.lastStandHold(v);
    if (lsHold && v.stanceReady && (v.stance !== 'hold' || v.holdP !== LS_FLAG_LU * MILLI)) add({ kind: 'stance', stance: 'hold', holdP: LS_FLAG_LU }, SCORE.stance);
    // A tier without Hold of its own charges again once the horn is past.
    if (!lsHold && this.lsHoldSince === null && this.cfg.kit?.rules.lastStand === true && !t.hold && !P.holdAnyTier && v.stance === 'hold' && v.stanceReady) add({ kind: 'stance', stance: 'charge' }, SCORE.stance);
    const stanceTier = (t.hold || P.holdAnyTier) && !this.opening.noStance && !lsHold;
    // Lady Angler's lure and push (7.1 rules 2 and 4): her stance before the shared rules, past the stance dwell.
    const amb = stanceTier && !siege && !allIn && (P.lure || P.evolvePush) ? this.ambushStance(v, mem) : null;
    // The First Cut (item 15 4.8, VII+): the bot's own samurai Hold against two or more scouted chargers or leapers.
    // After Lady Angler's stance, before the shared rules.
    const cutWant = stanceTier && !siege && !allIn && t.cutHold && drawOn(book) && cutHoldWanted(v.mine, v.tray, v.foes) ? 'hold' : null;
    const weak = v.myArmy > 0 && v.myArmy * BP < mulBp(HOLD_RATIO_BP, W.hold) * v.foeArmy && (v.turretsBuilt >= HOLD_MIN_TURRETS || (mono >= HOLD_MONO_BP && v.foeArmy >= HOLD_MONO_ARMY));
    // Drop 3 (`sig3.ts` `sig3Taps`): the Charge taps from Hold, before the stance dwell, only while `stanceReady`.
    const taps = s3 && stanceTier ? sig3Taps(v, this.sig3, t, siege || allIn, add, this.sig3Read) : null;
    if (stanceTier && v.stanceReady && (siege || amb !== null || cutWant !== null || v.now - this.stanceTick >= STANCE_DWELL) && taps?.busy !== true) {
      // Not from Overdrive on: the late game pushes (the gate drops to 1.0 × D, A7.2), and falling back
      // then only dragged mirrors to the Final Bell (tier VIII mirror, Standard: 75% → 86%).
      const falling =
        t.fallback && !hot && !allIn && v.myArmy > 0 && v.foeArmy >= FALLBACK_MIN_FOE && v.myArmy * BP < FALLBACK_RATIO_BP * v.foeArmy && v.foeFront !== null && v.foeFront < e.turretCover + FALLBACK_REACH;
      const wantHold = !siege && !allIn && !agePress && (weak || ballCharging || ageBehind || (gateFailed && W.hold >= HOLD_ON_GATE_BP));
      const want = amb ?? cutWant ?? (baiting ? 'charge' : falling ? 'fallback' : wantHold ? 'hold' : 'charge');
      // A18.17.11 "Building" (V+) and "Tiers" (VII+): a passed push gate first lets the troops gathered at the flag
      // form up and waits for an own War Cry about to be ready, at most FORM_UP_TICKS; chargers go at once onto a
      // lane clear for their run-up. Drop-1 facts only, so live play never waits here.
      let formUp = false;
      if (want === 'charge' && v.stance === 'hold' && !siege && !allIn && !baiting && !urgent && (t.sigFormations || t.sigWarCry) && this.holdToFormUp(v, mem)) {
        if (this.formUpSince === null) this.formUpSince = v.now;
        formUp = v.now - this.formUpSince < FORM_UP_TICKS;
      } else this.formUpSince = null;
      if (want !== v.stance && !formUp) {
        const spot = want === 'hold' && t.movesFlag ? this.flagSpot(v, weak || facingBall || ballCharging || ageBehind, ropeSoon(obs, v.now)) : null;
        // Drop 3 (VII+, `empBallSpot`): no Hold whose ball stands behind own hardlight in an EMP's reach (null: none).
        const lim = spot !== null && s3 && t.sig3Timing ? empBallSpot(v, spot, this.flagEcon(v), FLAG_NEAR, this.sig3Read) : spot;
        if (spot === null || lim !== null) add(lim !== null && lim * MILLI !== v.holdP && !this.flagReverses(v, lim) ? { kind: 'stance', stance: want, holdP: lim } : { kind: 'stance', stance: want }, SCORE.stance);
      } else if (want !== 'charge' && v.now - this.stanceTick >= OVERCOMMIT_AFTER_TICKS && !facingBall && !lrHeld && !shieldHeld && !lineHeld) {
        // Not into a held ball it reads (F1-AI): since a mistaken stance keeps the stance dwell, an over-commit into a
        // held ball is a charge of 8 s or more into it, which made the shield and flag balls win 10 points more in
        // Standard War (tier VII, n = 200: 38.5% → 48% and 8.5% → 19.5%); an impatient charge elsewhere stays.
        opts.overCommit = { kind: 'stance', stance: 'charge' };
      }
    }
    // Hold flag moves while Holding (no stance cooldown, at most once per 1 s).
    if (stanceTier && t.movesFlag && v.stance === 'hold' && v.flagReady && !siege && taps?.busy !== true) {
      const spot = this.flagSpot(v, weak || facingBall || ballCharging || ageBehind, ropeSoon(obs, v.now));
      // Drop 3 (VII+, `empBallSpot`): the flag backs off from an EMP; where it cannot, the bot charges instead.
      const lim = s3 && t.sig3Timing ? empBallSpot(v, spot, this.flagEcon(v), FLAG_NEAR, this.sig3Read) : spot;
      if (lim === null) {
        if (v.stanceReady) add({ kind: 'stance', stance: 'charge' }, SCORE.stance);
      } else if (Math.abs(lim * MILLI - v.holdP) >= FLAG_MIN_MOVE && !this.flagReverses(v, lim)) add({ kind: 'flag', holdP: lim }, SCORE.flag);
    }

    // Forts (A16.14.7, forts.ts): inside the gold ledger, safe pads only, never in front of Heavies.
    const fort = fortIn ? planFort(v, { ...fortIn, goal: this.goal && this.goal.kind !== 'fort' ? this.goal.amount : null }) : null;
    if (fort?.action) add(fort.action, fort.score + goalBonus('fort'));
    if (fort?.inFrontOfHeavies) opts.fortInFrontOfHeavies = fort.inFrontOfHeavies;
    if (fort?.mintIntoWave) opts.mintIntoWave = fort.mintIntoWave;

    // Last Stand. It fires on its own at 10%; if the base may reach that before the command runs, the
    // command would find it already charging, so the bot leaves it to the automatic trigger.
    // In Overdrive and Siege the falling gate can take a chunk at once: every own unit that dies near the gate
    // costs the base its max HP, so those units count in the margin too (MVP balance pass: 300 lu).
    const lsMargin = 2 * mem.worstBaseLoss(t.snapshotDelayTicks + 2) + LAST_STAND_MARGIN_BP + (hot ? gateFallRiskBp(v, book) : 0);
    if (v.lastStandArmed && !this.opening.autoLastStand && v.baseHpBp - lsMargin > e.lastStandAutoBp) {
      const near = v.foes.filter((u) => u.p <= e.lastStandRadius).length;
      if (near >= LAST_STAND_FOES) add({ kind: 'lastStand' }, taps?.busy === true ? TAP_LAST_STAND_SCORE : SCORE.lastStand);
    }

    // While baiting the bank stays banked: only the bait, stance, casts, Evolve and Last Stand (A2.9.9).
    if (baiting) {
      for (let i = cand.length - 1; i >= 0; i -= 1) {
        const c = cand[i] as Scored;
        const k = c.action.kind;
        if (k === 'build' || k === 'mount' || k === 'modernise' || k === 'turretRank' || k === 'research' || k === 'fort' || (k === 'train' && c.score !== BAIT_TRAIN_SCORE)) cand.splice(i, 1);
      }
    }
    // Lady Angler banks before the foe's evolve (7.1 rule 4): the same spending stops, casts, stance and Evolve stay.
    if (P.evolvePush && !siege && !allIn && this.ambushBank(v, foeOnMyHalf)) {
      for (let i = cand.length - 1; i >= 0; i -= 1) {
        const k = (cand[i] as Scored).action.kind;
        if (k === 'build' || k === 'mount' || k === 'modernise' || k === 'turretRank' || k === 'research' || k === 'fort' || k === 'train') cand.splice(i, 1);
      }
    }
    cand.sort((a, b) => b.score - a.score);
    // Any useful action beats waiting, except while saving: then weak candidates wait for the goal.
    const bar = this.goal ? SCORE.savingBar : 1;
    const best = cand[0] && cand[0].score >= bar ? cand[0] : null;

    const trace: DecisionTrace = {
      tick: v.now,
      action: null,
      reason: 'wait',
      mistake: null,
      candidates: cand,
      myArmy: v.myArmy,
      foeArmy: v.foeArmy,
      defence,
      pushOk,
      banking,
      goal: this.goal,
      spending: this.spending,
      pressureBp: pressure,
      turretPressureBp: turretPressure,
      foeGold,
      clockBp,
      ball: lrSet ? 'set' : lrHeld ? 'held' : shieldBall ? 'shield' : lineBall ? 'line' : null,
    };
    if (this.sig2Read) trace.sig2 = this.sig2Read;
    if (Object.keys(this.sig3Read).length > 0) trace.sig3 = this.sig3Read;

    // Opening build (A7.2): planned, so no mistakes; urgent defence or a Last Stand ends it early.
    if (this.inOpening) {
      if (urgent || v.now >= OPENING_TICKS || best?.action.kind === 'lastStand') {
        this.openingIndex = this.opening.steps.length;
      } else {
        while (this.inOpening) {
          const step = this.opening.steps[this.openingIndex];
          const r = step ? resolveStep(step, v, book, { treasuryMax, mountCap }, (vv) => this.chooseTurret(vv)) : 'skip';
          if (r === 'skip') {
            this.openingIndex += 1;
            continue;
          }
          if (r === 'wait' || (v.ageUncertain && r.kind === 'train')) return trace;
          this.openingIndex += 1;
          trace.action = r;
          this.noteTrain(r);
          trace.reason = 'opening';
          return trace;
        }
      }
    }

    if (best && (best.action.kind === 'build' || best.action.kind === 'mount')) {
      opts.leaveMountEmpty = cand.find((c) => c.action.kind !== 'build' && c.action.kind !== 'mount' && c.score >= bar)?.action ?? null;
    }

    // A mistake replaces an action the bot meant to take (A7.2 "Choice"), so the error rate scales with
    // what the bot does, not with how often it looks. Holding back a wave while banking counts as a
    // choice too: that is when an impatient player over-commits.
    if (!best && !opts.overCommit) return trace;
    if (chanceBp(rng, Math.min(MAX_MISTAKE_BP, t.mistakeBp + this.cfg.mistakeBonusBp))) {
      const m = pickMistake(rng, opts);
      if (m.kind === 'floatGold') this.idleUntil = v.now + FLOAT_IDLE_TICKS;
      // F1-AI (review 9's S2 "over-commit flicker": about 600 of 750 over-commits at tier VII were reversed 3-4 s
      // later): a mistaken stance starts the stance dwell as a chosen one does, and a mistaken train opens or closes a
      // pair as a chosen one does.
      if (m.action?.kind === 'stance') this.stanceTick = v.now;
      if (m.action?.kind === 'train') {
        this.notePair(m.action.card, v.now, wave);
        this.sig3.noteSpend(m.action.cost);
      }
      trace.mistake = m.kind;
      trace.action = m.action;
      this.noteTrain(m.action);
      trace.reason = 'mistake';
      return trace;
    }

    if (!best) return trace;
    let action = best.action;
    // Counter depth 0: a weighted random choice from the loadout (A7.3), among the trains that clear
    // the same bar as the best action, so a saving goal still pauses the trains f_save holds back.
    if (action.kind === 'train' && t.counterDepth === 0) {
      const ts = cand.filter((c) => c.action.kind === 'train' && c.score >= bar);
      // Item 58 `floor-counter`: the counter to the largest enemy group, with a chance that grows with its share.
      const floor = this.cfg.kit?.rules.floorCounter === true ? this.counterFloor(v, ts, this.cfg.kit.rng) : null;
      if (floor) action = floor;
      else {
        const i = pickWeighted(
          rng,
          ts.map((c) => c.score),
        );
        if (i >= 0) action = (ts[i] as Scored).action;
      }
    }
    if (action.kind === 'stance') this.stanceTick = v.now;
    // Drop 3: a chosen tap starts and a chosen return ends it (`commitTap`); a train in a split's first half counts.
    if (s3) commitTap(this.sig3, taps?.offer ?? null, action, v);
    if (action.kind === 'train') this.sig3.noteSpend(action.cost);
    const flagTo = action.kind === 'flag' || action.kind === 'stance' ? action.holdP : undefined;
    if (flagTo !== undefined && flagTo * MILLI !== v.holdP) this.flagMove = { tick: v.now, dir: Math.sign(flagTo * MILLI - v.holdP) };
    if (this.bait && action.kind === 'train') this.bait.spent += action.cost;
    if (action.kind === 'train') this.notePair(action.card, v.now, wave);
    if (action.kind === 'research') {
      this.researchTick = v.now;
      this.researchPlan = null;
    }
    trace.action = action;
    trace.reason = 'best';
    this.noteTrain(action);
    return trace;
  }

  /** Counts the bot's trains of one card in a row (SIG-AI job 4) and keeps its last four (F1-AI). */
  private noteTrain(a: BotAction | null): void {
    if (a?.kind !== 'train') return;
    this.lastTrain = this.lastTrain?.card === a.card ? { ...this.lastTrain, run: this.lastTrain.run + 1 } : { card: a.card, run: 1, cap: 0 };
    this.recentTrains = [...this.recentTrains.slice(-3), a.card];
  }

  /**
   * Remembers the age of a camp placement (A16.14.7: once per age stay) from the bot's own camps as it
   * sees them, not from the command: a camp command the sim rejects (the pad turned illegal while the
   * observation was delayed) leaves the age's camp unspent, so the bot can try again.
   */
  private trackCamps(v: View): void {
    for (const f of v.myForts) {
      if (f.kind !== 'camp' || this.seenCamps.has(f.id)) continue;
      this.seenCamps.add(f.id);
      this.campAge = v.ageIndex;
    }
  }

  /**
   * `econPlan`: against a passive foe (no enemy ground unit on the bot's half for 20 s) a Treasury level
   * is worth it in regulation after 3:00 too, while it pays back within 4:00.
   */
  private passiveTreasury(v: View, mem: BotMemory, cost: number, incomePerSec: number): boolean {
    const t = this.cfg.tier;
    if (!t.econPlan || v.phase !== 'regulation' || v.now - mem.foeOnMyHalfTick < PASSIVE_FOE_TICKS) return false;
    return Math.trunc((cost * TICKS_PER_SECOND) / incomePerSec) <= PASSIVE_PAYBACK_TICKS;
  }

  /** Turret paths (queue item 12 prototype): no tray troop fits under the pop cap, so troops cannot take the gold. */
  private popCapped(v: View): boolean {
    const e = this.cfg.book.econ;
    let fits = false;
    for (const s of v.tray) if (v.popCommitted + s.card.pop <= e.popCap) fits = true;
    return v.tray.length > 0 && !fits;
  }

  /** The research the bot is saving for: kept until bought or no longer startable, then chosen afresh. */
  private plannedResearch(v: View, mem: BotMemory, rng: Sfc32State, clock: MatchClock): ResearchPickDef | null {
    const open = startableFor(this.cfg.book.content, v);
    const kept = this.researchPlan ? open.find((p) => p.id === this.researchPlan) : undefined;
    if (kept) return kept;
    const pick = this.chooseResearch(v, mem, rng, clock);
    this.researchPlan = pick ? pick.id : null;
    return pick;
  }

  /**
   * The tier's research time has come (A18.5.8: first research, then at most one start per gap), and
   * enough of the match is left for an item to pay back ("value over the rest").
   */
  private researchDue(v: View, clock: MatchClock): boolean {
    const t = this.cfg.tier;
    // A2.10.1: with no Final Bell (Last Base Standing) the war goes on through Siege, so research does too.
    if (v.research.current !== null || (v.phase === 'siege' && clock.finalBell !== null)) return false;
    if (clock.finalBell !== null && clock.finalBell - v.now < RESEARCH_HORIZON_TICKS) return false;
    // Gate 2 option (b) (A.7; only on an overlay that carries it): a shorter gap between research starts.
    return v.now >= t.researchFromTicks && v.now - this.researchTick >= researchGapWith(this.cfg.book.content, t.researchGapTicks);
  }

  /**
   * The push gate factor from research timing (A18.5.8 "Uses enemy research"), bp. V-VI push when their
   * own Troops item lands; VII-X also strike while the enemy's Troops item is past half and let its
   * fresh wave come first. All from public research (A7.1).
   */
  private researchTimingBp(v: View, mem: BotMemory): number {
    const t = this.cfg.tier;
    if (t.researchTiming === 'none') return BP;
    const tick = v.obs.tick;
    let bp = BP;
    if (tick - mem.ownTroopsDoneTick <= OWN_DONE_TICKS) bp = mulBp(bp, OWN_DONE_GATE_BP);
    if (t.researchTiming === 'both') {
      const foe = v.obs.foe.research;
      if (foe && isTroops(foe.current) && foe.progressBp >= FOE_STRIKE_FROM_BP) bp = mulBp(bp, FOE_STRIKE_GATE_BP);
      else if (tick - mem.foeTroopsDoneTick <= FOE_FRESH_TICKS) bp = mulBp(bp, FOE_FRESH_GATE_BP);
    }
    return bp;
  }

  /**
   * Where the Hold flag goes (A18.4.2), whole lu: defending, just inside the turret cover (the default
   * without turrets); gathering a wave with the lane clear, where its army value is highest, short of
   * mid-lane and of the nearest enemy ground unit. War Horns' damage needs the flag at p ≤ 480. Once it
   * defends, an enemy front back past mid-lane by less than FLAG_MODE_MARGIN keeps it defending (F1-AI).
   */
  flagSpot(v: View, defending: boolean, rope = false): number {
    const { book } = this.cfg;
    const e = book.econ;
    let p: number;
    if (rope && (v.foeFront === null || v.foeFront >= e.midLane)) {
      // A2.10.2: the Siege rope is near and the enemy is not in our half: stage forward (ROPE_STAGE_TICKS).
      p = e.midLane - FLAG_STAGE_GAP;
      if (v.foeFront !== null) p = Math.min(p, v.foeFront - FLAG_STAGE_GAP);
    } else if (defending || (v.foeFront !== null && v.foeFront < e.midLane + (this.flagDefends ? FLAG_MODE_MARGIN : 0))) {
      this.flagDefends = true;
      p = v.turretsBuilt > 0 ? e.turretCover - FLAG_COVER_MARGIN : e.flagMin;
    } else {
      this.flagDefends = false;
      // Where its army value is highest: the value-weighted centre of its ground units, so the units
      // already out stay put and new ones gather to them, short of mid-lane and of the enemy.
      let sum = 0;
      let weight = 0;
      for (const u of v.mine) {
        if (u.air || u.value <= 0) continue;
        sum += u.p * u.value;
        weight += u.value;
      }
      p = weight > 0 ? Math.trunc(sum / weight) : e.flagMin;
      p = Math.min(p, e.midLane - FLAG_STAGE_GAP);
      if (v.foeFront !== null) p = Math.min(p, v.foeFront - FLAG_STAGE_GAP);
    }
    for (const id of v.research.owned) {
      const pick = book.content.research.picks.find((q) => q.id === id);
      for (const fx of pick?.effects ?? []) if (fx.kind === 'warHorns') p = Math.min(p, fx.flagMaxP * MILLI);
    }
    const near = this.flagNear(v);
    p = clamp(p, near, e.flagMax);
    let snapped = Math.trunc(p / e.flagSnap) * e.flagSnap;
    // Sally Port's near end off the snap grid: the next step up, as the sim snaps (`clampHoldP`)
    if (near > e.flagMin && snapped < near) snapped += e.flagSnap;
    return Math.trunc(snapped / MILLI);
  }

  /** The economy facts the EMP back-off reads, with the side's own near end (the book's own object without Sally Port). */
  flagEcon(v: View): CardBook['econ'] {
    const e = this.cfg.book.econ;
    const near = this.flagNear(v);
    return near === e.flagMin ? e : { ...e, flagMin: near };
  }

  /**
   * The side's Hold flag near end, mlu: the economy's, or Sally Port's when owned (item 12; the sim clamps a flag
   * below it to it, `holdMinFor`, so an aim below it would be a command the sim refuses as `sameStance`).
   */
  flagNear(v: View): number {
    const e = this.cfg.book.econ;
    let near = e.flagMin;
    for (const id of v.research.owned) {
      const pick = this.cfg.book.content.research.picks.find((q) => q.id === id);
      for (const fx of pick?.effects ?? []) if (fx.kind === 'sallyPort' && fx.holdMinLu * MILLI > near) near = fx.holdMinLu * MILLI;
    }
    return near;
  }

  /** A flag move to `holdP` (whole lu) would go the opposite way of the bot's last one within FLAG_REVERSE_TICKS. */
  private flagReverses(v: View, holdP: number): boolean {
    const m = this.flagMove;
    return m !== null && v.now - m.tick < FLAG_REVERSE_TICKS && Math.sign(holdP * MILLI - v.holdP) === -m.dir;
  }

  /**
   * The research pick the bot wants now (A18.5.8), or null. Troops lines only for classes in the tray
   * (research compatibility, A18.5.2); the income picks are the Treasury logic's. Tiers 0-I pick at
   * random, II-IV by `aiHint` with a fixed preference, V and up read the visible enemy army.
   */
  private chooseResearch(v: View, mem: BotMemory, rng: Sfc32State, clock: MatchClock): ResearchPickDef | null {
    const { book, tier: t, persona: P, weights: W } = this.cfg;
    const content = book.content;
    const classes = new Set<string>();
    for (const s of v.tray) {
      const role = content.units[s.card.id]?.role;
      if (role && role !== 'fort') classes.add(content.research.classOfRole[role]);
    }
    // Defences improve turrets: worth it with a turret up, or for a General who plans them (Moss).
    const defencesOk = v.turretsBuilt > 0 || (P.researchBiasBp.defences ?? 0) > 0;
    // Ambush pays only while Holding: not for a bot that never holds.
    const holds = (t.hold || P.holdAnyTier) && !this.opening.noStance;
    // A7.2 "Answer Heavy with Anti-heavy" (d): against a Heavy-dominant army, while the tray holds an
    // Anti-heavy card whose Troops line can start, the other Troops lines wait (the gold goes to the answer).
    const aaLine =
      t.counterDepth > 0 && heavyDominant(v.foes) && classes.has('antiArmor') && startableFor(content, v).some((p) => p.group === 'antiArmor');
    // `income`: the Treasury buys income picks (A18.5.8); the research choice only reaches one as the other side of
    // a pair, under the overlay's pair rule (queue item 12 prototype, `pairDraw`).
    const allowed = (p: ResearchPickDef, income: boolean): boolean =>
        (p.group === null || classes.has(p.group)) &&
        (!aaLine || p.group === null || p.group === 'antiArmor') &&
        (income || !(p.track === 'economy' && pickIncomeMilliPerSec(p) > 0)) &&
        P.researchBiasBp[p.id] !== -BP &&
        (p.track !== 'defences' || defencesOk) &&
        (holds || !p.effects.some((fx) => fx.kind === 'firstHit' && fx.whileHolding === true)) &&
        // War Council III (queue item 12 prototype): a rank III item needs 2:00 before the Final Bell to pay.
        (p.rank < 3 || clock.finalBell === null || clock.finalBell - v.now >= RANK3_HORIZON_TICKS);
    const startable = startableFor(content, v);
    const picks = startable.filter((p) => allowed(p, false));
    if (picks.length === 0) return null;
    // The General's research style (A18.5.8), by pick id, track and Troops class.
    const style = (p: ResearchPickDef): number =>
      (P.researchBiasBp[p.id] ?? 0) + (P.researchBiasBp[p.track] ?? 0) + (p.group ? (P.researchBiasBp[`troops.${p.group}`] ?? 0) : 0);
    // Tiers 0-I: seeded random among the affordable-in-time picks, weighted by the General's style.
    if (t.researchMode === 'random') {
      const i = pickWeighted(
        rng,
        picks.map((p) => Math.max(1, HINT_BASE_BP + style(p))),
      );
      return picks[i] ?? null;
    }
    // Situation: shares of the enemy army by class (II-IV: what it sees; counter scoring adds what a
    // remembering tier recalls and, for Rook, the Scouted list), pressure, and how busy the lane is.
    const share = this.foeClassShares(v, mem, t.researchMode === 'counter');
    const bp = (c: ResearchClass): number => share.get(c) ?? 0;
    // Value over the rest of the match: a Troops line pays in proportion to how much of its own army
    // the class makes up (units on the lane and in the queue).
    const own = this.ownClassShares(v);
    const pressure = fPressure(gateThreat(v, PRESSURE_RADIUS));
    const busy = v.mine.length + v.foes.length >= 12;
    // The pick's `aiHint` against the situation (A18.5.8). Push and power picks: counter scoring (V+)
    // takes them while its army is the bigger one (they break standoffs: with defensive picks only, the
    // tier V mirror reached the Final Bell 33% of Standard Wars instead of 19%) and for the power, which
    // every age has; tiers II-IV take them only as a style (aggression ≥ 80, Kettle), since matching them
    // on the moment made tier IV buy Lightfoot and War Horns over Weapons and lose 49% → 35% to the
    // researching reference player.
    const counter = t.researchMode === 'counter';
    const matches = (p: ResearchPickDef): boolean => {
      switch (p.aiHint) {
        case 'vsSwarm':
          return bp('infantry') >= HINT_SHARE_BP;
        case 'vsHeavy':
          return bp('heavy') >= HINT_SHARE_BP;
        case 'vsRanged':
          return bp('ranged') >= HINT_SHARE_BP;
        case 'defend':
          return pressure >= DEFENCE_PRESSURE_BP;
        case 'push':
          return W.aggr >= AGGRESSIVE_BP || (counter && v.myArmy > v.foeArmy);
        case 'busy':
          return busy;
        case 'quiet':
          return !busy && mem.foeOnMyHalfTick < v.now - PASSIVE_FOE_TICKS;
        case 'power':
          return counter && (v.obs.me.powers.home !== null || v.obs.me.powers.field !== null);
        case 'opener':
          return true;
      }
    };
    const composition = (p: ResearchPickDef): boolean => p.aiHint === 'vsSwarm' || p.aiHint === 'vsHeavy' || p.aiHint === 'vsRanged';
    // A18.5.2 budget: a player specialises in 2-3 classes, so once two Troops lines are open the bot
    // deepens them (rank II) instead of opening a third.
    const owned = new Set(v.research.owned);
    const openLines = new Set(content.research.picks.filter((q) => q.group !== null && owned.has(q.id)).map((q) => q.group));
    let best: ResearchPickDef | null = null;
    let bestScore = -1;
    for (const p of picks) {
      let score = HINT_BASE_BP + style(p) + (p.group ? mulBp(HINT_OWN_BP, own.get(p.group) ?? 0) : 0);
      // Counter scoring weighs counters by the counter weight (Rook ×1.5).
      if (matches(p)) score += composition(p) && counter ? mulBp(HINT_MATCH_BP, P.counterWeightBp) : HINT_MATCH_BP;
      if (p.rank > 1) score += HINT_DEEPEN_BP;
      else if (p.group !== null && !openLines.has(p.group) && openLines.size >= MAX_OPEN_LINES) score -= HINT_DEEPEN_BP;
      score += randInt(rng, 1000);
      if (score > bestScore) {
        best = p;
        bestScore = score;
      }
    }
    // Queue item 12 prototype, gate 5 (overlay only; live play returns `best` untouched): a pair's two sides, for the
    // tiers that plan a Council (counter scoring, V+). Tiers II-IV keep taking the side the moment asks for.
    return best && counter ? pairDraw(content, best, startable.filter((p) => allowed(p, true)), matches, rng) : best;
  }

  /** Shares (bp) of the bot's own army (lane and queue) by War Council class. */
  private ownClassShares(v: View): Map<ResearchClass, number> {
    const content = this.cfg.book.content;
    const value = new Map<ResearchClass, number>();
    let total = 0;
    const add = (card: string, x: number): void => {
      const role = content.units[card]?.role;
      // Forts have no War Council class (A16.14.5) and are never army (A16.14.7).
      if (!role || role === 'fort' || x <= 0) return;
      const c = content.research.classOfRole[role];
      value.set(c, (value.get(c) ?? 0) + x);
      total += x;
    };
    for (const u of v.mine) add(u.card, u.value);
    for (const c of v.queue) add(c, this.cfg.book.units[c]?.value ?? 0);
    const out = new Map<ResearchClass, number>();
    if (total <= 0) return out;
    for (const [c, x] of value) out.set(c, Math.trunc((x * BP) / total));
    return out;
  }

  /**
   * Shares (bp) of the enemy army by War Council class (A18.5.2: Epics and Legendaries count in their
   * base role's class): the visible army, and with `deep` (counter scoring) recently seen cards for
   * tiers that remember composition (VII+) plus one of each Scouted card for Rook.
   */
  private foeClassShares(v: View, mem: BotMemory, deep: boolean): Map<ResearchClass, number> {
    const { book, tier: t, persona: P } = this.cfg;
    const content = book.content;
    const value = new Map<ResearchClass, number>();
    const seen = new Set<string>();
    const add = (card: string, x: number): void => {
      const role = content.units[card]?.role;
      if (!role || role === 'fort') return;
      const c = content.research.classOfRole[role];
      value.set(c, (value.get(c) ?? 0) + x);
      seen.add(card);
    };
    for (const u of v.foes) add(u.card, u.value);
    if (deep && t.remembersComposition) {
      for (const r of mem.remembered()) {
        const d = book.units[r.card];
        if (d && !seen.has(r.card)) add(r.card, d.value * r.count);
      }
    }
    if (deep && P.researchScouted) {
      for (const c of v.obs.foe.scouted ?? []) {
        const d = book.units[c];
        if (d && !seen.has(c)) add(c, d.value);
      }
    }
    let total = 0;
    for (const x of value.values()) total += x;
    const out = new Map<ResearchClass, number>();
    if (total <= 0) return out;
    for (const [c, x] of value) out.set(c, Math.trunc((x * BP) / total));
    return out;
  }

  /** Train candidates with their A7.2 scores, plus the alternatives two mistakes would pick. */
  private trainCandidates(
    v: View,
    mem: BotMemory,
    s: { banking: boolean; allIn: boolean; clockBp: number; mono?: number; wave?: boolean; ballMix?: boolean; shieldMix?: boolean; lineMix?: boolean },
  ): { scored: Scored[]; eager?: BotAction; noAntiAir?: BotAction; counterGoal?: { card: CardId; cost: number } } {
    const { book, tier: t, persona: P, weights: W } = this.cfg;
    const e = book.econ;
    if (v.ageUncertain) return { scored: [] };
    const sig = this.sigTrainRules(v, s.wave === true);
    // SIG-AI job 5: against a held line ball, the front cards' own answers (`balls.ts` `lineAnswers`).
    const lineAnswer = s.lineMix ? lineAnswers(v, book, this.recentTrains) : null;
    const ctx = this.counterContext(v, mem);
    const push = fPush(v.myArmy, v.foeArmy);
    // f_role counts cards, not bodies: a squad member (X0 M1) is its share of one card, so a Pair does
    // not read as two Infantry and push the bot off its own card (counted in bp, whole units after).
    const groupBp = new Map<RoleGroup, number>();
    for (const u of v.mine) if (u.def) groupBp.set(u.def.group, (groupBp.get(u.def.group) ?? 0) + Math.trunc(BP / (book.units[u.card]?.squad ?? 1)));
    for (const c of v.queue) {
      const d = book.units[c];
      if (d) groupBp.set(d.group, (groupBp.get(d.group) ?? 0) + BP);
    }
    const groupCount = new Map<RoleGroup, number>();
    for (const [g, n] of groupBp) groupCount.set(g, Math.trunc((n + BP / 2) / BP));
    const foeAir = v.foes.some((u) => u.air);
    const scored: Scored[] = [];
    let eager: Scored | null = null;
    let bestNoAir: Scored | null = null;
    const mono = s.mono ?? BP;
    // A16.3 rule 1: every tray card is scored for its counter value, gold ignored; an unaffordable card
    // can only become a saving goal, never be trained.
    let bestAll: { card: CardId; cost: number; fc: number } | null = null;
    let bestAffordable = 0;
    const counts = t.counterDepth > 0 && ctx.now.length > 0;
    // A7.2 "Answer Heavy with Anti-heavy" (b): against a Heavy-dominant army, skip cards that score
    // below 0.40 while one at 0.65 or more is in the tray.
    let bestTray = 0;
    const heavyAnswer = counts && heavyDominant(v.foes);
    if (heavyAnswer) for (const sl of v.tray) bestTray = Math.max(bestTray, fCounter(ctx, sl.card.id));
    for (const slot of v.tray) {
      const c = slot.card;
      if (c.legendary && v.legendaryInField) continue;
      if (v.popCommitted + c.pop > e.popCap) continue;
      const fc = t.counterDepth === 0 ? BP / 2 : fCounter(ctx, c.id);
      if (counts) {
        if (!bestAll || fc > bestAll.fc) bestAll = { card: c.id, cost: c.cost, fc };
        if (v.gold >= c.cost) bestAffordable = Math.max(bestAffordable, fc);
      }
      if (heavyAnswer && bestTray >= HEAVY_ANSWER_HAVE_BP && fc < HEAVY_ANSWER_SKIP_BELOW_BP) continue;
      if (v.gold < c.cost || v.queue.length >= v.queueMax) continue;
      const goal = this.goal;
      const saving = goal !== null && !((goal.kind === 'legendary' || goal.kind === 'counter') && goal.card === c.id) && v.gold - c.cost < goal.amount;
      let base =
        mulBp(TRAIN.counter, mulBp(mulBp(fc, P.counterWeightBp), mono)) +
        mulBp(TRAIN.push, mulBp(W.aggr, push)) +
        Math.trunc((mulBp(TRAIN.role, fRole(groupCount.get(c.group) ?? 0)) * BP) / mono) +
        (c.legendary ? mulBp(TRAIN.legendary, W.legendary) : 0) +
        (P.groupBiasBp[c.group] ?? 0) +
        (P.signatureCards.includes(c.id) ? P.signatureBiasBp : 0) +
        (this.opening.favorite === c.id ? FAVORITE_BONUS : 0) +
        (s.allIn ? ALL_IN_BONUS : 0) +
        sig.style(c) +
        // SIG-AI job 2 (V+): against a held long-range ball, healers and splash (`balls.ts` `ballMixBonus`); jobs 3-4:
        // against a shield ball, no Heavies and no long run of one card (`shieldMixBonus`).
        (s.ballMix ? ballMixBonus(c) : 0) +
        (s.shieldMix ? shieldMixBonus(c, this.lastTrain?.card === c.id ? this.lastTrain.run : 0, this.lastTrain?.cap ?? 0) : 0) +
        (lineAnswer ? lineAnswer(c) : 0);
      base = mulBp(base, s.clockBp);
      const bankingBonus = s.banking && c.range >= BANKING_RANGE ? TRAIN.banking : 0;
      const savePenalty = saving && !s.allIn ? TRAIN.save : 0;
      const action: BotAction = { kind: 'train', slot: slot.slot, card: c.id, cost: c.cost };
      const score = base + bankingBonus - savePenalty + sig.bonus(c);
      scored.push({ action, score });
      if (!eager || base > eager.score) eager = { action, score: base };
      if (foeAir && !c.hitsAir && (!bestNoAir || score > bestNoAir.score)) bestNoAir = { action, score };
    }
    sig.order(scored);
    const out: { scored: Scored[]; eager?: BotAction; noAntiAir?: BotAction; counterGoal?: { card: CardId; cost: number } } = { scored };
    const ba = bestAll as { card: CardId; cost: number; fc: number } | null;
    if (ba && ba.cost > v.gold && ba.fc - bestAffordable >= COUNTER_GOAL_EDGE_BP) out.counterGoal = { card: ba.card, cost: ba.cost };
    if (eager) out.eager = eager.action;
    if (bestNoAir) out.noAntiAir = bestNoAir.action;
    return out;
  }

  /**
   * The signature rules of the train scores (A18.17.11; `signatures.ts`), each on drop-1 facts only:
   * - `style`: the General's style by signature (on content with the drop in play), added like a group bias; Mama
   *   Moss's walls and shooters from III, the Cover-first column (F1d item 4);
   * - `bonus`: raids into an all-ranged army or a held line with no melee troop (III+), at most one raider in three
   *   trains (F1-AI); the partner of a formation card trained in a banked wave (V+); Cover's answers while enemy
   *   Cover troops stand on the lane (III+, F1-AI);
   * - `order`: Cover first (III+): in a banked wave or any burst of two or more trains (F1-AI), while no own Cover troop
   *   is out or queued, the Cover card goes ahead of every shooter.
   */
  private sigTrainRules(v: View, wave: boolean): { style: (c: UnitCard) => number; bonus: (c: UnitCard) => number; order: (scored: Scored[]) => void } {
    const { book, tier: t, persona: P } = this.cfg;
    const none = { style: () => 0, bonus: () => 0, order: () => undefined };
    const s3 = sig3On(book);
    if (!book.sigActive && !s3) return none;
    const scouted = P.sigStyle.answers ? scoutedFamilies(v, book) : { armour: false, chargers: false };
    // F1-AI (review 9's "Kettle spams raiders and loses"): the raider style and the raid bonus only while the raid is
    // open, and not while one of the bot's last two trains was a raider (about one raider in three trains).
    const raidOk = raidOpen(v) && !this.recentTrains.slice(-2).some((id) => book.units[id]?.sig?.raider === true);
    const raiding = t.counterDepth > 0 && raidOk;
    const pair = t.sigFormations && this.pairOpen !== null && v.now < this.pairOpen.until ? this.pairOpen.roles : null;
    const coverFirst = t.sigCoverFirst && (wave || coverBurst(v)) && !coverOut(v, book, book.econ.midLane);
    const answersCover = t.counterDepth > 0 ? coverAnswers(v, book, this.recentTrains) : null;
    const sig2 = this.sig2TrainBonus(v);
    // Drop 3 (A18.17.18): III+ a planter trains with or after a front, a tagged healer only with troops it treats; V+
    // living troops go ahead of mechs into a scouted EMP (in a banked wave or a burst, like Cover first).
    const s3Answers = s3 && t.sig3Answers;
    const livingFirst = s3 && t.sig3Plans && (wave || coverBurst(v)) && livingFirstWanted(v, book);
    return {
      // F1d item 4: Mama Moss's walls and shooters from tier III (the Cover-first column), every other style at every tier.
      style: (c) => sigStyleBonus(book, P, c, scouted, raidOk, t.sigCoverFirst),
      bonus: (c) =>
        (raiding && c.sig?.raider ? RAID_OPEN_BONUS : 0) +
        (pair && c.sig?.role && pair.includes(c.sig.role) ? PAIR_BONUS : 0) +
        (answersCover?.(c) ?? 0) +
        sig2(c) +
        (s3Answers ? fuseTrainBonus(c, v, book) + healTagsBonus(c, v, book) : 0),
      order: (scored) => {
        if (livingFirst) livingFirstOrder(scored, book, this.sig3Read);
        if (!coverFirst) return;
        let shooter = -1;
        let cover: Scored | null = null;
        for (const x of scored) {
          if (x.action.kind !== 'train') continue;
          const c = book.units[x.action.card];
          if (!c) continue;
          if (isShooter(c)) shooter = Math.max(shooter, x.score);
          else if (c.sig?.cover && (!cover || x.score > cover.score)) cover = x;
        }
        if (cover && shooter >= cover.score) cover.score = shooter + 1;
      },
    };
  }

  /**
   * The drop-2 train bonuses (PLAN-2 6.6, `signatures2.ts`), each on drop-2 facts only (0 on live and drop-1 content):
   * - III+ (`sig2Answers`): Burn cards while the enemy fields a healer;
   * - V+ (`sig2Plans`): melee cards while an enemy tunneler nears an unguarded gate, or an enemy raider nothing stops
   *   runs for it (F2); tunnelers on Charge against a
   *   turtle or a fort, and never off Charge; a marker while own Spotting guns have none; the own card of a Firing
   *   Line card trained in a banked wave; guns up and chargers and leapers down against an enemy Square.
   */
  private sig2TrainBonus(v: View): (c: UnitCard) => number {
    const { book, tier: t } = this.cfg;
    this.sig2Read = null;
    const read: NonNullable<DecisionTrace['sig2']> = {};
    const burn = t.sig2Answers && foeHeals(v, book);
    const plans = t.sig2Plans;
    const guard = plans && (tunnelGuardWanted(v, book) || raidGuardWanted(v, book));
    const marker = plans && markerWanted(v, book);
    const square = plans && foeSquare(v, book);
    const line = plans && this.lineOpen !== null && v.now < this.lineOpen.until ? this.lineOpen.card : null;
    if (burn && v.tray.some((x) => x.card.sig?.burn)) read.burn = true;
    if (guard) read.guard = true;
    if (marker) read.marker = true;
    if (square) read.square = true;
    if (Object.keys(read).length > 0) this.sig2Read = read;
    return (c) => {
      const s = c.sig;
      let bp = 0;
      if (burn && s?.burn) bp += BURN_VS_HEAL_BONUS;
      if (!plans) return bp;
      if (guard && guardCard(c)) bp += TUNNEL_GUARD_BONUS;
      if (s?.tunnel) bp += tunnelTrainBonus(c, v);
      if (marker && s?.marker) bp += MARKER_BONUS;
      if (line !== null && c.id === line) bp += PAIR_BONUS;
      if (square) bp += squareTrainBonus(c);
      return bp;
    };
  }

  /**
   * Pairs (A18.17.11 "Building", V+): a formation card trained in a banked wave opens a pair, and its partner
   * roles score {@link PAIR_BONUS} for {@link PAIR_TICKS}; a partner trained closes it.
   */
  private notePair(card: CardId, now: number, wave: boolean): void {
    // Drop 2 (V+): a Firing Line forms between troops of one card, so a line card's partner is its own card.
    const book = this.cfg.book;
    if (this.cfg.tier.sig2Plans && lineCard(book, book.units[card])) {
      const open = this.lineOpen;
      if (open && now < open.until && open.card === card) this.lineOpen = null;
      else if (wave) this.lineOpen = { card, until: now + PAIR_TICKS };
      return;
    }
    const role = this.cfg.book.units[card]?.sig?.role;
    if (!this.cfg.tier.sigFormations || !role) return;
    const open = this.pairOpen;
    if (open && now < open.until && open.roles.includes(role)) {
      this.pairOpen = null;
      return;
    }
    const roles = partnerRoles(role);
    if (wave && roles.length > 0) this.pairOpen = { roles, until: now + PAIR_TICKS };
  }

  /**
   * Hold a passed push gate a moment longer (A18.17.11): V+ while the troops gathered at the flag could form a
   * Shield Wall, a Phalanx or a Pack but stand in none yet, or while held chargers have no lane clear for their
   * run-up (so they are released onto a clear one); VII+ while an own War Cry gathered at the flag will be ready
   * within {@link WAR_CRY_WAIT_TICKS}. The caller bounds the wait by {@link FORM_UP_TICKS}.
   */
  private holdToFormUp(v: View, mem: BotMemory): boolean {
    const { book, tier: t } = this.cfg;
    if (!book.sigActive) return false;
    // Drop 3 (V+, A18.17.18): no Hold to form up under an enemy diver while no own unit hits air.
    if (t.sig3Plans && sig3On(book) && diverOverhead(v)) {
      this.sig3Read.noFormUp = true;
      return false;
    }
    const gathered = atFlag(v);
    if (gathered.length === 0) return false;
    if (t.sigFormations) {
      const ch = heldChargers(gathered, v.foes);
      if (unformedAtFlag(gathered, book) || (ch.any && !ch.laneClear) || chargerComing(v, gathered, book)) return true;
    }
    // Drop 2 (V+): line troops gather for a Firing Line; chargers and leapers wait while a Square stands ahead.
    if (t.sig2Plans && (lineGathering(gathered, v, book, FLAG_NEAR) || squareAhead(gathered, v.foes, book))) return true;
    if (t.sigWarCry) {
      const left = mem.warCries.readyIn(gathered, v.now);
      if (left !== null && left > 0 && left <= WAR_CRY_WAIT_TICKS) return true;
    }
    return false;
  }

  /** The affordable loadout turret a scouted Legion's shields stop, on `mount` (the arrow-turret mistake), or null. */
  private arrowTurret(v: View, mount: number): Extract<BotAction, { kind: 'build' }> | null {
    const book = this.cfg.book;
    let pick: Extract<BotAction, { kind: 'build' }> | null = null;
    v.turretCards.forEach((id, slot) => {
      const def = id ? book.turrets[id] : undefined;
      if (!id || !def || pick || v.gold < def.cost) return;
      if (this.shields.some((sh) => stopsShot(sh, def.shot))) pick = { kind: 'build', mount, slot, card: id, cost: def.cost };
    });
    return pick;
  }

  private counterContext(v: View, mem: BotMemory): CounterContext {
    const { book, tier: t } = this.cfg;
    const targets = counterTargets(v.foes, v.myFront, t.counterDepth);
    let now = sampleOfUnits(targets, v.mine);
    // The `first-cut-off` rule (item 15 4.8): no ×1.5 against a ready Draw troop.
    if (t.cutHints === false) now = now.map(({ ready: _ready, ...s }) => s);
    if (now.length === 0 && t.remembersComposition) now = sampleOfMemory(mem.remembered(), book);
    // A16.14.7 answering forts: enemy forts within 500 lu of the bot's front join at 2 × their price with
    // the structure row; Rook answers every fort on the lane and a scouted Fort card before it is built.
    const P = this.cfg.persona;
    if (t.counterDepth > 0 && (v.foeForts.length > 0 || P.fortAnswer)) {
      const front = v.myFront;
      const forts = v.foeForts.filter((f) => P.fortAnswer || (front !== null && Math.abs(f.p - front) <= COUNTER_RADIUS));
      const ring = v.foeFortRing?.card;
      const ringDef = ring ? book.forts[ring] : undefined;
      const scouted = P.fortAnswer && forts.length === 0 && ringDef && ringDef.kind !== 'trap' ? [{ card: ringDef.id, value: ringDef.value }] : [];
      now = [...now, ...sampleOfForts([...forts, ...scouted])];
    }
    let next = null;
    const foe = v.obs.foe;
    if (t.predictsNextAge && foe.xpBp >= PREDICT_FROM_XP_BP) {
      const pool = book.unitsByAge[foe.ageIndex + 1];
      if (pool) next = sampleOfAge(pool);
    }
    // A18.17.11 "Answering" (V+): formation breakers score ×1.25 against enemies seen in a formation.
    // Drop 3 (III+, A18.17.18): anti-air ×1.25 against a scouted diver, the EMP switch ×1.25 against a hardlight wall.
    return { book, now, next, breakFormations: t.sigFormations, sig3: sig3On(book) && t.sig3Answers };
  }

  /**
   * The turret to build on the first free mount: the stronger affordable loadout turret, preferring
   * anti-air when enemy air is on the lane and the personality's signature turrets. Null when no mount
   * is free or nothing is affordable.
   */
  chooseTurret(v: View): Extract<BotAction, { kind: 'build' }> | null {
    return this.chooseTurretAt(v, v.gold);
  }

  /** {@link chooseTurret} within `gold` (a saving goal passes an unlimited budget). */
  chooseTurretAt(v: View, gold: number): Extract<BotAction, { kind: 'build' }> | null {
    if (v.ageUncertain) return null;
    const mount = v.turrets.findIndex((x, m) => m < v.mountsOwned && x === null && !v.mountBusy[m]);
    if (mount < 0) return null;
    const pick = this.bestTurretCard(v, gold, 0, this.campReach ?? Number.MAX_SAFE_INTEGER);
    return pick ? { kind: 'build', mount, slot: pick.slot, card: pick.card, cost: pick.cost } : null;
  }

  /**
   * The loadout turret to build within `gold` (after a modernise `credit`), or null. With `reach` (milli-lu
   * from the gate), a turret whose minimum range is beyond it is skipped while another can hit there.
   */
  private bestTurretCard(v: View, gold: number, credit = 0, reach = Number.MAX_SAFE_INTEGER): { slot: number; card: CardId; cost: number } | null {
    const { book, persona: P } = this.cfg;
    const foeAir = v.foes.some((u) => u.air);
    let best: { slot: number; card: CardId; cost: number; value: number } | null = null;
    v.turretCards.forEach((id, slot) => {
      const def = id ? book.turrets[id] : undefined;
      if (!id || !def) return;
      const cost = Math.max(0, def.cost - credit);
      if (gold < cost) return;
      let value = def.strength;
      // Out of reach of the campers: last resort only (any turret beats none).
      if ((def.minRange ?? 0) > reach) value = Math.trunc(value / 1000);
      if (foeAir && def.hitsAir) value = mulBp(value, BP + AIR_TURRET_BONUS_BP);
      // A18.17.11 (V+; VII+ remember it): a turret a scouted Legion's shields do not stop, the anti-air style +50%.
      if (turretAnswersShell(this.shields, id, book)) value = mulBp(value, BP + LEGION_TURRET_BONUS_BP);
      // Drop 2 (III+, "use a gate turret"): against enemy tunnelers, a turret that reaches their surfacing point.
      if (this.cfg.tier.sig2Answers) value = tunnelTurretValue(value, def, v.foes);
      if (P.signatureCards.includes(id)) value = mulBp(value, BP + P.signatureBiasBp * 4);
      if (!best || value > best.value) best = { slot, card: id, cost, value };
    });
    const b = best as { slot: number; card: CardId; cost: number; value: number } | null;
    return b ? { slot: b.slot, card: b.card, cost: b.cost } : null;
  }

  /** Modernise the oldest outdated turret (A2.8), if the bot can afford a current one. */
  private chooseModernise(v: View, gold: number): Extract<BotAction, { kind: 'modernise' }> | null {
    const { book } = this.cfg;
    let mount = -1;
    let oldest = Number.MAX_SAFE_INTEGER;
    v.turrets.forEach((x, m) => {
      if (!x || v.mountBusy[m] || x.ageIndex >= v.ageIndex) return;
      if (x.ageIndex < oldest) {
        oldest = x.ageIndex;
        mount = m;
      }
    });
    const cur = mount >= 0 ? v.turrets[mount] : null;
    if (!cur) return null;
    const oldCost = book.turrets[cur.card]?.cost ?? 0;
    const credit = Math.trunc((oldCost * book.econ.sellRefundBp) / BP);
    const pick = this.bestTurretCard(v, gold, credit);
    return pick ? { kind: 'modernise', mount, slot: pick.slot, card: pick.card, cost: pick.cost } : null;
  }

  /**
   * The A7.3 "safe window" of tiers VII and X: no enemy ground unit can walk to within 300 lu of the
   * own gate before the Ascension ends. The observation is `snapshotDelayTicks` old and the command
   * runs a tick after the decision, so every foe is moved on at its card speed over that whole span.
   * Lower tiers only check where the enemy stands now, and so sometimes evolve into a push.
   */
  private safeWindow(v: View): boolean {
    const { book, tier: t } = this.cfg;
    const horizon = t.snapshotDelayTicks + 1 + book.econ.ascendTicks;
    return !v.foes.some((u) => !u.air && u.p - Math.trunc(((u.def?.speed ?? 0) * MILLI * horizon) / TICKS_PER_SECOND) <= EVOLVE_SAFE);
  }

  /**
   * The power decision (A2.9.9 steps 1-6): for each reloaded, affordable slot (Home only below tier III)
   * the best option; cast when ROI = value × 10,000 ÷ effective cost clears the bar (tier + patience
   * shift + the General's own shift + 5,000 while it would break a saving goal + 3,000 counter-timing on
   * the Home slot), or on the overrides (base hit in the last 3 s and value ≥ 100; X with its base below
   * 25%). Bait discipline (VII+) skips Home casts on covered value < 200. Of several castable slots, the
   * best value − cost. `onFew` is the A7.2 mistake: a Home cast on 1-2 covered targets below the bar.
   */
  /** The shared inputs of `powerOption` (A2.9.9). */
  // ---------------------------------------------------------------------------------------------
  // Item 58 change 3 experiment rules (`rules.ts`). Nothing below runs without `cfg.kit`.

  /** The threatened gate: enemy troops within 450 lu of the own gate, and a base hit in the last 2 s. */
  private gateWatch(v: View, mem: BotMemory): { near: number; hit: boolean; threatened: boolean } {
    const near = v.foes.filter((u) => u.p <= GATE_WATCH && !u.summoned && !u.levy).length;
    const hit = v.obs.tick - mem.baseDamagedTick <= GATE_HIT_TICKS;
    return { near, hit, threatened: near >= GATE_WATCH_TROOPS || hit };
  }

  /** `trace`: what the Home power needed at this decision (the cause is settled by `closeHomeTrace`). Reads no RNG. */
  private traceHome(v: View, mem: BotMemory, watch: { near: number; hit: boolean }, hurt: boolean): void {
    const sv = v.powerSlots.find((x) => x.slot === 'home');
    const e: HomeTraceEntry = { tick: v.now, tier: this.cfg.tier.tier, near: watch.near, hit: watch.hit, gold: Math.trunc(v.gold / MILLI), cost: 0, value: 0, roiBp: 0, barBp: 0, cause: 'noPower', did: null };
    if (sv) {
      const t = this.cfg.tier;
      const opt = powerOption(v, 'home', sv.info, this.powerCtx(null, v));
      let bar = this.powerBar();
      if (this.goal && v.gold - sv.cost < this.goal.amount && !hurt) bar += GOAL_BAR_BP;
      if (t.counterTiming && v.foeArmy < FOE_BANKING_ARMY && mem.estimator.gold >= FOE_BANKING_ARMY * MILLI) bar += COUNTER_TIMING_BP;
      const roi = Math.trunc((opt.value * BP) / Math.max(1, sv.cost));
      const override = (hurt && opt.value >= POWER_MIN_VALUE) || (t.powerAnyWhenLowBase && v.baseHpBp < LOW_BASE_BP);
      const discipline = t.baitDiscipline && sv.info.harmful && opt.covered < BAIT_DISCIPLINE_VALUE && !hurt;
      e.cost = Math.trunc(sv.cost / MILLI);
      e.value = Math.trunc(opt.value / MILLI);
      e.roiBp = roi;
      e.barBp = bar;
      e.cause = !sv.reloaded ? 'reload' : !sv.affordable ? 'gold' : opt.value <= 0 ? 'noTarget' : discipline ? 'discipline' : roi < bar && !override ? 'roiBar' : 'pending';
    }
    this.homeTrace.push(e);
  }

  /** `trace`: settles the cause of this decision's entry from what the bot did. */
  closeHomeTrace(d: DecisionTrace): void {
    const e = this.homeTrace[this.homeTrace.length - 1];
    if (!e || e.tick !== d.tick) return;
    const a = d.action;
    e.did = a ? (a.kind === 'power' ? `power:${a.slot ?? 'home'}` : a.kind) : null;
    if (a?.kind === 'power' && (a.slot ?? 'home') === 'home') e.cause = 'cast';
    else if (e.cause === 'pending') e.cause = d.reason === 'opening' ? 'opening' : d.mistake ? 'mistake' : 'outscored';
  }

  /** `trace`: a threatened-gate moment the action cap kept the bot from deciding at all. */
  traceCapped(v: View, mem: BotMemory): void {
    const watch = this.gateWatch(v, mem);
    if (!watch.threatened) return;
    const sv = v.powerSlots.find((x) => x.slot === 'home');
    this.homeTrace.push({ tick: v.now, tier: this.cfg.tier.tier, near: watch.near, hit: watch.hit, gold: Math.trunc(v.gold / MILLI), cost: sv ? Math.trunc(sv.cost / MILLI) : 0, value: 0, roiBp: 0, barBp: 0, cause: 'actionCap', did: null });
  }

  /**
   * `floor-counter`: the largest enemy role group by value and its share s; with chance (m − 1) × 50% (m = 1 + 2.5 ×
   * max(0, s − 0.4), capped at 2) the train among `ts` that counters that group best.
   */
  private counterFloor(v: View, ts: readonly Scored[], rng: Sfc32State): BotAction | null {
    // The `first-cut-off` rule (item 15 4.8): ready Draw troops read as plain here too.
    const foes = this.cfg.tier.cutHints === false ? v.foes.map(({ ready: _ready, ...u }) => u) : v.foes;
    const plan = floorCounterPlan(this.cfg.book, foes, ts.map((c) => c.action));
    if (plan === null || !chanceBp(rng, plan.chanceBp)) return null;
    return plan.action;
  }

  /**
   * Lady Angler's stance (7.1): the push in the 20 s after the foe evolves (rule 4), else the lure (rule 2): Back for 4 s
   * when a foe Heavy, charger or Legendary comes within 300 lu of her front, then Hold. Null leaves the stance to the
   * shared rules.
   */
  private ambushStance(v: View, mem: BotMemory): 'charge' | 'fallback' | 'hold' | null {
    const P = this.cfg.persona;
    if (P.evolvePush && v.now - mem.foeEvolvedTick <= EVOLVE_PUSH_TICKS && v.myArmy > 0 && v.myArmy * 2 >= v.foeArmy) {
      this.lureSince = null;
      return 'charge';
    }
    if (!P.lure) return null;
    if (this.lureSince !== null) {
      if (v.now - this.lureSince < LURE_TICKS) return 'fallback';
      this.lureSince = null;
      this.lureNext = v.now + LURE_COOLDOWN_TICKS;
      return 'hold';
    }
    const front = v.myFront;
    if (v.now < this.lureNext || front === null) return null;
    const bait = v.foes.some((u) => {
      const d = u.def;
      if (!d || u.summoned || u.levy || u.air) return false;
      return (d.group === 'heavy' || d.legendary || (d.sig?.momentum ?? null) !== null) && u.p >= front && u.p - front <= LURE_REACH;
    });
    if (!bait) return null;
    this.lureSince = v.now;
    return 'fallback';
  }

  /** Ends a running bait episode without its own ending: an urgent, siege, all-in or age-uncertain decision cut it short. */
  private endCutBait(): void {
    if (this.cutBait === null) return;
    this.cutTally.cut += 1;
    this.cutBait = null;
  }

  /**
   * Bait before the hit (item 15 4.8, V+). When the bot's best train is a big hitter (`bigHitter`) while enemy Draw troops
   * are ready, it trains the bait first (`cutBaitSlot`, as the bait check picks it) and drops every big hitter's train
   * until a remembered Draw troop is seen drawn, none is ready, or 3 s pass (`cutBaitEnd`). Then it rests 6 s. An
   * episode cut short by an urgent, siege, all-in or age-uncertain decision ends as `cut` (`endCutBait`).
   */
  private cutBaitTrains(v: View, cand: Scored[], add: (a: BotAction, score: number) => void, popCap: number): void {
    const book = this.cfg.book;
    const end = this.cutBait ? cutBaitEnd(this.cutBait, v.foes, v.now) : null;
    if (end !== null) {
      this.cutTally[end] += 1;
      this.cutBait = null;
      this.cutBaitRest = v.now + CUT_REST_TICKS;
    }
    const big = (x: Scored): boolean => x.action.kind === 'train' && bigHitter(book.units[x.action.card]);
    if (!this.cutBait) {
      if (v.now < this.cutBaitRest) return;
      let best: Scored | null = null;
      for (const x of cand) if (x.action.kind === 'train' && (!best || x.score > best.score)) best = x;
      if (!best || !big(best)) return;
      const ready = readyDraws(v.foes);
      if (ready.length === 0) return;
      const reach = ready.reduce((m, u) => Math.max(m, u.def?.range ?? 0), 0);
      const slot = cutBaitSlot(v.tray.filter((x) => v.popCommitted + x.card.pop <= popCap), reach);
      if (!slot) return;
      this.cutBait = { since: v.now, ids: ready.map((u) => u.id), bait: slot.card.id, baitCount: baitCountOf(v.mine, v.queue, slot.card.id) };
      this.cutTally.episodes += 1;
    }
    const st = this.cutBait;
    let top = 1;
    for (let i = cand.length - 1; i >= 0; i -= 1) {
      const x = cand[i] as Scored;
      if (x.action.kind === 'train') top = Math.max(top, x.score + 1);
      if (big(x)) cand.splice(i, 1);
    }
    // Trained: the bait walks in ahead, and the big hitter waits for the draw.
    if (baitCountOf(v.mine, v.queue, st.bait) > st.baitCount) return;
    const slot = v.tray.find((x) => x.card.id === st.bait);
    if (slot && v.gold >= slot.card.cost && v.queue.length < v.queueMax) add({ kind: 'train', slot: slot.slot, card: slot.card.id, cost: slot.card.cost }, top);
  }

  /** Lady Angler banks from 85% of the foe's XP bar, at most 15 s per foe age, never with foes in her half (7.1 rule 4). */
  private ambushBank(v: View, foeOnMyHalf: boolean): boolean {
    const foe = v.obs.foe;
    if (foeOnMyHalf || foe.xpBp < BANK_FROM_XP_BP || this.bankDoneAge === foe.ageIndex) {
      this.bankSince = null;
      return false;
    }
    if (this.bankSince === null) this.bankSince = v.now;
    if (v.now - this.bankSince >= BANK_MAX_TICKS) {
      this.bankSince = null;
      this.bankDoneAge = foe.ageIndex;
      return false;
    }
    return true;
  }

  /** Lady Angler's ambush (7.1 rule 3): the foe's front is past mid-lane with two or more shooters behind it. */
  private ambushReady(v: View): boolean {
    const front = v.foeFront;
    if (front === null || front >= this.cfg.book.econ.midLane) return false;
    const shooters = v.foes.filter((u) => !u.summoned && !u.levy && u.p > front && (u.def?.range ?? 0) >= AMBUSH_SHOOTER_RANGE).length;
    return shooters >= AMBUSH_SHOOTERS;
  }

  /** `last-stand`: true while the bot should hold off the enemy's armed or charging horn. */
  private lastStandHold(v: View): boolean {
    const e = this.cfg.book.econ;
    const foe = v.obs.foe;
    const horn = foe.lastStand === 'armed' || foe.lastStand === 'charging';
    const inBand = v.mine.filter((u) => !u.summoned && !u.levy && u.p >= LANE_MLU - e.lastStandRadius).length;
    // Starting needs the troops in the band; once holding (they walk back out of it), the hold lasts while the horn does.
    const band = this.cfg.kit?.rules.lastStandWide === true ? LAST_STAND_FOES - 1 : LS_BAND_TROOPS;
    const start = this.lsHoldSince !== null || (inBand > band && v.now >= this.lsNextHold);
    const want = horn && start && foe.baseHpBp > LS_FINISH_BP;
    if (!want) {
      if (this.lsHoldSince !== null) this.lsNextHold = v.now + LS_HOLD_TICKS;
      this.lsHoldSince = null;
      return false;
    }
    if (this.lsHoldSince === null) this.lsHoldSince = v.now;
    if (v.now - this.lsHoldSince >= LS_HOLD_TICKS) {
      this.lsHoldSince = null;
      this.lsNextHold = v.now + LS_HOLD_TICKS;
      return false;
    }
    return true;
  }

  private powerCtx(rng: Sfc32State | null, v: View): PowerContext {
    const { book, tier: t } = this.cfg;
    const e = book.econ;
    // Drop 3 (V+, `sig3PowerWeight`): a planter with a pending charge and an enemy the own pulse marked ×1.5.
    const sig3Bp = sig3On(book) && t.sig3Plans ? sig3PowerWeight(v, this.sig3) : null;
    return {
      ...(sig3Bp ? { sig3Bp } : {}),
      ...(t.cutHints === false ? { plainDrops: true as const } : {}),
      reach: e.powerReach,
      turretCover: e.turretCover,
      legendaryPowerDamageBp: e.legendaryPowerDamageBp,
      strikeEpicBp: e.strikeEpicBp,
      strikeK: t.strikeK,
      rng,
      // A18.17.11 (V+): a closing or closed legionary counts ×1.2 in a power's value.
      shellBp: t.sigLegion ? SHELL_POWER_BP : BP,
    };
  }

  /** The tier's ROI bar plus the personality shift (A2.9.9), bp. */
  private powerBar(): number {
    const { tier: t, persona: P, weights: W } = this.cfg;
    return t.powerRoiBp + Math.trunc(((W.patience - BP) * PATIENCE_SHIFT_NUM) / PATIENCE_SHIFT_DEN) + P.powerBarBp;
  }

  private powerChoice(v: View, mem: BotMemory, rng: Sfc32State, hurt: boolean): { cast: BotAction | null; onFew: BotAction | null } {
    const { tier: t, persona: P } = this.cfg;
    const ctx = this.powerCtx(rng, v);
    // Counter-timing (X): the enemy is banking (its army on the lane is under 300 while the gold estimate
    // says it holds 300+), so the Home power waits for the wave that gold becomes (A7.1 estimate).
    const foeBanking = t.counterTiming && v.foeArmy < FOE_BANKING_ARMY && mem.estimator.gold >= FOE_BANKING_ARMY * MILLI;
    // Tempest casts into the burst right after the foe evolves: half the bar for 5 s.
    const foeEvolved = P.powerForEvolveMoments && v.now - mem.foeEvolvedTick <= FOE_EVOLVE_WINDOW;
    let best: { opt: PowerOption; sv: PowerSlotView; net: number } | null = null;
    let onFew: BotAction | null = null;
    for (const sv of v.powerSlots) {
      if (!sv.reloaded || !sv.affordable || (sv.slot === 'field' && !t.fieldSlot)) continue;
      // Lady Angler's drop waits for the ambush and then goes at once, whatever its value reads (7.1 rule 3).
      if (P.ambushDrop && sv.info.def.effect.kind === 'paradrop') {
        if (!this.ambushReady(v)) continue;
        best = { opt: powerOption(v, sv.slot, sv.info, ctx), sv, net: Number.MAX_SAFE_INTEGER };
        continue;
      }
      const opt = powerOption(v, sv.slot, sv.info, ctx);
      if (opt.value <= 0) continue;
      let bar = this.powerBar();
      const goal = this.goal;
      if (goal && v.gold - sv.cost < goal.amount && !hurt) bar += GOAL_BAR_BP;
      if (sv.slot === 'home' && foeBanking) bar += COUNTER_TIMING_BP;
      if (foeEvolved) bar = Math.trunc(bar / 2);
      const roi = Math.trunc((opt.value * BP) / Math.max(1, sv.cost));
      const discipline = t.baitDiscipline && sv.slot === 'home' && sv.info.harmful && opt.covered < BAIT_DISCIPLINE_VALUE && !hurt;
      const override = (hurt && opt.value >= POWER_MIN_VALUE) || (t.powerAnyWhenLowBase && v.baseHpBp < LOW_BASE_BP);
      if (!discipline && (roi >= bar || override)) {
        const net = opt.value - sv.cost;
        if (!best || net > best.net) best = { opt, sv, net };
      } else if (sv.slot === 'home' && sv.info.harmful && opt.count >= 1 && opt.count <= 2) {
        onFew = this.aimPower(v, opt, sv, rng);
      }
    }
    return { cast: best ? this.aimPower(v, best.opt, best.sv, rng) : null, onFew };
  }

  /**
   * The cast for an option: area powers get the tier's positional aim error (± lu) and are clamped back
   * into their band (A2.9.9 step 1); a strike aims at its chosen target; no-aim kinds send no `p`.
   */
  private aimPower(v: View, opt: PowerOption, sv: PowerSlotView, rng: Sfc32State): BotAction {
    const base = { kind: 'power' as const, slot: sv.slot, cost: sv.cost };
    if (opt.p === null) return { ...base, p: null };
    // A strike aims at its chosen target (A2.9.7 manual pick: the enemy nearest the aim).
    if (opt.targetId !== null) return { ...base, p: Math.trunc(opt.p / MILLI) };
    const { book, tier: t } = this.cfg;
    const r = book.econ.powerReach;
    const band = reachBand(sv.info.def.reach, sv.info.zone, v.powerFront, r) ?? [r.zoneMin, r.zoneMax];
    const err = t.powerAimErrorLu > 0 ? randRange(rng, -t.powerAimErrorLu, t.powerAimErrorLu) : 0;
    const p = clamp(Math.trunc(opt.p / MILLI) + err, Math.trunc(band[0] / MILLI), Math.trunc(band[1] / MILLI));
    return { ...base, p };
  }
}
