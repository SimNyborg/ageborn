/**
 * Meta rules (DESIGN B15 `meta.ts`, B9, A6). Implemented by WP7 in `src/meta`.
 *
 * Pure: every function takes the save (and content and clock) and returns a new save; no mutation,
 * no I/O (DESIGN B9). Time arrives only through the injected `Clock` (DESIGN B2).
 */
import type { MatchOutcome } from './events';
import type { CompiledContent } from './content';
import type { AgeId, CapsuleTier, CardId, FormatId, Result, Side } from './ids';
import type { CapsuleReveal, PendingCapsule, SaveDoc, WardrobeReveal, WarPathDifficulty } from './save';
import type { SideConfig } from './sim';

/** Injected wall clock, epoch ms (DESIGN B2, B9). */
export interface Clock {
  now(): number;
}

/** Per-match statistics reduced from `SimEvent`s by `sim/stats.ts` (DESIGN B3 Match stats, A6.7 quests). */
export interface MatchStats {
  trained: number;
  kills: number;
  turretKills: number;
  evolves: number;
  reachedFinalAgeAtMs: number | null;
  powerMaxHits: number;
  /** Whole gold paid for this side's power casts (A2.9.12); absent in stats stored before 4.0.0. */
  powerGoldSpent?: number;
  /** This side's casts per slot, [Home, Field] (A2.9.12). */
  powerCasts?: [number, number];
  baseDamage: number;
  heavyKillsByAA: number;
  /**
   * Forts (A16.14, SIM_VERSION 5.0.0; absent in older stats): placed, whole gold spent on them, destroyed
   * and decayed (own forts), bounty gold they paid the enemy, levies spawned and whole damage dealt by levies.
   */
  forts?: { placed: number; gold: number; destroyed: number; decayed: number; bountyPaid: number; levies: number; levyDamage: number };
  /** Bought any Economy research (A18.5.4; the Treasury before A18). */
  usedTreasury: boolean;
  usedLastStand: boolean;
  ownBaseHpBpAtEnd: number;
  durationMs: number;
  mvpCard: CardId | null;
}

/**
 * The chosen opponent. `isAI` is always true in v1 and every surface must label it (DESIGN A7.1), except
 * the Ladder from Home's Battle, whose bot is shown as the generated online player in `side.online`
 * (owner decision 2026-10-07; its `displayName` and `side.label` are then that player's name).
 * `disclosures` lists what the pre-match screen must reveal (tier, warm-up, modifiers; A7.1, A6.8).
 */
export interface OpponentSpec {
  generalId: string;
  displayName: string;
  isAI: true;
  tier: number;
  level: number;
  format: FormatId;
  side: SideConfig;
  modifiers: string[];
  seed: number;
  warmUp: boolean;
  disclosures: string[];
  /** Daily Challenge and Skirmish "Standard levels": every card on both sides plays at L7 (A15.7, A16.7). */
  standardLevels?: boolean;
  /** The lesson of the War Path level (`warPath.teach.<id>`): the bot shows it where its rules can (drop 3, `src/ai/sig3.ts`). */
  teaches?: string;
}

/** A War Path level being played (DESIGN A18.7, ui-plan 6.4): its id and the chosen difficulty. */
export interface WarPathMatch {
  level: string;
  difficulty: WarPathDifficulty;
}

export interface MatchResultInput {
  mode: 'ladder' | 'conquest' | 'skirmish' | 'daily' | 'tutorial' | 'warPath';
  outcome: MatchOutcome;
  mySide: Side;
  opponent: OpponentSpec;
  stats: MatchStats;
  /** Hidden feats found in this match by the feat tracker (A15.10). */
  feats?: string[];
  /** The War Path level of a `warPath` match (A18.7). */
  warPath?: WarPathMatch;
}

/** One step of the result screen reward sequence (DESIGN A6.3, A9). */
export type RewardStep =
  | { kind: 'trophies'; delta: number }
  | { kind: 'amber'; amount: number }
  | { kind: 'dust'; amount: number }
  | { kind: 'capsule'; capsuleId: string }
  /** A Wardrobe Crate granted by this result (the War Chest, A15.5). */
  | { kind: 'crate'; crateId: string }
  | { kind: 'clayPip'; meter: number }
  | { kind: 'codex'; points: number; levelUp: boolean }
  | { kind: 'quest'; questId: string; progress: number; done: boolean }
  | { kind: 'star'; generalId: string; star: 1 | 2 | 3 }
  /** A new War Path star on a level (A18.7.4). */
  | { kind: 'pathStar'; level: string; star: 1 | 2 | 3 }
  /** A card granted by a War Path first clear (A18.7.8): a new card, or copies of an owned one. */
  | { kind: 'card'; card: CardId; copies: number }
  | { kind: 'arena'; arenaIndex: number }
  | { kind: 'title'; title: string }
  | { kind: 'feat'; featId: string }
  /**
   * A promotion to a service rank (queue item 9): the rank id, the service frame it grants (null when it grants none
   * or the frame is not released yet) and the Dust it paid. Staged only while the ranks switch is on.
   */
  | { kind: 'rank'; rank: string; frame: string | null; dust: number }
  /**
   * A hand of the Founders' Wall filled (queue item 35): which hand (1-3), the looks it granted (banner, title, frame
   * ids; `skinPick` when the skin choice opens) and the Amber or Dust it paid. Staged only with the founder switch on.
   */
  | { kind: 'founder'; hand: number; banner: string | null; title: string | null; frame: string | null; skinPick: boolean; amber: number; dust: number };

/** A War Plan validation finding (DESIGN A3). */
export interface PlanIssue {
  age: AgeId;
  severity: 'error' | 'warning';
  code: string;
  messageKey: string;
}

/** Skirmish setup (DESIGN A9). `'echo'` = mirror of the player's plan. */
export interface SkirmishOptions {
  generalId: string | 'echo';
  tier: number;
  format: FormatId;
  standardLevels: boolean;
}

export interface Meta {
  newSave(content: CompiledContent, clock: Clock, seed: number): SaveDoc;
  /** Trophies, capsules, quests, codex, conquest stars, MMR (DESIGN A6.3, A6.7, A6.8, A6.10). */
  applyMatchResult(
    s: SaveDoc,
    r: MatchResultInput,
    c: CompiledContent,
    clock: Clock,
  ): { save: SaveDoc; rewards: RewardStep[] };
  /** Rolls the contents now, before any animation (DESIGN A6.4, B8). */
  grantCapsule(
    s: SaveDoc,
    kind: PendingCapsule['kind'],
    c: CompiledContent,
    clock: Clock,
    o?: { tier?: CapsuleTier; age?: AgeId },
  ): SaveDoc;
  openCapsule(s: SaveDoc, id: string): { save: SaveDoc; reveal: CapsuleReveal };
  openWardrobe(s: SaveDoc, id: string): { save: SaveDoc; reveal: WardrobeReveal };
  /** Upgrades and duplicates (DESIGN A6.6). */
  upgrade(s: SaveDoc, card: CardId, c: CompiledContent): Result<SaveDoc>;
  /** Crafting with Dust (DESIGN A6.6). */
  craft(s: SaveDoc, id: string, c: CompiledContent): Result<SaveDoc>;
  validatePlan(plan: SaveDoc['warPlans'][number], s: SaveDoc, c: CompiledContent, format: FormatId): PlanIssue[];
  autoFill(s: SaveDoc, c: CompiledContent): SaveDoc['warPlans'][number];
  /**
   * The Army's "Your Cosmic deck" card (item 15, design 5.9): `use` swaps the plan's `legacyCosmic` cards into its
   * Future loadout, `keep` keeps the loadout; either returns the plan without the note (unchanged without one).
   */
  cosmicDeck(s: SaveDoc, c: CompiledContent, plan: SaveDoc['warPlans'][number], choice: 'use' | 'keep'): SaveDoc['warPlans'][number];
  equipNow(s: SaveDoc, card: CardId, c: CompiledContent): SaveDoc;
  /** Trophy Road (DESIGN A6.3). */
  claimRoadNode(s: SaveDoc, trophies: number, c: CompiledContent, clock: Clock): Result<SaveDoc>;
  /** Matchmaking against the AI ladder (DESIGN A6.8). */
  pickOpponent(
    s: SaveDoc,
    mode: MatchResultInput['mode'],
    c: CompiledContent,
    clock: Clock,
    o?: {
      format?: FormatId;
      conquestGeneral?: string;
      skirmish?: SkirmishOptions;
      /** Daily Challenge difficulty (A15.7); default: the one nearest the player's skill tier. */
      daily?: { difficulty: 'recruit' | 'veteran' | 'warlord' };
      /** The War Path level and difficulty (A18.7). */
      warPath?: WarPathMatch;
      /**
       * A Ladder request from Home's Battle, shown as a found online player (owner decision 2026-10-07): the pick
       * is a recruit with a collection of its own and never The Warden or any disclosure (item 55 P5).
       */
      online?: boolean;
    },
  ): OpponentSpec;
  /** Charges, Supply allowance, quests and the Daily bank at 04:00; never resets the War Chest (A15.5). */
  tickTimers(s: SaveDoc, clock: Clock): SaveDoc;
}
