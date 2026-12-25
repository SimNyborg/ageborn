/**
 * The service rank badge and a framed avatar that wears it (queue item 9; design item9-item1 6.1, 6.3).
 *
 * - {@link RankBadge}: the army's shape with 1-5 countable marks, so the rank reads without colour; its accessible
 *   name is "Knight Banneret, 13 of 40". Drawn from `avatar/rankArt.ts` as an image (each badge is its own SVG
 *   document, so the gradients of two badges on one screen never share ids).
 * - {@link RankedAvatar}: any avatar with the badge on its bottom centre at 28% of its width (16 px at least). Under
 *   44 px the badge is hidden (Home's 32 px avatar wears the frame only).
 *
 * Callers render these only while the ranks switch is on (`meta.ranksOn`).
 */
import './avatar/rank.css';
import type { ComponentChildren } from 'preact';
import type { AgeId } from '@/contracts/ids';
import { badgeKind, badgeSvg, RANK_ART_PLACEHOLDER } from './avatar/rankArt';

/** The smallest avatar that wears a badge (6.1). */
export const BADGE_MIN_AVATAR = 44;

const urlCache = new Map<string, string>();
function badgeUrl(army: AgeId, grade: number, index: number, top: number): string {
  const kind = badgeKind(army, index, top);
  const k = `${kind}|${grade}`;
  let u = urlCache.get(k);
  if (!u) {
    u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(badgeSvg(kind, grade))}`;
    urlCache.set(k, u);
  }
  return u;
}

export interface BadgeRank {
  army: AgeId;
  grade: number;
  index: number;
}

/**
 * `size` in px, or `'fluid'`: 28% of the avatar it sits on (16 px at least), so the badge follows an avatar that a
 * screen's CSS resizes (VS on a phone held sideways shrinks its 150 px portraits to 96 px).
 */
export function RankBadge(p: { rank: BadgeRank; top: number; size: number | 'fluid'; label: string; class?: string; testid?: string; stamp?: boolean }) {
  const box = p.size === 'fluid' ? { width: '28%', minWidth: '16px', aspectRatio: '1' } : { width: `${p.size}px`, height: `${p.size}px` };
  return (
    <span
      class={`rank-badge${p.stamp ? ' rank-badge--stamp' : ''} ${p.class ?? ''}`}
      role="img"
      aria-label={p.label}
      data-testid={p.testid}
      data-rank={p.rank.index}
      {...(RANK_ART_PLACEHOLDER ? { 'data-placeholder': 'rank-art' } : {})}
      style={{ ...box, backgroundImage: `url("${badgeUrl(p.rank.army, p.rank.grade, p.rank.index, p.top)}")` }}
    />
  );
}

/** An avatar of `size` px with the rank badge on its bottom centre (none under 44 px or without a rank). */
export function RankedAvatar(p: { size: number; rank: BadgeRank | null; top: number; label: string; children: ComponentChildren; class?: string; testid?: string }) {
  const badge = p.rank !== null && p.size >= BADGE_MIN_AVATAR;
  return (
    <span class={`rank-av ${p.class ?? ''}`} data-testid={p.testid}>
      {p.children}
      {badge && p.rank ? <RankBadge rank={p.rank} top={p.top} size="fluid" label={p.label} class="rank-av__badge" /> : null}
    </span>
  );
}
