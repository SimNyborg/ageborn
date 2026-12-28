/**
 * SK14 "Legibility is true" (queue item 58 change 6 and change 2's Result reasons;
 * `docs/design-history/item58-strategic-depth.md` section 4): does the match story tell the truth, and does the
 * Result's defeat reason name the measured cause?
 *
 *   npx tsx tools/matchStory.ts [--mirror 200] [--pairs 200] [--losses 200] [--seed 58014] [--workers n] [--out name]
 *   npx tsx tools/matchStory.ts --bench 6        (the recorder's cost per match and per tick, on and off)
 *
 * Three parts, all in Short War at L7 (the board's defaults):
 *
 * 1. **The story's leader.** Tier VII mirrors (paired seeds, the two bots' random streams swapped, as SK5) and the
 *    decisive scripted pair (the two-rule script `steady_ctrbank` against the plain `steady`, both seats). Each match
 *    is recorded by `src/app/matchStory.ts` exactly as the battle records it; the row is the share of decided matches
 *    whose turning-point leader won (target ≥ 75% of mirrors, ≥ 80% of decisive pairs). The longer army lead, the
 *    larger trade total (enemy troop value killed) and the larger bounty gold are reported beside it.
 * 2. **The blame oracle** (the lead's SK14 ruling, `docs/feedback/depth-stakes.md`): a counterfactual, tools only.
 *    For each of the first `--losses` decided mirrors, the loss is replayed on the same seed with the same bots:
 *    - with the Siege rope's crumble patched to 0 (when the rope took the loser at all): the rope is the measured
 *      cause when the loser then is not destroyed (it reaches the Final Bell, or wins);
 *    - with Last Stand's blast patched to nothing for both sides (when the winner's Last Stand killed any of the
 *      loser's troops): their Last Stand is the measured cause when the loser then is not destroyed. Both sides lose
 *      the blast, so the loser also loses its own: a conservative oracle (it can only under-credit the winner's).
 *    The bots always read the unpatched content, and their observation shows the rope's real numbers, so a replay is
 *    the same match up to the first crumble (or blast); the run checks that with state hashes once a second.
 *    The measured cause is the rope if its replay saves the loser, else their Last Stand if its replay does, else
 *    none (the Result falls back to today's tips). `src/app/defeatCause.ts` is right when it names the same; the
 *    row is its agreement over all losses (target ≥ 80%) and its recall on rope losses (target ≥ 90%), with the
 *    false positives, and a sweep of the rope threshold against the oracle.
 *
 * Everything is deterministic: the same flags print the same numbers. Reports go to `reports/match-story-*.{md,json}`.
 * The match story and the classifier are read-only observers here, as in the game: they never change a match.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import type { BotController, Command, CompiledContent, FormatId, MatchConfig, MatchOutcome, Observation, Side, SimEvent } from '../src/contracts';
import { createSim } from '../src/sim';
import { DEFEAT_ROPE_SHARE_BP, DefeatCauseTracker, defeatCause, type DefeatCause, type DefeatFacts } from '../src/app/defeatCause';
import { MatchStoryRecorder, type MatchStory } from '../src/app/matchStory';
import { HeadlessMatch } from './lib/driver';
import { BALANCED_GENERAL, matchTickCap, seatLabel, type SeatSpec } from './lib/jobs';
import { leadPart, leadOn } from './lib/lead';
import { loadBots, type BotFactory } from './lib/modules';
import { patchedGameContent } from './lib/patch';
import { baselinePlan, sideConfig, type Plan } from './lib/plans';
import { median, proportion, type Estimate } from './lib/stats';
import { createProxy, STRATEGIES } from './proxies';
import { markdownTable, REPORTS_DIR } from './report';

// ---------------------------------------------------------------------------------------------
// Jobs.

/**
 * `none`: the match as it is; `rope`: the Siege rope's crumble at 0 (the bots still see the real rope's numbers);
 * `ropeBlind`: the same, with the bots seeing the rope off (the oracle's own stability check); `lastStand`: Last
 * Stand's blast at nothing.
 */
export type Counterfactual = 'none' | 'rope' | 'ropeBlind' | 'lastStand';

export interface StoryJob {
  id: number;
  /** `mirror` (tier VII), `pair` (the decisive scripted pair) or `cf` (a replayed loss). */
  tag: 'mirror' | 'pair' | 'cf';
  seed: number;
  format: FormatId;
  level: number;
  seats: [SeatSpec, SeatSpec];
  /** The side the row's script plays (the pair), or null. */
  subject: Side | null;
  cf: Counterfactual;
  /** A replay's original job id. */
  of?: number;
  /**
   * A rope replay of the ensemble (1-4): from `jitterFrom` (the original's first crumble) one bot's commands land 1 or
   * 2 ticks late (1: side 0 +1, 2: side 1 +1, 3: side 0 +2, 4: side 1 +2), so the replay is the same match up to the
   * crumble and then a slightly different one. Absent or 0: the plain replay.
   */
  jitter?: number;
  jitterFrom?: number;
}

export interface StoryResult {
  id: number;
  tag: StoryJob['tag'];
  seed: number;
  subject: Side | null;
  cf: Counterfactual;
  of: number | null;
  jitter: number;
  outcome: MatchOutcome | null;
  ticks: number;
  story: MatchStory | null;
  /** Each side's defeat facts (`defeatCause.ts`). */
  facts: [DefeatFacts, DefeatFacts];
  /** The first tick the rope took each side, and the side's base HP (bp) just before it. */
  ropeAt: [number | null, number | null];
  hpAtRopeBp: [number | null, number | null];
  /** The first tick each side's troops died to the enemy's Last Stand. */
  lastStandKillAt: [number | null, number | null];
  /** The first crumble and the first Last Stand blast of either side (a replay may differ only from there). */
  firstCrumble: number | null;
  firstBlast: number | null;
  /** Each side's defeat facts when the rope first took it (null if it never did): the damage after it splits from them. */
  factsAtRope: [DefeatFacts | null, DefeatFacts | null];
  /** `sim.hash()` once a second (the replays' prefix check). */
  hashes: number[];
  ms: number;
  error?: string;
}

const proxySeat = (p: 'steady_ctrbank' | 'steady'): SeatSpec => ({ kind: 'proxy', proxy: p });
const botSeat = (tier: number, seedSide?: Side): SeatSpec => ({ kind: 'bot', generalId: BALANCED_GENERAL, tier, ...(seedSide !== undefined ? { seedSide } : {}) });

export interface Sk14Options {
  mirror: number;
  pairs: number;
  losses: number;
  seed: number;
  format: FormatId;
  level: number;
}

export const SK14_DEFAULTS: Sk14Options = { mirror: 200, pairs: 200, losses: 200, seed: 58_014, format: 'short', level: 7 };

/** Part 1's jobs: tier VII mirrors (two per seed, streams swapped) and the decisive pair (two per seed, seats swapped). */
export function storyJobs(o: Sk14Options): StoryJob[] {
  const jobs: StoryJob[] = [];
  const add = (j: Omit<StoryJob, 'id'>): void => {
    jobs.push({ id: jobs.length, ...j });
  };
  const base = { format: o.format, level: o.level, cf: 'none' as const };
  for (let i = 0; i < Math.ceil(o.mirror / 2); i += 1) {
    add({ ...base, tag: 'mirror', seed: o.seed + i, seats: [botSeat(7), botSeat(7)], subject: null });
    add({ ...base, tag: 'mirror', seed: o.seed + i, seats: [botSeat(7, 1), botSeat(7, 0)], subject: null });
  }
  for (let i = 0; i < Math.ceil(o.pairs / 2); i += 1) {
    add({ ...base, tag: 'pair', seed: o.seed + 10_000 + i, seats: [proxySeat('steady_ctrbank'), proxySeat('steady')], subject: 0 });
    add({ ...base, tag: 'pair', seed: o.seed + 10_000 + i, seats: [proxySeat('steady'), proxySeat('steady_ctrbank')], subject: 1 });
  }
  return jobs;
}

/** The rope replays of the ensemble beside the plain one (five replays a rope loss). */
export const ROPE_JITTERS = 4;

/** The loser of a decided match, or null. */
export function loserOf(r: Pick<StoryResult, 'outcome'>): Side | null {
  const w = r.outcome?.winner;
  return w === null || w === undefined ? null : ((1 - w) as Side);
}

/** Part 2's jobs: for each of the first `losses` decided mirrors, the replays its loss needs (none when neither applies). */
export function counterfactualJobs(results: readonly StoryResult[], jobs: readonly StoryJob[], losses: number, firstId: number, tag: 'mirror' | 'pair' = 'mirror'): { picked: StoryResult[]; jobs: StoryJob[] } {
  const picked = results.filter((r) => r.tag === tag && r.error === undefined && loserOf(r) !== null).slice(0, losses);
  const out: StoryJob[] = [];
  const byId = new Map(jobs.map((j) => [j.id, j]));
  for (const r of picked) {
    const j = byId.get(r.id);
    const l = loserOf(r);
    if (!j || l === null) continue;
    if (r.ropeAt[l] !== null) {
      out.push({ ...j, id: firstId + out.length, tag: 'cf', cf: 'rope', of: r.id });
      for (let k = 1; k <= ROPE_JITTERS; k += 1) out.push({ ...j, id: firstId + out.length, tag: 'cf', cf: 'rope', of: r.id, jitter: k, jitterFrom: r.firstCrumble ?? 0 });
    }
    if (r.ropeAt[l] !== null) out.push({ ...j, id: firstId + out.length, tag: 'cf', cf: 'ropeBlind', of: r.id });
    if (r.lastStandKillAt[l] !== null) out.push({ ...j, id: firstId + out.length, tag: 'cf', cf: 'lastStand', of: r.id });
  }
  return { picked, jobs: out };
}

// ---------------------------------------------------------------------------------------------
// Content for the replays.

const cfContent = new WeakMap<CompiledContent, Partial<Record<Counterfactual, CompiledContent>>>();

/** The content with the Siege rope's crumble at 0 in every format (Siege's base damage and the Final Bell stay). */
export function ropeOffContent(c: CompiledContent): CompiledContent {
  const formats = Object.fromEntries(
    Object.entries(c.formats).map(([id, f]) => [id, f.escalation ? { ...f, escalation: f.escalation.map((s) => ({ ...s, crumbleBpPerSec: 0 })) } : f]),
  ) as CompiledContent['formats'];
  return Object.freeze({ ...c, formats, hash: `${c.hash}+ropeOff` });
}

/** The content with Last Stand's blast at nothing (no damage, no knockback) for both sides; the horn still arms and fires. */
export function lastStandOffContent(c: CompiledContent): CompiledContent {
  const economy = { ...c.economy, lastStand: { ...c.economy.lastStand, damagePerP: 0, knockback: 0 } };
  return Object.freeze({ ...c, economy, hash: `${c.hash}+lastStandOff` });
}

export function counterfactualContent(c: CompiledContent, cf: Counterfactual): CompiledContent {
  if (cf === 'none') return c;
  const hit = cfContent.get(c) ?? {};
  const made = hit[cf] ?? (cf === 'rope' || cf === 'ropeBlind' ? ropeOffContent(c) : lastStandOffContent(c));
  hit[cf] = made;
  cfContent.set(c, hit);
  return made;
}

/**
 * A bot that sees the unpatched rope: its observation's Siege steps carry the real content's crumble rates, so its
 * plan before Siege (it stages forward 30 s before a rope, A2.10.2) is the same as in the original match.
 */
function withRealRope(inner: BotController, real: CompiledContent, format: FormatId): BotController {
  const steps = real.formats[format]?.escalation ?? [];
  return {
    snapshotDelayTicks: inner.snapshotDelayTicks,
    onTick: (o: Observation) => {
      if (!o.escalation) return inner.onTick(o);
      const esc = { ...o.escalation, steps: o.escalation.steps.map((s, i) => ({ ...s, crumbleBpPerSec: steps[i]?.crumbleBpPerSec ?? s.crumbleBpPerSec })) };
      return inner.onTick({ ...o, escalation: esc });
    },
  };
}

/** A controller whose commands from `fromTick` on land `delay` ticks late (the rope ensemble's small change). */
function delayedFrom(inner: BotController, fromTick: number, delay: number): BotController {
  const pending: { at: number; cmds: Command[] }[] = [];
  let calls = 0;
  return {
    snapshotDelayTicks: inner.snapshotDelayTicks,
    onTick: (o: Observation) => {
      // the driver calls once a tick, before stepping to tick `calls`
      calls += 1;
      const cmds = inner.onTick(o);
      if (calls < fromTick) return cmds;
      pending.push({ at: calls + delay, cmds: [...cmds] });
      const out: Command[] = [];
      while (pending.length > 0 && (pending[0] as { at: number }).at <= calls) out.push(...(pending.shift() as { cmds: Command[] }).cmds);
      return out;
    },
  };
}

function seatController(bots: BotFactory, content: CompiledContent, job: StoryJob, side: Side): BotController {
  const s = job.seats[side];
  if (s.kind === 'proxy') return createProxy(s.proxy, content, side, job.seed, job.format, null);
  return bots.create(content, { generalId: s.generalId, tier: s.tier, side, seed: job.seed, format: job.format, ...(s.seedSide !== undefined ? { seedSide: s.seedSide } : {}) });
}

const planOf = (content: CompiledContent, s: SeatSpec): Plan => (s.kind === 'proxy' ? STRATEGIES[s.proxy].plan(content) : baselinePlan(content));

// ---------------------------------------------------------------------------------------------
// One match.

const NO_FACTS: DefeatFacts = { baseDamageBp: 0, ropeDamageBp: 0, lastStandKills: 0, lastStandAtMs: null };

function timed<T>(acc: { ms: number } | undefined, f: () => T): T {
  if (!acc) return f();
  const t0 = performance.now();
  const v = f();
  acc.ms += performance.now() - t0;
  return v;
}

/** Plays one job with the story recorder and the defeat-cause trackers watching (`base`: the run's content). */
export function playStoryJob(job: StoryJob, bots: BotFactory, base: CompiledContent, o: { story?: boolean; timeStory?: { ms: number } } = {}): StoryResult {
  const started = performance.now();
  const content = counterfactualContent(base, job.cf);
  const cfg: MatchConfig = {
    seed: job.seed,
    format: job.format,
    content,
    sides: [
      sideConfig(content, planOf(base, job.seats[0]), { level: job.level, label: seatLabel(job.seats[0]), isBot: job.seats[0].kind === 'bot' }),
      sideConfig(content, planOf(base, job.seats[1]), { level: job.level, label: seatLabel(job.seats[1]), isBot: job.seats[1].kind === 'bot' }),
    ],
    ...leadPart(leadOn()),
  };
  const sim = createSim(cfg);
  // the bots and scripts always read the run's own content (a replay changes the sim, not what they know)
  const ctrl = (side: Side): BotController => {
    const c = seatController(bots, base, job, side);
    const real = job.cf === 'rope' ? withRealRope(c, base, job.format) : c;
    const k = job.jitter ?? 0;
    return k > 0 && side === (k % 2 === 1 ? 0 : 1) ? delayedFrom(real, job.jitterFrom ?? 0, k <= 2 ? 1 : 2) : real;
  };
  const match = new HeadlessMatch(sim, [
    { side: 0, controller: ctrl(0) },
    { side: 1, controller: ctrl(1) },
  ]);
  const story = o.story === false ? null : new MatchStoryRecorder(content, 0);
  const trackers = [new DefeatCauseTracker(0), new DefeatCauseTracker(1)] as const;
  const ropeAt: [number | null, number | null] = [null, null];
  const hpAtRopeBp: [number | null, number | null] = [null, null];
  const lastHpBp: [number, number] = [10_000, 10_000];
  const beforeHit: [number, number] = [10_000, 10_000];
  const lsAt: [number | null, number | null] = [null, null];
  const hashes: number[] = [];
  let firstCrumble: number | null = null;
  let firstBlast: number | null = null;
  const factsAtRope: [DefeatFacts | null, DefeatFacts | null] = [null, null];
  const outcome = match.run({
    maxTicks: matchTickCap(content, job.format),
    onEvents: (events: readonly SimEvent[]) => {
      if (story && o.timeStory) {
        const t0 = performance.now();
        story.update(events, sim);
        o.timeStory.ms += performance.now() - t0;
      } else story?.update(events, sim);
      for (const t of trackers) t.update(events);
      const tick = sim.state.tick;
      for (const e of events) {
        if (e.e === 'baseDamaged') {
          // the rope's own hit is emitted just before its `crumbled`: keep the HP from before each hit
          beforeHit[e.side] = lastHpBp[e.side];
          lastHpBp[e.side] = e.maxHp > 0 ? Math.trunc((e.hp * 10_000) / e.maxHp) : 0;
        } else if (e.e === 'crumbled' && ropeAt[e.side] === null) {
          ropeAt[e.side] = tick;
          hpAtRopeBp[e.side] = beforeHit[e.side];
          factsAtRope[e.side] = trackers[e.side].facts();
          firstCrumble ??= tick;
        } else if (e.e === 'lastStandFire') {
          firstBlast ??= tick;
        } else if (e.e === 'died' && e.killerKind === 'lastStand' && lsAt[e.side] === null) lsAt[e.side] = tick;
      }
      if (tick % 20 === 0) hashes.push(sim.hash());
    },
  });
  return {
    id: job.id,
    tag: job.tag,
    seed: job.seed,
    subject: job.subject,
    cf: job.cf,
    of: job.of ?? null,
    jitter: job.jitter ?? 0,
    outcome,
    ticks: sim.state.tick,
    story: story ? timed(o.timeStory, () => (story as MatchStoryRecorder).finish(outcome)) : null,
    facts: [trackers[0].facts(), trackers[1].facts()],
    ropeAt,
    hpAtRopeBp,
    lastStandKillAt: lsAt,
    firstCrumble,
    firstBlast,
    factsAtRope,
    hashes,
    ms: performance.now() - started,
  };
}

function playSafely(job: StoryJob, bots: BotFactory, base: CompiledContent): StoryResult {
  const started = performance.now();
  try {
    return playStoryJob(job, bots, base);
  } catch (e) {
    return {
      id: job.id,
      tag: job.tag,
      seed: job.seed,
      subject: job.subject,
      cf: job.cf,
      of: job.of ?? null,
      jitter: job.jitter ?? 0,
      outcome: null,
      ticks: 0,
      story: null,
      facts: [NO_FACTS, NO_FACTS],
      ropeAt: [null, null],
      hpAtRopeBp: [null, null],
      lastStandKillAt: [null, null],
      firstCrumble: null,
      firstBlast: null,
      factsAtRope: [null, null],
      hashes: [],
      ms: performance.now() - started,
      error: e instanceof Error ? (e.stack ?? e.message) : String(e),
    };
  }
}

// ---------------------------------------------------------------------------------------------
// Workers (this file is its own worker entry, through `lib/worker-boot.mjs`).

async function runStoryJobs(jobs: readonly StoryJob[], workers: number, label: string): Promise<StoryResult[]> {
  if (jobs.length === 0) return [];
  const out: (StoryResult | undefined)[] = new Array<StoryResult | undefined>(jobs.length);
  const index = new Map(jobs.map((j, i) => [j.id, i]));
  let done = 0;
  const started = Date.now();
  const progress = (): void => {
    done += 1;
    if (done % 20 === 0 || done === jobs.length) process.stderr.write(`\r${label}: ${done}/${jobs.length} ${((Date.now() - started) / 1000).toFixed(0)} s   ${done === jobs.length ? '\n' : ''}`);
  };
  if (workers <= 1) {
    const bots = await loadBots();
    const base = patchedGameContent();
    for (const j of jobs) {
      out[index.get(j.id) as number] = playSafely(j, bots, base);
      progress();
    }
    return out as StoryResult[];
  }
  const boot = new URL('./lib/worker-boot.mjs', import.meta.url);
  const entry = import.meta.url;
  let next = 0;
  const pool: Worker[] = [];
  try {
    await new Promise<void>((resolve, reject) => {
      let live = Math.min(workers, jobs.length);
      const feed = (w: Worker): void => {
        if (next >= jobs.length) {
          live -= 1;
          void w.terminate();
          if (live === 0) resolve();
          return;
        }
        w.postMessage(jobs[next]);
        next += 1;
      };
      for (let i = 0; i < Math.min(workers, jobs.length); i += 1) {
        const w = new Worker(boot, { workerData: { entry, storyWorker: true } });
        pool.push(w);
        w.on('message', (m: { type: 'ready' } | { type: 'result'; result: StoryResult } | { type: 'error'; error: string }) => {
          if (m.type === 'ready') feed(w);
          else if (m.type === 'result') {
            out[index.get(m.result.id) as number] = m.result;
            progress();
            feed(w);
          } else reject(new Error(m.error));
        });
        w.on('error', reject);
      }
    });
  } finally {
    await Promise.all(pool.map((w) => w.terminate()));
  }
  if (out.some((r) => r === undefined)) throw new Error('matchStory: a job returned no result');
  return out as StoryResult[];
}

async function workerMain(): Promise<void> {
  const port = parentPort;
  if (!port) return;
  const bots = await loadBots();
  const base = patchedGameContent();
  port.on('message', (job: StoryJob) => port.postMessage({ type: 'result', result: playSafely(job, bots, base) }));
  port.postMessage({ type: 'ready' });
}

// ---------------------------------------------------------------------------------------------
// Reducers.

export interface LeaderRow {
  matches: number;
  decided: number;
  /** The turning point's leader won. */
  turningPoint: Estimate;
  /** Of those, turning points taken by an army-lead change (the rest fall back to the base lead). */
  byArmyPct: number;
  /** The side with the longer army lead won (ties left out). */
  longerLead: Estimate;
  /** The side that killed more enemy troop value won (ties left out). */
  trade: Estimate;
  /** The side with more bounty gold won (ties left out). */
  bounty: Estimate;
  /** The turning point's moment kinds. */
  moments: Record<string, number>;
  /** Median time from the turning point to the decisive base lead (s), and to the end (s). */
  toDecisiveSec: number;
  toEndSec: number;
}

export function leaderRow(rs: readonly StoryResult[]): LeaderRow {
  let decided = 0;
  let tpWin = 0;
  let byArmy = 0;
  let leadN = 0;
  let leadWin = 0;
  let tradeN = 0;
  let tradeWin = 0;
  let bountyN = 0;
  let bountyWin = 0;
  const moments: Record<string, number> = {};
  const toDec: number[] = [];
  const toEnd: number[] = [];
  for (const r of rs) {
    const s = r.story;
    const w = r.outcome?.winner;
    if (!s || w === null || w === undefined) continue;
    decided += 1;
    const tp = s.turningPoint;
    if (tp) {
      if (tp.leader === w) tpWin += 1;
      if (tp.by === 'army') byArmy += 1;
      moments[tp.moment.kind] = (moments[tp.moment.kind] ?? 0) + 1;
      toDec.push((tp.decisiveMs - tp.atMs) / 1000);
      toEnd.push((s.durationMs - tp.atMs) / 1000);
    }
    const cmp = (a: number, b: number, win: () => void, n: () => void): void => {
      if (a === b) return;
      n();
      if ((a > b ? 0 : 1) === w) win();
    };
    cmp(s.armyLeadMs[0], s.armyLeadMs[1], () => (leadWin += 1), () => (leadN += 1));
    cmp(s.killValue[0], s.killValue[1], () => (tradeWin += 1), () => (tradeN += 1));
    cmp(s.tradeGold[0], s.tradeGold[1], () => (bountyWin += 1), () => (bountyN += 1));
  }
  return {
    matches: rs.length,
    decided,
    turningPoint: proportion(tpWin, decided),
    byArmyPct: decided ? (byArmy * 100) / decided : Number.NaN,
    longerLead: proportion(leadWin, leadN),
    trade: proportion(tradeWin, tradeN),
    bounty: proportion(bountyWin, bountyN),
    moments,
    toDecisiveSec: median(toDec),
    toEndSec: median(toEnd),
  };
}

export type OracleCause = 'rope' | 'lastStand' | 'none';

/** One replayed loss: what the classifier said and what the replays measured. */
export interface LossCase {
  id: number;
  seed: number;
  loser: Side;
  facts: DefeatFacts;
  said: DefeatCause | null;
  /** null: the replay was not needed (the rope never took the loser, or their Last Stand killed none). */
  ropeSaves: boolean | null;
  lastStandSaves: boolean | null;
  measured: OracleCause;
  /** The rope ensemble: of the five rope replays (the plain one and four jittered), how many the loser survived; null when not replayed. */
  ropeVotes: number | null;
  ropeReplays: number;
  /** The measured cause with the ensemble's majority in place of the single rope replay. */
  measuredMajority: OracleCause;
  /** The rope's share of the HP the loser had left when it began (bp). */
  ropeShareOfLeftBp: number | null;
  /**
   * Without the rope, would the loser's base have lasted to the Final Bell at the rate the troops hurt it after the rope
   * began? The HP left at the rope's start over the troops' (not the rope's) damage after it, scaled from the time the
   * base lasted to the time to the Bell (bp: 10,000 = just lasts; null when the rope never took the loser).
   */
  projectedLastBp: number | null;
  /** The same replay with the bots seeing the rope off (the oracle's stability check); null when not replayed. */
  ropeBlindSaves: boolean | null;
  /** When the rope replay ended (ticks), null when not replayed. */
  ropeReplayEndTick: number | null;
  /** When the rope first took the loser and when the match ended (ticks; null: never). */
  ropeAtTick: number | null;
  endTick: number;
  /** The loser's army value minus the winner's at the rope's start (whole gold, from the match story), and the base gap then (bp, loser minus winner). */
  armyAtRope: number | null;
  baseGapAtRope: number | null;
  /** The replay was the same match up to the first crumble or blast (state hashes once a second). */
  ropePrefixSame: boolean | null;
  lastStandPrefixSame: boolean | null;
}

/** The loser survives a replay when it is not destroyed (it reaches the Final Bell, or wins). */
export function survives(r: Pick<StoryResult, 'outcome'>, loser: Side): boolean {
  const o = r.outcome;
  if (!o) return true;
  return !((o.reason === 'baseDestroyed' || o.reason === 'bothDestroyed') && o.baseHpBp[loser] <= 0);
}

/** The replay played the same as the original up to `tick` (every once-a-second hash before it matches). */
export function samePrefix(a: readonly number[], b: readonly number[], tick: number): boolean {
  const n = Math.min(Math.floor((tick - 1) / 20), a.length, b.length);
  for (let i = 0; i < n; i += 1) if (a[i] !== b[i]) return false;
  return n > 0 || tick <= 20;
}

/** `LossCase.projectedLastBp` for one loss (`bellTick`: the format's Final Bell). */
export function projectedLast(r: Pick<StoryResult, 'ropeAt' | 'hpAtRopeBp' | 'factsAtRope' | 'facts' | 'outcome' | 'ticks'>, loser: Side, bellTick: number | null): number | null {
  const at = r.ropeAt[loser];
  const left = r.hpAtRopeBp[loser];
  const f0 = r.factsAtRope[loser];
  if (at === null || left === null || f0 === null || bellTick === null) return null;
  const f = r.facts[loser];
  // the rope's first hit is already in the snapshot: count the troops' damage from there on
  const troops = Math.max(0, f.baseDamageBp - f0.baseDamageBp - (f.ropeDamageBp - f0.ropeDamageBp));
  const end = r.outcome?.tick ?? r.ticks;
  const lasted = Math.max(1, end - at);
  const toBell = Math.max(1, bellTick - at);
  if (troops === 0) return 1_000_000;
  // HP left ÷ (troop damage per tick × ticks to the Bell)
  return Math.trunc((left * lasted * 10_000) / (troops * toBell));
}

/** The story's two lines at the rope's start, from the loser's side (null when the rope never took it). */
function atRope(r: Pick<StoryResult, 'story' | 'ropeAt'>, loser: Side): { armyAtRope: number | null; baseGapAtRope: number | null } {
  const at = r.ropeAt[loser];
  const s = r.story;
  if (at === null || !s) return { armyAtRope: null, baseGapAtRope: null };
  const i = Math.min(s.armyLead.length - 1, Math.max(0, Math.floor(at / 20) - 1));
  const sign = loser === 0 ? 1 : -1;
  return { armyAtRope: sign * (s.armyLead[i] ?? 0), baseGapAtRope: sign * (s.baseGap[i] ?? 0) };
}

export function lossCases(picked: readonly StoryResult[], replays: readonly StoryResult[], bellTick: number | null = null): LossCase[] {
  const rope = new Map<number, StoryResult>();
  const blind = new Map<number, StoryResult>();
  const ls = new Map<number, StoryResult>();
  const ensemble = new Map<number, StoryResult[]>();
  for (const r of replays) {
    if (r.of === null || r.error !== undefined) continue;
    if (r.cf === 'rope') {
      const list = ensemble.get(r.of) ?? [];
      list.push(r);
      ensemble.set(r.of, list);
      if (r.jitter > 0) continue;
    }
    (r.cf === 'rope' ? rope : r.cf === 'ropeBlind' ? blind : ls).set(r.of, r);
  }
  const out: LossCase[] = [];
  for (const r of picked) {
    const l = loserOf(r);
    if (l === null) continue;
    const rr = rope.get(r.id);
    const br = blind.get(r.id);
    const lr = ls.get(r.id);
    const ropeSaves = rr ? survives(rr, l) : null;
    const lastStandSaves = lr ? survives(lr, l) : null;
    const measured: OracleCause = ropeSaves ? 'rope' : lastStandSaves ? 'lastStand' : 'none';
    const ens = ensemble.get(r.id) ?? [];
    const votes = ens.length > 0 ? ens.filter((x) => survives(x, l)).length : null;
    const majority = votes !== null && votes * 2 > ens.length;
    const measuredMajority: OracleCause = majority ? 'rope' : lastStandSaves ? 'lastStand' : 'none';
    const f = r.facts[l];
    const left = r.hpAtRopeBp[l];
    out.push({
      id: r.id,
      seed: r.seed,
      loser: l,
      facts: f,
      said: defeatCause(f),
      ropeSaves,
      lastStandSaves,
      measured,
      ropeVotes: votes,
      ropeReplays: ens.length,
      measuredMajority,
      ropeShareOfLeftBp: left !== null && left > 0 ? Math.trunc((Math.min(f.ropeDamageBp, left) * 10_000) / left) : null,
      projectedLastBp: projectedLast(r, l, bellTick),
      ropeBlindSaves: br ? survives(br, l) : null,
      ropeReplayEndTick: rr ? (rr.outcome?.tick ?? rr.ticks) : null,
      ropeAtTick: r.ropeAt[l],
      endTick: r.outcome?.tick ?? r.ticks,
      ...atRope(r, l),
      ropePrefixSame: rr && r.firstCrumble !== null ? samePrefix(r.hashes, rr.hashes, r.firstCrumble) : null,
      lastStandPrefixSame: lr && r.firstBlast !== null ? samePrefix(r.hashes, lr.hashes, r.firstBlast) : null,
    });
  }
  return out;
}

export interface OracleRow {
  losses: number;
  /** The classifier named the measured cause (none = none). */
  agreement: Estimate;
  /** Of the losses the rope caused, the classifier named the rope. */
  ropeRecall: Estimate;
  /** The classifier named the rope where the replay found it was not the cause. */
  ropeFalsePositives: number;
  lastStandRecall: Estimate;
  lastStandFalsePositives: number;
  /** said × measured counts. */
  confusion: Record<string, number>;
  /** Replays whose prefix matched the original. */
  prefixSame: Estimate;
  /** The two rope replays (bots aware of the real rope, and not) agree on whether the loser survives. */
  oracleStable: Estimate;
  /** The rope ensemble's five replays all agree (all survive or none does). */
  ensembleUnanimous: Estimate;
}

const saidKind = (c: DefeatCause | null): OracleCause => c?.kind ?? 'none';

export function oracleRow(cases: readonly LossCase[], said: (c: LossCase) => OracleCause = (c) => saidKind(c.said), measuredOf: (c: LossCase) => OracleCause = (c) => c.measured): OracleRow {
  let agree = 0;
  let ropeN = 0;
  let ropeHit = 0;
  let ropeFp = 0;
  let lsN = 0;
  let lsHit = 0;
  let lsFp = 0;
  let pre = 0;
  let preN = 0;
  let stable = 0;
  let stableN = 0;
  const confusion: Record<string, number> = {};
  let unanimous = 0;
  let ensN = 0;
  for (const c of cases) {
    const s = said(c);
    const m = measuredOf(c);
    if (s === m) agree += 1;
    if (m === 'rope') {
      ropeN += 1;
      if (s === 'rope') ropeHit += 1;
    } else if (s === 'rope') ropeFp += 1;
    if (m === 'lastStand') {
      lsN += 1;
      if (s === 'lastStand') lsHit += 1;
    } else if (s === 'lastStand') lsFp += 1;
    const k = `${s}→${m}`;
    if (c.ropeVotes !== null && c.ropeVotes !== undefined && c.ropeReplays > 0) {
      ensN += 1;
      if (c.ropeVotes === 0 || c.ropeVotes === c.ropeReplays) unanimous += 1;
    }
    confusion[k] = (confusion[k] ?? 0) + 1;
    if (c.ropeSaves !== null && c.ropeBlindSaves !== null && c.ropeBlindSaves !== undefined) {
      stableN += 1;
      if (c.ropeSaves === c.ropeBlindSaves) stable += 1;
    }
    for (const p of [c.ropePrefixSame, c.lastStandPrefixSame]) {
      if (p === null) continue;
      preN += 1;
      if (p) pre += 1;
    }
  }
  return {
    losses: cases.length,
    agreement: proportion(agree, cases.length),
    ropeRecall: proportion(ropeHit, ropeN),
    ropeFalsePositives: ropeFp,
    lastStandRecall: proportion(lsHit, lsN),
    lastStandFalsePositives: lsFp,
    confusion,
    prefixSame: proportion(pre, preN),
    oracleStable: proportion(stable, stableN),
    ensembleUnanimous: proportion(unanimous, ensN),
  };
}

/** The classifier with another rope rule (the first rule that applies wins, as `defeatCause`). */
export function classifyWith(c: LossCase, rope: (c: LossCase) => boolean): OracleCause {
  if (rope(c)) return 'rope';
  const said = c.said?.kind === 'rope' ? defeatCause({ ...c.facts, ropeDamageBp: 0 }) : c.said;
  return said?.kind === 'lastStand' ? 'lastStand' : 'none';
}

const shareOfDamage = (c: LossCase): number => (c.facts.baseDamageBp > 0 ? Math.trunc((Math.min(c.facts.ropeDamageBp, c.facts.baseDamageBp) * 10_000) / c.facts.baseDamageBp) : 0);

/** The rope threshold swept against the oracle: the design's rule (share of all base damage) and the share of the HP left at the rope's start. */
export function ropeSweep(cases: readonly LossCase[], measuredOf: (c: LossCase) => OracleCause = (c) => c.measured): { rule: string; thresholdPct: number; row: OracleRow }[] {
  const out: { rule: string; thresholdPct: number; row: OracleRow }[] = [];
  for (let pct = 10; pct <= 90; pct += 5) {
    out.push({ rule: 'damage', thresholdPct: pct, row: oracleRow(cases, (c) => classifyWith(c, (x) => x.facts.ropeDamageBp > 0 && shareOfDamage(x) >= pct * 100), measuredOf) });
    out.push({ rule: 'left', thresholdPct: pct, row: oracleRow(cases, (c) => classifyWith(c, (x) => (x.ropeShareOfLeftBp ?? 0) >= pct * 100), measuredOf) });
  }
  // the projection: the HP left at the rope's start is at least k% of the troops' damage projected to the Bell
  for (const pctK of [50, 75, 100, 125, 150, 200]) {
    out.push({ rule: 'projected', thresholdPct: pctK, row: oracleRow(cases, (c) => classifyWith(c, (x) => x.projectedLastBp !== null && x.projectedLastBp >= pctK * 100), measuredOf) });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// The run.

const RULE_NAMES: Record<string, string> = {
  damage: 'share of all base damage',
  left: 'share of HP left at the rope',
  projected: "HP left at the rope ≥ threshold × the troops' damage projected to the Bell",
};

export const SK14_TARGETS = { mirror: 75, pair: 80, agreement: 80, rope: 90 } as const;

const pct = (e: Estimate): string => (Number.isFinite(e.value) ? `${e.value.toFixed(1)}% [${e.lo.toFixed(1)}, ${e.hi.toFixed(1)}] (n = ${e.n})` : '-');
const verdict = (e: Estimate, target: number): string => (!Number.isFinite(e.value) ? 'n/a' : e.value >= target ? 'pass' : 'fail');

export function sk14Markdown(o: Sk14Options, mirror: LeaderRow, pair: LeaderRow, oracle: OracleRow, sweep: ReturnType<typeof ropeSweep>, cases: readonly LossCase[], seconds: number, pairOracle: OracleRow | null = null, majority: OracleRow | null = null, majoritySweep: ReturnType<typeof ropeSweep> = []): string {
  const lines: string[] = [];
  lines.push(`# SK14: legibility is true (match story and defeat reasons)`, '');
  lines.push(`Short War at L${o.level}, seed ${o.seed}; ${o.mirror} tier VII mirrors, ${o.pairs} decisive pair matches, ${o.losses} replayed losses; ${seconds.toFixed(0)} s.`, '');
  lines.push('## The story leader', '');
  lines.push(
    markdownTable(
      ['Row', 'Turning-point leader wins', 'Target', 'Verdict', 'Longer army lead wins', 'More troop value killed wins', 'More bounty gold wins', 'By army lead', 'TP to decisive / to end (median s)'],
      [
        ['Tier VII mirror', pct(mirror.turningPoint), `≥ ${SK14_TARGETS.mirror}%`, verdict(mirror.turningPoint, SK14_TARGETS.mirror), pct(mirror.longerLead), pct(mirror.trade), pct(mirror.bounty), `${mirror.byArmyPct.toFixed(0)}%`, `${mirror.toDecisiveSec.toFixed(0)} / ${mirror.toEndSec.toFixed(0)}`],
        ['Decisive pair (steady_ctrbank vs steady)', pct(pair.turningPoint), `≥ ${SK14_TARGETS.pair}%`, verdict(pair.turningPoint, SK14_TARGETS.pair), pct(pair.longerLead), pct(pair.trade), pct(pair.bounty), `${pair.byArmyPct.toFixed(0)}%`, `${pair.toDecisiveSec.toFixed(0)} / ${pair.toEndSec.toFixed(0)}`],
      ],
    ),
    '',
  );
  lines.push(`Moments (mirror): ${JSON.stringify(mirror.moments)}; (pair): ${JSON.stringify(pair.moments)}`, '');
  lines.push('## The blame oracle (counterfactual replays)', '');
  lines.push(
    markdownTable(
      ['Row', 'Value', 'Target', 'Verdict'],
      [
        ['Classifier names the measured cause', pct(oracle.agreement), `≥ ${SK14_TARGETS.agreement}%`, verdict(oracle.agreement, SK14_TARGETS.agreement)],
        ['Rope losses named the rope (recall)', pct(oracle.ropeRecall), `≥ ${SK14_TARGETS.rope}%`, verdict(oracle.ropeRecall, SK14_TARGETS.rope)],
        ['Rope named where the replay found another cause (false positives)', String(oracle.ropeFalsePositives), 'reported', 'info'],
        ['Their Last Stand losses named it (recall)', pct(oracle.lastStandRecall), 'reported', 'info'],
        ['Last Stand named where the replay found another cause', String(oracle.lastStandFalsePositives), 'reported', 'info'],
        ['Replays identical to the original up to the first crumble or blast', pct(oracle.prefixSame), '100%', verdict(oracle.prefixSame, 100)],
        ["The oracle's stability: the rope replay with the bots seeing the real rope and with them seeing none agree", pct(oracle.oracleStable), 'reported', 'info'],
        ["The oracle's stability: the rope ensemble's five replays all agree", pct(oracle.ensembleUnanimous), 'reported', 'info'],
      ],
    ),
    '',
  );
  lines.push(`Said → measured: ${JSON.stringify(oracle.confusion)}`, '');
  if (majority) {
    lines.push('With the ensemble\'s majority (3 of 5 rope replays) as the oracle, reported beside the ruling\'s single replay:', '');
    lines.push(
      markdownTable(
        ['Row', 'Value', 'Target', 'Verdict'],
        [
          ['Classifier names the measured cause (majority)', pct(majority.agreement), `≥ ${SK14_TARGETS.agreement}%`, verdict(majority.agreement, SK14_TARGETS.agreement)],
          ['Rope losses named the rope (majority)', pct(majority.ropeRecall), `≥ ${SK14_TARGETS.rope}%`, verdict(majority.ropeRecall, SK14_TARGETS.rope)],
          ['Rope false positives (majority)', String(majority.ropeFalsePositives), 'reported', 'info'],
        ],
      ),
      '',
    );
    lines.push(`Said → measured (majority): ${JSON.stringify(majority.confusion)}`, '');
  }
  if (pairOracle) {
    lines.push(
      `Reported beside it, the decisive pair's losses (${pairOracle.losses}, scripts, not the gate): agreement ${pct(pairOracle.agreement)}, rope recall ${pct(pairOracle.ropeRecall)}, rope false positives ${pairOracle.ropeFalsePositives}, prefix same ${pct(pairOracle.prefixSame)}; said → measured ${JSON.stringify(pairOracle.confusion)}.`,
      '',
    );
  }
  lines.push(`Today's rope threshold: ${DEFEAT_ROPE_SHARE_BP / 100}% of all base damage.`, '');
  lines.push('### Rope threshold sweep', '');
  lines.push(
    markdownTable(
      ['Rule', 'Threshold', 'Agreement', 'Rope recall', 'Rope false positives', 'Majority oracle: agreement / recall / false positives'],
      sweep.map((s, i) => {
        const m = majoritySweep[i]?.row;
        return [RULE_NAMES[s.rule] ?? s.rule, `${s.thresholdPct}%`, `${s.row.agreement.value.toFixed(1)}%`, `${s.row.ropeRecall.value.toFixed(1)}%`, String(s.row.ropeFalsePositives), m ? `${m.agreement.value.toFixed(1)}% / ${m.ropeRecall.value.toFixed(1)}% / ${m.ropeFalsePositives}` : '-'];
      }),
    ),
    '',
  );
  const ropeCases = cases.filter((c) => c.measured === 'rope' || c.said?.kind === 'rope');
  lines.push('### Rope cases', '');
  lines.push(
    markdownTable(
      ['Seed', 'Loser', 'Said', 'Measured', 'Rope share of damage', 'Rope share of HP left', 'HP left ÷ projected troop damage', 'Rope replay saves', 'Ensemble saves', 'Prefix same'],
      ropeCases.map((c) => [c.seed, c.loser, saidKind(c.said), c.measured, `${(shareOfDamage(c) / 100).toFixed(0)}%`, c.ropeShareOfLeftBp === null ? '-' : `${(c.ropeShareOfLeftBp / 100).toFixed(0)}%`, c.projectedLastBp === null ? '-' : `${Math.min(999, c.projectedLastBp / 100).toFixed(0)}%`, String(c.ropeSaves), c.ropeVotes === null ? '-' : `${c.ropeVotes} of ${c.ropeReplays}`, String(c.ropePrefixSame)]),
    ),
  );
  return lines.join('\n');
}

/** The format's Final Bell (ms) in the content the tools play. */
function gameBellMs(format: FormatId): number | null {
  return patchedGameContent().formats[format]?.finalBellMs ?? null;
}

export async function runSk14(o: Sk14Options, workers: number, outName: string): Promise<void> {
  const started = Date.now();
  const jobs = storyJobs(o);
  const results = await runStoryJobs(jobs, workers, 'SK14 matches');
  const errors = results.filter((r) => r.error !== undefined);
  if (errors.length > 0) process.stderr.write(`${errors.length} matches crashed; first: ${errors[0]?.error}\n`);
  const cf = counterfactualJobs(results, jobs, o.losses, jobs.length);
  const cfPair = counterfactualJobs(results, jobs, o.losses, jobs.length + cf.jobs.length, 'pair');
  const replays = await runStoryJobs([...cf.jobs, ...cfPair.jobs], workers, 'SK14 replays');
  const bellMs = gameBellMs(o.format);
  const bellTick = bellMs === null ? null : Math.trunc(bellMs / 50);
  const mirror = leaderRow(results.filter((r) => r.tag === 'mirror' && r.error === undefined));
  const pair = leaderRow(results.filter((r) => r.tag === 'pair' && r.error === undefined));
  const cases = lossCases(cf.picked, replays, bellTick);
  const oracle = oracleRow(cases);
  const sweep = ropeSweep(cases);
  const pairCases = lossCases(cfPair.picked, replays, bellTick);
  const pairOracle = oracleRow(pairCases);
  const byMajority = (c: LossCase): OracleCause => c.measuredMajority;
  const majority = oracleRow(cases, undefined, byMajority);
  const majoritySweep = ropeSweep(cases, byMajority);
  const md = sk14Markdown(o, mirror, pair, oracle, sweep, cases, (Date.now() - started) / 1000, pairOracle, majority, majoritySweep);
  mkdirSync(REPORTS_DIR, { recursive: true });
  writeFileSync(path.join(REPORTS_DIR, `${outName}.md`), `${md}\n`);
  writeFileSync(path.join(REPORTS_DIR, `${outName}.json`), JSON.stringify({ options: o, mirror, pair, oracle, sweep, majority, majoritySweep, cases, pairOracle, pairSweep: ropeSweep(pairCases), pairCases, crashed: errors.length }, null, 1));
  process.stdout.write(`${md}\n\nWrote reports/${outName}.md and .json\n`);
}

/** The recorder's cost: the same matches with and without it, timed in this process (alternating, best of the two). */
export async function runBench(n: number, o: Sk14Options): Promise<void> {
  const bots = await loadBots();
  const base = patchedGameContent();
  const jobs = storyJobs({ ...o, mirror: n, pairs: 0 });
  let on = 0;
  let off = 0;
  let ticks = 0;
  // warm up both paths once
  playStoryJob(jobs[0] as StoryJob, bots, base, { story: false });
  playStoryJob(jobs[0] as StoryJob, bots, base);
  for (const j of jobs) {
    const a = playStoryJob(j, bots, base, { story: false });
    const b = playStoryJob(j, bots, base);
    if (a.ticks !== b.ticks || a.hashes.join() !== b.hashes.join()) throw new Error(`bench: the recorder changed match ${j.id}`);
    off += a.ms;
    on += b.ms;
    ticks += a.ticks;
  }
  // the recorder alone, timed inside the match (its update every tick, observe once a second, and finish)
  const inside = { ms: 0 };
  for (const j of jobs) playStoryJob(j, bots, base, { timeStory: inside });
  process.stdout.write(
    `${jobs.length} matches, ${ticks} ticks: off ${(off / jobs.length).toFixed(0)} ms a match, on ${(on / jobs.length).toFixed(0)} ms a match; ` +
      `difference ${(((on - off) * 1000) / ticks).toFixed(2)} µs a tick (${(((on - off) * 100) / off).toFixed(1)}%), the same matches with and without it; ` +
      `the recorder itself ${((inside.ms * 1000) / ticks).toFixed(2)} µs a tick, ${(inside.ms / jobs.length).toFixed(1)} ms a match (a 50 ms tick at speed 1)\n`,
  );
}

// ---------------------------------------------------------------------------------------------
// CLI.

function argValue(args: readonly string[], name: string): string | null {
  const i = args.indexOf(name);
  return i >= 0 ? (args[i + 1] ?? null) : null;
}

async function cli(args: readonly string[]): Promise<void> {
  const num = (name: string, d: number): number => {
    const v = argValue(args, name);
    if (v === null) return d;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0) throw new Error(`${name} needs a whole number, got ${v}`);
    return n;
  };
  const o: Sk14Options = { ...SK14_DEFAULTS, mirror: num('--mirror', SK14_DEFAULTS.mirror), pairs: num('--pairs', SK14_DEFAULTS.pairs), losses: num('--losses', SK14_DEFAULTS.losses), seed: num('--seed', SK14_DEFAULTS.seed) };
  const bench = argValue(args, '--bench');
  if (bench !== null) return runBench(Number(bench), o);
  const { availableParallelism } = await import('node:os');
  const workers = num('--workers', Math.max(1, availableParallelism() - 1));
  await runSk14(o, workers, argValue(args, '--out') ?? 'match-story-sk14');
}

if (!isMainThread && (workerData as { storyWorker?: boolean } | null)?.storyWorker === true) {
  await workerMain();
} else if (isMainThread && process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await cli(process.argv.slice(2));
}
