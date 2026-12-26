/**
 * The rank badge, the rating glyph and the rank moments (queue item 9 and 1, design 6.3 and 6.10): the
 * army gives the shape, the grade the number of marks, the top rank its anchor and five stars; the badge
 * sits at 28% of an avatar of 44 px or more, at least 16 px.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { installDom, type FakeElement } from '../../../screens/test/dom';
import { badgeInCorner, badgeSizeFor, FrameSwap, RankBadge, RankSeat } from '../RankBadge';
import { ARMY_ORDER, badgeForRank, badgeShapes, badgeSvg, type RankGrade } from '../rankBadgeArt';
import { RatingGlyph } from '../RatingGlyph';

let container: FakeElement | null = null;
function show(node: preact.ComponentChildren) {
  const dom = installDom();
  container = dom.container;
  act(() => render(<>{node}</>, container as unknown as HTMLElement));
  return dom;
}
afterEach(() => {
  if (container) act(() => render(null, container as unknown as HTMLElement));
  container = null;
});

const GRADES: RankGrade[] = [1, 2, 3, 4, 5];

function marks(svg: string): number {
  // a mark is one part (a stud's shine or a light strip's core shares its mark's class)
  return new Set([...svg.matchAll(/class="rk-mark rk-mark--(\d)"/g)].map((m) => m[1])).size;
}

describe('badgeForRank (design 6.2: five ranks per army)', () => {
  it('maps 1-40 onto the eight armies and their grades, rank 40 the top', () => {
    expect(badgeForRank(1)).toEqual({ army: 'stone', grade: 1 });
    expect(badgeForRank(5)).toEqual({ army: 'stone', grade: 5 });
    expect(badgeForRank(6)).toEqual({ army: 'bronze', grade: 1 });
    expect(badgeForRank(13)).toEqual({ army: 'medieval', grade: 3 });
    expect(badgeForRank(39)).toEqual({ army: 'cosmic', grade: 4 });
    expect(badgeForRank(40)).toEqual({ army: 'cosmic', grade: 5, top: true });
    expect(badgeForRank(0)).toEqual({ army: 'stone', grade: 1 });
    expect(badgeForRank(99)).toEqual(badgeForRank(40));
  });
});

describe('the badge art', () => {
  it('draws every army with exactly as many marks as its grade', () => {
    for (const army of ARMY_ORDER) {
      for (const grade of GRADES) {
        const svg = badgeSvg({ army, grade });
        expect(svg, `${army} ${grade}`).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 48 48">/);
        expect(svg).not.toMatch(/NaN|undefined|Infinity/);
        expect(marks(svg), `${army} ${grade}`).toBe(grade);
      }
    }
    expect(marks(badgeSvg(badgeForRank(40)))).toBe(5);
  });

  it('gives every army its own shape (the badges differ with the marks taken away)', () => {
    const bodies = new Set(ARMY_ORDER.map((army) => badgeShapes({ army, grade: 1 }).filter((s) => !s.fx).map((s) => s.d).join('|')));
    expect(bodies.size).toBe(ARMY_ORDER.length);
    expect(badgeSvg(badgeForRank(40))).not.toBe(badgeSvg({ army: 'cosmic', grade: 5 }));
  });

  it('keeps every mark inside the 48-unit box', () => {
    for (const army of ARMY_ORDER) {
      for (const grade of GRADES) {
        for (const s of badgeShapes({ army, grade }).filter((x) => x.fx)) {
          const n = (s.d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
          for (const v of n) {
            expect(v, `${army} ${grade}`).toBeGreaterThanOrEqual(0);
            expect(v, `${army} ${grade}`).toBeLessThanOrEqual(48);
          }
        }
      }
    }
  });

  it('tone test: outlines are each fill’s dark (never black); one band and one highlight a part', () => {
    for (const army of ARMY_ORDER) {
      const svg = badgeSvg({ army, grade: 5 });
      for (const m of svg.matchAll(/<g[^>]*data-part=""[^>]*>([\s\S]*?)<\/g>/g)) {
        expect((m[1]!.match(/data-hl=""/g) ?? []).length, army).toBeLessThanOrEqual(1);
        expect((m[1]!.match(/data-sh=""/g) ?? []).length, army).toBeLessThanOrEqual(1);
      }
      expect(svg).not.toContain('stroke="#000000"');
      expect(svg.toLowerCase(), army).not.toContain('#2f7df6');
      expect(svg.toLowerCase(), army).not.toContain('#f28a1e');
    }
  });

  it('drops the interior lines at low detail (badges under 24 px)', () => {
    const full = badgeSvg({ army: 'stone', grade: 3 }, 'full');
    const low = badgeSvg({ army: 'stone', grade: 3 }, 'low');
    expect(low.length).toBeLessThan(full.length);
    expect(marks(low)).toBe(3);
  });
});

describe('the badge on an avatar (design 6.3)', () => {
  it('sits at 28% of the avatar, 16 px at least, and hides under 44 px', () => {
    expect(badgeSizeFor(32)).toBe(0);
    expect(badgeSizeFor(43)).toBe(0);
    expect(badgeSizeFor(44)).toBe(16);
    expect(badgeSizeFor(104)).toBe(29);
    expect(badgeSizeFor(132)).toBe(37);
    expect(badgeSizeFor(150)).toBe(42);
  });

  it('renders the badge with its accessible name, and none on a 32 px avatar', () => {
    show(
      <div>
        <RankSeat size={104} badge={badgeForRank(13)} label="Knight Banneret, 13 of 40" testid="big">
          <span class="probe" />
        </RankSeat>
        <RankSeat size={32} badge={badgeForRank(13)} testid="small">
          <span class="probe" />
        </RankSeat>
      </div>,
    );
    const big = container!.querySelector('[data-testid="big"]')!;
    const badge = big.querySelector('.rk-badge')!;
    expect(badge.getAttribute('aria-label')).toBe('Knight Banneret, 13 of 40');
    expect(badge.getAttribute('role')).toBe('img');
    expect(badge.getAttribute('data-army')).toBe('medieval');
    expect(badge.getAttribute('data-grade')).toBe('3');
    expect(container!.querySelector('[data-testid="small"]')!.querySelector('.rk-badge')).toBeNull();
  });

  it('moves the badge to the bottom right corner on a small avatar, where centred it would cover the face', () => {
    expect(badgeInCorner(32)).toBe(false);
    expect(badgeInCorner(44)).toBe(true);
    expect(badgeInCorner(52)).toBe(true);
    expect(badgeInCorner(56)).toBe(false);
    expect(badgeInCorner(104)).toBe(false);
    show(
      <div>
        <RankSeat size={44} badge={badgeForRank(8)} testid="found">
          <span class="probe" />
        </RankSeat>
        <RankSeat size={104} badge={badgeForRank(8)} testid="profile">
          <span class="probe" />
        </RankSeat>
      </div>,
    );
    expect(container!.querySelector('[data-testid="found"]')!.getAttribute('class')).toContain('rk-seat--corner');
    expect(container!.querySelector('[data-testid="profile"]')!.getAttribute('class')).not.toContain('rk-seat--corner');
  });

  it('plays the stamp only when asked, with the army’s puff and a glint', () => {
    show(
      <div>
        <RankBadge army="industrial" grade={2} size={42} testid="still" />
        <RankBadge army="industrial" grade={2} size={42} stamp="rank" testid="stamp" />
        <RankBadge {...badgeForRank(40)} size={42} stamp="grand" testid="grand" />
      </div>,
    );
    const still = container!.querySelector('[data-testid="still"]')!;
    expect(still.getAttribute('class')).not.toContain('rk-badge--stamp');
    expect(still.getAttribute('aria-hidden')).toBe('true');
    const stamp = container!.querySelector('[data-testid="stamp"]')!;
    expect(stamp.getAttribute('class')).toContain('rk-badge--stamp');
    expect(stamp.querySelectorAll('.rk-puff i').length).toBe(8);
    const grand = container!.querySelector('[data-testid="grand"]')!;
    expect(grand.getAttribute('class')).toContain('rk-badge--grand');
    expect(grand.querySelector('.rk-rays')).not.toBeNull();
    expect(grand.getAttribute('data-army')).toBe('top');
  });

  it('the call-up layers the old frame over the new one', () => {
    show(
      <FrameSwap from="crest" to="helm" size={104} testid="swap">
        <span class="probe" />
      </FrameSwap>,
    );
    const swap = container!.querySelector('[data-testid="swap"]')!;
    expect(swap.querySelector('.rk-swap__frame--old')).not.toBeNull();
    expect(swap.querySelector('.rk-swap__frame--new')).not.toBeNull();
  });
});

describe('the rating glyph (design 6.10)', () => {
  it('is a decorative balance icon', () => {
    show(<RatingGlyph size={20} />);
    const svg = container!.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('20');
  });
});
