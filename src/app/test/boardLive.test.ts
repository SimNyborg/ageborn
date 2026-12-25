/**
 * The client against a real board server running locally (queue item 41): `wrangler dev` with the board Worker,
 * never a deployed address. Skipped unless `BOARD_URL` names the local server, for example:
 *
 *   (cd server && npx wrangler dev -c board.wrangler.toml --port 5070 --ip 127.0.0.1 \
 *      --var ATTEMPT_KEY:<random> --var DEV:1 --var BOARD_MODE:open --var IP_PER_MINUTE:100000)
 *   BOARD_URL=http://127.0.0.1:5070 npx vitest run src/app/test/boardLive.test.ts
 *
 * The whole path a player takes: join with a call sign, start a leaderboard run, play it in the game's own battle
 * (the autopilot stands in for a person), send the end through the outbox, the server re-simulates it and lists it,
 * the player's own row on the day and the season boards, "my data", the board code on a second device, Leave.
 * `DEV=1` lets the end route take `?now=` so the run need not take real minutes; the fetch below adds it.
 */
import { signal, type Signal } from '@preact/signals';
import { describe, expect, it } from 'vitest';
import type { OpponentSpec, SaveDoc } from '@/contracts';
import { content } from '@/content';
import { FixedClock } from '@/contracts/fakes/clock';
import { InMemorySaveStore } from '@/contracts/fakes/saveStore';
import { createMeta, META_FLAGS } from '@/meta';
import { createBattle } from '../battle';
import { BoardClient, type FetchLike } from '../board/client';
import { BoardService } from '../board/service';
import { boardMatchSetup } from '../board/setup';
import { buildServices, DEFAULT_CHOICE } from '../services';

const URL_ = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env['BOARD_URL'];
const ORIGIN = 'https://simnyborg.github.io';

describe.skipIf(!URL_ || !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(URL_))('the client against a local board server', () => {
  const clock = new FixedClock();
  const meta = createMeta(content);

  /** The browser sends its Origin; the end gets `?now=` (DEV only) at the run's last tick. */
  function browserFetch(startedAt: { t: number }, endTick: { t: number }): FetchLike {
    return async (url, init) => {
      let u = url;
      if (u.endsWith('/v1/run/end') || u.endsWith('/v1/run/status')) u += `?now=${startedAt.t + endTick.t * 50 + 2000}`;
      const r = await fetch(u, { ...init, headers: { ...(init?.headers ?? {}), Origin: ORIGIN } });
      const text = await r.text();
      if (u.includes('/v1/run/start')) {
        const j = JSON.parse(text) as { startedAt?: number };
        if (j.startedAt) startedAt.t = j.startedAt;
      }
      return { status: r.status, json: async () => JSON.parse(text) as unknown };
    };
  }

  function makeService(save: Signal<SaveDoc | null>, date: string, f: FetchLike, version: string): BoardService {
    return new BoardService({
      client: new BoardClient({ base: URL_!, fetch: f }),
      content,
      version,
      save,
      commit: (next) => (save.value = next),
      dateKey: () => date,
      now: () => Date.now(),
    });
  }

  it('join, a leaderboard run checked and listed, own row, code on another device, leave', async () => {
    const status = (await (await fetch(`${URL_}/v1/status`)).json()) as { versions: { id: string }[]; openDates: string[] };
    const date = status.openDates.at(-1)!;
    const versionId = status.versions[0]!.id;

    const fresh = meta.newSave(content, clock, 7);
    const save = signal<SaveDoc | null>({ ...fresh, matchesPlayed: 40, flags: { ...fresh.flags, [META_FLAGS.ladderPlayed]: true } });
    const startedAt = { t: 0 };
    const endTick = { t: 0 };
    const svc = new BoardService({
      client: new BoardClient({ base: URL_!, fetch: browserFetch(startedAt, endTick) }),
      content,
      version: versionId,
      save,
      commit: (next) => (save.value = next),
      dateKey: () => date,
      now: () => Date.now(),
    });

    svc.setAge(true);
    const sign = svc.roll();
    expect(await svc.join(sign.a, sign.b)).toEqual({ ok: true });
    expect(svc.state.value.joined?.sign.a).toBe(sign.a);
    expect(svc.chance('veteran')).toEqual({ kind: 'counts', oneMore: false });

    const start = await svc.startRun('veteran');
    expect(start.ok, JSON.stringify(start)).toBe(true);
    if (!start.ok) return;

    // the game's own battle plays the server's match
    const base = await buildServices({ choice: DEFAULT_CHOICE, clock });
    const services = { ...base, meta, saveStore: new InMemorySaveStore() };
    const spec: OpponentSpec = meta.pickOpponent(save.value!, 'daily', content, clock, {});
    const setup = boardMatchSetup(content, save.value!, start.ticket, spec, 'X');
    const battle = createBattle(services, setup, { save: save.value!, autopilot: true, hints: false });
    battle.session.start();
    for (let i = 0; i < 400 && !battle.session.result; i += 1) battle.session.fastForward(60);
    const res = battle.session.result;
    expect(res, 'the run ended').not.toBeNull();
    endTick.t = res!.replay.result.tick;

    svc.endRun(start.ticket, res!.replay);
    for (let i = 0; i < 40 && save.value!.board!.outbox.length > 0; i += 1) {
      await new Promise((r) => setTimeout(r, 250));
      if (save.value!.board!.runs[0]?.status === 'checking') await svc.flush();
    }
    const run = save.value!.board!.runs.find((r) => r.attempt === start.ticket.attempt)!;
    expect(run.status, JSON.stringify(run)).toBe('listed');
    expect(run.points).toBeGreaterThan(0);
    battle.dispose();

    // the day's board shows the player's own row, found by row id
    svc.load({ kind: 'day', date, difficulty: 'veteran' }, { force: true });
    for (let i = 0; i < 40 && svc.views.value[`day:${date}:veteran`]?.status !== 'ready'; i += 1) await new Promise((r) => setTimeout(r, 100));
    const day = svc.views.value[`day:${date}:veteran`]!;
    expect(day.status).toBe('ready');
    const mine = day.around?.find((x) => x.mine);
    expect(mine, JSON.stringify(day)).toBeDefined();
    expect(mine!.points).toBe(run.points);
    expect(mine!.sign.a).toBe(sign.a);

    const month = date.slice(0, 7);
    // the day feeds the season in a batch about a minute after a result (server/board/dayBoard.ts alarms)
    for (let i = 0; i < 30 && !svc.views.value[`season:${month}`]?.around?.some((x) => x.mine); i += 1) {
      svc.load({ kind: 'season', month }, { force: true });
      await new Promise((r) => setTimeout(r, 5000));
    }
    expect(svc.views.value[`season:${month}`]!.around?.some((x) => x.mine)).toBe(true);
    expect(save.value!.board!.seasons.find((x) => x.key === month)?.points).toBe(run.points);

    const data = await svc.myData();
    expect(data.ok && data.data.runs.length).toBeGreaterThan(0);

    // another device takes the place with the code
    const other = signal<SaveDoc | null>(meta.newSave(content, clock, 8));
    const svc2 = makeService(other, date, browserFetch({ t: 0 }, { t: 0 }), versionId);
    expect(await svc2.enterCode(svc.code()!)).toEqual({ ok: true });
    expect(other.value!.board!.publicId).toBe(save.value!.board!.publicId);

    expect(await svc.rename(sign.a, sign.b === 'hare' ? 'bison' : 'hare')).toEqual({ ok: true });
    expect(await svc.leave()).toEqual({ ok: true });
    expect(save.value!.board).toBeUndefined();
    // the place is gone on the server too: the second device's code no longer works
    expect(await svc2.myData()).toEqual({ ok: false, reason: 'notJoined' });
    svc.dispose();
    svc2.dispose();
  }, 240_000);
});
