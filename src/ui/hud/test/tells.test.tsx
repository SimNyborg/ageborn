/**
 * Drop 2's HUD tells (docs/requests/drop2fix-hud-tells.md, art review S2-3 and S3-2): the Fort button steps back while
 * an enemy surfaces at your gate, the minimap shows a chevron at your base meanwhile, and the Hold flag's pill steps
 * back while a formation's glyph is drawn at the flag. Without those signals (live content) nothing changes.
 */
import type { HudFort, HudModel, Loadout, MatchConfig } from '@/contracts';
import { content } from '@/content';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { i18n } from '@/i18n';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installDom, type FakeElement } from '../../screens/test/dom';
import type { HudViewBridge } from '../bridge';
import type { HudCtx } from '../context';
import { FortButton } from '../FortButton';
import { FlagGrip } from '../HoldFlag';
import { Minimap } from '../Minimap';
import { sampleHudModel } from '../samples';

const STONE: Loadout = { units: ['bonker', 'pebbler', null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } };

function config(): MatchConfig {
  const f = fakeMatchConfig();
  return { ...f, format: 'full', content, sides: [{ ...f.sides[0], loadouts: { stone: STONE } }, { ...f.sides[1], loadouts: { stone: STONE } }] as MatchConfig['sides'] };
}

const FORT: HudFort = {
  card: 'palisade',
  cost: 125,
  affordable: true,
  secondsLeft: 0,
  cap: false,
  slotLocked: false,
  siege: false,
  foeRing: null,
  kind: 'wall',
  pop: 6,
  alive: 0,
  max: 2,
  campAlive: false,
  rechargeMs: 25_000,
  leftMs: 0,
  pads: [{ p: 160, kind: 'home', legal: true, safe: true, reason: null, towerRange: 0 }],
  scaffoldMs: 5000,
};

function ctx(o: { tunnel?: boolean; side?: 0 | 1; covered?: boolean; holding?: boolean } = {}): HudCtx {
  const cfg = config();
  const m0 = sampleHudModel(cfg);
  const m: HudModel = {
    ...m0,
    phase: 'regulation',
    me: { ...m0.me, gold: 500, pop: 0, popCap: 60, stance: o.holding ? 'hold' : 'charge', stanceVisible: true, holdP: 400 },
    fort: FORT,
    ...(o.tunnel ? { tunnelWarning: true as const } : {}),
  };
  const view = {
    holdFlagScreen: () => ({ x: 300, y: 260, top: 180 }),
    holdFlagCovered: () => o.covered === true,
    flagPAt: () => 400,
    previewHoldFlag: () => undefined,
    minimap: () => null,
  } as unknown as HudViewBridge;
  return {
    m,
    config: cfg,
    side: o.side ?? 0,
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
beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
  const g = globalThis as unknown as Record<string, unknown>;
  g['localStorage'] = { getItem: () => '1', setItem: () => undefined, removeItem: () => undefined };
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

function show(node: preact.ComponentChild): void {
  act(() => {
    render(node, container as unknown as Element);
  });
}
async function wait(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
const classes = (sel: string): string[] => (container.querySelector(sel)?.getAttribute('class') ?? '').split(/\s+/);

describe('the Fort button during a Tunnel warning (tells 1)', () => {
  it('steps back while an enemy surfaces at your gate, and is whole otherwise', () => {
    show(<FortButton c={ctx()} powerAiming={false} onAiming={() => undefined} />);
    expect(classes('[data-testid="hud-fort-slot"]')).not.toContain('is-yield');
    show(<FortButton c={ctx({ tunnel: true })} powerAiming={false} onAiming={() => undefined} />);
    expect(classes('[data-testid="hud-fort-slot"]')).toContain('is-yield');
    // still live: the button is not disabled
    expect(container.querySelector('[data-testid="hud-fort"]')?.getAttribute('disabled')).toBeNull();
  });
});

describe('the minimap chevron (tells 2)', () => {
  it('shows at your end in the warning, labelled, and not otherwise', () => {
    show(<Minimap c={ctx()} />);
    expect(container.querySelector('[data-testid="hud-mm-tunnel"]')).toBeNull();
    show(<Minimap c={ctx({ tunnel: true })} />);
    const el = container.querySelector('[data-testid="hud-mm-tunnel"]');
    expect(el).not.toBeNull();
    expect(classes('[data-testid="hud-mm-tunnel"]')).toContain('hud-mm-tunnel-l');
    expect(el?.getAttribute('aria-label')).toBe(i18n.t('hud.camera.tunnel'));
    // playing the right-hand side (the replay viewer on side 1): the chevron sits at that end
    show(<Minimap c={ctx({ tunnel: true, side: 1 })} />);
    expect(classes('[data-testid="hud-mm-tunnel"]')).toContain('hud-mm-tunnel-r');
  });
});

describe('the Hold flag pill over a formation (tells 3)', () => {
  it('steps back while the view says a formation glyph is drawn at the flag', async () => {
    show(<FlagGrip c={ctx({ holding: true })} />);
    await wait(50);
    expect(classes('[data-testid="hud-flag-grip"]')).not.toContain('is-yield');
    show(<FlagGrip c={ctx({ holding: true, covered: true })} />);
    await wait(50);
    expect(classes('[data-testid="hud-flag-grip"]')).toContain('is-yield');
  });
});
