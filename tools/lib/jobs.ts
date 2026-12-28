/**
 * Match jobs: a serialisable description of one headless match (plans, seats, seed) and the executor
 * that plays it with the real sim and returns a compact `MatchSummary`. Jobs cross worker-thread
 * boundaries, so they hold only plain data.
 */
import type { BotController, CompiledContent, FormatId, MatchConfig, Observation, Side } from '../../src/contracts';
import { cardBook } from '../../src/ai/book';
import { content as gameContent } from '../../src/content';
import { LANE_MLU } from '../../src/core';
import { createSim } from '../../src/sim';
import { createProxy, type ProxyId, type TrainGroup } from '../proxies';
import { HeadlessMatch } from './driver';
import { MatchTally, summarizeCutBait, summarizeHomeTrace, type CutBaitSummary, type HomeTraceSummary, type MatchSummary } from './metrics';
import { loadBots, type BotFactory } from './modules';
import { patchedGameContent } from './patch';
import { leadOn, leadPart } from './lead';
import { sideConfig, type Plan } from './plans';
import { contentVariant } from '../signatures/variants';

/**
 * A seat: the AI at a tier (`sigOff`: with its signature drop rules off, G5's ablation; `seedSide`: drawing the other
 * side's random streams, the paired mirrors' second game), or a scripted proxy (`group`: G6's forced rows train that
 * card `n` at a time).
 */
export type SeatSpec =
  | { kind: 'bot'; generalId: string; tier: number; sigOff?: boolean; seedSide?: Side; noLead?: boolean; rules?: readonly string[] }
  | { kind: 'proxy'; proxy: ProxyId; group?: TrainGroup; noLead?: boolean };

export interface MatchJob {
  /** Position in the batch; results come back in this order. */
  id: number;
  /** Grouping key for aggregation, for example a card id or `mirror.full`. */
  tag: string;
  seed: number;
  format: FormatId;
  /** Card level for both sides (A2.14: L7). */
  level: number;
  /**
   * Per-side card levels, overriding `level` (item 1's level edge, `tools/rating.ts`: one side's cards some
   * levels above the other's). Absent: both sides at `level`.
   */
  levels?: [number, number];
  plans: [Plan, Plan];
  seats: [SeatSpec, SeatSpec];
  /** Which side plays the tested plan or proxy (null for mirrors). */
  subject: Side | null;
  maxTicks?: number;
  training?: MatchConfig['training'];
  /**
   * A named content variant (`tools/signatures/variants.ts`, for example `links.off.shieldWall`) the match plays
   * instead of the run's content, so one run can pair a rule on and off on the same seeds (DESIGN A18.17.14 G6).
   * Absent: the run's content.
   */
  variant?: string;
  /**
   * Queue item 28's prototype: the match allows leading (`MatchConfig.lead`) even without `--lead` (true), or never
   * (false). Absent: as `--lead` says.
   */
  lead?: boolean;
  /** Sample the skill board's timeline once a second (`MatchSummary.timeline`; item 58). */
  timeline?: boolean;
}

export interface JobResult {
  id: number;
  tag: string;
  subject: Side | null;
  summary: MatchSummary;
  ms: number;
  /** Set when the match threw; `summary` is then empty and analyses skip the result. */
  error?: string;
}

/** The Balanced brain id: Echo of You (DESIGN A7.4; the AI package's BALANCED_BRAIN_ID). */
export const BALANCED_GENERAL = 'echo';

/** Seat labels: bots are always labeled AI, even in headless tools (A7.1). */
export function seatLabel(s: SeatSpec): string {
  if (s.kind !== 'bot') return `Proxy ${s.proxy}${s.group ? ` (${s.group.card} ×${s.group.n})` : ''}`;
  return `AI ${s.generalId} T${s.tier}${s.sigOff ? ' (signature rules off)' : ''}${s.seedSide !== undefined ? ` (side ${s.seedSide}'s streams)` : ''}${s.rules && s.rules.length > 0 ? ` (rules ${s.rules.join(', ')})` : ''}`;
}

/** A bot seat's stream side, when it draws another side's random streams (the paired mirrors). */
const streams = (s: { seedSide?: Side; rules?: readonly string[] }): { seedSide?: Side; rules?: readonly string[] } => ({
  ...(s.seedSide === undefined ? {} : { seedSide: s.seedSide }),
  ...(s.rules === undefined || s.rules.length === 0 ? {} : { rules: s.rules }),
});

function controller(bots: BotFactory, content: CompiledContent, job: MatchJob, side: Side): BotController {
  const inner = seatController(bots, content, job, side);
  if (job.seats[side].noLead !== true) return inner;
  // A seat that never leads in a match that allows it (item 28's `value.lead` row): it does not see the lead block.
  return { snapshotDelayTicks: inner.snapshotDelayTicks, onTick: (o) => inner.onTick(withoutLead(o)) };
}

/** An observation without the lead block (a controller that reads none never leads). */
export function withoutLead(o: Observation): Observation {
  if (!o.me.lead) return o;
  const { lead: _l, ...me } = o.me;
  return { ...o, me: me as Observation['me'] };
}

function seatController(bots: BotFactory, content: CompiledContent, job: MatchJob, side: Side): BotController {
  const s = job.seats[side];
  if (s.kind === 'proxy') return createProxy(s.proxy, content, side, job.seed, job.format, s.group ?? null);
  if (s.sigOff === true) {
    // SIG-AI's "off" (its A/B runs): the book's signature facts cleared, the observation's signature fields stripped
    const inner = bots.create(sigOffContent(content), { generalId: s.generalId, tier: s.tier, side, seed: job.seed, format: job.format, ...streams(s) });
    return { snapshotDelayTicks: inner.snapshotDelayTicks, onTick: (o) => inner.onTick(stripSignatures(o)) };
  }
  return bots.create(content, { generalId: s.generalId, tier: s.tier, side, seed: job.seed, format: job.format, ...streams(s) });
}

const offContents = new WeakMap<CompiledContent, CompiledContent>();

/**
 * The content an AI with its signature rules off reads: a copy of `content` (the AI caches its card book per content
 * object) whose book has no signature facts, no formation table, no Spotting and `sigActive` and `sig2Active` false, so
 * every drop-1 and drop-2 rule of the AI sleeps as on the live content (SIG-AI's "off"; PLAN-2 section 7 and 8: drop 2's
 * Spotting read and the raid guard, which reads `sig2Active`). The sim plays `content` itself.
 */
export function sigOffContent(content: CompiledContent): CompiledContent {
  const hit = offContents.get(content);
  if (hit) return hit;
  const c = Object.freeze({ ...content });
  const book = cardBook(c) as unknown as { sigActive: boolean; sig2Active: boolean; links: unknown; spotting: unknown; units: Record<string, { sig: unknown }> };
  book.sigActive = false;
  book.sig2Active = false;
  book.links = null;
  book.spotting = null;
  for (const u of Object.values(book.units)) u.sig = null;
  offContents.set(content, c);
  return c;
}

/** An observation without its signature fields (a unit's charge, formation, shell and, drop 2, burrow). */
export function stripSignatures(o: Observation): Observation {
  return { ...o, units: o.units.map(({ charging: _c, formation: _f, testudo: _t, burrowed: _b, ...u }) => u) };
}

/**
 * The default tick cap of a headless match (A18.3.4: Full War's Final Bell is 17:30, 21,000 ticks, so
 * 20:00 leaves room for any timed window). A format with no Final Bell (Last Base Standing, A2.10.1) is
 * capped 2 min after its guaranteed end, as the online relay is, so a match that outlives `endByMs` shows
 * up as unfinished instead of being cut short.
 */
export function matchTickCap(content: CompiledContent, format: FormatId): number {
  const endBy = content.formats[format]?.endByMs;
  return endBy !== undefined ? Math.trunc((endBy + 120_000) / 50) : 24_000;
}

/** Plays one job to the end (or `maxTicks`). */
export function playJob(job: MatchJob, bots: BotFactory, content: CompiledContent = gameContent): JobResult {
  const started = performance.now();
  const cfg: MatchConfig = {
    seed: job.seed,
    format: job.format,
    content,
    sides: [
      sideConfig(content, job.plans[0], { level: job.levels?.[0] ?? job.level, label: seatLabel(job.seats[0]), isBot: job.seats[0].kind === 'bot' }),
      sideConfig(content, job.plans[1], { level: job.levels?.[1] ?? job.level, label: seatLabel(job.seats[1]), isBot: job.seats[1].kind === 'bot' }),
    ],
    ...(job.training ? { training: job.training } : {}),
    ...leadPart(job.lead ?? leadOn()),
  };
  const sim = createSim(cfg);
  const ctrls = [controller(bots, content, job, 0), controller(bots, content, job, 1)] as const;
  const match = new HeadlessMatch(sim, [
    { side: 0, controller: ctrls[0] },
    { side: 1, controller: ctrls[1] },
  ]);
  const tally = new MatchTally(content);
  const cover = content.economy.turretRangeCap * 1000;
  const outcome = match.run({
    maxTicks: job.maxTicks ?? matchTickCap(content, job.format),
    onEvents: (ev) => {
      tally.push(ev);
      if (sim.state.tick % 20 === 0) {
        tally.sampleContact(sim.state.units, LANE_MLU, cover);
        if (job.timeline === true) {
          const [a, b] = sim.state.sides;
          tally.sampleTimeline(Math.trunc((a.baseHp * 10000) / a.baseMaxHp), Math.trunc((b.baseHp * 10000) / b.baseMaxHp));
        }
      }
    },
  });
  const summary = tally.summary({ seed: job.seed, format: job.format, outcome, ticks: sim.state.tick, hash: sim.hash() });
  // Item 58 change 3: a bot with the `trace` rule hands back its threatened-gate decisions.
  const traces = [summarizeHomeTrace(ctrls[0]), summarizeHomeTrace(ctrls[1])] as [HomeTraceSummary | null, HomeTraceSummary | null];
  if (traces[0] || traces[1]) summary.homeTrace = traces;
  // Item 15 4.8: a bot with the `first-cut-bait` rule hands back its bait episodes.
  const baits = [summarizeCutBait(ctrls[0]), summarizeCutBait(ctrls[1])] as [CutBaitSummary | null, CutBaitSummary | null];
  if (baits[0] || baits[1]) summary.cutBait = baits;
  return { id: job.id, tag: job.tag, subject: job.subject, summary, ms: performance.now() - started };
}

/**
 * Plays a job and turns a thrown error into a result, so one broken match cannot sink a long run; the
 * reports count and show crashed matches.
 */
export function playJobSafely(job: MatchJob, bots: BotFactory, content: CompiledContent = gameContent): JobResult {
  const started = performance.now();
  try {
    return playJob(job, bots, content);
  } catch (e) {
    const tally = new MatchTally(content);
    return {
      id: job.id,
      tag: job.tag,
      subject: job.subject,
      summary: tally.summary({ seed: job.seed, format: job.format, outcome: null, ticks: 0, hash: 0 }),
      ms: performance.now() - started,
      error: e instanceof Error ? (e.stack ?? e.message) : String(e),
    };
  }
}

/** The content a job plays: the run's content, or its named variant of it (`MatchJob.variant`). */
export function jobContent(base: CompiledContent, job: Pick<MatchJob, 'variant'>): CompiledContent {
  return job.variant ? contentVariant(base, job.variant) : base;
}

/** An executor bound to the loaded bots (one per process or worker). */
export async function createExecutor(): Promise<{ bots: BotFactory; run(job: MatchJob): JobResult }> {
  const bots = await loadBots();
  // `--patch` and `--signatures` (sim-cli) reach workers through the environment (tools/lib/patch.ts).
  const content = patchedGameContent();
  return { bots, run: (job) => playJobSafely(job, bots, jobContent(content, job)) };
}

/** Results that played to the end or the tick limit (crashed matches left out). */
export function playedResults(results: readonly JobResult[]): JobResult[] {
  return results.filter((r) => r.error === undefined);
}
