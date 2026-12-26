/**
 * A list tile's sharpening cross-fade (REVIEW's R3 nit 2, `useSharpen` in CardTile.tsx): the preview stays over the
 * full size until the full size has loaded and then fades out, only on the way up, only on screen and only a few tiles at a time, and the
 * replaced picture always goes on a timer, so a fade never keeps a full size alive after a tile went back to its preview.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardId } from '@/contracts';
import { CardArt, SHARPEN_FADE_MS, SHARPEN_MAX_AT_ONCE, useSharpen } from '../CardTile';
import { clearPortraitCache, defaultKit, UiKitContext, type PortraitRequest } from '../kit';
import { FakeElement, FakeEvent, installDom } from '../../screens/test/dom';

let state: ReturnType<typeof useSharpen> = { prev: null, phase: null, onLoad: () => undefined };
let onScreen = true;
function Probe(p: { url: string | null; card: string; px: number }) {
  state = useSharpen(p.url, p.card as CardId, p.px, () => onScreen);
  return null;
}

describe('useSharpen: the cross-fade on sharpen', () => {
  let container: FakeElement;
  beforeEach(() => {
    vi.useFakeTimers();
    container = installDom().container;
    onScreen = true;
  });
  afterEach(() => {
    render(null, container as unknown as HTMLElement);
    vi.useRealTimers();
  });
  const show = (url: string | null, px: number, card = 'bonker'): void => {
    act(() => {
      render(<Probe url={url} card={card} px={px} />, container as unknown as HTMLElement);
    });
  };

  it('keeps the preview over the full size until the full size has loaded, then fades it out', () => {
    show('preview', 48);
    expect(state.prev).toBeNull();
    // the full size arrives: the preview stays over it while the new picture waits for its load
    show('full', 144);
    expect(state).toMatchObject({ prev: 'preview', phase: 'wait' });
    act(() => state.onLoad());
    expect(state).toMatchObject({ prev: 'preview', phase: 'fade' });
    // once the fade has run, the preview goes
    act(() => {
      vi.advanceTimersByTime(SHARPEN_FADE_MS + 40);
    });
    expect(state).toMatchObject({ prev: null, phase: null });
  });

  it('cuts at once on the way back to the preview, even mid-fade, so the full size is held by nothing', () => {
    show('preview', 48);
    show('full', 144);
    act(() => state.onLoad());
    expect(state.prev).toBe('preview');
    // two screens away mid-fade: the tile asks for its preview and shows it at once
    show('preview', 48);
    expect(state).toMatchObject({ prev: null, phase: null });
    // and back up later: a fresh fade from the preview
    show('full', 144);
    expect(state).toMatchObject({ prev: 'preview', phase: 'wait' });
  });

  it("never fades between two cards, and lets the replaced picture go even when the new one never reports its load", () => {
    show('bonker-preview', 48, 'bonker');
    show('pebbler-full', 144, 'pebbler');
    expect(state.prev).toBeNull();
    show('pebbler-bigger', 192, 'pebbler');
    expect(state).toMatchObject({ prev: 'pebbler-full', phase: 'wait' });
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(state).toMatchObject({ prev: null, phase: null });
  });

  it('does not fade in a picture that arrives with nothing shown before it', () => {
    show(null, 144);
    show('full', 144);
    expect(state.prev).toBeNull();
  });

  it('cuts a tile sharpening off screen (in its list margin): no one sees it', () => {
    show('preview', 48);
    onScreen = false;
    show('full', 144);
    expect(state.prev).toBeNull();
  });

  it(`fades at most ${SHARPEN_MAX_AT_ONCE} tiles at once; the rest cut, and a slot frees when a fade ends`, () => {
    const states: ReturnType<typeof useSharpen>[] = [];
    function Tile(p: { i: number; url: string; px: number }) {
      states[p.i] = useSharpen(p.url, `card${p.i}` as CardId, p.px, () => true);
      return null;
    }
    const n = SHARPEN_MAX_AT_ONCE + 2;
    const all = (full: boolean): void => {
      act(() => {
        render(
          <>
            {Array.from({ length: n }, (_, i) => (
              <Tile key={i} i={i} url={full ? `full${i}` : `preview${i}`} px={full ? 144 : 48} />
            ))}
          </>,
          container as unknown as HTMLElement,
        );
      });
    };
    all(false);
    all(true);
    expect(states.filter((x) => x.prev !== null).length).toBe(SHARPEN_MAX_AT_ONCE);
    // the fades end (their pictures never reported loading): every slot is free again, nothing stays over the new picture
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(states.every((x) => x.prev === null)).toBe(true);
    render(null, container as unknown as HTMLElement);
    // a new tile can fade
    show('preview', 48, 'late');
    show('full', 144, 'late');
    expect(state.prev).toBe('preview');
  });
});

// tester.spec.ts on CI's slow WebKit: a troop tile's first img measured 0 wide. It was the picture under, inserted before
// the tile's img for the fade and removed right after it; the tile's picture now keeps its own img through a sharpen.
describe('CardArt: a sharpen keeps the tile’s picture in its own img', () => {
  let container: FakeElement;
  const rect = FakeElement.prototype.getBoundingClientRect;
  beforeEach(() => {
    vi.useFakeTimers();
    const dom = installDom();
    container = dom.container;
    (dom.document as unknown as { defaultView: object }).defaultView = { innerWidth: 844, innerHeight: 390, devicePixelRatio: 2 };
    // the tile is on screen, 56 px square
    FakeElement.prototype.getBoundingClientRect = () => ({ x: 10, y: 10, top: 10, left: 10, right: 66, bottom: 66, width: 56, height: 56 });
  });
  afterEach(() => {
    render(null, container as unknown as HTMLElement);
    FakeElement.prototype.getBoundingClientRect = rect;
    clearPortraitCache();
    vi.useRealTimers();
  });

  it('the new picture takes the tile’s img (the first, the same element); the replaced one fades out after it and goes', async () => {
    const kit = { ...defaultKit, portrait: (o: PortraitRequest): Promise<string> => Promise.resolve(`bonker@${o.size}`) };
    // the fake DOM has no layout, so the tile asks for its fallback size: twice `size`
    const show = async (size: number): Promise<void> => {
      await act(async () => {
        render(
          <UiKitContext.Provider value={kit}>
            <CardArt card={'bonker' as CardId} age="stone" glyph="infantry" size={size} />
          </UiKitContext.Provider>,
          container as unknown as HTMLElement,
        );
        await Promise.resolve();
      });
      await act(async () => {
        await Promise.resolve();
      });
    };
    const imgs = (): FakeElement[] => container.querySelectorAll('img');
    await show(30);
    expect(imgs().map((i) => i.getAttribute('src'))).toEqual(['bonker@60']);
    const own = imgs()[0]!;
    // a sharper size loads: it shows in the tile's own img at once, with the replaced picture over it, after it
    await show(40);
    expect(imgs()).toHaveLength(2);
    expect(imgs()[0]).toBe(own);
    expect(own.getAttribute('src')).toBe('bonker@80');
    expect(imgs()[1]!.getAttribute('class')).toBe('ui-art__img ui-art__prev');
    expect(imgs()[1]!.getAttribute('src')).toBe('bonker@60');
    // the new picture has loaded: the replaced one fades out, then goes; the tile's img stays
    act(() => {
      // (preact keeps the case of a handler the fake DOM has no property for: `onLoad` listens for 'Load')
      own.dispatchEvent(new FakeEvent('onload' in own ? 'load' : 'Load', { bubbles: false }));
    });
    expect(imgs()[1]!.getAttribute('class')).toBe('ui-art__img ui-art__prev is-leaving');
    expect(imgs()[0]).toBe(own);
    act(() => {
      vi.advanceTimersByTime(SHARPEN_FADE_MS + 40);
    });
    expect(imgs()).toHaveLength(1);
    expect(imgs()[0]).toBe(own);
    expect(own.getAttribute('src')).toBe('bonker@80');
  });
});
