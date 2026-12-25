/**
 * `VerifierDO` (item 41 design 5.4): re-simulates runs, eight objects chosen by attempt id, apart from the boards so
 * a check never delays a board's reads.
 *
 * - Branch 1 (`check`): a whole check in one request (about 0.25-0.5 s of CPU in L0's measurements).
 * - Branch 2 (`enqueue` + the alarm): the check runs in slices of `sliceTicks` ticks, one alarm each, keeping the sim
 *   and the bot in memory between slices (an evicted object starts the run again from tick 0). When it is done the
 *   verifier lists the run (or holds it) itself, or, for a random check of a run already listed unchecked, hides the
 *   account everywhere on a mismatch.
 */
import type { AccountsApi, CheckOutput, CheckRequest, DayApi, QueuedCheck } from './api';
import { DayMeter, FLUSH_EVERY } from './budget';
import { judge } from './judge';
import type { Difficulty } from './points';
import { BUSY_FLOOR_MS, BUSY_FLUSH_MS, busyMsFor } from './rules';
import type { CountingStore } from './store';
import type { BoardCheck } from '../shared/boardRun';
import type { VersionEngine } from '../shared/engine';

export interface VerifierEnv {
  now(): number;
  versions: ReadonlyMap<string, VersionEngine>;
  sliceTicks: number;
}

export class VerifierCore {
  private readonly meter: DayMeter;
  private current: { attempt: string; check: BoardCheck } | null = null;

  constructor(
    private readonly store: CountingStore,
    private readonly env: VerifierEnv,
    private readonly accounts: () => AccountsApi,
    private readonly day: (date: string, d: Difficulty) => DayApi,
  ) {
    this.meter = new DayMeter(env.now());
  }

  private async count(busyMs: number): Promise<void> {
    this.meter.add(this.env.now(), { requests: 1, busyMs });
    // a verifier reports after 200 requests or a few heavy checks, whichever comes first
    if (this.meter.pendingRequests >= FLUSH_EVERY || this.meter.pendingBusyMs >= BUSY_FLUSH_MS) {
      const u = this.meter.take();
      u.rowsRead += this.store.counts.rowsRead;
      u.rowsWritten += this.store.counts.rowsWritten;
      this.store.counts.rowsRead = 0;
      this.store.counts.rowsWritten = 0;
      try {
        await this.accounts().report(u);
      } catch {
        this.meter.giveBack(u);
      }
    }
  }

  private start(i: CheckRequest): BoardCheck | null {
    const e = this.env.versions.get(i.version);
    if (!e) return null;
    return e.check(e.setup(i.date, i.difficulty, i.nonce), i.commands);
  }

  private output(c: BoardCheck, ms: number): CheckOutput {
    const r = c.result();
    const o = r.outcome;
    return {
      outcome: o
        ? {
            winner: o.winner,
            reason: o.reason,
            tick: o.tick,
            baseHpBp: [o.baseHpBp[0], o.baseHpBp[1]],
          }
        : null,
      finalHash: r.finalHash >>> 0,
      ticks: r.ticks,
      bellTick: c.setup.bellTick,
      ms: Math.round(ms),
    };
  }

  async check(i: CheckRequest) {
    const c = this.start(i);
    if (!c) {
      await this.count(BUSY_FLOOR_MS);
      return { ok: false as const, error: 'oldVersion' as const };
    }
    c.run();
    // estimated from the ticks simulated: the clock does not move during a request on Workers
    const ms = busyMsFor(c.tick);
    await this.count(ms);
    return { ok: true as const, out: this.output(c, ms) };
  }

  async enqueue(i: QueuedCheck) {
    await this.store.put(`q:${String(i.endedAt).padStart(15, '0')}:${i.attempt}`, i);
    const at = await this.store.getAlarm();
    if (at === null) await this.store.setAlarm(this.env.now());
    await this.count(BUSY_FLOOR_MS);
    const queued = (await this.store.list({ prefix: 'q:', limit: 1000 })).size;
    return { ok: true as const, queued };
  }

  /** One slice of the oldest queued check; the next slice is the next alarm. */
  async alarm(): Promise<void> {
    const first = await this.store.list<QueuedCheck>({
      prefix: 'q:',
      limit: 1,
    });
    const entry = [...first.entries()][0];
    if (!entry) {
      await this.count(BUSY_FLOOR_MS);
      return;
    }
    const [key, q] = entry;
    if (!this.current || this.current.attempt !== q.attempt) {
      const c = this.start(q);
      if (!c) {
        await this.store.delete(key);
        await this.store.setAlarm(this.env.now());
        await this.count(BUSY_FLOOR_MS);
        return;
      }
      this.current = { attempt: q.attempt, check: c };
    }
    const before = this.current.check.tick;
    const done = this.current.check.run(this.env.sliceTicks);
    const sliceMs = busyMsFor(this.current.check.tick - before);
    if (done) {
      const out = this.output(this.current.check, busyMsFor(this.current.check.tick));
      this.current = null;
      await this.deliver(q, out);
      await this.store.delete(key);
    }
    const more = done ? (await this.store.list({ prefix: 'q:', limit: 1 })).size > 0 : true;
    if (more) await this.store.setAlarm(this.env.now());
    await this.count(sliceMs);
  }

  private async deliver(q: QueuedCheck, out: CheckOutput): Promise<void> {
    const end = judge({
      difficulty: q.difficulty,
      out,
      claimHash: q.claimHash,
      commands: q.commands,
      startedAt: q.startedAt,
      endedAt: q.endedAt,
    });
    if (q.sampled && end.status !== 'listed') {
      // a run listed unchecked failed its random check: the account is hidden everywhere (4.6, 5.4 branch 2)
      await this.accounts().hide({ publicId: q.publicId });
      return;
    }
    if (q.sampled) return; // it was listed already, and it holds
    let place: number | null = null;
    if (end.result && end.status !== 'practice') {
      const r = await this.day(q.date, q.difficulty).submit({
        publicId: q.publicId,
        attempt: q.attempt,
        sign: q.sign,
        version: q.version,
        status: end.status === 'listed' ? 'listed' : 'held',
        ...(end.hold ? { hold: end.hold } : {}),
        result: end.result,
        commands: q.commands,
      });
      place = r.ok ? r.place : null;
    }
    const rec = await this.accounts().recordEnd({
      publicId: q.publicId,
      attempt: q.attempt,
      end: { ...end, place },
    });
    // the account left while its run was queued: its new row must not outlive it
    if (!rec.ok && rec.error === 'unknownAttempt') await this.day(q.date, q.difficulty).remove({ publicId: q.publicId });
  }
}
