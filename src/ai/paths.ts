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
 * - **The gate 2 options** (addendum A.7, phase 4; only when the overlay carries `turretPaths.bot`): (a) a rank in
 *   calm moments, (b) a shorter research gap. Neither is on in the default overlay.
 */
import type { CompiledContent, ResearchPickDef, ResearchView, TurretPathBotOptions, TurretPathRules } from '@/contracts';
import { BP, MILLI, msToTicks, queueMaxOwned, randInt, TICKS_PER_SECOND, unitCostCutBp, type Sfc32State } from '@/core';
import type { BotAction } from './actions';
import type { CardBook } from './book';
import { fSpare, mulBp } from './scoring';

/** The turret-rank candidate's base score, bp (Modernise is 8,000: a rank is the lesser buy). */
export const TURRET_RANK_SCORE = 7000;
/** Added while the army is at the pop cap (no troop fits), × f_spare: the gold has nowhere better to go. */
export const TURRET_RANK_POP_CAP_BONUS = 6000;
/** Heavy Shot when armored and mech troops are at least this share of the visible enemy value, bp. */
export const HEAVY_SHOT_SHARE_BP = 3500;
/** Push gate D (section 3.3 "Reading the player"): each enemy turret rank adds this much gold of defence ... */
export const RANK_DEFENCE = 75;
/** ... and Heavy Shot as much again while the bot fields armored or mech troops (what Heavy Shot punishes). */
export const HEAVY_SHOT_DEFENCE = 75;
/** Tier VII+ (section 3.3): a rank scores this much more, × f_spare, while an enemy wave gathers in its own half ... */
export const RANK_BEFORE_WAVE_BONUS = 6000;
/** ... worth at least this much (whole gold), none of it on the bot's half yet. */
export const FOE_WAVE_VALUE = 300;
/** Rank III research only with at least this long left before the Final Bell (it must have time to pay). */
export const RANK3_HORIZON_TICKS = 120 * TICKS_PER_SECOND;

type RankAction = Extract<BotAction, { kind: 'turretRank' }>;

/**
 * What a side paid for the ranks it shows on each mount, at list price (the foe gold estimate, `estimate.ts`): a new
 * rank seen costs its list price, a sale refunds the path's Sell share of what the ranks cost.
 */
export class RankTally {
  private readonly rank: number[] = [];
  private readonly paid: number[] = [];

  /** The mount shows `rank`: returns the milli-gold of the ranks not seen before. */
  seen(content: CompiledContent, mount: number, rank: number): number {
    const was = this.rank[mount] ?? 0;
    if (rank <= was) return 0;
    const p = turretPathsOf(content);
    let cost = 0;
    for (let r = was + 1; r <= rank; r += 1) cost += (p?.cost[r - 1] ?? 0) * MILLI;
    this.rank[mount] = rank;
    this.paid[mount] = (this.paid[mount] ?? 0) + cost;
    return cost;
  }

  /** The turret on the mount was sold: returns the refund of its ranks (milli-gold) and forgets them. */
  sold(content: CompiledContent, mount: number): number {
    const p = turretPathsOf(content);
    const back = p ? Math.trunc(((this.paid[mount] ?? 0) * p.sellRefundBp) / BP) : 0;
    this.rank[mount] = 0;
    this.paid[mount] = 0;
    return back;
  }
}

/** The turret path table of the content, or null (the live game). */
export function turretPathsOf(content: CompiledContent): TurretPathRules | null {
  return (content as { turretPaths?: TurretPathRules }).turretPaths ?? null;
}

/** The training queue size for a side owning `owned` (Guildhall's −1; never below 1). */
export function queueMaxWith(content: CompiledContent, base: number, research: ResearchView): number {
  return queueMaxOwned(content, base, research.owned);
}

/** Is the seen unit armored or mech (the tags Heavy Shot's type mod names)? */
function heavyTags(content: CompiledContent, id: string | undefined): boolean {
  const tags = id ? content.units[id]?.tags : undefined;
  return tags !== undefined && (tags.includes('armored') || tags.includes('mech'));
}

/**
 * The extra push-gate defence of one enemy turret from its path, whole gold: 75 per rank, and 75 more for Heavy Shot
 * while the bot fields armored or mech troops. 0 for an unranked turret.
 */
export function rankDefence(v: { mine: readonly { def?: { id: string } | undefined }[] }, content: CompiledContent, t: { rank?: number; branch?: number }): number {
  const rank = t.rank ?? 0;
  if (rank <= 0) return 0;
  const heavyShot = rank >= 3 && t.branch === 0 && v.mine.some((u) => heavyTags(content, u.def?.id));
  return rank * RANK_DEFENCE + (heavyShot ? HEAVY_SHOT_DEFENCE : 0);
}

/** An enemy wave gathers in its own half: its ground troops there are worth {@link FOE_WAVE_VALUE}+, none past mid. */
export function foeWaveGathering(foes: readonly { p: number; value: number; air: boolean; summoned: boolean; levy: boolean }[], midLane: number): boolean {
  let sum = 0;
  for (const u of foes) {
    if (u.air || u.summoned || u.levy) continue;
    if (u.p < midLane) return false;
    sum += u.value;
  }
  return sum >= FOE_WAVE_VALUE;
}

/**
 * The train price of a card for a side owning `owned` (Levy: −bp for its rarity), milli-gold. `cost` when no pick
 * of the side changes it (always on live content).
 */
export function trainCostWith(content: CompiledContent, owned: readonly string[], card: string, cost: number): number {
  const bp = unitCostCutBp(content, owned, card);
  return bp > 0 ? Math.trunc((cost * (BP - bp)) / BP) : cost;
}

/** The share of armored and mech troops in the visible enemy value, bp (0 with no visible enemy). */
export function heavyShareBp(content: CompiledContent, foes: readonly { value: number; def?: { id: string } | undefined }[]): number {
  let all = 0;
  let heavy = 0;
  for (const u of foes) {
    if (u.value <= 0) continue;
    all += u.value;
    if (heavyTags(content, u.def?.id)) heavy += u.value;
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

/** The gate 2 bot options the content carries (addendum A.7), or null (the default overlay and the live game). */
export function botOptionsOf(content: CompiledContent): TurretPathBotOptions | null {
  return turretPathsOf(content)?.bot ?? null;
}

/** The tier's research gap under option (b), ticks: `gapTicks` itself without it. */
export function researchGapWith(content: CompiledContent, gapTicks: number): number {
  const bp = botOptionsOf(content)?.researchGapBp;
  return bp === undefined ? gapTicks : Math.trunc((gapTicks * bp) / BP);
}

/**
 * Option (a), a rank in a calm moment, bp: `calmRankBp` × f_spare (full at 300 gold over the price, so the rank takes
 * gold the bot has to spare, not the last coin). 0 without the option or while an enemy is on the bot's half (`calm`
 * false). It does not wait for the bot's saving goal: the bots nearly always save for one, and a rank that waited for
 * gold beyond it was never bought (a probe of 4 Standard mirrors: 7 ranks with and without the option).
 */
export function calmRankScore(content: CompiledContent, a: RankAction, gold: number, calm: boolean): number {
  const bp = botOptionsOf(content)?.calmRankBp;
  if (bp === undefined || !calm) return 0;
  return mulBp(bp, fSpare(gold, a.cost));
}

/** Gate 5's pair rule: the draw's lean toward the side the research choice scored higher, bp. */
export const PAIR_LEAN_BP = 6000;
/** The lean when only that side matches the moment (its `aiHint`), bp. */
export const PAIR_MATCH_LEAN_BP = 6500;

/**
 * Gate 5's pair rule (addendum A.7; the overlay only; the brain asks it for counter-scoring tiers, V+). The two picks of a rank exclude each other, and the research
 * choice scores them by hint, style and the bot's own army, never by price or effect size. That made six new pairs
 * lopsided at tier V (a side under 25%, Guildhall never, because only the Treasury buys income picks), and no number
 * could move them. So once the choice lands on one side of a pair whose other side can start (`pairable`, the
 * choice's filters without the income rule), the bot draws between the two: `PAIR_MATCH_LEAN_BP` for the chosen side
 * when only it matches the moment, else `PAIR_LEAN_BP`. Every side of every pair is then taken at least 35% of the
 * times the draw runs, and the bot still leans to the answer the moment asks for. Tiers II-IV skip it: they take the
 * side the moment asks for, and with the draw tier IV lost A18.12's "a few soldiers, then evolve" row (19% / 15% of
 * 100 against 8.5% / 10%, limit 10%). Without the overlay (live play) it returns `best` and draws nothing, so the
 * live bots keep their RNG stream.
 */
export function pairDraw(
  content: CompiledContent,
  best: ResearchPickDef,
  pairable: readonly ResearchPickDef[],
  matches: (p: ResearchPickDef) => boolean,
  rng: Sfc32State,
): ResearchPickDef {
  if (turretPathsOf(content) === null) return best;
  const other = pairable.find((q) => q.track === best.track && q.group === best.group && q.rank === best.rank && q.pick !== best.pick);
  if (other === undefined) return best;
  const lean = matches(best) && !matches(other) ? PAIR_MATCH_LEAN_BP : PAIR_LEAN_BP;
  return randInt(rng, BP) < lean ? best : other;
}
