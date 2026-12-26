/**
 * Card portraits at the size they are shown (FACES, 2026-12-24: the tray asked for 72 px and a 2x phone showed it on
 * about 130 device pixels): the size rule (`portraitPx`), the box watcher (first size at once, growth once settled,
 * no shrink, the unit tests' fallback) and the portrait hook's "nothing asked before the box is measured, the same
 * picture at another size meanwhile".
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CardId } from '@/contracts';
import { clearPortraitCache, defaultKit, portraitCacheStats, providerDropPortrait, UiKitContext, UrlCache, usePortrait, type PortraitRequest } from '../kit';
import {
  listSpeed,
  noteListFrame,
  noteListScroll,
  portraitPx,
  PORTRAIT_FLING_PX_S,
  PORTRAIT_FRAME_BUDGET,
  PORTRAIT_PX_MAX,
  PORTRAIT_REST_FRAMES,
  PORTRAIT_REST_MS,
  PORTRAIT_SETTLE_MS,
  watchPortraitBox,
} from '../portraitPx';
import { installDom, type FakeElement } from '../../screens/test/dom';

describe('portraitPx: the size to ask for', () => {
  it("is the box's side on this screen, rounded up to a 16 px step", () => {
    // the tray's card at 844 x 390 (a 47 x 65 box, cover): 130 device px on a 2x phone, 65 on 1x
    expect(portraitPx(47, 65, 2)).toBe(144);
    expect(portraitPx(47, 65, 1)).toBe(80);
    expect(portraitPx(47, 65, 3)).toBe(208);
    // the Collection's tile at 1280 x 720 (113 px)
    expect(portraitPx(113, 113, 2)).toBe(240);
  });

  it("uses the larger side for cover and the smaller for contain (the card detail's figure)", () => {
    expect(portraitPx(443, 197, 2, 'contain')).toBe(400);
    expect(portraitPx(443, 197, 2, 'cover')).toBe(PORTRAIT_PX_MAX);
  });

  it('caps the size and the ratio, and counts a ratio under 1 as 1', () => {
    expect(portraitPx(952, 320, 2, 'contain')).toBe(PORTRAIT_PX_MAX);
    expect(portraitPx(100, 100, 4)).toBe(304);
    expect(portraitPx(100, 100, 0.5)).toBe(112);
    expect(portraitPx(100, 100, Number.NaN)).toBe(112);
  });

  it('is 0 for an empty box', () => {
    expect(portraitPx(0, 0, 2)).toBe(0);
    expect(portraitPx(0, 80, 2, 'contain')).toBe(0);
  });
});

/** A box with a size and a ResizeObserver to drive by hand. */
function fakeBox(w: number, h: number, dpr = 2) {
  const observers: (() => void)[] = [];
  const listeners: (() => void)[] = [];
  class RO {
    constructor(private readonly cb: () => void) {}
    observe(): void {
      observers.push(this.cb);
    }
    disconnect(): void {
      observers.splice(observers.indexOf(this.cb), 1);
    }
  }
  const view = {
    devicePixelRatio: dpr,
    ResizeObserver: RO,
    addEventListener: (_: string, f: () => void) => listeners.push(f),
    removeEventListener: (_: string, f: () => void) => listeners.splice(listeners.indexOf(f), 1),
  };
  const el = { clientWidth: w, clientHeight: h, ownerDocument: { defaultView: view } };
  return {
    el: el as unknown as HTMLElement,
    resize(nw: number, nh: number): void {
      el.clientWidth = nw;
      el.clientHeight = nh;
      for (const f of [...observers]) f();
    },
    observers,
    listeners,
  };
}

describe('watchPortraitBox: following the box', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reports the first size at once, a larger one once the box has settled, and never a smaller one', () => {
    vi.useFakeTimers();
    const box = fakeBox(47, 65);
    const seen: number[] = [];
    const stop = watchPortraitBox(box.el, 72, 'cover', (px) => seen.push(px));
    expect(seen).toEqual([144]);
    // growing: nothing until the size has held still
    box.resize(60, 90);
    box.resize(80, 110);
    expect(seen).toEqual([144]);
    vi.advanceTimersByTime(PORTRAIT_SETTLE_MS);
    expect(seen).toEqual([144, 224]);
    // shrinking keeps the sharper picture
    box.resize(40, 50);
    vi.advanceTimersByTime(PORTRAIT_SETTLE_MS);
    expect(seen).toEqual([144, 224]);
    stop();
    expect(box.observers).toHaveLength(0);
    expect(box.listeners).toHaveLength(0);
  });

  it('measures a box hidden at first as soon as it shows', () => {
    const box = fakeBox(0, 0);
    const seen: number[] = [];
    watchPortraitBox(box.el, 72, 'cover', (px) => seen.push(px));
    expect(seen).toEqual([]);
    box.resize(47, 65);
    expect(seen).toEqual([144]);
  });

  /** A list tile's fake view: IntersectionObservers we fire by hand, frames we flush by hand, a clock we set. */
  function listView(): {
    ios: { cb: (e: { isIntersecting: boolean }[]) => void; o: { rootMargin?: string } }[];
    flush: () => void;
    tile: (
      seen: number[],
      top?: number,
    ) => { far: { cb: (e: { isIntersecting: boolean }[]) => void }; show: { cb: (e: { isIntersecting: boolean }[]) => void }; view: object; scroll: (y: number) => void };
    clock: { now: number };
  } {
    const ios: { cb: (e: { isIntersecting: boolean }[]) => void; o: { rootMargin?: string } }[] = [];
    class IO {
      constructor(
        public cb: (e: { isIntersecting: boolean }[]) => void,
        public o: { rootMargin?: string },
      ) {
        ios.push(this);
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    }
    const frames: (() => void)[] = [];
    const clock = { now: 1000 };
    return {
      ios,
      clock,
      flush: () => frames.splice(0).forEach((cb) => cb()),
      tile: (seen, top) => {
        const box = fakeBox(47, 65);
        // where the tile sits on a 400 px screen (the about-to-show previews' order), when the test says
        if (top !== undefined) (box.el as unknown as { getBoundingClientRect: () => object }).getBoundingClientRect = () => ({ top, bottom: top + 65, height: 65 });
        const view = (box.el as unknown as { ownerDocument: { defaultView: Record<string, unknown> } }).ownerDocument.defaultView;
        view['innerHeight'] = 400;
        view['IntersectionObserver'] = IO;
        view['getComputedStyle'] = () => ({ overflowX: 'visible', overflowY: 'visible' });
        view['requestAnimationFrame'] = (cb: () => void) => frames.push(cb);
        view['performance'] = { now: () => clock.now };
        view['scrollY'] = 0;
        // the list's scroll listener (on the view: these tiles have no scroller of their own), to scroll by hand
        const scrolls: (() => void)[] = [];
        const add = view['addEventListener'] as (type: string, f: () => void) => void;
        view['addEventListener'] = (type: string, f: () => void) => (type === 'scroll' ? scrolls.push(f) : add(type, f));
        watchPortraitBox(box.el, 72, 'cover', (px) => seen.push(px), true);
        // the list's shared observers report entries by target
        const io = (o: { cb: (e: { isIntersecting: boolean }[]) => void }): { cb: (e: { isIntersecting: boolean }[]) => void } => ({
          cb: (e) => o.cb(e.map((x) => ({ ...x, target: box.el }))),
        });
        const scroll = (y: number): void => {
          view['scrollY'] = y;
          for (const f of scrolls) f();
        };
        return { far: io(ios[ios.length - 2]!), show: io(ios[ios.length - 1]!), view, scroll };
      },
    };
  }

  it('with `near` (a long list), every tile asks for its preview as it mounts and its size when about to show', () => {
    const l = listView();
    const seen: number[] = [];
    const t = l.tile(seen);
    expect(l.ios[0]?.o.rootMargin).toBe('200%');
    expect(l.ios[1]?.o.rootMargin).toBe('50%');
    // each start waits for its turn in the next frame's budget
    expect(seen).toEqual([]);
    l.flush();
    expect(seen).toEqual([48]);
    t.far.cb([{ isIntersecting: true }]);
    l.flush();
    expect(seen).toEqual([48]);
    t.show.cb([{ isIntersecting: true }]);
    l.flush();
    expect(seen).toEqual([48, 144]);
  });

  it("a long list's tiles about to show get their previews first, then at most two full sizes a frame; a tile scrolled past before its turn starts nothing", () => {
    const l = listView();
    const seen: number[][] = [[], [], [], [], []];
    const tiles = seen.map((s) => l.tile(s));
    expect(PORTRAIT_FRAME_BUDGET).toBe(2);
    for (const t of tiles) t.show.cb([{ isIntersecting: true }]);
    // the fourth tile is flung past before its turn
    tiles[3]!.show.cb([{ isIntersecting: false }]);
    const full = (): number[] => seen.map((s) => s.filter((px) => px === 144).length);
    l.flush();
    // the four still about to show get their previews (a quarter of the budget each), then one full size fits
    expect(seen).toEqual([[48, 144], [48], [48], [], [48]]);
    l.flush();
    expect(full()).toEqual([1, 1, 1, 0, 0]);
    l.flush();
    // the last full size, then the previews: only the tile that never showed still wants one
    expect(seen).toEqual([[48, 144], [48, 144], [48, 144], [48], [48, 144]]);
  });

  it("a jump's target gets its previews first, the tiles on screen before the rest of the show zone (REVIEW's R3 nit 1)", () => {
    const l = listView();
    const seen: number[][] = Array.from({ length: 12 }, () => []);
    // tiles 0-7 sit half a screen above the view, tiles 8-11 on it (a 400 px screen)
    const tiles = seen.map((s, i) => l.tile(s, i < 8 ? -200 : 100));
    for (const t of tiles) t.show.cb([{ isIntersecting: true }]);
    l.flush();
    // eight previews a frame: the four on screen, then four of the rest in list order; no full size fits yet
    const got = (): number[] => seen.flatMap((s, i) => (s.length > 0 ? [i] : []));
    expect(got()).toEqual([0, 1, 2, 3, 8, 9, 10, 11]);
    expect(seen.every((s) => s.every((px) => px === 48))).toBe(true);
    l.flush();
    // the other four previews, then the full sizes in list order
    expect(seen.filter((s) => s[0] === 48).length).toBe(12);
    expect(seen.map((s) => s.includes(144))).toEqual([true, false, false, false, false, false, false, false, false, false, false, false]);
    // (the queues are the module's: drain them for the next test)
    for (let i = 0; i < 8; i++) l.flush();
    expect(seen.every((s) => s.includes(144))).toBe(true);
  });

  it('a tile that leaves the near zone before its turn waits in list order, and the frame’s previews go to the tiles still near', () => {
    const l = listView();
    const seen: number[][] = Array.from({ length: 10 }, () => []);
    const tiles = seen.map((s) => l.tile(s));
    // tiles 8 and 9 come near; 8 leaves again before its turn (a fling passed it)
    tiles[8]!.far.cb([{ isIntersecting: true }]);
    tiles[9]!.far.cb([{ isIntersecting: true }]);
    tiles[8]!.far.cb([{ isIntersecting: false }]);
    const got = (): number[] => seen.flatMap((s, i) => (s.length > 0 ? [i] : []));
    l.flush();
    // eight previews a frame: tile 9 from the near line, then tiles 0-6 in list order; tile 8 waits for its turn
    expect(got()).toEqual([0, 1, 2, 3, 4, 5, 6, 9]);
    l.flush();
    expect(got()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(seen.every((s) => s.length === 1 && s[0] === 48)).toBe(true);
  });

  it('starts no full size while the list is flung, and once it rests: two frames without scrolling and 120 ms', () => {
    const l = listView();
    const seen: number[] = [];
    const t = l.tile(seen);
    l.clock.now = 1100;
    t.scroll(300);
    l.clock.now = 1150;
    expect(listSpeed(t.view, l.clock.now)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    t.show.cb([{ isIntersecting: true }]);
    // the frame of the scroll: the preview, and the full size waits
    l.flush();
    expect(seen).toEqual([48]);
    // 120 ms on, but only one frame without scrolling: still moving
    l.clock.now = 1300;
    l.flush();
    expect(seen).toEqual([48]);
    // the second frame without scrolling: at rest, and the full size starts on its turn
    l.flush();
    l.flush();
    expect(listSpeed(t.view, l.clock.now)).toBe(0);
    expect(seen).toEqual([48, 144]);
  });

  it('on a slow engine (frames of 300 ms, one scroll event each) the full size waits for the scroll to stop, then starts two frames later', () => {
    const l = listView();
    const seen: number[] = [];
    const t = l.tile(seen);
    // a glide of 200 px a frame (about 670 px/s): each frame takes 300 ms, so 120 ms always pass between two scroll
    // events, which the time alone read as resting; the full size never starts while the list moves
    l.clock.now += 300;
    t.scroll(200);
    t.show.cb([{ isIntersecting: true }]);
    l.flush();
    expect(seen).toEqual([48]);
    for (let i = 2; i <= 6; i++) {
      l.clock.now += 300;
      t.scroll(i * 200);
      l.flush();
      expect(seen, `frame ${i}`).toEqual([48]);
      // late in the frame, long after its scroll event, the list still reads as moving
      expect(listSpeed(t.view, l.clock.now + 290)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    }
    // it stops: one 300 ms frame without a scroll event is not enough
    l.clock.now += 300;
    l.flush();
    expect(seen).toEqual([48]);
    // the second one is
    l.clock.now += 300;
    l.flush();
    l.flush();
    expect(seen).toEqual([48, 144]);
  });

  it('an instant jump after a long rest reads as fast, not as its distance over the rest', () => {
    const list = {};
    noteListScroll(list, 0, 0);
    // 500 px at once, 10 s after the list came to rest (the album's pre-jump, a filter's clamp): over 10 s it read as
    // 50 px/s, slower than a fling, and the full sizes started before the glide that follows
    noteListScroll(list, 500, 10_000);
    expect(listSpeed(list, 10_000)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    // a nudge of a few px (a scroll anchoring's) still reads as slow
    noteListFrame(list);
    noteListFrame(list);
    noteListFrame(list);
    noteListScroll(list, 506, 20_000);
    expect(listSpeed(list, 20_000)).toBeLessThan(PORTRAIT_FLING_PX_S);
  });

  it('a list rests only after two frames without a scroll event and 120 ms, however long the frames', () => {
    const list = {};
    // the first note only says where the list is: no motion, nothing to watch
    expect(noteListScroll(list, 0, 0)).toBe(false);
    expect(listSpeed(list, 0)).toBe(0);
    expect(noteListFrame(list)).toBe(false);
    // a fast engine: 16 ms frames; two still frames come before 120 ms do
    expect(noteListScroll(list, 40, 16)).toBe(true);
    expect(noteListFrame(list)).toBe(true); // the frame of the scroll event does not count
    expect(noteListFrame(list)).toBe(true);
    expect(noteListFrame(list)).toBe(false); // two still frames: its frame watch can stop
    expect(PORTRAIT_REST_FRAMES).toBe(2);
    expect(listSpeed(list, 16 + 48)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    expect(listSpeed(list, 16 + PORTRAIT_REST_MS + 1)).toBe(0);
    // a slow engine: 500 ms frames; the time comes long before the frames do
    noteListScroll(list, 400, 1000);
    expect(listSpeed(list, 1000 + 499)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    noteListFrame(list);
    noteListFrame(list);
    expect(listSpeed(list, 2000)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    noteListFrame(list);
    expect(listSpeed(list, 2500)).toBe(0);
    // a scroll event between two frames starts the count again
    noteListScroll(list, 900, 3000);
    noteListFrame(list);
    noteListFrame(list);
    noteListScroll(list, 1200, 3500);
    noteListFrame(list);
    noteListFrame(list);
    expect(listSpeed(list, 4500)).toBeGreaterThan(PORTRAIT_FLING_PX_S);
    noteListFrame(list);
    expect(listSpeed(list, 4500)).toBe(0);
  });

  it('goes back to its preview two screens away, and asks for its size again once it is about to show', () => {
    const l = listView();
    const seen: number[] = [];
    const t = l.tile(seen);
    t.far.cb([{ isIntersecting: true }]);
    t.show.cb([{ isIntersecting: true }]);
    l.flush();
    l.flush();
    // about to show at once: its preview, then its full size in the same frame
    expect(seen).toEqual([48, 144]);
    // scrolled half a screen away: still within two screens, it keeps its full size
    t.show.cb([{ isIntersecting: false }]);
    l.flush();
    expect(seen).toEqual([48, 144]);
    // two screens away: back to the preview, at once
    t.far.cb([{ isIntersecting: false }]);
    expect(seen).toEqual([48, 144, 48]);
    // back near, then about to show: its full size on its turn (it has its preview)
    t.far.cb([{ isIntersecting: true }]);
    l.flush();
    expect(seen).toEqual([48, 144, 48]);
    t.show.cb([{ isIntersecting: true }]);
    l.flush();
    expect(seen).toEqual([48, 144, 48, 144]);
  });

  it('reports the fallback where there is no layout (the unit tests’ DOM)', () => {
    const seen: number[] = [];
    watchPortraitBox({ ownerDocument: {} } as unknown as HTMLElement, 88, 'cover', (px) => seen.push(px));
    expect(seen).toEqual([88]);
  });
});

describe('usePortrait: nothing asked before the box is measured', () => {
  let container: FakeElement;
  afterEach(() => {
    render(null, container as unknown as HTMLElement);
    clearPortraitCache();
  });

  function Pic(p: { size: number }) {
    const url = usePortrait('bonker' as CardId, { size: p.size });
    return <img data-testid="pic" src={url ?? ''} />;
  }

  it('asks for the measured size only, and shows the same picture at another size while a new size loads', async () => {
    container = installDom().container;
    const calls: number[] = [];
    let release: ((u: string) => void) | null = null;
    const portrait = (o: PortraitRequest): Promise<string> => {
      calls.push(o.size);
      return o.size === 144 ? Promise.resolve('bonker@144') : new Promise((resolve) => (release = resolve));
    };
    const kit = { ...defaultKit, portrait };
    const show = async (size: number): Promise<string> => {
      await act(async () => {
        render(
          <UiKitContext.Provider value={kit}>
            <Pic size={size} />
          </UiKitContext.Provider>,
          container as unknown as HTMLElement,
        );
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });
      return container.querySelector('[data-testid="pic"]')?.getAttribute('src') ?? '';
    };
    // not measured yet: nothing asked, nothing shown
    expect(await show(0)).toBe('');
    expect(calls).toEqual([]);
    expect(await show(144)).toBe('bonker@144');
    expect(calls).toEqual([144]);
    // a remount before its box is measured shows the loaded picture at once (no glyph flash)
    render(null, container as unknown as HTMLElement);
    expect(await show(0)).toBe('bonker@144');
    // a larger size keeps the smaller picture until it has loaded
    expect(await show(208)).toBe('bonker@144');
    expect(calls).toEqual([144, 208]);
    await act(async () => {
      release?.('bonker@208');
      await Promise.resolve();
    });
    expect(container.querySelector('[data-testid="pic"]')?.getAttribute('src')).toBe('bonker@208');
  });

  it('with `release`, a smaller size replacing a larger one lets go of the larger, here and in the provider', async () => {
    container = installDom().container;
    const calls: number[] = [];
    const dropped: number[] = [];
    const portrait = (o: PortraitRequest): Promise<string> => {
      calls.push(o.size);
      return Promise.resolve(`bonker@${o.size}`);
    };
    const kit = { ...defaultKit, portrait, dropPortrait: (o: PortraitRequest) => void dropped.push(o.size) };
    function Tile(p: { size: number }) {
      const url = usePortrait('bonker' as CardId, { size: p.size, release: true });
      return <img data-testid="pic" src={url ?? ''} />;
    }
    const show = async (size: number): Promise<string> => {
      await act(async () => {
        render(
          <UiKitContext.Provider value={kit}>
            <Tile size={size} />
          </UiKitContext.Provider>,
          container as unknown as HTMLElement,
        );
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });
      return container.querySelector('[data-testid="pic"]')?.getAttribute('src') ?? '';
    };
    expect(await show(48)).toBe('bonker@48');
    expect(await show(224)).toBe('bonker@224');
    expect(dropped).toEqual([]);
    expect(portraitCacheStats().full.entries).toBe(1);
    // back on its preview (far from the view): the preview at once, the full size let go of
    expect(await show(48)).toBe('bonker@48');
    expect(dropped).toEqual([224]);
    expect(portraitCacheStats().full.entries).toBe(0);
    expect(calls).toEqual([48, 224]);
    // about to show again: asked for again
    expect(await show(224)).toBe('bonker@224');
    expect(calls).toEqual([48, 224, 224]);
  });

  it('without `release`, a smaller size lets go of nothing', async () => {
    container = installDom().container;
    const dropped: number[] = [];
    const portrait = (o: PortraitRequest): Promise<string> => Promise.resolve(`bonker@${o.size}`);
    const kit = { ...defaultKit, portrait, dropPortrait: (o: PortraitRequest) => void dropped.push(o.size) };
    for (const size of [48, 224, 48]) {
      await act(async () => {
        render(
          <UiKitContext.Provider value={kit}>
            <Pic size={size} />
          </UiKitContext.Provider>,
          container as unknown as HTMLElement,
        );
        await Promise.resolve();
      });
    }
    expect(dropped).toEqual([]);
  });
});

describe('UrlCache: the UI’s portraits within a byte bound', () => {
  it('keeps the most recently used within its bound, a get counting as a use and a peek not', () => {
    const c = new UrlCache(10);
    c.set('a', 'aaaa');
    c.set('b', 'bbbb');
    expect(c.bytes).toBe(8);
    c.get('a');
    c.peek('b');
    // 'b' is now the least recently used
    c.set('c', 'cccc');
    expect([c.peek('a'), c.peek('b'), c.peek('c')]).toEqual(['aaaa', undefined, 'cccc']);
    expect(c.bytes).toBe(8);
    c.set('a', 'aaaaaa');
    expect(c.bytes).toBe(10);
    c.delete('c');
    expect([c.size, c.bytes]).toEqual([1, 6]);
  });

  it('finds the provider’s drop only where it has one', () => {
    const drops: number[] = [];
    const art = { dropPortrait(o: PortraitRequest): boolean {
      drops.push(o.size);
      return true;
    } };
    const wired = providerDropPortrait(art);
    expect(Object.keys(providerDropPortrait({}))).toEqual([]);
    wired.dropPortrait?.({ card: 'bonker' as CardId, foil: 'none', size: 224 });
    expect(drops).toEqual([224]);
  });
});
