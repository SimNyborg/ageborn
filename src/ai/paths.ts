/**
 * The AI and the upgrade paths (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum A.5).
 * Everything here is inert on content without the `upgradePaths` overlay: no turret path table means no turret-rank
 * candidate, and no `queue` effect means the training queue keeps its table size.
 *
 * - **Turret ranks** sit beside Modernise: the lowest-ranked built turret that is up to date ranks next, within the
 *   tier's `turretRankMax` (0-II: rank I, III-IV: rank II, V+: rank III) and the Council's window (`ranksOpen`). Rank
 *   III takes Heavy Shot when armored and mech troops make up 35% or more of the visible enemy value, else Tar Shot.
 * - **The score** is the Modernise shape (spare gold, turret weight) plus a term while the army sits at the pop cap,
 *   when gold has nowhere better to go. Moss ranks eagerly; Kettle never ranks (personality fields).
 * - **Guildhall** shortens the queue: the view's `queueMax` reads the owned picks.
 */
import type { CompiledContent, ResearchView, TurretPathRules } from '@/contracts';
import { BP, MILLI, msToTicks, TICKS_PER_SECOND } from '@/core';
import type { BotAction } from './actions';
import type { CardBook } from './book';
import { fSpare, mulBp } from './scoring';

/** The turret-rank candidate's base score, bp (Modernise is 8,000: a rank is the lesser buy). */
export const TURRET_RANK_SCORE = 7000;
/** Added while the army is at the pop cap (no troop fits), × f_spare: the gold has nowhere better to go. */
export const TURRET_RANK_POP_CAP_BONUS = 6000;
/** Heavy Shot when armored and mech troops are at least this share of the visible enemy value, bp. */
export const HEAVY_SHOT_SHARE_BP = 3500;
/** Rank III research only with at least this long left before the Final Bell (it must have time to pay). */
export const RANK3_HORIZON_TICKS = 120 * TICKS_PER_SECOND;

type RankAction = Extract<BotAction, { kind: 'turretRank' }>;

/** The turret path table of the content, or null (the live game). */
export function turretPathsOf(content: CompiledContent): TurretPathRules | null {
  return (content as { turretPaths?: TurretPathRules }).turretPaths ?? null;
}

/** The training queue size for a side owning `owned` (Guildhall's −1; never below 1). */
export function queueMaxWith(content: CompiledContent, base: number, research: ResearchView): number {
  let n = base;
  for (const id of research.owned) {
    const p = content.research.picks.find((q) => q.id === id);
    if (!p) continue;
    for (const fx of p.effects) if (fx.kind === 'queue') n += fx.delta;
  }
  return n < 1 ? 1 : n;
}

/** The share of armored and mech troops in the visible enemy value, bp (0 with no visible enemy). */
export function heavyShareBp(content: CompiledContent, foes: readonly { value: number; def?: { id: string } | undefined }[]): number {
  let all = 0;
  let heavy = 0;
  for (const u of foes) {
    if (u.value <= 0) continue;
    all += u.value;
    const tags = u.def ? content.units[u.def.id]?.tags : undefined;
    if (tags && (tags.includes('armored') || tags.includes('mech'))) heavy += u.value;
  }
  return all > 0 ? Math.trunc((heavy * BP) / all) : 0;
}

export interface RankView {
  gold: number;
  ageIndex: number;
  mountsOwned: number;
  turrets: readonly ({ ageIndex: number; rank?: number } | null)[];
  mountBusy: readonly boolean[];
  research: ResearchView;
  foes: readonly { value: number; def?: { id: string } | undefined }[];
}

/**
 * The turret to rank next and its price (list price, milli-gold; the sim takes 20% off for an underdog), or null.
 * `rankMax` is the tier's column; `modernisesFirst` skips turrets of an older age (a rebuilding tier modernises
 * them first, and the path carries over).
 */
export function chooseTurretRank(book: CardBook, v: RankView, rankMax: number, modernisesFirst: boolean): RankAction | null {
  const paths = turretPathsOf(book.content);
  if (!paths) return null;
  const max = Math.min(rankMax, v.research.ranksOpen, paths.cost.length);
  let mount = -1;
  let low = Number.MAX_SAFE_INTEGER;
  v.turrets.forEach((x, m) => {
    if (!x || m >= v.mountsOwned || v.mountBusy[m]) return;
    if (modernisesFirst && x.ageIndex < v.ageIndex) return;
    const r = x.rank ?? 0;
    if (r < max && r < low) {
      low = r;
      mount = m;
    }
  });
  if (mount < 0) return null;
  const rank = low + 1;
  const cost = (paths.cost[rank - 1] ?? 0) * MILLI;
  if (cost <= 0 || v.gold < cost) return null;
  if (rank < 3) return { kind: 'turretRank', mount, rank, cost };
  const branch: 0 | 1 = heavyShareBp(book.content, v.foes) >= HEAVY_SHOT_SHARE_BP ? 0 : 1;
  return { kind: 'turretRank', mount, rank, cost, branch };
}

/** The candidate's score, bp: Modernise's shape at a lower base, plus the pop-cap term. */
export function turretRankScore(a: RankAction, gold: number, turretWeightBp: number, biasBp: number, popCapped: boolean): number {
  const spare = fSpare(gold, a.cost);
  const w = turretWeightBp + biasBp;
  return mulBp(TURRET_RANK_SCORE, mulBp(w > 0 ? w : 0, spare)) + (popCapped ? mulBp(TURRET_RANK_POP_CAP_BONUS, spare) : 0);
}

/** Ticks a mount stays busy after a rank command runs (the refit), for the ledger. */
export function rankBusyTicks(content: CompiledContent): number {
  const p = turretPathsOf(content);
  return p ? msToTicks(p.refitMs) + 1 : 0;
}
