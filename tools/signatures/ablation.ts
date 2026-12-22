/**
 * G5's ablation (DESIGN A18.17.14 G5; the lead's request of 2026-12-21): what carries an exploit proxy's gain from
 * the live content to the drop's. `sim-cli ablation --signatures <n> [--proxy cover_ball] [--format short]` plays the
 * proxy against tier VII on paired seeds (half the matches on each side, the same seeds in every entry), with the
 * proxy's plan from the drop's content in every entry (the same cards throughout):
 *
 * - `drop`: the drop's content (the G5 row);
 * - `live`: the live content's tables (`live` variant): every drop change undone at once, the reference;
 * - `revert.<card>`: one drop-changed card of the proxy's or the bot's plan back to its live rules (and its summon);
 * - `links.off`: the drop's formation links off (the Shield Wall, the Phalanx, the Wedge, the Pack);
 * - `ai.off`: the AI's drop-1 rules off (SIG-AI's "off": the book's signature facts cleared and the observation's
 *   signature fields stripped; `SeatSpec.sigOff`).
 *
 * Each entry reports its win rate, its paired difference from `drop` (points, per seed) and its share of the gain:
 * (drop − entry) / (drop − live). The shares need not sum to 1 (the changes interact).
 */
import type { CardId, CompiledContent, FormatId, Loadout } from '../../src/contracts';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import { baselinePlan, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { meanDiff, proportion, type Estimate } from '../lib/stats';
import { STRATEGIES, type ProxyId } from '../proxies';
import { crashCheck, fmtEstimate, fmtNum, infoCheck, markdownTable, startReport, type Check, type Report } from '../report';
import { changedCards } from './cards';

export interface AblationOptions {
  proxy: ProxyId;
  format: FormatId;
  /** Matches per entry (rounded up to even: half on each side, the same seeds in every entry). */
  matchesPerEntry: number;
  tier: number;
  level: number;
  seed: number;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export function ablationDefaults(): Omit<AblationOptions, 'workers' | 'onProgress'> {
  return { proxy: 'cover_ball', format: 'short', matchesPerEntry: 100, tier: 7, level: 7, seed: 1 };
}

export interface AblationEntrySpec {
  id: string;
  what: string;
  /** The content variant the entry plays (none: the drop's content). */
  variant?: string;
  /** The AI with its signature rules off. */
  sigOff?: boolean;
}

/** The units of a plan's loadouts in the given ages. */
function planUnits(plan: Plan, ages: readonly string[]): Set<CardId> {
  const out = new Set<CardId>();
  for (const age of ages) for (const u of (plan[age as keyof Plan] as Loadout | undefined)?.units ?? []) if (u) out.add(u);
  return out;
}

/** The entries: the drop, the live reference, each drop-changed card of either plan reverted, the links, the AI. */
export function ablationEntries(content: CompiledContent, live: CompiledContent, o: Pick<AblationOptions, 'proxy' | 'format'>): AblationEntrySpec[] {
  const ages = content.formats[o.format]?.ages ?? [];
  const inPlay = new Set([...planUnits(STRATEGIES[o.proxy].plan(content), ages), ...planUnits(baselinePlan(content), ages)]);
  const cards = changedCards(live, content, ages).filter((c) => inPlay.has(c.card) && live.units[c.card] !== undefined);
  return [
    { id: 'drop', what: 'the drop\'s content' },
    { id: 'live', what: 'the live content\'s rules (every drop change undone)', variant: 'live' },
    ...cards.map((c) => ({ id: `revert.${c.card}`, what: `${c.card} back to its live rules (${c.age}, ${c.why})`, variant: `revert.${c.card}` })),
    ...(content.economy.formation?.links ? [{ id: 'links.off', what: 'the formation links off', variant: 'links.off' }] : []),
    { id: 'ai.off', what: 'the AI\'s drop-1 rules off (SIG-AI\'s "off")', sigOff: true },
  ];
}

export function ablationJobs(content: CompiledContent, o: AblationOptions, entries: readonly AblationEntrySpec[]): MatchJob[] {
  const jobs: MatchJob[] = [];
  const plan = STRATEGIES[o.proxy].plan(content);
  const botPlan = baselinePlan(content);
  const half = Math.ceil(o.matchesPerEntry / 2);
  const proxy: MatchJob['seats'][number] = { kind: 'proxy', proxy: o.proxy };
  for (const e of entries) {
    const bot: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: o.tier, ...(e.sigOff ? { sigOff: true } : {}) };
    const variant = e.variant ? { variant: e.variant } : {};
    for (let k = 0; k < half; k += 1) {
      const seed = o.seed + k;
      jobs.push({ id: jobs.length, tag: e.id, seed, format: o.format, level: o.level, plans: [plan, botPlan], seats: [proxy, bot], subject: 0, ...variant });
      jobs.push({ id: jobs.length, tag: e.id, seed, format: o.format, level: o.level, plans: [botPlan, plan], seats: [bot, proxy], subject: 1, ...variant });
    }
  }
  return jobs;
}

/** Per seed and side, the proxy's result: 1 a win, 0.5 a draw, 0 a loss. */
function results(rs: readonly JobResult[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of rs) {
    const w = r.summary.winner;
    out.set(`${r.summary.seed}:${r.subject}`, w === null ? 0.5 : w === r.subject ? 1 : 0);
  }
  return out;
}

export interface AblationRow {
  id: string;
  what: string;
  matches: number;
  winRate: Estimate;
  /** The drop's result minus this entry's, paired by seed and side (points). */
  diff: Estimate;
  /** (drop − entry) / (drop − live). */
  share: number;
}

export interface AblationData {
  proxy: ProxyId;
  format: FormatId;
  rows: AblationRow[];
  /** The gain from the live content to the drop's (points). */
  gain: number;
}

export async function runAblation(o: AblationOptions, content: CompiledContent, live: CompiledContent): Promise<Report<AblationData>> {
  const entries = ablationEntries(content, live, o);
  const rep = startReport<AblationData>('ablation', `G5 ablation: ${o.proxy}'s drop gain, one drop change undone at a time (DESIGN A18.17.14 G5)`, {
    proxy: o.proxy,
    format: o.format,
    matchesPerEntry: Math.ceil(o.matchesPerEntry / 2) * 2,
    botTier: o.tier,
    level: o.level,
    seed: o.seed,
    entries: entries.map((e) => e.id),
    contentHash: content.hash,
    liveContentHash: live.hash,
  });
  const jobs = ablationJobs(content, o, entries);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const by = new Map<string, JobResult[]>();
  for (const r of playedResults(run.results)) by.set(r.tag, [...(by.get(r.tag) ?? []), r]);
  const base = results(by.get('drop') ?? []);
  const rate = (rs: readonly JobResult[]): Estimate => {
    const v = [...results(rs).values()];
    return proportion(v.reduce((a, b) => a + b, 0), v.length);
  };
  const dropRate = rate(by.get('drop') ?? []).value;
  const gain = dropRate - rate(by.get('live') ?? []).value;
  const rows: AblationRow[] = entries.map((e) => {
    const rs = by.get(e.id) ?? [];
    const mine = results(rs);
    const diffs: number[] = [];
    for (const [k, v] of base) {
      const w = mine.get(k);
      if (w !== undefined) diffs.push(v - w);
    }
    const winRate = rate(rs);
    return { id: e.id, what: e.what, matches: rs.length, winRate, diff: meanDiff(diffs), share: gain !== 0 ? (dropRate - winRate.value) / gain : Number.NaN };
  });
  const checks: Check[] = [crashCheck('run.crashes', run.results)];
  for (const r of rows) {
    checks.push(
      infoCheck(
        `info.ablation.${r.id}`,
        `${o.proxy} vs tier ${o.tier} (${o.format}), ${r.what}`,
        `${fmtEstimate(r.winRate, 1, '%')}${r.id === 'drop' ? '' : `; drop minus this ${fmtEstimate(r.diff, 1, ' pts')}; share of the gain ${fmtNum(r.share * 100, 0)}%`}`,
      ),
    );
  }
  return rep.finish(checks, { proxy: o.proxy, format: o.format, rows, gain });
}

export function ablationSections(r: Report<AblationData>): string[] {
  return [
    '## Entries (paired seeds)',
    '',
    `The gain from the live content to the drop's: ${fmtNum(r.data.gain, 1)} points. Share: (drop − entry) / (drop − live).`,
    '',
    markdownTable(
      ['Entry', 'What', 'Matches', 'Win rate [95% CI]', 'Drop minus this [95% CI]', 'Share of the gain'],
      r.data.rows.map((x) => [x.id, x.what, x.matches, fmtEstimate(x.winRate, 1, '%'), x.id === 'drop' ? '-' : fmtEstimate(x.diff, 1, ' pts'), x.id === 'drop' ? '-' : `${fmtNum(x.share * 100, 0)}%`]),
    ),
  ];
}
