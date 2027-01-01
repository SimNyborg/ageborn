/**
 * A card's tip (`useCardTip`, role "tooltip") takes the first Escape: it closes, and the Escape does not also reach
 * the screen under it, which would go back (R6 screens review, finding 7). A second Escape, with no tip open, does.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FakeEvent, installDom, keydown, type FakeElement } from '../../screens/test/dom';
import { TIP_HOVER_MS, useCardTip } from '../ClassIcon';

function Probe() {
  const tip = useCardTip(true);
  return (
    <div>
      <button data-testid="card" {...tip.handlers} />
      {tip.anchor ? <span data-testid="tip" /> : null}
    </div>
  );
}

let container: FakeElement | null = null;
afterEach(() => {
  if (container) act(() => render(null, container as unknown as HTMLElement));
  container = null;
  vi.useRealTimers();
  delete (globalThis as { window?: unknown }).window;
});

describe('a card tip and Escape (R6 screens review, finding 7)', () => {
  it('the open tip takes the first Escape; the next one reaches the screen', () => {
    vi.useFakeTimers();
    const dom = installDom();
    container = dom.container;
    (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
    act(() => render(<Probe />, container as unknown as HTMLElement));
    // the screen host's own Escape listens on the document, in the bubble phase
    const screen: string[] = [];
    dom.document.addEventListener('keydown', (e) => {
      const k = e as unknown as FakeEvent;
      if (k.key === 'Escape' && !k.defaultPrevented) screen.push('back');
    });
    const card = container.querySelector('[data-testid="card"]')!;
    // the tiny DOM has no `onpointerenter`, so Preact listens under the prop's own case
    const hover = Object.assign(new FakeEvent('PointerEnter', { bubbles: false }), { pointerType: 'mouse', timeStamp: 1e9 });
    act(() => {
      card.dispatchEvent(hover);
      vi.advanceTimersByTime(TIP_HOVER_MS + 10);
    });
    expect(container.querySelector('[data-testid="tip"]')).not.toBeNull();
    let e: FakeEvent | null = null;
    act(() => {
      e = keydown(card, 'Escape');
    });
    expect(e!.defaultPrevented).toBe(true);
    expect(screen).toEqual([]);
    expect(container.querySelector('[data-testid="tip"]')).toBeNull();
    act(() => {
      keydown(card, 'Escape');
    });
    expect(screen).toEqual(['back']);
  });
});
