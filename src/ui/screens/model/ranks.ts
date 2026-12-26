/**
 * The service ranks as the screens show them (queue item 9; design item9-item1 6.1-6.3, 6.11). Everything here is
 * read only while the ranks switch is on (`ranksOn`); callers check it first.
 */
import type { Content, FrameDef, RankDef } from '@/content/types';
import type { OnlinePlayer, SaveDoc } from '@/contracts';
import { isCosmeticReleased } from '@/content/release';

// The UI may not import meta (B2 layering), so the rank is derived here from the content the same way
// `meta/ranks.ts` does (the highest rank whose threshold the count meets); `ranks.test.tsx` checks they agree.

/** True when the ranks switch is on. */
export function ranksOn(content: Content): boolean {
  return content.ranks.enabled;
}

/** The rank a count reaches. */
export function rankAt(content: Content, wins: number): RankDef {
  let r = content.ranks.list[0]!;
  for (const x of content.ranks.list) if (x.wins <= wins) r = x;
  return r;
}

export function rankById(content: Content, id: string): RankDef | undefined {
  return content.ranks.list.find((r) => r.id === id);
}

/** The first rank of a new army (the call-up). */
export function opensArmy(content: Content, r: RankDef): boolean {
  const prev = content.ranks.list[r.index - 2];
  return prev !== undefined && prev.army !== r.army;
}

export interface RankProgress {
  rank: RankDef;
  next: RankDef | null;
  wins: number;
  into: number;
  span: number;
  left: number;
}

export function rankProgress(s: Pick<SaveDoc, 'stats'>, content: Content): RankProgress {
  const wins = s.stats.countingWins;
  const rank = rankAt(content, wins);
  const next = content.ranks.list[rank.index] ?? null;
  if (!next) return { rank, next: null, wins, into: 0, span: 0, left: 0 };
  return { rank, next, wins, into: wins - rank.wins, span: next.wins - rank.wins, left: next.wins - wins };
}

/** The service frames in rank order. */
export function serviceFrames(content: Content): FrameDef[] {
  return content.cosmetics.frames.filter((f) => f.rank !== undefined).sort((a, b) => a.rank! - b.rank!);
}

export function isServiceFrame(content: Content, id: string): boolean {
  return content.cosmetics.frames.some((f) => f.id === id && f.rank !== undefined);
}

type T = (key: string, params?: Record<string, string | number>) => string;

/** "Knight Banneret, 13 of 40": the badge's accessible name. */
export function rankLabel(t: T, content: Content, r: RankDef): string {
  return t('ui.rank.badgeLabel', { name: t(r.nameKey), n: r.index, max: content.ranks.list.length });
}

/** The Rank card (Profile). */
export interface RankCardView extends RankProgress {
  max: number;
  /**
   * The nine service frames: earned (owned, or released and its rank reached: the load fill grants it), or locked with
   * the rank that grants them.
   */
  frames: { def: FrameDef; rank: RankDef; owned: boolean; released: boolean }[];
}

export function rankCardView(s: SaveDoc, content: Content): RankCardView {
  const p = rankProgress(s, content);
  const frames = serviceFrames(content).map((def) => {
    const rank = content.ranks.list[(def.rank ?? 1) - 1]!;
    const released = isCosmeticReleased(def);
    return { def, rank, owned: s.cosmetics.owned.includes(def.id) || (released && p.rank.index >= rank.index), released };
  });
  return { ...p, max: content.ranks.list.length, frames };
}

/** "17 wins to Castellan" (one: "1 win to Castellan"), or "Top rank". */
export function toNextText(t: T, p: RankProgress): string {
  if (!p.next) return t('ui.rank.top');
  return t(p.left === 1 ? 'ui.rank.toNextOne' : 'ui.rank.toNext', { n: p.left, name: t(p.next.nameKey) });
}

/** A found player's rank, or null (switch off, an old replay, an unknown id). */
export function onlineRank(content: Content, o: Pick<OnlinePlayer, 'rank'> | undefined | null): RankDef | null {
  if (!ranksOn(content) || !o?.rank) return null;
  return rankById(content, o.rank) ?? null;
}

/** The frame a found player wears ('none' without one), never an unreleased frame. */
export function onlineFrame(content: Content, o: Pick<OnlinePlayer, 'frame'> | undefined | null): string {
  if (!ranksOn(content) || !o?.frame) return 'none';
  const f = content.cosmetics.frames.find((x) => x.id === o.frame);
  return f && isCosmeticReleased(f) ? f.id : 'none';
}

/**
 * The rank moments' sounds (design 6.10), on the UI bus. They are not made yet: the audio service drops an id it does not
 * know, so the screens can call them now, and `ranks.test.tsx` keeps the switch off until all three exist.
 * - `rank_up`: a promotion's stamp (Medium): a short drum roll into a stamp, impact 365 ms after the call.
 * - `rank_top`: rank 40's stamp (Large): a longer roll, the stamp 620 ms in, five star ticks, a brass close (about 4 s).
 * - `frame_on`: the call-up's frame slam, impact 290 ms after the call (the new frame starts 760 ms into the swap).
 */
export const RANK_SOUNDS = { up: 'rank_up', top: 'rank_top', frameOn: 'frame_on' } as const;
/** When the call-up's new frame starts to slam on, after the swap begins (ranks.css `rk-frame-on`'s delay). */
export const FRAME_ON_DELAY_MS = 760;
/** The whole call-up swap: the new frame's 640 ms slam after its delay (`rk-frame-on`); under Reduce motion a 450 ms fade. */
export const FRAME_SWAP_MS = FRAME_ON_DELAY_MS + 640;
export const FRAME_SWAP_REDUCED_MS = 450;
