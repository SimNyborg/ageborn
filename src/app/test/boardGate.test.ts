/**
 * The app's leaderboard gate (BOARD-SLOTS-2, finding 5): with the board on, a Daily leads Today's army only once both
 * the Field and the Fort slot are open, and before that it is exactly the Daily without the leaderboard. The run start
 * names the game version with the board rules (`boardVersionId`), so the server never checks another match.
 */
import { describe, expect, it } from 'vitest';
import { FixedClock } from '@/contracts/fakes/clock';
import type { SaveDoc } from '@/contracts';
import type { MatchRequest } from '@/ui/screens';
import { boardVersionId } from '@/meta/board';
import { META_FLAGS } from '@/meta';
import { AppController } from '../controller';
import { createMetaUi } from '../metaUi';
import type { MatchSetup } from '../matchSetup';
import { buildServices, DEFAULT_CHOICE } from '../services';
import { isMetaRules } from '../uiServices';

const CHOICE = { ...DEFAULT_CHOICE, save: 'memory', audio: 'fake', art: 'fake' } as const;
const DAILY: MatchRequest = { mode: 'daily', difficulty: 'veteran' } as MatchRequest;

async function dailySetup(flags: { field: boolean; fort: boolean }, boardOn: boolean, joined = false) {
  const clock = new FixedClock(Date.UTC(2027, 2, 14, 12));
  const services = await buildServices({ choice: CHOICE, clock });
  if (!isMetaRules(services.meta)) throw new Error('real meta expected');
  const meta = services.meta;
  const fresh = meta.newSave(services.content, clock, 7);
  const save: SaveDoc = {
    ...fresh,
    tutorial: { ...fresh.tutorial, step: 4 },
    matchesPlayed: 30,
    flags: { ...fresh.flags, [META_FLAGS.powerField]: flags.field, [META_FLAGS.fortSlot]: flags.fort },
    ...(joined ? { board: { secret: 'S'.repeat(25), publicId: 'p', sign: { a: 'oak', b: 'lantern', n: 7 }, joinedAt: 1, runs: [], outbox: [], seasons: [] } } : {}),
  };
  await services.saveStore.save(save, { immediate: true });
  const c = new AppController(services, { save, autopilot: true, delay: async () => undefined, homeScreen: true });
  const bodies: Record<string, unknown>[] = [];
  const warmed: MatchSetup[] = [];
  const ui = createMetaUi({
    controller: c,
    services,
    meta,
    warm: (s) => void warmed.push(s),
    ...(boardOn
      ? {
          boardUrl: 'http://127.0.0.1:9',
          boardFetch: async (_url: string, init?: { body?: string }) => {
            if (init?.body) bodies.push(JSON.parse(init.body) as Record<string, unknown>);
            return { status: 503, json: async () => ({ ok: false, error: 'off' }) };
          },
        }
      : {}),
  });
  c.showTitle();
  const opponent = ui.services.prepareMatch(DAILY);
  ui.services.warmMatch?.(DAILY, opponent);
  const out = { config: warmed[0]?.config, brain: warmed[0]?.brain, ui, services, bodies, c };
  return out;
}

describe('the app gate for leaderboard runs', () => {
  for (const [field, fort] of [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ] as const) {
    it(`Field ${field ? 'open' : 'closed'}, Fort ${fort ? 'open' : 'closed'}`, async () => {
      const off = await dailySetup({ field, fort }, false);
      const on = await dailySetup({ field, fort }, true);
      const open = field && fort;
      expect(on.ui.services.board?.runsOpen()).toBe(open);
      expect(on.ui.services.board?.chance('veteran')).toEqual(open ? { kind: 'practice', why: 'notJoined' } : { kind: 'practice', why: 'slots' });
      expect(off.config).toBeDefined();
      if (open) expect(on.config).not.toEqual(off.config);
      else expect({ config: on.config, brain: on.brain }).toEqual({ config: off.config, brain: off.brain });
      on.ui.dispose();
      off.ui.dispose();
    });
  }

  for (const open of [false, true]) {
    it(`a practice Daily notes its points for the "not listed" row only while runs are open (${open ? 'open' : 'closed'})`, async () => {
      const on = await dailySetup({ field: open, fort: open }, true);
      const board = on.ui.services.board as unknown as { noteLocal: (...a: unknown[]) => void };
      const noted: unknown[] = [];
      const real = board.noteLocal.bind(board);
      board.noteLocal = (...a: unknown[]) => {
        noted.push(a);
        real(...a);
      };
      const opponent = on.ui.services.prepareMatch(DAILY);
      on.ui.router.go({ id: 'vs', request: DAILY, opponent });
      on.ui.services.beginBattle(DAILY, opponent);
      const r = on.c.route.value;
      expect(r.id).toBe('battle');
      if (r.id !== 'battle') return;
      r.battle.session.fastForward(20 * 60 * 14);
      for (let i = 0; i < 40 && on.c.route.value.id === 'battle'; i += 1) await Promise.resolve();
      expect(on.c.route.value.id).toBe('result');
      expect(noted.length).toBe(open ? 1 : 0);
      on.ui.dispose();
    }, 60_000);
  }

  it('a run start names the game version with the board rules', async () => {
    const on = await dailySetup({ field: true, fort: true }, true, true);
    await on.ui.services.board?.startRun('veteran');
    const start = on.bodies.find((b) => 'difficulty' in b);
    expect(start?.['version']).toBe(boardVersionId(on.services.content.hash, on.services.sim.simVersion));
    on.ui.dispose();
  });
});
