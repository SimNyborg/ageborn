import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackKeyboardFocus } from '../keyboardFocus';

/** Just enough of a document: capture listeners, the root's attributes. */
function fakeDoc() {
  const attrs = new Set<string>();
  const listeners: Record<string, ((e: { key?: string }) => void)[]> = {};
  const doc = {
    documentElement: {
      setAttribute: (n: string) => attrs.add(n),
      removeAttribute: (n: string) => attrs.delete(n),
    },
    addEventListener: (t: string, fn: (e: { key?: string }) => void) => (listeners[t] ??= []).push(fn),
    removeEventListener: (t: string, fn: (e: { key?: string }) => void) => {
      listeners[t] = (listeners[t] ?? []).filter((f) => f !== fn);
    },
  };
  const fire = (t: string, key?: string) => (listeners[t] ?? []).forEach((f) => f({ key }));
  return { doc: doc as unknown as Document, kbd: () => attrs.has('data-kbd'), fire, count: () => Object.values(listeners).flat().length };
}

describe('keyboard focus frame (item 59)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('Tab shows the frame and a pointer press hides it', () => {
    const d = fakeDoc();
    const release = trackKeyboardFocus(d.doc);
    expect(d.kbd()).toBe(false);
    d.fire('keydown', 'Tab');
    expect(d.kbd()).toBe(true);
    d.fire('pointerdown');
    expect(d.kbd()).toBe(false);
    release();
  });

  it('shortcut keys leave it as it is', () => {
    const d = fakeDoc();
    const release = trackKeyboardFocus(d.doc);
    for (const k of ['1', ' ', 'Enter', 'Escape']) {
      d.fire('keydown', k);
      d.fire('focusin');
    }
    expect(d.kbd()).toBe(false);
    d.fire('keydown', 'Tab');
    d.fire('keydown', 'Escape');
    expect(d.kbd()).toBe(true);
    release();
  });

  it('an arrow key that moves focus in a roving group shows the frame', () => {
    const d = fakeDoc();
    const release = trackKeyboardFocus(d.doc);
    d.fire('keydown', 'ArrowRight');
    d.fire('focusin');
    expect(d.kbd()).toBe(true);
    release();
  });

  it('an arrow key used as a game control does not, nor does a later script focus', () => {
    const d = fakeDoc();
    const release = trackKeyboardFocus(d.doc);
    for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']) d.fire('keydown', k);
    expect(d.kbd()).toBe(false);
    vi.runAllTimers();
    d.fire('focusin');
    expect(d.kbd()).toBe(false);
    release();
  });

  it('listens once per document and lets go with the last user', () => {
    const d = fakeDoc();
    const a = trackKeyboardFocus(d.doc);
    const b = trackKeyboardFocus(d.doc);
    expect(d.count()).toBe(3);
    d.fire('keydown', 'Tab');
    a();
    expect(d.count()).toBe(3);
    expect(d.kbd()).toBe(true);
    b();
    expect(d.count()).toBe(0);
    expect(d.kbd()).toBe(false);
  });
});
