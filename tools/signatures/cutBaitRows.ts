/**
 * Item 15 4.8's bait train, the firing rows (the orchestrator's ruling 4 on push 37's review): the Balanced brain on the
 * deck-7 baseline with the `first-cut-bait` rule off and on, at tiers V and VII, against `mono_draw`, `random_spam`,
 * `draw_hold` and `balanced` in w1.shogun. Deck 5's Samurai tray already holds the Stirrup Spear (a big hitter); deck 7
 * adds the Bamboo Bearer (the bait) and the Horo Rider, so the rule can fire. Each cell prints the proxy's win rate off
 * and on, the bot's bait episodes per match and how each ended (a remembered cut seen drawn, none ready, the 3 s wait,
 * cut short by an urgent decision, still open at the end; the five add up to the episodes). A cell whose rule never
 * fired reads "not fired", never "met". Reported: the bar (with the rule on the proxy wins no more than off + 2 points
 * in every cell, and no more than off against `mono_draw` at tier V) is judged after the A2.7 fix.
 */
import type { CompiledContent, FormatId } from '../../src/contracts';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import { baselinePlan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { proportion } from '../lib/stats';
import { STRATEGIES, type ProxyId } from '../proxies';
import { fmtEstimate, infoCheck, markdownTable, startReport, type Check, type Report } from '../report';

export const CUT_BAIT_ROW_TIERS: readonly number[] = [5, 7];
export const CUT_BAIT_ROW_PROXIES: readonly ProxyId[] = ['mono_draw', 'random_spam', 'draw_hold', 'balanced'];
export const CUT_BAIT_ROW_FORMAT: FormatId = 'w1.shogun';
/** The deck size whose baseline Samurai tray holds a bait and a big hitter (deck 5's has no bait). */
export const CUT_BAIT_ROW_DECK = 7;
/** The bar's slack, points (judged after A2.7). */
export const CUT_BAIT_SLACK = 2;
const RULE = 'first-cut-bait';

export interface CutBaitRowOptions {
  matchesPerCell: number;
  seed: number;
  level: number;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export interface CutBaitCell {
  tier: number;
  proxy: ProxyId;
  rule: boolean;
  n: number;
  /** The proxy's score (wins + half the draws) over n, percent, with its 95% interval. */
  proxyPct: number;
  lo: number;
  hi: number;
  episodes: number;
  drawn: number;
  none: number;
  wait: number;
  /** Cut short by an urgent, siege, all-in or age-uncertain decision. */
  cut: number;
  /** Still running when the match ended. */
  open: number;
}

export interface CutBaitRowData {
  cells: CutBaitCell[];
}

export function cutBaitTag(tier: number, proxy: ProxyId, rule: boolean): string {
  return `cutbait.${tier}.${proxy}.${rule ? 'on' : 'off'}`;
}

/** Proxy-vs-bot jobs for every cell, both sides of each seed. */
export function cutBaitJobs(content: CompiledContent, o: Pick<CutBaitRowOptions, 'matchesPerCell' | 'seed' | 'level'>): MatchJob[] {
  const jobs: MatchJob[] = [];
  const botPlan = baselinePlan(content, CUT_BAIT_ROW_DECK);
  const half = Math.ceil(o.matchesPerCell / 2);
  const format = CUT_BAIT_ROW_FORMAT;
  for (const tier of CUT_BAIT_ROW_TIERS) {
    for (const rule of [false, true]) {
      const bot: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier, ...(rule ? { rules: [RULE] } : {}) };
      for (const id of CUT_BAIT_ROW_PROXIES) {
        const plan = STRATEGIES[id].plan(content);
        const proxy: MatchJob['seats'][number] = { kind: 'proxy', proxy: id };
        const tag = cutBaitTag(tier, id, rule);
        for (let k = 0; k < half; k += 1) {
          const seed = o.seed + k;
          // `subject` is the proxy's side: results are the proxy's.
          jobs.push({ id: jobs.length, tag, seed, format, level: o.level, plans: [plan, botPlan], seats: [proxy, bot], subject: 0 });
          jobs.push({ id: jobs.length, tag, seed, format, level: o.level, plans: [botPlan, plan], seats: [bot, proxy], subject: 1 });
        }
      }
    }
  }
  return jobs;
}

/** A cell from its results (the proxy is each result's subject; the bot is the other side). Pure. */
export function cutBaitCell(tier: number, proxy: ProxyId, rule: boolean, rs: readonly Pick<JobResult, 'subject' | 'summary'>[]): CutBaitCell {
  let score = 0;
  const t = { episodes: 0, drawn: 0, none: 0, wait: 0, cut: 0, open: 0 };
  for (const r of rs) {
    const me = r.subject ?? 0;
    const bot = me === 0 ? 1 : 0;
    const w = r.summary.winner;
    score += w === null ? 0.5 : w === me ? 1 : 0;
    const b = r.summary.cutBait?.[bot];
    if (b) {
      t.episodes += b.episodes;
      t.drawn += b.drawn;
      t.none += b.none;
      t.wait += b.wait;
      t.cut += b.cut;
      t.open += b.open;
    }
  }
  const e = proportion(score, rs.length);
  return { tier, proxy, rule, n: rs.length, proxyPct: e.value, lo: e.lo, hi: e.hi, ...t };
}

/** A cell's text: the proxy's rate, the episodes per match and their endings. Pure. */
export function cutBaitCellText(c: CutBaitCell): string {
  const per = c.n > 0 ? (c.episodes / c.n).toFixed(2) : '0.00';
  return `${fmtEstimate({ value: c.proxyPct, lo: c.lo, hi: c.hi, n: c.n }, 1, '%')}; ${per} episodes a match (drawn ${c.drawn}, none ready ${c.none}, 3 s ${c.wait}, cut short ${c.cut}, open ${c.open})`;
}

/** The bar's reading of one cell pair. */
export type CutBaitBar = 'met' | 'not met' | 'not fired' | 'off cell fired' | 'unequal n';

/**
 * The bar on one off/on pair (push 38's review, fix (a)): an off cell with episodes, or cells of unequal size, are
 * flagged first; an on cell with no episode reads "not fired" (on equals off then, and "met" would test nothing); else
 * on ≤ off + 2 points (≤ off against mono_draw at tier V). Pure.
 */
export function cutBaitBar(off: CutBaitCell, on: CutBaitCell): CutBaitBar {
  if (off.episodes > 0) return 'off cell fired';
  if (off.n !== on.n) return 'unequal n';
  if (on.episodes === 0) return 'not fired';
  const cap = on.proxy === 'mono_draw' && on.tier === 5 ? off.proxyPct : off.proxyPct + CUT_BAIT_SLACK;
  return on.proxyPct <= cap + 1e-9 ? 'met' : 'not met';
}

/** The rows: per tier and proxy, off against on, and the bar's reading (reported until A2.7). Pure. */
export function cutBaitChecks(cells: readonly CutBaitCell[]): Check[] {
  const out: Check[] = [];
  for (const tier of CUT_BAIT_ROW_TIERS) {
    for (const proxy of CUT_BAIT_ROW_PROXIES) {
      const off = cells.find((c) => c.tier === tier && c.proxy === proxy && !c.rule);
      const on = cells.find((c) => c.tier === tier && c.proxy === proxy && c.rule);
      if (!off || !on) continue;
      const strict = proxy === 'mono_draw' && tier === 5;
      out.push(
        infoCheck(
          `cutbait.${tier}.${proxy}`,
          `Bait train (first-cut-bait), ${proxy} vs tier ${tier} (${CUT_BAIT_ROW_FORMAT}, deck ${CUT_BAIT_ROW_DECK})`,
          `off ${cutBaitCellText(off)}; on ${cutBaitCellText(on)}; on − off ${(on.proxyPct - off.proxyPct).toFixed(1)} pts: bar ${cutBaitBar(off, on)}`,
          `item 15 4.8, ruling 4 on push 37's review: on ≤ off${strict ? '' : ` + ${CUT_BAIT_SLACK} points`}, judged after the A2.7 fix`,
        ),
      );
    }
  }
  return out;
}

export async function runCutBaitRows(o: CutBaitRowOptions, content: CompiledContent): Promise<Report<CutBaitRowData>> {
  const rep = startReport<CutBaitRowData>('cutbait', 'Ageborn item 15: the bait train firing rows (first-cut-bait off and on)', {
    matchesPerCell: Math.ceil(o.matchesPerCell / 2) * 2,
    tiers: CUT_BAIT_ROW_TIERS,
    proxies: CUT_BAIT_ROW_PROXIES,
    format: CUT_BAIT_ROW_FORMAT,
    deck: CUT_BAIT_ROW_DECK,
    level: o.level,
    seed: o.seed,
    workers: o.workers,
    contentHash: content.hash,
  });
  const jobs = cutBaitJobs(content, o);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const byTag = new Map<string, JobResult[]>();
  for (const r of playedResults(run.results)) byTag.set(r.tag, [...(byTag.get(r.tag) ?? []), r]);
  const cells: CutBaitCell[] = [];
  for (const tier of CUT_BAIT_ROW_TIERS) for (const rule of [false, true]) for (const proxy of CUT_BAIT_ROW_PROXIES) cells.push(cutBaitCell(tier, proxy, rule, byTag.get(cutBaitTag(tier, proxy, rule)) ?? []));
  return rep.finish(cutBaitChecks(cells), { cells });
}

export function cutBaitSections(r: Report<CutBaitRowData>): string[] {
  const rows = r.data.cells.map((c) => [String(c.tier), c.proxy, c.rule ? 'on' : 'off', String(c.n), `${c.proxyPct.toFixed(1)}%`, (c.n > 0 ? c.episodes / c.n : 0).toFixed(2), String(c.drawn), String(c.none), String(c.wait), String(c.cut), String(c.open)]);
  return ['## Cells', markdownTable(['Tier', 'Proxy', 'Rule', 'n', 'Proxy wins', 'Episodes a match', 'Drawn', 'None ready', '3 s', 'Cut short', 'Open'], rows)];
}
