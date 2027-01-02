/**
 * A tray card's Council pips (queue item 12 prototype, A.6): the markup `tests/e2e/councilPips.spec.ts` injects into a
 * production tray to check the placement, so the two cannot drift apart.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installDom, type FakeElement } from '../../screens/test/dom';
import type { HudCtx } from '../context';
import { CardPips } from '../TurretPath';

let container: FakeElement;
beforeEach(() => {
  container = installDom().container;
});
afterEach(() => {
  render(null, container as unknown as Element);
});

function pips(rank: number | undefined, compact: boolean): FakeElement | null {
  const c = { compact, t: (k: string) => k } as unknown as HudCtx;
  act(() => {
    render(<CardPips c={c} card={{ councilRank: rank }} cls="Infantry" />, container as unknown as Element);
  });
  return container.querySelector('.hud-card-pips');
}

describe("a tray card's Council pips", () => {
  it('is a .hud-card-pips wrapper around one .council-pips row of three <i class="council-pip">', () => {
    for (const compact of [false, true]) {
      const el = pips(3, compact)!;
      expect(el.children.map((c) => c.className)).toEqual([`council-pips is-${compact ? 'sm' : 'md'}`]);
      const row = el.children[0]!;
      expect(row.children.map((c) => `${c.tagName.toLowerCase()}.${c.className}`)).toEqual(['i.council-pip is-on', 'i.council-pip is-on', 'i.council-pip is-on']);
    }
  });

  it('fills one pip per rank and shows nothing at rank 0 or without a rank', () => {
    expect(pips(1, true)!.querySelectorAll('.is-on').length).toBe(1);
    expect(pips(0, true)).toBeNull();
    expect(pips(undefined, false)).toBeNull();
  });
});

describe('the one-time enemy rank hint (review r3 nit 2)', () => {
  it("reads the highest rank among the enemy lines seen on the lane", async () => {
    const { content } = await import('@/content');
    const { withUpgradePaths } = await import('@/content/upgradePaths');
    const { foeLaneRank } = await import('../TurretPath');
    const c = withUpgradePaths(content);
    const owned = ['troops.infantry.weapons', 'troops.infantry.shield_wall', 'troops.ranged.weapons'];
    expect(foeLaneRank(c, owned, [])).toEqual({ rank: 0, cls: null });
    expect(foeLaneRank(c, owned, ['pebbler'])).toEqual({ rank: 1, cls: 'ranged' });
    expect(foeLaneRank(c, owned, ['pebbler', 'bonker'])).toEqual({ rank: 2, cls: 'infantry' });
  });

  it('shows once, on the first card, with the real rank, and not while hints are off', async () => {
    const { content } = await import('@/content');
    const { withUpgradePaths } = await import('@/content/upgradePaths');
    const store = new Map<string, string>();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    const card = { card: 'bonker', councilRank: 0 };
    const ctx = (hints: boolean) =>
      ({
        compact: false,
        hints,
        readOnly: false,
        t: (k: string, p?: { rank?: string; cls?: string }) => (p ? `${k}:${p.cls ?? ''}:${p.rank ?? ''}` : k),
        config: { content: withUpgradePaths(content) },
        m: { me: { cards: [card] }, foe: { research: { owned: ['troops.infantry.weapons', 'troops.infantry.shield_wall'] }, scouted: ['bonker'] } },
      }) as unknown as HudCtx;
    vi.useFakeTimers();
    const show = (hints: boolean) => {
      act(() => {
        render(<CardPips c={ctx(hints)} card={card} cls="Infantry" />, container as unknown as Element);
      });
      // it waits for a quiet screen: two checks, half a second apart
      act(() => {
        vi.advanceTimersByTime(1100);
      });
      return container.querySelector('[data-testid="hud-enemy-rank-hint"]');
    };
    expect(show(false)).toBeNull();
    expect(store.size).toBe(0);
    expect(show(true)?.textContent).toBe('paths.hud.enemyRank:ui.class.infantry:II');
    render(null, container as unknown as Element);
    expect(show(true)).toBeNull();
    delete (globalThis as { localStorage?: unknown }).localStorage;
    vi.useRealTimers();
  });
});
