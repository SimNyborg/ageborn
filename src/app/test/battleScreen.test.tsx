/**
 * The battle screen's own pause (the app's screens: Quick Battle, training, the onboarding matches) while the
 * battle's art still loads (G7: its HUD is up meanwhile, for up to `ART_WAIT_MS` on a slow link). The HUD's Pause
 * button works at once: the pause card (item 61: `PauseCard`) opens with Resume, Settings (when the app wires it) and
 * one way out (Retreat, or Leave battle in a training match), and each does what it does over a running battle.
 * Rendered in the tiny DOM with the real HUD.
 */
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { FixedClock } from '@/contracts/fakes/clock';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeElement, installDom } from '@/ui/screens/test/dom';
import { AppController } from '../controller';
import { buildServices, DEFAULT_CHOICE } from '../services';
import { AppUiContext, type AppUi } from '../ui/context';
import { BattleScreen } from '../ui/BattleScreen';
import { settle, slowArt } from './helpers';

/** The controller's own flow without meta and save (the meta screens' Pause is tested in metaUi.test.ts). */
const NO_META = { ...DEFAULT_CHOICE, save: 'memory', meta: 'none' } as const;

// the HUD reads `dataset` (its tutorial target); the tiny DOM keeps attributes only
if (!Object.getOwnPropertyDescriptor(FakeElement.prototype, 'dataset')) {
  Object.defineProperty(FakeElement.prototype, 'dataset', {
    get(this: FakeElement) {
      const out: Record<string, string> = {};
      for (const a of this.attributes) if (a.name.startsWith('data-')) out[a.name.slice(5).replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase())] = a.value;
      return out;
    },
  });
}

let container: FakeElement | null = null;
afterEach(() => {
  if (container) act(() => render(null, container as unknown as HTMLElement));
  container = null;
  delete (globalThis as { window?: unknown }).window;
});

/** A Quick Battle (with its countdown) on screen whose decks' sheets load until `art.done()`. */
async function mount(o: { training?: boolean; onSettings?: () => void } = {}) {
  const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
  const art = slowArt();
  const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined, createView: art.view });
  const b = o.training ? c.training() : c.quickBattle('short');
  const ui: AppUi = {
    controller: c,
    services,
    art: new FakeArtProvider(),
    viewOf: () => undefined,
    createView: art.view,
    scheduler: null,
    portrait: async () => '',
    t: (k) => k,
  };
  const dom = installDom();
  container = dom.container;
  (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
  act(() => {
    render(
      <AppUiContext.Provider value={ui}>
        <BattleScreen battle={b} {...(o.onSettings ? { onSettings: o.onSettings } : {})} />
      </AppUiContext.Provider>,
      container as unknown as HTMLElement,
    );
  });
  const q = (id: string): FakeElement | null => dom.container.querySelector(`[data-testid="${id}"]`);
  const tap = (id: string): void => {
    const el = q(id);
    if (!el) throw new Error(`no ${id} to tap`);
    act(() => el.click());
  };
  return { c, b, art, q, tap };
}

/** Dispatches Escape on the window and waits for the screen's deferred decision; `done` removes the Node stub. */
async function escKey() {
  // the HUD's own key handler asks `instanceof HTMLElement`, which Node lacks
  const g = globalThis as { HTMLElement?: unknown };
  const had = 'HTMLElement' in g;
  if (!had) g.HTMLElement = FakeElement;
  const fn = async (claimed = false): Promise<void> => {
    const e = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Escape', repeat: false });
    if (claimed) e.preventDefault();
    act(() => {
      (globalThis as unknown as { window: EventTarget }).window.dispatchEvent(e);
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
  };
  return Object.assign(fn, {
    done: () => {
      if (!had) delete g.HTMLElement;
    },
  });
}

// (building the services and rendering the whole HUD: well under the 5 s default alone, past it on a loaded machine)
describe('the battle screen while its art loads (G7)', () => {
  it("the HUD's Pause opens the pause card at once; Resume closes it and the battle waits for its art", async () => {
    const { c, b, art, q, tap } = await mount();
    expect(b.session.status.value).toBe('ready');
    // the button reads Pause while the clock waits to start (not Resume)
    expect(q('hud-pause')?.getAttribute('aria-label')).toBe('hud.pause');
    expect(q('pause')).toBeNull();
    tap('hud-pause');
    expect(q('pause')).not.toBeNull();
    for (const id of ['pause-resume', 'pause-retreat']) expect(q(id), id).not.toBeNull();
    // item 61: one way out; Restart and Quit went, and Settings shows only where the app opens it
    for (const id of ['restart', 'quit', 'pause-settings']) expect(q(id), id).toBeNull();
    expect(q('hud-pause')?.getAttribute('aria-label')).toBe('hud.resume');
    tap('pause-resume');
    expect(q('pause')).toBeNull();
    expect(b.session.status.value).toBe('ready');
    expect(q('hud-pause')?.getAttribute('aria-label')).toBe('hud.pause');
    // paused again: the art lands, the battle starts paused (no countdown over the card); Resume runs it
    tap('hud-pause');
    art.done();
    await settle();
    expect(b.session.status.value).toBe('paused');
    expect(b.countdown.value).toBe(-1);
    act(() => undefined);
    expect(q('pause')).not.toBeNull();
    expect(q('countdown')).toBeNull();
    tap('pause-resume');
    expect(b.session.status.value).toBe('running');
    expect(q('pause')).toBeNull();
    c.dispose();
  }, 30_000);

  it('Retreat from the card ends the battle at once as a Retreat', async () => {
    const { c, b, tap } = await mount();
    tap('hud-pause');
    tap('pause-retreat');
    // asks once (a loss, no rewards)
    expect(b.session.status.value).not.toBe('ended');
    tap('retreat-yes');
    expect(b.session.status.value).toBe('running');
    b.session.advance(50);
    expect(b.session.status.value).toBe('ended');
    expect(b.session.result?.input.outcome).toMatchObject({ winner: 1, reason: 'retreat' });
    c.dispose();
  }, 30_000);

  it('Settings shows on the card when the app opens it over the battle', async () => {
    const opened: number[] = [];
    const { c, q, tap } = await mount({ onSettings: () => opened.push(1) });
    tap('hud-pause');
    expect(q('pause-settings')).not.toBeNull();
    tap('pause-settings');
    expect(opened).toEqual([1]);
    c.dispose();
  }, 30_000);

  it('Escape pauses and resumes like P (R7 code review, nit 2); a claimed Escape and an ended battle are left alone', async () => {
    const { c, b, q, tap } = await mount({ training: true });
    const esc = await escKey();
    expect(q('pause')).toBeNull();
    await esc();
    expect(b.session.status.value).toBe('paused');
    expect(q('pause')).not.toBeNull();
    await esc();
    expect(b.session.status.value).not.toBe('paused');
    expect(q('pause')).toBeNull();
    // an Escape something else claimed first (a confirm, a toast, a chip, the HUD's aiming) does not pause
    await esc(true);
    expect(q('pause')).toBeNull();
    // a battle that is over ignores it
    tap('hud-pause');
    expect(q('pause')).not.toBeNull();
    c.dispose();
    await esc();
    expect(b.session.status.value).toBe('disposed');
    esc.done();
  }, 30_000);

  it('Escape with the War Council open closes it and does not pause; the next Escape pauses (R6 leftovers r2, finding 1)', async () => {
    const { c, b, q, tap } = await mount();
    const esc = await escKey();
    tap('hud-council');
    expect(q('hud-council-sheet')).not.toBeNull();
    await esc();
    expect(b.session.status.value).not.toBe('paused');
    expect(q('pause')).toBeNull();
    // the sheet slides away
    await act(async () => {
      await new Promise((r) => setTimeout(r, 600));
    });
    expect(q('hud-council-sheet')).toBeNull();
    await esc();
    expect(q('pause')).not.toBeNull();
    c.dispose();
    esc.done();
  }, 30_000);

  it('a training match leaves by Leave battle: asks once, no result, back to the title', async () => {
    const { c, b, q, tap } = await mount({ training: true });
    tap('hud-pause');
    expect(q('pause-retreat')).toBeNull();
    tap('quit');
    expect(q('quit-confirm')).not.toBeNull();
    expect(b.session.status.value).not.toBe('disposed');
    tap('quit-yes');
    expect(b.session.status.value).toBe('disposed');
    expect(c.route.value.id).toBe('title');
    c.dispose();
  }, 30_000);
});
