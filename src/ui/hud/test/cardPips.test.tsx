/**
 * A tray card's Council pips (queue item 12 prototype, A.6): the markup `tests/e2e/councilPips.spec.ts` injects into a
 * production tray to check the placement, so the two cannot drift apart.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
