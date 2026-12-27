/**
 * The plate's deck switch measures its names in the names layout without showing it (item 59; R5 review R2): the
 * numbers layout hides the names of the decks not in use, so the measure lifts it for the read and puts it back. It
 * measures again when the lit deck changes and when the plate's size changes.
 */
import { content } from '@/content';
import type { SaveDoc } from '@/contracts';
import { signal } from '@preact/signals';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createToastStore } from '../../components/Toasts';
import { createRouter } from '../../router';
import { UiEnvContext, type UiEnv } from '../context';
import { FIXTURE_NOW, fixtureSave } from '../fixtures/saves';
import { createPreviewServices } from '../fixtures/services';
import { DeckSwitch, deckNamesCut, type DeckPlateEl } from '../shared/Decks';
import { EN } from './harness';
import { FakeElement, installDom } from './dom';

/** A plate whose names are `widths` wide in a `room` px box, shown only in the names layout. */
function plate(widths: number[], room: number, numbers: boolean) {
  const classes = new Set(numbers ? ['deck-switch', 'is-numbers'] : ['deck-switch']);
  const log: string[] = [];
  const el: DeckPlateEl = {
    classList: {
      contains: (c) => classes.has(c),
      add: (c) => {
        classes.add(c);
        log.push(`+${c}`);
      },
      remove: (c) => {
        classes.delete(c);
        log.push(`-${c}`);
      },
    },
    // in the numbers layout the names of the decks not in use are display: none and measure 0
    querySelectorAll: () => widths.map((w, i) => (classes.has('is-numbers') && i > 0 ? { scrollWidth: 0, clientWidth: 0 } : { scrollWidth: w, clientWidth: room })),
  };
  return { el, classes, log };
}

describe('the deck switch measure (R5 review R2)', () => {
  it('finds a cut name in the names layout', () => {
    expect(deckNamesCut(plate([60, 90, 61], 80, false).el)).toBe(true);
    expect(deckNamesCut(plate([60, 70, 61], 80, false).el)).toBe(false);
  });

  it('measures the names layout from the numbers layout and puts the numbers layout back', () => {
    const p = plate([60, 90, 61], 80, true);
    expect(deckNamesCut(p.el), 'the hidden names are measured too').toBe(true);
    expect(p.classes.has('is-numbers')).toBe(true);
    expect(p.log).toEqual(['-is-numbers', '+is-numbers']);
  });

  it('reports that the names fit again, so the plate can leave the numbers layout', () => {
    const p = plate([60, 70, 61], 80, true);
    expect(deckNamesCut(p.el)).toBe(false);
    expect(p.classes.has('is-numbers'), 'the caller decides; the measure leaves the layout as it found it').toBe(true);
  });

  it('touches nothing in the names layout', () => {
    const p = plate([60, 70, 61], 80, false);
    deckNamesCut(p.el);
    expect(p.log).toEqual([]);
  });
});

/**
 * The plate as the browser lays it out, in the fake DOM (it has no layout): a deck name is `width[i]` px wide, 8 px
 * more when its deck is lit (the lit name is bolder), in `room` px; in the numbers layout the names of the decks not
 * in use are hidden and measure 0. The ResizeObserver is a stand-in whose callbacks the test calls.
 */
describe('the plate measures again (R5 review R2)', () => {
  const layout = { width: [56, 60, 56], room: 66 };
  let observers: { cb: () => void; on: boolean }[] = [];
  const g = globalThis as Record<string, unknown>;
  const saved = { window: g['window'], ResizeObserver: g['ResizeObserver'] };
  const proto = FakeElement.prototype as unknown as Record<string, unknown>;
  const classes = (el: FakeElement): string[] => (el.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);
  const size = (el: FakeElement): { scrollWidth: number; clientWidth: number } => {
    if (!classes(el).includes('deck-switch__name')) return { scrollWidth: 0, clientWidth: 0 };
    const opt = el.closest('.deck-switch__opt')!;
    const lit = classes(opt).includes('is-on');
    if (!lit && classes(el.closest('.deck-switch')!).includes('is-numbers')) return { scrollWidth: 0, clientWidth: 0 };
    const i = Number(opt.getAttribute('data-num')) - 1;
    return { scrollWidth: layout.width[i]! + (lit ? 8 : 0), clientWidth: layout.room };
  };
  let container: FakeElement | null = null;

  beforeEach(() => {
    observers = [];
    layout.room = 66;
    g['window'] = { addEventListener: () => undefined, removeEventListener: () => undefined };
    g['ResizeObserver'] = class {
      private o: { cb: () => void; on: boolean };
      constructor(cb: () => void) {
        this.o = { cb, on: false };
        observers.push(this.o);
      }
      observe(): void {
        this.o.on = true;
      }
      disconnect(): void {
        this.o.on = false;
      }
    };
    Object.defineProperty(proto, 'classList', {
      configurable: true,
      get(this: FakeElement) {
        const set = (list: string[]) => this.setAttribute('class', list.join(' '));
        return {
          contains: (c: string) => classes(this).includes(c),
          add: (c: string) => set([...classes(this).filter((x) => x !== c), c]),
          remove: (c: string) => set(classes(this).filter((x) => x !== c)),
        };
      },
    });
    Object.defineProperty(proto, 'scrollWidth', { configurable: true, get(this: FakeElement) { return size(this).scrollWidth; } });
    Object.defineProperty(proto, 'clientWidth', { configurable: true, get(this: FakeElement) { return size(this).clientWidth; } });
  });

  afterEach(() => {
    if (container) act(() => render(null, container as unknown as HTMLElement));
    container = null;
    for (const k of ['classList', 'scrollWidth', 'clientWidth']) delete proto[k];
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete g[k];
      else g[k] = v;
    }
  });

  /** Home's plate switch with three saved decks (A lit), the hint already seen. */
  function plate() {
    const dom = installDom();
    container = dom.container;
    const base = fixtureSave(content, 'mid');
    const p0 = base.warPlans[0]!;
    const save = signal<SaveDoc>({ ...base, activePlan: 0, warPlans: [p0, { ...p0, name: 'Deck B' }, { ...p0, name: 'Deck C' }], flags: { ...base.flags, 'ui-seen.decks': true } });
    const router = createRouter({ id: 'home' });
    const services = createPreviewServices({ save, content, router });
    const env: UiEnv = { save, content, t: EN, locale: 'en', now: () => FIXTURE_NOW, router, services, portrait: null, toasts: createToastStore() };
    act(() => render(<UiEnvContext.Provider value={env}><DeckSwitch variant="plate" /></UiEnvContext.Provider>, container as unknown as HTMLElement));
    const el = container.querySelector('.deck-switch')!;
    return { services, numbers: () => classes(el).includes('is-numbers'), names: () => container!.querySelectorAll('.deck-switch__name').map((n) => n.textContent) };
  }

  it('measures again when another deck is lit', () => {
    const p = plate();
    // A lit: 64, 60 and 56 px in 66 fit
    expect(p.numbers()).toBe(false);
    const names = p.names();
    // B lit: its bolder name is 68 px, so it would be cut; the names are the same, only the lit deck changed
    act(() => p.services.setActivePlan(1));
    expect(p.names()).toEqual(names);
    expect(p.numbers(), 'the plate measures again for the lit deck').toBe(true);
    act(() => p.services.setActivePlan(0));
    expect(p.numbers(), 'and leaves the numbers layout when the names fit again').toBe(false);
  });

  it('measures again when the plate changes size', () => {
    const p = plate();
    expect(p.numbers()).toBe(false);
    expect(observers.filter((o) => o.on), 'the plate is observed').toHaveLength(1);
    layout.room = 60;
    act(() => observers.filter((o) => o.on).forEach((o) => o.cb()));
    expect(p.numbers(), 'a narrower plate cuts a name').toBe(true);
    layout.room = 80;
    act(() => observers.filter((o) => o.on).forEach((o) => o.cb()));
    expect(p.numbers(), 'a wider plate gives the names back').toBe(false);
  });
});
