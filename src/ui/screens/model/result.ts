/**
 * Result screen model (A9 #7): the outcome from the player's side and the staged reward list
 * (A6.3: trophies tick, Amber, capsule or Clay pip, Codex points, quest progress; each skippable).
 */
import type { Content } from '@/content/types';
import { CONQUEST_FOLD_LIVE, conquerorTrack } from '@/content/conquestFold';
import type { MatchResultInput, RewardStep, SaveDoc } from '@/contracts';
import type { MatchResultKind } from './profile';

export function resultKind(input: MatchResultInput): MatchResultKind {
  const w = input.outcome.winner;
  if (w === null) return 'draw';
  return w === input.mySide ? 'win' : 'loss';
}

/** Reward steps in the order they are revealed (as meta returns them), dropping empty ones. */
export function stagedRewards(rewards: readonly RewardStep[]): RewardStep[] {
  return rewards.filter((r) => {
    switch (r.kind) {
      case 'amber':
      case 'dust':
        return r.amount > 0;
      case 'codex':
        return r.points > 0;
      default:
        return true;
    }
  });
}

/** Stagger between two reward reveals (A9 #7), and the trophy count-up time. */
export const REWARD_STEP_MS = 650;
export const COUNT_UP_MS = 600;

/** The capsule earned in this match, if any (Result → Capsule opening, A9 flow). */
export function earnedCapsule(rewards: readonly RewardStep[]): string | null {
  for (const r of rewards) if (r.kind === 'capsule') return r.capsuleId;
  return null;
}

// ---------------------------------------------------------------------------------------------
// A15.13 screen budget: at most 3 staged steps, a step per found feat, one summary row
// ---------------------------------------------------------------------------------------------

/** The one progress bar of step 3: whichever is closest to done (A9 #7, A15.13). */
export interface ResultProgress {
  /** `warPath`: the level's region stars (ui-plan 4.9 "stars earned on the level badge"). */
  kind: 'road' | 'warChest' | 'conquest' | 'conqueror' | 'warPath';
  value: number;
  max: number;
  /** Trophies of the next Trophy Road node (road only). */
  next?: number;
  /** The War Chest filled in this match and was granted at once (A15.5): the bar shows full. */
  done?: boolean;
  /** The region of a `warPath` bar. */
  region?: string;
}

export type ResultStage =
  /** Step 1: the result with its trophies (ladder), or the result alone. */
  | { kind: 'trophies'; step: Extract<RewardStep, { kind: 'trophies' }> }
  /** Step 2: the main reward (a capsule, an Age Capsule, a Clay pip, a star, a new arena). */
  | { kind: 'main'; step: RewardStep }
  /** Step 3: one progress bar. */
  | { kind: 'progress'; progress: ResultProgress }
  /** A found feat adds its own step (A15.10). */
  | { kind: 'feat'; featId: string }
  /** A promotion (queue item 9, behind the ranks switch): its own step, with its Dust and any new frame. */
  | { kind: 'rank'; step: Extract<RewardStep, { kind: 'rank' }> }
  /** A hand of the Founders' Wall (queue item 35, behind its switch): at most three in a save's life. */
  | { kind: 'founder'; step: Extract<RewardStep, { kind: 'founder' }> };

export interface ResultPlan {
  stages: ResultStage[];
  /** Everything else, in one row that expands on tap. */
  summary: RewardStep[];
}

const MAIN_ORDER: readonly RewardStep['kind'][] = ['capsule', 'card', 'clayPip', 'star', 'arena'];

/** The progress bar closest to done, among the Trophy Road, the War Chest and a Conquest milestone. */
export function closestProgress(save: SaveDoc, content: Content): ResultProgress | null {
  const out: ResultProgress[] = [];
  const nodes = content.trophyRoad.nodes;
  const best = save.trophies.best;
  const next = nodes.find((n) => n.trophies > best);
  if (next) {
    const i = nodes.indexOf(next);
    const from = i > 0 ? nodes[i - 1]!.trophies : 0;
    out.push({ kind: 'road', value: Math.max(0, best - from), max: Math.max(1, next.trophies - from), next: next.trophies });
  }
  const chest = Math.max(1, content.quests.weekly.target);
  out.push({ kind: 'warChest', value: Math.min(chest, Math.max(0, save.quests.weekly.progress)), max: chest });
  const arena = content.arenas.list[Math.max(0, Math.min(content.arenas.list.length - 1, save.arenaIndex))];
  if (CONQUEST_FOLD_LIVE) {
    // design-8: the Conqueror track on the War Path replaces the Conquest milestones.
    const track = conquerorTrack(save, content);
    if (track.next) out.push({ kind: 'conqueror', value: track.stars, max: track.next.stars });
  } else if (arena && arena.index >= content.generals.conquest.unlockArena) {
    const stars = Object.values(save.conquest.stars).reduce((n, s) => n + s.filter(Boolean).length, 0);
    const m = content.generals.conquest.milestones.find((x) => x.stars > stars);
    if (m) out.push({ kind: 'conquest', value: stars, max: m.stars });
  }
  // Closest to done: the highest fraction; ties keep the order above.
  let pick: ResultProgress | null = null;
  for (const p of out) if (p.value < p.max && (!pick || p.value * pick.max > pick.value * p.max)) pick = p;
  return pick;
}

/**
 * Splits the rewards of a result into the staged steps and the summary row (A15.13): (1) the result
 * with trophies, (2) the main reward, (3) one progress bar, plus one step per promotion (before the bar) and per
 * found feat. The rest
 * (Amber, Dust, Codex points, quest progress, titles) goes into the summary row.
 */
export function resultPlan(rewards: readonly RewardStep[], save: SaveDoc, content: Content, o: { mode: MatchResultInput['mode']; level?: string | null }): ResultPlan {
  const list = stagedRewards(rewards);
  const stages: ResultStage[] = [];
  const used = new Set<RewardStep>();
  // War Path stars stamp onto the level badge in the banner, not into the lists (4.9).
  for (const r of list) if (r.kind === 'pathStar') used.add(r);
  const trophies = list.find((r): r is Extract<RewardStep, { kind: 'trophies' }> => r.kind === 'trophies');
  if (trophies) {
    stages.push({ kind: 'trophies', step: trophies });
    used.add(trophies);
  }
  let main: RewardStep | undefined;
  for (const k of MAIN_ORDER) {
    main = list.find((r) => r.kind === k);
    if (main) break;
  }
  if (main) {
    stages.push({ kind: 'main', step: main });
    used.add(main);
  }
  // Queue item 9: a promotion is rarer than any progress bar, so it comes before it.
  for (const r of list) {
    if (r.kind === 'rank') {
      stages.push({ kind: 'rank', step: r });
      used.add(r);
    }
  }
  // Queue item 35: a Founders' Wall hand is rarer still (three in a save's life), so it comes before the bar too.
  for (const r of list) {
    if (r.kind === 'founder') {
      stages.push({ kind: 'founder', step: r });
      used.add(r);
    }
  }
  if (o.mode !== 'tutorial') {
    // A15.5: a War Chest granted by this match is the progress step (its bar full), so the payoff
    // shows even though the saved bar has already restarted at 0.
    const chest = Math.max(1, content.quests.weekly.target);
    const region = o.level ? content.warPath.regions.find((r) => r.levels.includes(o.level!)) : undefined;
    const p = list.some((r) => r.kind === 'crate')
      ? { kind: 'warChest' as const, value: chest, max: chest, done: true }
      : region && o.mode === 'warPath'
        ? { kind: 'warPath' as const, value: region.levels.reduce((n, id) => n + (save.warPath?.stars[id] ?? 0), 0), max: region.levels.length * 3, region: region.age }
        : closestProgress(save, content);
    if (p) stages.push({ kind: 'progress', progress: p });
  }
  for (const r of list) {
    if (r.kind === 'feat') {
      stages.push({ kind: 'feat', featId: r.featId });
      used.add(r);
    }
  }
  return { stages, summary: list.filter((r) => !used.has(r)) };
}

/**
 * The Daily Challenge "Copy result" line (A9.1, A15.7): plain text with no name, for example
 * `Ageborn Daily 2026-10-03 · Glass Armies · Veteran · Won in 5:42 · Base 63%`, or for a loss
 * `... · Veteran · Lost at 6:10` (no Base field). Copying pays nothing.
 */
export function dailyResultLine(o: {
  dateKey: string;
  modifier: string;
  difficulty: string;
  outcome: string;
  time: string;
  basePercent: number;
  lost?: boolean;
  t: (k: string, p?: Record<string, string | number>) => string;
}): string {
  if (o.lost) return o.t('ui.result.dailyLineLost', { date: o.dateKey, modifier: o.modifier, difficulty: o.difficulty, time: o.time });
  return o.t('ui.result.dailyLine', {
    date: o.dateKey,
    modifier: o.modifier,
    difficulty: o.difficulty,
    outcome: o.outcome,
    time: o.time,
    base: Math.max(0, Math.min(100, Math.round(o.basePercent))),
  });
}

/** The Result's actions (ui-plan 4.9, U2). */
export type ResultActionId = 'continue' | 'openCapsule' | 'tryAgain' | 'tryEasy' | 'next' | 'home' | 'copy';

export interface ResultActions {
  /** The one primary, gold, bottom-right (the same spot as Home's Play). */
  primary: ResultActionId;
  /** At most one other forward action, then Home as the way back where the row has one (item 61). */
  secondary: ResultActionId[];
}

/**
 * The action table of ui-plan 4.9, one design for every mode (item 61 finding 6: one primary, at most one
 * other forward action, Home as the way back; Watch replay lives in Profile › Last matches only):
 *
 * | Situation | Primary | Secondary |
 * |---|---|---|
 * | War Path (and Conquest) win | Continue | none |
 * | ... with a capsule earned | Open capsule | Continue |
 * | War Path (and Conquest) loss | Try again | Home (Try Easy after 3 losses in a row) |
 * | ... with a capsule earned | Open capsule | Try again (Try Easy after 3 losses), Home |
 * | Ladder, Quick Battle, Skirmish | Next battle | Home |
 * | ... with a capsule earned (win, loss or draw) | Open capsule | Next battle, Home |
 * | Daily | Home | Copy result |
 * | A stopping card (A15.6) | Home | Continue / Next battle |
 * | Onboarding | Open capsule, else Continue (Try again after a loss) | none |
 *
 * The next battle is always at most one tap away (U2).
 */
export function resultActions(o: {
  mode: string;
  outcome: 'win' | 'loss' | 'draw';
  capsule: boolean;
  daily: boolean;
  /** A stopping card (A15.6). */
  stop: boolean;
  onboarding?: boolean;
  /** Onboarding: a retry is offered (A8). */
  canRetry?: boolean;
  /** War Path: 3 losses in a row offer "Try Easy" (A18.7.4). */
  tryEasy?: boolean;
}): ResultActions {
  if (o.onboarding) {
    if (o.capsule) return { primary: 'openCapsule', secondary: o.canRetry ? ['tryAgain'] : [] };
    if (o.outcome !== 'win' && o.canRetry) return { primary: 'tryAgain', secondary: [] };
    return { primary: 'continue', secondary: o.canRetry ? ['tryAgain'] : [] };
  }
  const path = o.mode === 'warPath' || o.mode === 'conquest';
  const won = o.outcome === 'win';
  if (o.daily) return { primary: 'home', secondary: ['copy'] };
  if (o.stop) return { primary: 'home', secondary: path ? (won ? ['continue'] : ['tryAgain']) : ['next'] };
  if (path) {
    if (!won) {
      // A loss with a capsule opens it first, like a win; after 3 losses Try Easy takes Try again's place here
      // (the capsule summary's gold button still leads to Try again).
      if (o.capsule) return { primary: 'openCapsule', secondary: [o.tryEasy ? 'tryEasy' : 'tryAgain', 'home'] };
      return { primary: 'tryAgain', secondary: o.tryEasy ? ['home', 'tryEasy'] : ['home'] };
    }
    return o.capsule ? { primary: 'openCapsule', secondary: ['continue'] } : { primary: 'continue', secondary: [] };
  }
  return o.capsule ? { primary: 'openCapsule', secondary: ['next', 'home'] } : { primary: 'next', secondary: ['home'] };
}
