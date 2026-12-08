/**
 * The battle screen's own pause (the app's screens: Quick Battle, training, the onboarding matches) while the
 * battle's art still loads (G7: its HUD is up meanwhile, for up to `ART_WAIT_MS` on a slow link). The HUD's Pause
 * button works at once: the pause card opens with Resume, Retreat, Restart and Quit, and each does what it does over
 * a running battle. Rendered in the tiny DOM with the real HUD.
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
async function mount() {
  const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
  const art = slowArt();
  const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined, createView: art.view });
  const b = c.quickBattle('short');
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
        <BattleScreen battle={b} />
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
    for (const id of ['resume', 'retreat', 'restart', 'quit']) expect(q(id), id).not.toBeNull();
    expect(q('hud-pause')?.getAttribute('aria-label')).toBe('hud.resume');
    tap('resume');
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
    tap('resume');
    expect(b.session.status.value).toBe('running');
    expect(q('pause')).toBeNull();
    c.dispose();
  }, 30_000);

  it('Retreat from the card ends the battle at once as a Retreat', async () => {
    const { c, b, tap } = await mount();
    tap('hud-pause');
    tap('retreat');
    expect(b.session.status.value).toBe('running');
    b.session.advance(50);
    expect(b.session.status.value).toBe('ended');
    expect(b.session.result?.input.outcome).toMatchObject({ winner: 1, reason: 'retreat' });
    c.dispose();
  }, 30_000);

  it('Restart starts a new Quick Battle', async () => {
    const { c, b, tap } = await mount();
    tap('hud-pause');
    tap('restart');
    expect(b.session.status.value).toBe('disposed');
    const r = c.route.value;
    expect(r.id).toBe('battle');
    if (r.id === 'battle') {
      expect(r.battle).not.toBe(b);
      expect(r.battle.session.status.value).toBe('ready');
    }
    c.dispose();
  }, 30_000);

  it('Quit leaves for the title', async () => {
    const { c, b, tap } = await mount();
    tap('hud-pause');
    tap('quit');
    expect(b.session.status.value).toBe('disposed');
    expect(c.route.value.id).toBe('title');
    c.dispose();
  }, 30_000);
});
