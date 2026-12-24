/**
 * Service ranks (queue item 9; design `docs/design-history/item9-item1-ranks-and-rating.md` 6.1-6.3, 6.6, 6.7 and
 * addendum A).
 *
 * - **The count.** Every counting win (A15.5, `isCountingWin`) adds 1 to `stats.countingWins`; nothing else adds and
 *   nothing subtracts. The rank is derived from the count (the highest rank whose `wins` it reaches), never stored,
 *   so it cannot drift and is never lost.
 * - **The switch** (`content.ranks.enabled`). The count runs either way. While the switch is off nothing a player sees
 *   changes: no promotion is staged, no Dust is paid, no frame is granted and no found player wears a rank. A rank
 *   reached while the switch was off (or through the save v17 migration) pays nothing later: only a crossing made by
 *   a counting win with the switch on is a promotion.
 * - **A promotion** pays the rank's Dust, grants its service frame when the frame is released, and stages a `rank`
 *   step. The new frame goes on by itself only when the profile wears no frame or a service frame (the player's own
 *   choice of a Codex frame is kept).
 * - **The fill on load** ({@link fillRankFrames}, from `tickTimersAt`): the released service frames of the reached rank
 *   are owned (marked NEW), and a profile that wears no frame gets the highest one once.
 * - **Found players** ({@link onlineRankFor}) get a rank from their arena's band and a plausible frame.
 *
 * Pure and deterministic (B2).
 */
import type { RewardStep, SaveDoc } from '@/contracts';
import type { Content, FrameDef, RankDef } from '@/content';
import { isCosmeticReleased } from '@/content';
import { pick, randInt, type Sfc32State } from '@/core';
import { META_FLAGS } from './rules';

/** True when the ranks switch is on (everything a player sees of the ranks waits for it). */
export function ranksOn(t: Content): boolean {
  return t.ranks.enabled;
}

/** The rank a count of counting wins reaches: the highest whose threshold it meets (rank 1 at 0). */
export function rankAt(t: Content, wins: number): RankDef {
  const list = t.ranks.list;
  let r = list[0]!;
  for (const x of list) if (x.wins <= wins) r = x;
  return r;
}

/** The save's rank. */
export function rankOf(s: Pick<SaveDoc, 'stats'>, t: Content): RankDef {
  return rankAt(t, s.stats.countingWins);
}

/** A rank by id. */
export function rankById(t: Content, id: string): RankDef | undefined {
  return t.ranks.list.find((r) => r.id === id);
}

/** The rank after `r`, or null at the top. */
export function nextRank(t: Content, r: RankDef): RankDef | null {
  return t.ranks.list[r.index] ?? null;
}

/** The first rank of `r`'s army: the call-up rank ("Called up: Medieval army"). */
export function opensArmy(t: Content, r: RankDef): boolean {
  const prev = t.ranks.list[r.index - 2];
  return prev !== undefined && prev.army !== r.army;
}

/** Progress inside the current step: "41 of 58 wins to Castellan". */
export interface RankProgress {
  rank: RankDef;
  /** Null at the top rank. */
  next: RankDef | null;
  /** Lifetime counting wins. */
  wins: number;
  /** Wins since the current rank's threshold (0 at the top). */
  into: number;
  /** Wins from the current rank's threshold to the next one's (0 at the top). */
  span: number;
  /** Wins still needed for the next rank (0 at the top). */
  left: number;
}

export function rankProgress(s: Pick<SaveDoc, 'stats'>, t: Content): RankProgress {
  const wins = s.stats.countingWins;
  const rank = rankAt(t, wins);
  const next = nextRank(t, rank);
  if (!next) return { rank, next: null, wins, into: 0, span: 0, left: 0 };
  return { rank, next, wins, into: wins - rank.wins, span: next.wins - rank.wins, left: next.wins - wins };
}

/** The service frames (one per army and the top rank), in rank order. */
export function serviceFrames(t: Content): FrameDef[] {
  return t.cosmetics.frames.filter((f) => f.rank !== undefined).sort((a, b) => a.rank! - b.rank!);
}

/** True for a service frame's id. */
export function isServiceFrame(t: Content, id: string): boolean {
  return t.cosmetics.frames.some((f) => f.id === id && f.rank !== undefined);
}

/** The released service frame of a rank, or null (none, or its art has not shipped). */
function releasedFrameOf(t: Content, r: RankDef): string | null {
  if (!r.frame) return null;
  const f = t.cosmetics.frames.find((x) => x.id === r.frame);
  return f && isCosmeticReleased(f) ? f.id : null;
}

/** May a new service frame go on by itself? Only over no frame or another service frame (6.1). */
function autoWears(s: SaveDoc, t: Content): boolean {
  const worn = s.profile.frame;
  return worn === t.cosmetics.defaults.frame || worn === 'none' || isServiceFrame(t, worn);
}

/** Owns a frame (once) and marks it NEW until Customize shows it. */
function grantFrame(s: SaveDoc, id: string): SaveDoc {
  if (s.cosmetics.owned.includes(id)) return s;
  const fresh = s.cosmetics.fresh ?? [];
  return { ...s, cosmetics: { ...s.cosmetics, owned: [...s.cosmetics.owned, id], fresh: fresh.includes(id) ? fresh : [...fresh, id] } };
}

/**
 * One counting win (call it only for a win `isCountingWin` accepts): adds 1 to the count and, with the switch on,
 * promotes across every rank it crosses (one per win, as thresholds rise by at least 1).
 */
export function addCountingWin(s: SaveDoc, t: Content): { save: SaveDoc; steps: RewardStep[] } {
  const before = s.stats.countingWins;
  let save: SaveDoc = { ...s, stats: { ...s.stats, countingWins: before + 1 } };
  const steps: RewardStep[] = [];
  if (!ranksOn(t)) return { save, steps };
  for (const r of t.ranks.list) {
    if (r.wins <= before || r.wins > before + 1) continue;
    const frame = releasedFrameOf(t, r);
    save = { ...save, currencies: { ...save.currencies, dust: save.currencies.dust + r.dust } };
    if (frame) {
      const wear = autoWears(save, t);
      save = grantFrame(save, frame);
      if (wear) save = { ...save, profile: { ...save.profile, frame } };
    }
    steps.push({ kind: 'rank', rank: r.id, frame, dust: r.dust });
  }
  return { save, steps };
}

/**
 * The fill on load (6.7; idempotent): with the switch on, the released service frames of the reached rank are
 * owned and marked NEW, and once (`rank.frameEquipped`) a profile that wears no frame gets the highest of them.
 * Pays no Dust and stages nothing. Returns the same save when nothing changes.
 */
export function fillRankFrames(s: SaveDoc, t: Content): SaveDoc {
  if (!ranksOn(t)) return s;
  const reached = rankOf(s, t);
  let save = s;
  let highest: string | null = null;
  for (const r of t.ranks.list) {
    if (r.index > reached.index) break;
    const frame = releasedFrameOf(t, r);
    if (!frame) continue;
    save = grantFrame(save, frame);
    highest = frame;
  }
  if (highest && save.flags[META_FLAGS.rankFrameEquipped] !== true) {
    const none = save.profile.frame === t.cosmetics.defaults.frame || save.profile.frame === 'none';
    save = {
      ...save,
      profile: none ? { ...save.profile, frame: highest } : save.profile,
      flags: { ...save.flags, [META_FLAGS.rankFrameEquipped]: true },
    };
  }
  return save;
}

/** A draw in [lo, hi] (inclusive). */
function between(rng: Sfc32State, lo: number, hi: number): number {
  return hi <= lo ? lo : lo + randInt(rng, hi - lo + 1);
}

/**
 * A found player's rank and frame (6.6), drawn from `rng` after every draw the player already made. The rank comes
 * from the arena's band (most often near the usual rank, with a tail of veterans up to the band's highest); the frame
 * is its army's service frame, an older service frame, a Codex frame plausible for the arena, or none, from the
 * released frames only (an unreleased frame is never seen).
 */
export function onlineRankFor(rng: Sfc32State, t: Content, arena: number): { rank: string; frame: string | null } {
  const n = t.names.online;
  const list = t.ranks.list;
  const band = n.rankBands[Math.max(0, Math.min(n.rankBands.length - 1, arena - 1))] ?? [1, 1, 1];
  const [lo, usual, hi] = band;
  const roll = randInt(rng, 100);
  const index = roll < 60 ? between(rng, Math.max(lo, usual - 1), Math.min(hi, usual + 1)) : roll < 85 ? between(rng, lo, usual) : between(rng, usual, hi);
  const rank = list[Math.max(0, Math.min(list.length, index) - 1)]!;
  const service = serviceFrames(t).filter((f) => isCosmeticReleased(f) && f.rank! <= rank.index);
  const own = service[service.length - 1];
  const older = service.slice(0, -1);
  const codex = t.cosmetics.frames.filter((f) => f.codexLevel !== undefined && isCosmeticReleased(f) && f.codexLevel <= 10 * arena - 5);
  const o = n.frameOddsBp;
  const r = randInt(rng, o.army + o.older + o.codex + o.none);
  let frame: string | null = null;
  if (r < o.army) frame = own?.id ?? null;
  else if (r < o.army + o.older) frame = older.length > 0 ? pick(rng, older).id : (own?.id ?? null);
  else if (r < o.army + o.older + o.codex) frame = codex.length > 0 ? pick(rng, codex).id : null;
  return { rank: rank.id, frame };
}
