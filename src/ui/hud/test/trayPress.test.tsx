/**
 * Tap or hold on a tray card, read from the events' own timestamps (REVIEW job 10's HUD nit; Track POLISH job 11):
 * one long frame can hold back a quick release until after the 450 ms hold timer has run, and that release must still
 * train (the tip closes again); a long press whose timer has not run yet must still open the tip and never train.
 */
import type { HudIntent } from '../model';
import type { Loadout, MatchConfig } from '@/contracts';
import { content } from '@/content';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { i18n } from '@/i18n';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEvent, installDom, type FakeElement } from '../../screens/test/dom';
import type { HudCtx } from '../context';
import { LONG_PRESS_MS } from '../model';
import { sampleHudModel } from '../samples';
import { Tray } from '../Tray';

const STONE: Loadout = { units: ['bonker', 'pebbler', 'tuskback', null, null, null, null], turrets: [null, null], powers: { home: null, field: null } };

function configOf(): MatchConfig {
  const f = fakeMatchConfig();
  return { ...f, format: 'full', content, sides: [{ ...f.sides[0], loadouts: { stone: STONE } }, { ...f.sides[1], loadouts: { stone: STONE } }] as MatchConfig['sides'] };
}

let container: FakeElement;
let acts: HudIntent[];

beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
  (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
  acts = [];
  const config = configOf();
  const c: HudCtx = {
    m: sampleHudModel(config),
    config,
    side: 0,
    t: (k, p) => i18n.t(k, p),
    act: (i) => void acts.push(i),
    denied: () => false,
    reason: () => null,
    portrait: undefined,
    view: undefined,
    audio: undefined,
    compact: true,
    readOnly: false,
    keys: false,
  };
  act(() => {
    render(<Tray c={c} goldRef={() => undefined} goldBump={false} evolveRearming={false} pulse={null} />, container as unknown as Element);
  });
});

afterEach(() => {
  render(null, container as unknown as Element);
  delete (globalThis as { window?: unknown }).window;
  vi.useRealTimers();
});

/** A pointer event that happened at `at` (its own timestamp), however late it is handled. */
function pointer(type: string, at: number): FakeEvent {
  return Object.assign(new FakeEvent(type), { pointerId: 1, pointerType: 'touch', button: 0, clientX: 10, clientY: 10, timeStamp: at });
}

const card = (): FakeElement => container.querySelector('[data-testid="hud-card-0"]')!;
const pinned = (): boolean => container.querySelectorAll('.hud-card-slot.is-pinned').length > 0;

describe('a tray card: tap or hold by the events, not by the timer alone', () => {
  it('a quick release that a late frame held back past the hold timer still trains, and the tip closes again', () => {
    act(() => void card().dispatchEvent(pointer('pointerdown', 1000)));
    // one long frame: the hold timer runs before the release is handled
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS + 150));
    expect(pinned()).toBe(true);
    act(() => void card().dispatchEvent(pointer('pointerup', 1120)));
    expect(acts.length).toBe(1);
    expect(pinned()).toBe(false);
  });

  it('a long press whose timer has not run yet still opens the tip and never trains', () => {
    act(() => void card().dispatchEvent(pointer('pointerdown', 2000)));
    act(() => void vi.advanceTimersByTime(100));
    act(() => void card().dispatchEvent(pointer('pointerup', 2000 + LONG_PRESS_MS + 100)));
    expect(acts.length).toBe(0);
    expect(pinned()).toBe(true);
  });

  it('a plain tap trains and a plain hold opens the tip, as before', () => {
    act(() => void card().dispatchEvent(pointer('pointerdown', 3000)));
    act(() => void vi.advanceTimersByTime(120));
    act(() => void card().dispatchEvent(pointer('pointerup', 3120)));
    expect(acts.length).toBe(1);
    act(() => void card().dispatchEvent(pointer('pointerdown', 4000)));
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS + 50));
    act(() => void card().dispatchEvent(pointer('pointerup', 4000 + LONG_PRESS_MS + 50)));
    expect(acts.length).toBe(1);
    expect(pinned()).toBe(true);
  });
});
