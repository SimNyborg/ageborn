/**
 * Drop 3's tells on the lane load with their drop (the R5 review's follow-up, POLISH-PERF): `signatureFeel3.ts`, with
 * the held screens' measured frames, is a dynamic import the app makes only for content with drop 3. An overlay made
 * before the load has no drop-3 tells (which only drop-3 content could ask for); once loaded every overlay has them as
 * before. The setup file loads them for the other tests (`signatures3.test.ts` runs them), so a fresh module graph is
 * used here.
 */
import { Container } from 'pixi.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HARDLIGHT_SCREEN_FRAMES } from '../hardlightScreens';

beforeEach(() => {
  vi.resetModules();
});

const host = () => ({ layers: { vfx: new Container() } }) as never;

describe("drop 3's tells load with their drop", () => {
  it('make overlays without drop-3 tells before the load and with them after it', async () => {
    const feel = await import('../signatureFeel');
    expect(feel.drop3FeelLoaded()).toBe(false);
    const state = new feel.SignatureState();
    const before = new feel.SignatureOverlay(host(), state, feel.SIGNATURE_DEFAULTS);
    expect((before as unknown as { d3: unknown }).d3).toBeNull();
    expect(before.primedShown()).toEqual([]);
    expect(before.gatherOf(1)).toBe(0);
    // no drop-3 event, no word; a drop-3 event before the load: a dev build warns once (R5 review, nit 3)
    // (`update` calls it each frame when the overlay has no drop-3 view; this stand-in host draws nothing else)
    const check = (): void => (before as unknown as { warnUnloaded3(): void }).warnUnloaded3();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    check();
    expect(warn).not.toHaveBeenCalled();
    state.primed.add(7);
    check();
    check();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('loadDrop3Feel');
    warn.mockRestore();
    state.primed.clear();
    before.destroy();

    await feel.loadDrop3Feel();
    expect(feel.drop3FeelLoaded()).toBe(true);
    const { Drop3Overlay } = await import('../signatureFeel3');
    const after = new feel.SignatureOverlay(host(), state, feel.SIGNATURE_DEFAULTS);
    expect((after as unknown as { d3: unknown }).d3).toBeInstanceOf(Drop3Overlay);
    expect(after.primedShown()).toEqual([]);
    after.destroy();
  });

  it('match the held screens\' frames only once loaded', async () => {
    const feel = await import('../signatureFeel');
    const f = HARDLIGHT_SCREEN_FRAMES['barrier_trooper']![3]!;
    const ext = { front: f.e[0], back: f.e[1], top: f.e[2] };
    expect(feel.screenFrameOf('barrier_trooper', ext)).toBeUndefined();
    await feel.loadDrop3Feel();
    expect(feel.screenFrameOf('barrier_trooper', ext)?.f).toBe(f.f);
    expect(feel.screenFrameOf('barrier_trooper', { ...ext, top: ext.top + 3 })).toBeUndefined();
  });
});
