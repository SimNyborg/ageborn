/**
 * The stakes' first-seen captions in the component (review REVIEW-3 FIX 1 and 2): the Siege caption never shares the
 * screen with the Siege call banner and waits for the verdict chip to be back; the Last Stand caption stays clear of
 * the edge-badge columns, hides while its marker post is out of view, and counts as seen only after 2 s on screen.
 */
import type { MatchConfig } from '@/contracts';
import { content } from '@/content';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { i18n } from '@/i18n';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installDom, type FakeElement } from '../../screens/test/dom';
import type { HudStakes, HudViewBridge } from '../bridge';
import type { HudCtx } from '../context';
import { sampleHudModel } from '../samples';
import { CAPTION_BADGE_GAP, CAPTION_EDGE_CLEAR, captionEdges, StakesLayer } from '../Stakes';
import { callSeconds, STAKES_CAPTION_HIDDEN_MS, STAKES_CALL_MS, STAKES_CAPTION_COUNT_MS, STAKES_CAPTION_MS, STAKES_CAPTION_STORE, STAKES_CHIP_SETTLE_MS } from '../stakes';

const WIDTH = 844;

function ctx(snap: HudStakes, postX: () => number): HudCtx {
  const f = fakeMatchConfig();
  const config: MatchConfig = { ...f, content };
  const m = sampleHudModel(config);
  const view = {
    stakes: () => snap,
    // own-side p grows to the right on screen here (the lane side of the post is to its left)
    laneScreen: (p: number) => ({ x: postX() + (p - 1550) * 0.5, y: 260, scale: 0.5 }),
  } as unknown as HudViewBridge;
  return {
    m,
    config,
    side: 0,
    t: (k, p) => i18n.t(k, p),
    act: () => undefined,
    denied: () => false,
    reason: () => null,
    portrait: undefined,
    view,
    audio: undefined,
    compact: true,
    readOnly: false,
    keys: false,
  };
}

let container: FakeElement;
let store: Map<string, string>;
beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
  store = new Map();
  const g = globalThis as unknown as Record<string, unknown>;
  g['localStorage'] = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  g['requestAnimationFrame'] = (cb: (t: number) => void) => setTimeout(() => cb(Date.now()), 16) as unknown as number;
  g['cancelAnimationFrame'] = (id: number) => clearTimeout(id);
});
afterEach(() => {
  act(() => render(null, container as unknown as Element));
  const g = globalThis as unknown as Record<string, unknown>;
  delete g['localStorage'];
  delete g['requestAnimationFrame'];
  delete g['cancelAnimationFrame'];
  vi.useRealTimers();
});

function mount(c: HudCtx): void {
  act(() => {
    render(
      <div class="hud">
        <StakesLayer c={c} />
      </div>,
      container as unknown as Element,
    );
  });
  const hud = container.querySelector('.hud');
  if (hud) Object.defineProperty(hud, 'clientWidth', { value: WIDTH, configurable: true });
}
async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
const q = (testid: string): FakeElement | null => container.querySelector(`[data-testid="${testid}"]`);
const counted = (): Record<string, number> => JSON.parse(store.get(STAKES_CAPTION_STORE) ?? '{}') as Record<string, number>;

describe('the Siege caption', () => {
  const snap: HudStakes = { siege: { inMs: 25_000, meCrumbles: true, foeCrumbles: false, crack: false }, foeLastStand: null, foeReach: null, blast: null };

  it('never shows with the Siege call banner, and comes once the banner ended and the chip is back', async () => {
    mount(ctx(snap, () => 400));
    // re-render once the host is mounted (the call's effect reads it), as the HUD does every tick
    mount(ctx(snap, () => 400));
    expect(q('hud-stakes-call')).not.toBeNull();
    // the live count: the call can wait for another banner, so it says the seconds that are left (round 2 N2)
    expect(q('hud-stakes-call')?.textContent).toContain('Siege in 25 s');
    for (let t = 100; t < STAKES_CALL_MS + STAKES_CHIP_SETTLE_MS; t += 100) {
      await wait(100);
      mount(ctx(snap, () => 400));
      const both = q('hud-stakes-call') !== null && q('hud-stakes-caption') !== null;
      expect(both).toBe(false);
      expect(q('hud-stakes-caption')).toBeNull();
    }
    await wait(200);
    mount(ctx(snap, () => 400));
    expect(q('hud-stakes-call')).toBeNull();
    expect(q('hud-stakes-verdict')).not.toBeNull();
    const cap = q('hud-stakes-caption');
    expect(cap?.getAttribute('data-caption')).toBe('siege');
    // counted after 2 s on screen, gone after 5 s
    expect(counted()['siege']).toBeUndefined();
    await wait(STAKES_CAPTION_COUNT_MS + 50);
    expect(counted()['siege']).toBe(1);
    await wait(STAKES_CAPTION_MS - STAKES_CAPTION_COUNT_MS);
    expect(q('hud-stakes-caption')).toBeNull();
    // once seen, never again
    mount(ctx(snap, () => 400));
    await wait(500);
    mount(ctx(snap, () => 400));
    expect(q('hud-stakes-caption')).toBeNull();
  });
});

describe('the Last Stand caption', () => {
  const snap: HudStakes = { siege: null, foeLastStand: 'armed', foeReach: { from: 2000, to: 1550, edgeP: 1550 }, blast: null };

  it('waits for the post to be clear of the edge columns and keeps clear of them itself', async () => {
    let x = 30;
    mount(ctx(snap, () => x));
    await wait(100);
    mount(ctx(snap, () => x));
    expect(q('hud-stakes-caption')).toBeNull();
    x = CAPTION_EDGE_CLEAR + 30;
    mount(ctx(snap, () => x));
    await wait(50);
    const cap = q('hud-stakes-caption');
    expect(cap?.getAttribute('data-caption')).toBe('lastStand');
    expect(parseFloat(String(cap?.style['left']))).toBeGreaterThanOrEqual(CAPTION_EDGE_CLEAR);
  });

  it('keeps clear of the edge badges on a notched phone (47 px safe-area inset, review round 2)', async () => {
    // the badges' own CSS: max(20px, inset + 12px) from each side, 44 px wide
    const inset = 47;
    const at = Math.max(20, inset + 12);
    const probe = (el: FakeElement | null, left: number): void => {
      if (el) el.getBoundingClientRect = () => ({ x: left, y: 0, top: 0, left, right: left + 44, bottom: 1, width: 44, height: 1 });
    };
    let x = CAPTION_EDGE_CLEAR + 30; // clear of the fixed column, inside the notched badge's
    mount(ctx(snap, () => x));
    probe(container.querySelector('.hud-stakes-edge.is-left'), at);
    probe(container.querySelector('.hud-stakes-edge.is-right'), WIDTH - at - 44);
    await wait(100);
    mount(ctx(snap, () => x));
    expect(q('hud-stakes-caption')).toBeNull();
    const lo = at + 44 + CAPTION_BADGE_GAP;
    x = lo + 20;
    mount(ctx(snap, () => x));
    await wait(50);
    const cap = q('hud-stakes-caption');
    expect(cap?.getAttribute('data-caption')).toBe('lastStand');
    expect(parseFloat(String(cap?.style['left']))).toBeGreaterThanOrEqual(lo);
  });

  it('hides while the post is out of view, runs its time only on screen, and counts only after 2 s there', async () => {
    let x = 400;
    mount(ctx(snap, () => x));
    await wait(50);
    mount(ctx(snap, () => x));
    expect(q('hud-stakes-caption')).not.toBeNull();
    await wait(1000);
    // the camera follows away for a moment (under STAKES_CAPTION_HIDDEN_MS): hidden, paused, not used up
    x = WIDTH + 200;
    await wait(2000);
    const cap = q('hud-stakes-caption');
    expect(cap).not.toBeNull();
    expect(cap?.style['visibility']).toBe('hidden');
    expect(counted()['lastStand']).toBeUndefined();
    // back in view: visible again, counted once it has had 2 s on screen in all
    x = 400;
    await wait(500);
    expect(q('hud-stakes-caption')?.style['visibility']).toBe('');
    expect(counted()['lastStand']).toBeUndefined();
    await wait(700);
    expect(counted()['lastStand']).toBe(1);
    await wait(STAKES_CAPTION_MS - 2200 + 100);
    expect(q('hud-stakes-caption')).toBeNull();
  });

  it('is not used up when the horn fires before 2 s on screen', async () => {
    let s = snap;
    mount(ctx(s, () => 400));
    await wait(50);
    mount(ctx(s, () => 400));
    expect(q('hud-stakes-caption')).not.toBeNull();
    await wait(800);
    s = { ...snap, foeLastStand: 'charging' };
    mount(ctx(s, () => 400));
    await wait(50);
    expect(q('hud-stakes-caption')).toBeNull();
    expect(counted()['lastStand']).toBeUndefined();
  });
});

describe('one caption slot (review round 3)', () => {
  const both: HudStakes = {
    siege: { inMs: 25_000, meCrumbles: true, foeCrumbles: false, crack: false },
    foeLastStand: 'armed',
    foeReach: { from: 2000, to: 1550, edgeP: 1550 },
    blast: null,
  };

  it('lets the Siege caption show while a hidden Last Stand caption is pending, and the Last Stand one come back', async () => {
    let x = 400;
    mount(ctx(both, () => x));
    mount(ctx(both, () => x));
    // the Siege call banner first: no caption meanwhile
    expect(q('hud-stakes-call')).not.toBeNull();
    await wait(STAKES_CALL_MS + STAKES_CHIP_SETTLE_MS + 100);
    mount(ctx(both, () => x));
    await wait(50);
    expect(q('hud-stakes-caption')?.getAttribute('data-caption')).toBe('lastStand');
    // the camera goes elsewhere before the caption has had 2 s on screen: hidden, then the slot is freed
    await wait(800);
    x = WIDTH + 300;
    await wait(STAKES_CAPTION_HIDDEN_MS - 300);
    expect(q('hud-stakes-caption')?.getAttribute('data-caption')).toBe('lastStand');
    expect(q('hud-stakes-caption')?.style['visibility']).toBe('hidden');
    await wait(500);
    mount(ctx(both, () => x));
    await wait(50);
    // the Siege caption takes the slot; the Last Stand one was never counted as seen
    expect(q('hud-stakes-caption')?.getAttribute('data-caption')).toBe('siege');
    expect(counted()['lastStand']).toBeUndefined();
    await wait(STAKES_CAPTION_MS + 100);
    expect(counted()['siege']).toBe(1);
    expect(q('hud-stakes-caption')).toBeNull();
    // the post back in view: the Last Stand caption comes back
    x = 400;
    mount(ctx(both, () => x));
    await wait(50);
    expect(q('hud-stakes-caption')?.getAttribute('data-caption')).toBe('lastStand');
  });
});

describe('the caption edges and the call count', () => {
  it('take the badge columns from their real boxes, safe-area inset included, never less than the fixed clearance', () => {
    expect(captionEdges(844, null, null)).toEqual({ lo: CAPTION_EDGE_CLEAR, hi: 844 - CAPTION_EDGE_CLEAR });
    const box = (left: number) => ({ left, top: 0, width: 44, height: 1 });
    // no inset: the badges sit at 20 px, inside the fixed clearance
    expect(captionEdges(844, box(20), box(780))).toEqual({ lo: CAPTION_EDGE_CLEAR, hi: 844 - CAPTION_EDGE_CLEAR });
    // a 47 px inset on both sides: badges at 59 px
    expect(captionEdges(844, box(59), box(844 - 59 - 44))).toEqual({ lo: 59 + 44 + CAPTION_BADGE_GAP, hi: 844 - 59 - 44 - CAPTION_BADGE_GAP });
  });

  it('counts the Siege call live, in whole seconds rounded up', () => {
    const at = (inMs: number): HudStakes => ({ siege: { inMs, meCrumbles: true, foeCrumbles: false, crack: false }, foeLastStand: null, foeReach: null, blast: null });
    expect(callSeconds(at(30_000))).toBe(30);
    expect(callSeconds(at(29_001))).toBe(30);
    expect(callSeconds(at(21_500))).toBe(22);
    expect(callSeconds(at(200))).toBe(1);
    expect(callSeconds(null)).toBe(1);
  });

  it("mirrors the edge badges' placement in its probes", async () => {
    // Node's fs without Node's types in the app's tsconfig (as trayNames.test.ts does); vitest empties CSS imports
    const fs = (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as { readFileSync(path: URL, enc: string): string };
    const read = (f: string): string => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const rule = (css: string, sel: string, prop: string): string => {
      const at = css.indexOf(`${sel} {`);
      expect(at).toBeGreaterThanOrEqual(0);
      const body = css.slice(at, css.indexOf('}', at));
      const m = new RegExp(`\\b${prop}:\\s*([^;]+);`).exec(body);
      expect(m, `${sel} ${prop}`).not.toBeNull();
      return m?.[1]?.trim() ?? '';
    };
    const hud = read('hud.css');
    const stakes = read('stakes.css');
    expect(rule(stakes, '.hud-stakes-edge.is-left', 'left')).toBe(rule(hud, '.hud-badge-left', 'left'));
    expect(rule(stakes, '.hud-stakes-edge.is-right', 'right')).toBe(rule(hud, '.hud-badge-right', 'right'));
    expect(rule(stakes, '.hud-stakes-edge', 'width')).toBe(rule(hud, '.hud-badge', 'width'));
  });
});
