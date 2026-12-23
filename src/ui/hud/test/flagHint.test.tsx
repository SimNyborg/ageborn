/**
 * The Hold flag's "Drag the flag" hint (F1 nit, review 9: it stayed on screen for a whole Hold, over the formations at
 * the flag): it leaves after FLAG_HINT_MS on screen in a match, counting only while it shows; that does not mark it
 * seen, so the next match shows it again; a press on the flag ends it for good.
 */
import type { Loadout, MatchConfig } from '@/contracts';
import { content } from '@/content';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { i18n } from '@/i18n';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installDom, type FakeElement } from '../../screens/test/dom';
import type { HudViewBridge } from '../bridge';
import type { HudCtx } from '../context';
import { FLAG_HINT_MS, FlagGrip } from '../HoldFlag';
import { sampleHudModel } from '../samples';

const STONE: Loadout = { units: ['bonker', 'pebbler', null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } };

function ctx(holding: boolean): HudCtx {
  const f = fakeMatchConfig();
  const config: MatchConfig = { ...f, format: 'full', content, sides: [{ ...f.sides[0], loadouts: { stone: STONE } }, { ...f.sides[1], loadouts: { stone: STONE } }] as MatchConfig['sides'] };
  const m = sampleHudModel(config);
  const view: HudViewBridge = { holdFlagScreen: () => ({ x: 300, y: 260, top: 180 }), flagPAt: () => 400, previewHoldFlag: () => undefined } as unknown as HudViewBridge;
  return {
    m: { ...m, me: { ...m.me, stance: holding ? 'hold' : 'charge', stanceVisible: true, holdP: 400 } },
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

const KEY = 'ageborn.hud.flagHint';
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

function grip(holding: boolean): void {
  act(() => {
    render(<FlagGrip c={ctx(holding)} />, container as unknown as Element);
  });
}
async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
const hint = (): FakeElement | null => container.querySelector('.hud-flag-hint');
// (the test renders land at the end of each `act`: a wait of 50 ms puts the flag on screen first)

describe('the Hold flag hint', () => {
  it('leaves after its time on screen, counting only while it shows, and is not marked seen', async () => {
    grip(true);
    await wait(50);
    expect(container.querySelector('[data-testid="hud-flag-grip"]')).not.toBeNull();
    expect(hint()?.textContent).toBe(i18n.t('hud.flag.hint'));
    await wait(FLAG_HINT_MS - 3000);
    expect(hint()).not.toBeNull();
    // off Hold for a while: the clock stops (3 s left)
    grip(false);
    await wait(20_000);
    grip(true);
    await wait(50);
    await wait(2000);
    expect(hint()).not.toBeNull();
    await wait(1200);
    expect(hint()).toBeNull();
    expect(store.get(KEY)).toBeUndefined();
  });

  it('shows again in the next match until the flag is pressed', async () => {
    grip(true);
    await wait(50);
    await wait(FLAG_HINT_MS + 100);
    expect(hint()).toBeNull();
    act(() => render(null, container as unknown as Element));
    grip(true);
    await wait(50);
    expect(hint()).not.toBeNull();
  });
});
