/**
 * A list tile's sharpening cross-fade (REVIEW's R3 nit 2, `useSharpen` in CardTile.tsx): the preview stays under the
 * full size until it has loaded and faded in, only on the way up, only on screen and only a few tiles at a time, and the
 * picture under always goes on a timer, so a fade never keeps a full size alive after a tile went back to its preview.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardId } from '@/contracts';
import { SHARPEN_FADE_MS, SHARPEN_MAX_AT_ONCE, useSharpen } from '../CardTile';
import { installDom, type FakeElement } from '../../screens/test/dom';

let state: ReturnType<typeof useSharpen> = { under: null, phase: null, onLoad: () => undefined };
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

  it('keeps the preview under the full size until it has loaded and faded in', () => {
    show('preview', 48);
    expect(state.under).toBeNull();
    // the full size arrives: the preview stays under while the new picture waits for its load, hidden
    show('full', 144);
    expect(state).toMatchObject({ under: 'preview', phase: 'wait' });
    act(() => state.onLoad());
    expect(state).toMatchObject({ under: 'preview', phase: 'fade' });
    // once the fade has run, the preview goes
    act(() => {
      vi.advanceTimersByTime(SHARPEN_FADE_MS + 40);
    });
    expect(state).toMatchObject({ under: null, phase: null });
  });

  it('cuts at once on the way back to the preview, even mid-fade, so the full size is held by nothing', () => {
    show('preview', 48);
    show('full', 144);
    act(() => state.onLoad());
    expect(state.under).toBe('preview');
    // two screens away mid-fade: the tile asks for its preview and shows it at once
    show('preview', 48);
    expect(state).toMatchObject({ under: null, phase: null });
    // and back up later: a fresh fade from the preview
    show('full', 144);
    expect(state).toMatchObject({ under: 'preview', phase: 'wait' });
  });

  it("never fades between two cards, and lets the picture under go even when the new one never reports its load", () => {
    show('bonker-preview', 48, 'bonker');
    show('pebbler-full', 144, 'pebbler');
    expect(state.under).toBeNull();
    show('pebbler-bigger', 192, 'pebbler');
    expect(state).toMatchObject({ under: 'pebbler-full', phase: 'wait' });
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(state).toMatchObject({ under: null, phase: null });
  });

  it('does not fade in a picture that arrives with nothing shown before it', () => {
    show(null, 144);
    show('full', 144);
    expect(state.under).toBeNull();
  });

  it('cuts a tile sharpening off screen (in its list margin): no one sees it', () => {
    show('preview', 48);
    onScreen = false;
    show('full', 144);
    expect(state.under).toBeNull();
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
    expect(states.filter((x) => x.under !== null).length).toBe(SHARPEN_MAX_AT_ONCE);
    // the fades end (their pictures never reported loading): every slot is free again, nothing stays under
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(states.every((x) => x.under === null)).toBe(true);
    render(null, container as unknown as HTMLElement);
    // a new tile can fade
    show('preview', 48, 'late');
    show('full', 144, 'late');
    expect(state.under).toBe('preview');
  });
});
