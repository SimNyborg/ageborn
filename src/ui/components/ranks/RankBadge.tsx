/**
 * The rank's art for the screens (queue item 9, design 6.3 and 6.10): the badge, its seat on an avatar,
 * the promotion stamp and the call-up frame swap. Presentation only; the screens pass the rank they
 * already know (army and grade from the rank table, or {@link badgeForRank}).
 *
 * - `RankBadge`: the army's shape with 1-5 marks, its own accessible name ("Knight Banneret, 13 of 40",
 *   built by the caller through i18n). `stamp` plays the promotion: Medium (at most 2 s) for a rank,
 *   `grand` for rank 40 (a Large moment, about 4 s); a new `stampKey` replays it.
 * - `RankSeat`: an avatar with the badge at its bottom centre at 28% of its width (16 px at least),
 *   hidden on avatars under 44 px, as design 6.3 sets it. On a small avatar, where that badge would cover the
 *   face (more than 30% of the avatar), it moves to the bottom right corner.
 * - `FrameSwap`: the call-up: the old service frame drops away and the new one slams on.
 *
 * Reduce motion keeps every count and replaces movement with fades and glows (ui-plan 5.6).
 */
import './ranks.css';
import type { ComponentChildren } from 'preact';
import { useMemo } from 'preact/hooks';
import { frameStyle } from '../avatar/ProfileArt';
import { BADGE_GLINT, BADGE_PUFF, badgeMarkup, type BadgeSpec } from './rankBadgeArt';

let seq = 0;

export interface RankBadgeProps extends BadgeSpec {
  /** Width and height in px. */
  size: number;
  /** The accessible name; without it the badge is decorative (the rank name is next to it). */
  label?: string;
  /** Plays the promotion stamp: `rank` (Medium) or `grand` (rank 40, Large). */
  stamp?: 'rank' | 'grand';
  /** Change it to replay the stamp. */
  stampKey?: number;
  class?: string;
  testid?: string;
}

/** The badge: low detail under 24 px (no interior lines, thicker outlines). */
export function RankBadge(p: RankBadgeProps) {
  const id = useMemo(() => (seq = (seq + 1) % 1e6), []);
  const detail = p.size < 24 ? 'low' : 'full';
  const html = useMemo(() => {
    const m = badgeMarkup({ army: p.army, grade: p.grade, ...(p.top ? { top: true } : {}) }, '', detail);
    const glint = p.stamp ? `<path class="rk-glint" d="${BADGE_GLINT}" fill="#fffbea"/>` : '';
    return `<defs>${m.defs}</defs>${m.body}${glint}`.replace(/§/g, `rk${id}-`);
  }, [p.army, p.grade, p.top, detail, p.stamp, id]);
  const puff = BADGE_PUFF[p.top ? 'top' : p.army];
  const cls = `rk-badge${p.stamp ? ` rk-badge--stamp rk-badge--${p.stamp}` : ''} ${p.class ?? ''}`;
  return (
    <span
      key={p.stampKey ?? 0}
      class={cls}
      style={{ width: `${p.size}px`, height: `${p.size}px`, '--rk-puff': puff }}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={p.label ? undefined : 'true'}
      data-testid={p.testid}
      data-army={p.top ? 'top' : p.army}
      data-grade={p.grade}
    >
      {p.stamp === 'grand' ? <span class="rk-rays" aria-hidden="true" /> : null}
      <svg class="rk-badge__svg" viewBox="0 0 48 48" width={p.size} height={p.size} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: html }} />
      {p.stamp ? (
        <span class="rk-puff" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </span>
      ) : null}
    </span>
  );
}

/** The smallest avatar that wears a badge (design 6.3), and the badge's share of its width. */
export const BADGE_MIN_AVATAR = 44;
export const BADGE_SHARE = 0.28;

/** The badge's size on an avatar of `avatar` px, or 0 where it is hidden. */
export function badgeSizeFor(avatar: number): number {
  if (avatar < BADGE_MIN_AVATAR) return 0;
  return Math.max(16, Math.round(avatar * BADGE_SHARE));
}

/** Above this share of the avatar the centred badge covers the mouth (the 16 px floor on a 44 px avatar). */
export const BADGE_CORNER_SHARE = 0.3;

/** Whether the badge sits in the bottom right corner instead of the bottom centre (small avatars). */
export function badgeInCorner(avatar: number): boolean {
  const b = badgeSizeFor(avatar);
  return b > 0 && b > avatar * BADGE_CORNER_SHARE;
}

/**
 * An avatar (the child) with the rank badge on its bottom centre. The badge sits on the frame's seat
 * and keeps inside the plate, so no layout around the avatar changes.
 */
export function RankSeat(p: { size: number; badge: BadgeSpec | null; label?: string; stamp?: 'rank' | 'grand'; stampKey?: number; children: ComponentChildren; class?: string; testid?: string }) {
  const b = p.badge ? badgeSizeFor(p.size) : 0;
  const corner = b > 0 && badgeInCorner(p.size);
  return (
    <span class={`rk-seat${corner ? ' rk-seat--corner' : ''} ${p.class ?? ''}`} style={{ width: `${p.size}px`, height: `${p.size}px`, '--rk-badge': `${b}px` }} data-testid={p.testid}>
      {p.children}
      {b > 0 && p.badge ? (
        <RankBadge {...p.badge} size={b} class="rk-seat__badge" {...(p.label ? { label: p.label } : {})} {...(p.stamp ? { stamp: p.stamp } : {})} {...(p.stampKey !== undefined ? { stampKey: p.stampKey } : {})} />
      ) : null}
    </span>
  );
}

/**
 * The call-up (design 6.10): over the avatar (the child, drawn without a frame), the old service frame
 * drops away and the new one slams on, in at most 2 s; the new frame stays. A new `swapKey` replays it.
 */
export function FrameSwap(p: { from: string; to: string; size: number; swapKey?: number; children: ComponentChildren; testid?: string }) {
  const from = frameStyle(p.from)['--frame-art'];
  const to = frameStyle(p.to)['--frame-art'];
  return (
    <span key={p.swapKey ?? 0} class="rk-swap" style={{ width: `${p.size}px`, height: `${p.size}px`, '--rk-puff': '#efe6cf' }} data-testid={p.testid}>
      {p.children}
      {from ? <span class="rk-swap__frame rk-swap__frame--old" style={{ backgroundImage: from }} aria-hidden="true" /> : null}
      {to ? <span class="rk-swap__frame rk-swap__frame--new" style={{ backgroundImage: to }} aria-hidden="true" /> : null}
      <span class="rk-puff rk-puff--swap" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <i key={i} style={{ '--i': i }} />
        ))}
      </span>
    </span>
  );
}
