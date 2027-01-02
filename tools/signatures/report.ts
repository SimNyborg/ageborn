/**
 * The signature gate report (DESIGN A18.17.14 G1-G10; docs/signatures/gates-1.md task 6): one table of every gate of
 * a drop with pass or fail, each row with its latest number, its content hash, its date and its source.
 *
 * - The static gates are computed now from the drop's content and counter matrix: G2 (with the scenarios), G3, G4,
 *   one signature per card (A18.17.1-A18.17.2), and G8's "Heavy beats Infantry ≥ 65". The matrix's freshness is
 *   shown: `counters.sig<n>.json` lags the sim on purpose until CONTENT regenerates it after each SIM milestone.
 * - The match gates come from the drop's tool reports under `reports/sig<n>/` (any depth; the batches write one
 *   folder each): `balance` (G1 per-card rows of the changed cards in their one-age window, two-age windows
 *   reported; the mirror rows into G7), `exploits` (the drops' proxies into G5, mono Heavy into G8, every other row
 *   into G7), `formations` (G6), `bench` (G9), `sigrows` (the new-player raid report, A18.17.12, and G8's Heavy
 *   share), `duels` (fresh equal-gold duels: the Legion's item 45 rows, G8's Heavy vs Infantry, the A2.14 triangle
 *   into G7) and `strength` (the AI rows, reported). The newest report wins per check.
 * - G10 (readability) is SIG-VIEW's captures and the owner's video check: listed as pending here.
 *
 * `sim-cli gates --signatures <n>` writes `reports/sig<n>/gates.{json,md}`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import type { AgeId, CompiledContent } from '../../src/contracts';
import { LIVE_SIGNATURE_DROP, baseMetaTables } from '../../src/content';
import { applySignatures, buildTables, counterFileFor, hasShogun, isMerged } from '../../src/content/drops';
import { counterInputHash } from '../../src/content/counters/matrix';
import { raw } from '../../src/content/raw';
import { MERGE15_LIVE } from '../../src/content/raw/merge15';
import { SHOGUN_LIVE } from '../../src/content/raw/shogun';
import { SIM_VERSION } from '../../src/sim';
import { merge15Run, referenceDrop, shogunRun } from '../lib/signatures';
import { baselinePlan, unitsOfAge } from '../lib/plans';
import { DROP_G7_PROXIES, EXPLOIT_TARGETS } from '../exploits';
import { SHOGUN_PROXIES, signatureProxies } from '../proxies';
import type { Estimate } from '../lib/stats';
import { estimateWithinCheck, fmtEstimate, markdownTable, startReport, type Check, type Report } from '../report';
import { baselineProbes, changedCards, type BaselineProbe, type ChangedCard } from './cards';
import { familyChecks, g2Rows, g3Rows, g4Failures, G2_MIN_BP, G3_MIN_BP, G4_MAX_R, matrixBp, profilePairs, signatureAges, type FamilyCheck, type G2Row, type G3Row, type G4Pair } from './static';

export type GateId = 'WP' | 'G1' | 'G1P' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8' | 'G9' | 'G10' | 'SIG' | 'LEG' | 'RAID' | 'AI';

export type RowVerdict = Check['verdict'] | 'pending';

export interface GateRow {
  gate: GateId;
  row: string;
  target: string;
  value: string;
  verdict: RowVerdict;
  /** The content hash the number was measured on. */
  contentHash: string;
  /** When it was measured (ISO). */
  date: string;
  /** The report file or `static`. */
  source: string;
  note?: string;
  /** A static gate's summary row (the gate lists only its failing rows after it). */
  summary?: boolean;
}

/** A tool report as `tools/report.ts` writes it. */
export interface ToolReport {
  file: string;
  tool: string;
  title: string;
  createdAt: string;
  params: Record<string, unknown>;
  checks: Check[];
  /** The tool's data (G1's probe rows read a balance report's card results). */
  data: unknown;
}

/** The gates' order and names, for the summary table. */
export const GATES: readonly { id: GateId; name: string; target: string }[] = [
  { id: 'G1', name: 'Per-card rows', target: 'win-rate delta of 0, or of the card\'s live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0' },
  { id: 'G1P', name: 'G1\'s probes', target: 'an unchanged card in a changed baseline card\'s slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14\'s G1 note and judging rule); a self probe (today\'s card in its own slot): today − drop, the same rule against 0' },
  { id: 'G2', name: 'Named counter', target: '≥ 60 in the drop\'s matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6\'s cut)' },
  { id: 'G3', name: 'Two answers', target: 'two same-age answers ≥ 55, one costing no more' },
  { id: 'G4', name: 'Distinctness', target: 'no same-age fighting pair with profile r ≥ 0.92' },
  { id: 'SIG', name: 'Signatures per age', target: 'one per card, distinct, ≥ 20 families per age' },
  { id: 'G5', name: 'Exploit proxies', target: 'A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points)' },
  { id: 'LEG', name: 'The Legion\'s duels', target: 'item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60' },
  { id: 'G6', name: 'Formations', target: '+2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5' },
  { id: 'G7', name: 'Unchanged rows', target: 'A18.12 and A2.14 rows on drop content' },
  { id: 'G8', name: 'Item 13', target: 'mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported' },
  { id: 'G9', name: 'Performance', target: 'Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW)' },
  { id: 'G10', name: 'Readability', target: 'captures of every tell (SIG-VIEW) and the owner\'s video check' },
  { id: 'WP', name: 'War Path levels', target: 'the new player\'s win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2)' },
  { id: 'RAID', name: 'New-player raid report', target: 'share of matches where raids dealt > 30% of the loser\'s base damage (reported)' },
  { id: 'AI', name: 'AI rows (strength)', target: 'the AI track\'s rows on drop content (reported)' },
];

/** What a G5 row in {@link LIVE_READ_PROXIES} is read against, and the points the drop's row may sit above it. */
export interface LiveRead {
  slack: number;
  /**
   * `live`: the same proxy on the live content, with its own live plan (the live batch, `reports/sig<n>-live`).
   * `liveRules`: the same proxy and the same cards on the live content's rules (`exploits --signatures <n> --variant
   * live` on the drop's seeds: the ablation's live entry).
   */
  against: 'live' | 'liveRules';
}

/**
 * G5 rows the lead reads against the live content (A18.17.14). The held long-range ball wins as much on the live
 * content: a live finding the AI fixes. Until then the Legion screen passes when the drop adds no more than 2 points
 * to the same proxy on the live content (2026-12-21), and the cover ball when it adds no more than 2 points to the
 * same cards on the live rules (2026-12-22: the ablation showed the gain is not the drop's; the live exploit is
 * SIG-AI's job 3).
 */
export const LIVE_READ_PROXIES: Readonly<Record<string, LiveRead>> = {
  legion_screen: { slack: 2, against: 'live' },
  cover_ball: { slack: 2, against: 'liveRules' },
};

/**
 * G1's probes (A18.17.14's G1 note): the baseline cards the drop changed have no row of their own, so each is read on
 * a card that replaces it, the probe's drop row against its live row (`balance --live-rows`); each should read within
 * the bound of its live row, or every changed card in that slot reads the baseline's change, not its own. `today`:
 * the drop changed the probe card too, so its drop row plays today's card on the drop's content (`--variant
 * revert.<card>`). `self`: the baseline card is its own probe, today's card in its own slot against the drop's baseline
 * (`balance --today-self`), judged against 0 (its live row would be a mirror). `info`: a row the lead reads as
 * information only. The lead names the cards in the note; they are listed here per drop.
 */
export interface G1Probe {
  baseline: string;
  probe: string;
  today?: boolean;
  self?: boolean;
  info?: boolean;
}

export const G1_PROBES: Readonly<Record<number, readonly G1Probe[]>> = {
  1: [
    { baseline: 'bonker', probe: 'pelt_rager' },
    { baseline: 'hoplite', probe: 'shield_bearer', today: true },
    { baseline: 'footman', probe: 'squire_pair' },
    { baseline: 'longbowman', probe: 'yeoman_archer' },
    { baseline: 'destrier_knight', probe: 'greatsword_knight' },
  ],
  // PLAN-2 8.1 item 3 (F2): the tool's three picks, and today's card of the same group where the group has no
  // unchanged card. The Corsair keeps today's rules (its pull back to 20 lu), so it has no probe. The Carbineer is
  // read on itself (the lead's ruling of 2026-12-25); the Bomb Bowler, the tool's pick, stays as information.
  2: [
    { baseline: 'fusilier', probe: 'blunderbuss' },
    { baseline: 'riveter', probe: 'coal_miners' },
    { baseline: 'carbineer', probe: 'carbineer', self: true },
    { baseline: 'carbineer', probe: 'bomb_bowler', info: true },
    { baseline: 'cuirassier', probe: 'dragoon', today: true },
    { baseline: 'steam_golem', probe: 'steam_tractor', today: true },
  ],
};

/**
 * The probes G1P reads for a drop: the lead's hand list when there is one, else the tool's picks (`baselineProbes`,
 * from drop 2 on; a changed baseline card without an unchanged card in its group has none and gets an info row).
 */
export function g1Probes(drop: number, picks: readonly BaselineProbe[]): readonly G1Probe[] {
  const hand = G1_PROBES[drop];
  if (hand) return hand;
  return picks.flatMap((p) => (p.probe ? [{ baseline: p.baseline, probe: p.probe }] : []));
}

/** A card result of a balance report, as G1's probes read it (`tools/balance.ts` CardResult). */
interface ProbeCard {
  card: string;
  replaces: string | null;
  matches: number;
  delta: Estimate;
  live?: { delta: Estimate; diff: Estimate };
}

/** The rows a G5 row can be read against: the live batch's and the live-rules run's, by check id. */
export interface LiveRefs {
  live: Check | undefined;
  liveRules: Check | undefined;
}

/**
 * G7's held balls (PLAN 10.1, decision 4, the lead's of 2026-12-23): on the drop's content each held ball stays under
 * its ceiling and within `slack` points of its live row; a held ball the drop strengthens fails even under the
 * ceiling. The B12 balls keep their B12 ceilings; drop 1's extra `line_ball` (`DROP_G7_PROXIES`) takes 45% (its own
 * drop-2 gate, the turtle band, is drop 2's G5 and not read here).
 */
export const HELD_BALLS: Readonly<Record<string, { ceiling: number; slack: number }>> = {
  flag_ball: { ceiling: EXPLOIT_TARGETS.flagBallMax, slack: 5 },
  shield_ball: { ceiling: EXPLOIT_TARGETS.shieldBallMax, slack: 5 },
  longrange_ball: { ceiling: EXPLOIT_TARGETS.longRangeBallMax, slack: 5 },
  line_ball: { ceiling: 45, slack: 5 },
};

/** The leading number of a check's value ("77.0% [67.8, 84.2]" is 77). */
const leading = (v: string): number => Number.parseFloat(v);

/** A G7 win-rate row of a held ball in {@link HELD_BALLS}, read against its live row; null for any other check. */
export function heldBallReading(c: Check, live: Check | undefined): { target: string; value: string; verdict: RowVerdict; note: string } | null {
  const m = /^exploit\.([a-z_]+)\.[a-z0-9.]+\.winRate$/.exec(c.id);
  const h = m ? HELD_BALLS[m[1] as string] : undefined;
  if (!h) return null;
  const target = `≤ ${h.ceiling}% and within +${h.slack} points of its live row (PLAN 10.1, decision 4)`;
  if (!live || !Number.isFinite(leading(live.value))) return { target, value: c.value, verdict: 'pending', note: 'needs the live row (reports/sig<n>-live)' };
  const drop = leading(c.value);
  const d = drop - leading(live.value);
  const over = [drop > h.ceiling ? `over ${h.ceiling}%` : '', d > h.slack ? `${d.toFixed(1)} points over its live row` : ''].filter((x) => x);
  return {
    target,
    value: `drop ${c.value}; live ${live.value}; drop − live ${d >= 0 ? '+' : ''}${d.toFixed(1)} points`,
    verdict: over.length === 0 ? 'pass' : 'fail',
    note: over.length === 0 ? 'a held ball: under its ceiling and within its slack of the live row' : `a held ball: ${over.join(', ')}`,
  };
}

/** A G5 win-rate row of a proxy in {@link LIVE_READ_PROXIES}, read against its reference; null for any other check. */
export function liveReading(c: Check, refs: LiveRefs): { target: string; value: string; verdict: RowVerdict; note: string } | null {
  const m = /^exploit\.([a-z_]+)\.[a-z0-9.]+\.winRate$/.exec(c.id);
  const read = m ? LIVE_READ_PROXIES[m[1] as string] : undefined;
  if (!read) return null;
  const rules = read.against === 'liveRules';
  const ref = rules ? refs.liveRules : refs.live;
  const target = `≤ ${rules ? 'the same cards on the live rules' : 'the same proxy on the live content'} + ${read.slack} points (A18.17.14)`;
  if (!ref || !Number.isFinite(leading(ref.value))) {
    return { target, value: c.value, verdict: 'pending', note: rules ? 'needs the live-rules row (exploits --variant live)' : 'needs the live row (reports/sig<n>-live)' };
  }
  const d = leading(c.value) - leading(ref.value);
  const what = rules ? 'live rules' : 'live';
  return {
    target,
    value: `drop ${c.value}; ${what} ${ref.value}; drop − ${what} ${d >= 0 ? '+' : ''}${d.toFixed(1)} points`,
    verdict: d <= read.slack ? 'pass' : 'fail',
    note: [
      rules
        ? 'read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI\'s job 3)'
        : 'read against the live row (the held long-range ball is a live finding, the AI\'s fix)',
      `against the ceiling alone (${c.target}): drop ${c.verdict.toUpperCase()}`,
    ].join('; '),
  };
}

/** A G2 row's value: the matrix, then the scenario or, for a breaker of Cover or the testudo, G6's cut (the equal-gold share reported). */
function g2Value(r: G2Row): string {
  const m = `matrix ${pct(r.matrixBp)}`;
  if (r.breaker) return `${m}; G6's cut: value ${r.breaker.breaker.value.toFixed(1)} against ${r.breaker.neutral.value.toFixed(1)}${r.scenario ? `; equal gold ${r.scenario.shown}` : ''}`;
  return r.scenario ? `${m}; scenario ${r.scenario.kind}: ${r.scenario.shown}` : m;
}

/** Every tool report under `dir` (any depth), newest first. */
export function readReports(dir: string): ToolReport[] {
  if (!existsSync(dir)) return [];
  const out: ToolReport[] = [];
  const walk = (d: string): void => {
    for (const name of readdirSync(d)) {
      const f = path.join(d, name);
      if (statSync(f).isDirectory()) walk(f);
      else if (name.endsWith('.json') && name !== 'gates.json') {
        try {
          const j = JSON.parse(readFileSync(f, 'utf8')) as Partial<ToolReport>;
          if (typeof j.tool === 'string' && Array.isArray(j.checks) && typeof j.createdAt === 'string') {
            out.push({ file: f, tool: j.tool, title: j.title ?? j.tool, createdAt: j.createdAt, params: j.params ?? {}, checks: j.checks, data: j.data ?? null });
          }
        } catch {
          // not a tool report
        }
      }
    }
  };
  walk(dir);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** The gate a check of a drop report belongs to (null: not part of the gate table). */
export function gateOf(tool: string, checkId: string, changed: ReadonlySet<string>, drop: number, format: string | null): { gate: GateId; info: boolean } | null {
  // the Samurai Age's proxies (item 15 4.10 G5) appear only in `--shogun` runs, so their rows are G5 wherever they show
  const sig = new Set<string>([...signatureProxies(drop), ...SHOGUN_PROXIES]);
  switch (tool) {
    case 'balance': {
      const m = /^card\.(.+)$/.exec(checkId);
      if (m) {
        if (!changed.has(m[1] as string)) return { gate: 'G7', info: true };
        // G1 is gated in the one-age window; the two-age windows are reported (A18.17.14)
        return { gate: 'G1', info: format !== null && !format.startsWith('w1.') };
      }
      return { gate: 'G7', info: false };
    }
    case 'exploits': {
      // a proxy's reported rows (`info.exploit.<proxy>...`) go with its gate
      const p = /^(?:info\.)?exploit\.([a-z_]+)\./.exec(checkId)?.[1] ?? '';
      if (sig.has(p)) return { gate: 'G5', info: false };
      if (p === 'mono_heavy' || checkId.startsWith('exploit.lane.mono_heavy.')) return { gate: 'G8', info: false };
      // a drop's extra held ball (DROP_G7_PROXIES): its win rate is read as a held ball, its own later-drop rows reported
      if ((DROP_G7_PROXIES[drop] ?? []).includes(p as never) && !checkId.endsWith('.winRate')) return { gate: 'G7', info: true };
      return { gate: 'G7', info: false };
    }
    case 'formations':
      return { gate: 'G6', info: false };
    case 'kinds':
      // drop 2's family scenarios (A18.17.17) are G2 rows
      return { gate: 'G2', info: false };
    case 'forts':
      // the fort rows (A16.14.9; the camps' levies copy 35% of the age's Infantry Common, which the drop changes)
      return { gate: 'G7', info: false };
    case 'bench':
      return { gate: 'G9', info: false };
    case 'sigrows':
      if (checkId.startsWith('warpath.')) return { gate: 'WP', info: true };
      return checkId.startsWith('item13.') ? { gate: 'G8', info: true } : { gate: 'RAID', info: true };
    case 'duels':
      if (checkId.startsWith('duel.legion.')) return { gate: 'LEG', info: false };
      if (checkId.startsWith('duel.heavyInfantry.')) return { gate: 'G8', info: false };
      return { gate: 'G7', info: false };
    case 'strength':
      return { gate: 'AI', info: true };
    default:
      return null;
  }
}

/** The matrix file's input hash against the drop's current inputs (a stale matrix lags the sim). */
export function matrixFreshness(drop: number, opts: { merge15?: boolean; shogun?: boolean } = {}): { file: string; expected: string; stale: boolean } {
  // A merged build (drop 3 and later always are, DROPS_BEFORE_MERGE15) reads the merged tables and the merged matrix:
  // the plain drop tables throw there (drop 3's Future patches need the merged rows).
  const build = { signatures: drop, ...opts };
  const shogun = hasShogun(build) && !SHOGUN_LIVE;
  const merged = shogun || (isMerged(build) && !MERGE15_LIVE);
  // the live merged build (once MERGE15_LIVE) reads its merged tables too: buildTables gives each build its own
  const tables = merged || isMerged(build) ? buildTables(build) : applySignatures(raw, baseMetaTables, drop);
  const all = tables.raw.ages.flatMap((t) => t.units);
  const hash = counterInputHash(all, tables.raw.economy, tables.raw.battle, SIM_VERSION);
  // the live drop's file is counters.json, whose hash carries no drop prefix (as tools/counters.ts writes it); a merged
  // build's is `m15-sig<n>-` (`shogun-sig<n>-` with the Samurai Age), as `tools/counters.ts --merge15` writes it
  const expected = drop === LIVE_SIGNATURE_DROP && !merged ? hash : `${shogun ? 'shogun-' : merged ? 'm15-' : ''}sig${drop}-${hash}`;
  const file = counterFileFor(drop, merged, shogun).inputHash;
  return { file, expected, stale: file !== expected };
}

export interface GatesOptions {
  drop: number;
  /** The drop's content and the live content (G1's changed cards). */
  content: CompiledContent;
  live: CompiledContent;
  /** The drop's reports folder (`reports/sig<n>`). */
  reportsDir: string;
  /** Play the G2 scenarios where the matrix does not show a counter. */
  scenarios: boolean;
  seeds?: number;
  /**
   * The live baselines of G7's rows (the same batches without `--signatures`; default `<reportsDir>-live`): a G7 row
   * that fails on the live content too is a finding from before the drop, shown as info with the live value.
   */
  liveDir?: string;
}

export interface GatesData {
  drop: number;
  contentHash: string;
  matrix: { file: string; expected: string; stale: boolean };
  rows: GateRow[];
  g2: G2Row[];
  g3: G3Row[];
  g4: G4Pair[];
  families: FamilyCheck[];
  changed: ChangedCard[];
  /** G1's baseline probes (A18.17.14's G1 reading): unchanged cards read for the drop's changed baseline cards. */
  probes: BaselineProbe[];
  /** G8 static: per age the weakest Heavy Common's score against the starter Infantry Common (bp). */
  heavyVsInfantry: { age: AgeId; heavy: string; infantry: string; scoreBp: number }[];
  reports: { file: string; tool: string; createdAt: string; contentHash: string }[];
}

const pct = (bp: number | null): string => (bp === null ? '-' : `${(bp / 100).toFixed(1)}%`);

/** The gate table of a drop: the static gates now, the match gates from its reports. */
export function runGates(o: GatesOptions): Report<GatesData> {
  const rep = startReport<GatesData>('gates', `Signature gates, drop ${o.drop} (DESIGN A18.17.14)`, { signatures: o.drop, contentHash: o.content.hash, scenarios: o.scenarios, reportsDir: o.reportsDir });
  const now = new Date().toISOString();
  const hash = o.content.hash;
  const rows: GateRow[] = [];
  const add = (r: Omit<GateRow, 'contentHash' | 'date' | 'source'> & Partial<Pick<GateRow, 'contentHash' | 'date' | 'source'>>): void => {
    rows.push({ contentHash: hash, date: now, source: 'static', ...r });
  };
  // The drop's own ages: those its content gives signatures and its reference content does not (drop 1: every
  // signature age; drop 2: Gunpowder and Industrial, whatever drop 1's content holds).
  const refAges = new Set(signatureAges(o.live));
  const ages = signatureAges(o.content).filter((a) => !refAges.has(a));
  const matrix = matrixFreshness(o.drop, { merge15: merge15Run(), shogun: shogunRun() });
  const stale = matrix.stale ? ` (matrix ${matrix.file} is stale: the drop's inputs are ${matrix.expected})` : '';

  // G2, G3, G4 and the signatures per age (static).
  const g2 = g2Rows(o.content, { scenarios: o.scenarios, ...(o.seeds !== undefined ? { seeds: o.seeds } : {}) });
  const judged2 = g2.filter((r) => r.verdict !== 'skipped');
  const fail2 = g2.filter((r) => r.verdict === 'fail');
  add({ gate: 'G2', row: 'Named counters (all pairs)', target: `≥ ${pct(G2_MIN_BP)} in the matrix, or the scenario passes`, value: `${judged2.length - fail2.length} of ${judged2.length} pass, ${g2.length - judged2.length} not judged${stale}`, verdict: fail2.length === 0 ? 'pass' : 'fail', summary: true });
  for (const r of g2.filter((x) => x.verdict !== 'pass')) {
    add({ gate: 'G2', row: `${r.counter} vs ${r.card} (${r.family})`, target: `≥ ${pct(G2_MIN_BP)}`, value: g2Value(r), verdict: r.verdict, note: r.note });
  }
  const g3 = g3Rows(o.content, ages, { scenarios: o.scenarios, ...(o.seeds !== undefined ? { seeds: o.seeds } : {}) });
  const fail3 = g3.filter((r) => r.verdict === 'fail');
  const pass3 = g3.filter((r) => r.verdict === 'pass');
  const skip3 = g3.length - fail3.length - pass3.length;
  add({ gate: 'G3', row: 'Two answers (all cards)', target: `2 same-age answers ≥ ${pct(G3_MIN_BP)}, one costing no more (a tunneler: its tunnel scenario)`, value: `${pass3.length} of ${g3.length - skip3} pass${skip3 > 0 ? `, ${skip3} not judged` : ''}${stale}`, verdict: fail3.length === 0 ? 'pass' : 'fail', summary: true });
  // a tunneler's G3 row is shown whatever its verdict (item 8 3.4: its answers come from the scenario)
  for (const r of g3.filter((x) => x.verdict === 'fail' || x.basis === 'tunnel')) {
    const value = r.basis === 'tunnel'
      ? r.answers.length === 0 ? 'no guard keeps the raid ≤ 25%' : r.answers.map((a) => `${a.card} kept ${(a.kept ?? Number.NaN).toFixed(0)}% (${a.cost} g)`).join(', ')
      : r.answers.length === 0 ? 'no answer ≥ 55' : r.answers.map((a) => `${a.card} ${pct(a.scoreBp)} (${a.cost} g)`).join(', ');
    add({ gate: 'G3', row: `${r.card} (${r.age}, ${r.cost} g)`, target: r.basis === 'tunnel' ? '2 guards keeping the raid ≤ 25%, one ≤ its cost (tunnel scenario)' : '2 answers, one ≤ its cost', value, verdict: r.verdict, ...(r.note ? { note: r.note } : {}) });
  }
  const g4 = g4Failures(o.content, ages);
  const fighters = profilePairs(o.content, ages, { fighters: true }).length;
  add({ gate: 'G4', row: 'Counter twins among fighting cards', target: `no pair r ≥ ${G4_MAX_R}`, value: `${g4.length} of ${fighters} pairs at r ≥ ${G4_MAX_R}${stale}`, verdict: g4.length === 0 ? 'pass' : 'fail', summary: true });
  for (const p of g4) add({ gate: 'G4', row: `${p.a} and ${p.b} (${p.age})`, target: `r < ${G4_MAX_R}`, value: `r = ${p.r.toFixed(3)}`, verdict: 'fail' });
  const families = familyChecks(o.content, ages);
  for (const f of families) {
    add({
      gate: 'SIG',
      row: `${f.age}: signatures`,
      target: 'one per card, distinct, ≥ 20 families',
      value: `${f.families} families${f.missing.length > 0 ? `; missing ${f.missing.join(', ')}` : ''}${f.shared.length > 0 ? `; shared ${f.shared.map((s) => `${s.family} (${s.cards.join(', ')})`).join('; ')}` : ''}`,
      verdict: f.verdict,
    });
  }

  // G8 static: Heavy beats Infantry ≥ 65 (the weakest Heavy Common against the starter Infantry Common).
  const heavyVsInfantry: GatesData['heavyVsInfantry'] = [];
  for (const age of ages) {
    const cards = unitsOfAge(o.content, age);
    const infantry = cards.find((u) => u.group === 'infantry' && u.rarity === 'common');
    const heavies = cards.filter((u) => u.group === 'heavy' && u.rarity === 'common');
    if (!infantry || heavies.length === 0) continue;
    const scored = heavies.map((h) => ({ heavy: h.id, scoreBp: matrixBp(o.content, h.id, infantry.id) ?? 0 })).sort((a, b) => a.scoreBp - b.scoreBp);
    const worst = scored[0] as { heavy: string; scoreBp: number };
    heavyVsInfantry.push({ age, heavy: worst.heavy, infantry: infantry.id, scoreBp: worst.scoreBp });
    add({ gate: 'G8', row: `${age}: Heavy Commons vs ${infantry.id}`, target: '≥ 65.0% each', value: scored.map((s) => `${s.heavy} ${pct(s.scoreBp)}`).join(', ') + stale, verdict: worst.scoreBp >= 6500 ? 'pass' : 'fail' });
  }

  // The match gates from the drop's reports (newest first; the newest wins per tool and check).
  // Drop 1 keeps its ages; a later drop also changes cards in earlier ages (drop 2's Legendary showpieces).
  const changed = changedCards(o.live, o.content, o.drop <= 1 ? ages : undefined);
  const changedSet = new Set(changed.map((c) => c.card));
  const base = baselinePlan(o.content);
  // drop 1's lead picked its probes by hand (G1_PROBES); a later drop without a hand list gets the tool's picks
  const probes = o.drop >= 2 ? baselineProbes(o.content, base, changed, [...new Set(changed.map((c) => c.age))]) : [];
  const probeList = g1Probes(o.drop, probes);
  // A diagnosis run (a content variant in every job, `exploits --variant`) is no gate row; a live-rules run
  // (`--variant live`) is the reference of the G5 rows read against the same cards on the live rules.
  const all = readReports(o.reportsDir).filter((r) => r.params['signatures'] === o.drop || r.params['signatures'] === undefined);
  const reports = all.filter((r) => r.params['variant'] === undefined);
  const liveRules = new Map<string, Check>();
  for (const r of all.filter((x) => x.tool === 'exploits' && x.params['variant'] === 'live')) {
    for (const c of r.checks) if (!liveRules.has(c.id)) liveRules.set(c.id, c);
  }
  const seen = new Set<string>();
  const g1Seen = new Set<string>();
  // G7's live baselines: the newest live check per tool and check id.
  const liveDir = o.liveDir ?? `${o.reportsDir}-live`;
  const liveChecks = new Map<string, Check>();
  if (existsSync(liveDir)) {
    // the reference content's reports: the live game's, or drop n-1's while it is not live (`tools/gates/run.sh`)
    const ref = referenceDrop(o.drop);
    for (const r of readReports(liveDir).filter((x) => x.params['signatures'] === undefined || (ref > LIVE_SIGNATURE_DROP && x.params['signatures'] === ref))) {
      for (const c of r.checks) if (!liveChecks.has(`${r.tool}|${c.id}`)) liveChecks.set(`${r.tool}|${c.id}`, c);
    }
  }
  for (const r of reports) {
    const format = typeof r.params['cardFormat'] === 'string' ? (r.params['cardFormat'] as string) : null;
    for (const c of r.checks) {
      // every batch's crash check counts; any other check: the newest report's
      const key = c.id === 'run.crashes' ? r.file : `${r.tool}|${format ?? ''}|${c.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const g = gateOf(r.tool, c.id, changedSet, o.drop, format);
      if (!g) continue;
      // an unchanged card's row in a live-rows run is one of G1's probes (below), not a G7 row; so is a self probe's
      // row (today's baseline card in its own slot), not the card's G1 row
      if (r.tool === 'balance' && r.params['liveRows'] === true && g.gate === 'G7' && c.id.startsWith('card.')) continue;
      if (r.tool === 'balance' && r.params['todaySelf'] === true && c.id.startsWith('card.')) continue;
      if (g.gate === 'G1') g1Seen.add(c.id.replace(/^card\./, ''));
      // a G7 held ball is read against its live row (decision 4); another G7 row that fails on the live content too
      // predates the drop
      const held = g.gate === 'G7' && r.tool === 'exploits' ? heldBallReading(c, liveChecks.get(`exploits|${c.id}`)) : null;
      const lc = g.gate === 'G7' && !held && c.verdict === 'fail' && c.id !== 'run.crashes' ? liveChecks.get(`${r.tool}|${c.id}`) : undefined;
      const before = lc?.verdict === 'fail';
      // a G5 row the lead reads against the live content (the same proxy, or the same cards on the live rules)
      const vsLive = held ?? (r.tool === 'exploits' ? liveReading(c, { live: liveChecks.get(`exploits|${c.id}`), liveRules: liveRules.get(c.id) }) : null);
      const note = [c.note, before ? `fails on the live content too (live: ${lc?.value}): not the drop's` : lc ? `live: ${lc.value} (${lc.verdict})` : undefined, vsLive?.note].filter((x) => x).join('; ');
      rows.push({
        gate: g.gate,
        row: `${c.metric}${format ? ` [${format}]` : ''}${c.id === 'run.crashes' ? ` (${r.tool}, ${path.basename(path.dirname(r.file))})` : ''}`,
        target: vsLive?.target ?? c.target,
        value: vsLive?.value ?? c.value,
        verdict: vsLive ? vsLive.verdict : (g.info || before) && c.verdict !== 'skipped' ? 'info' : c.verdict,
        contentHash: typeof r.params['contentHash'] === 'string' ? (r.params['contentHash'] as string) : '-',
        date: r.createdAt,
        source: path.relative(o.reportsDir, r.file),
        ...(note ? { note } : {}),
      });
    }
  }
  // G1's probes: the newest measurement of each probe per size (smoke ±6, release ±3); pending until measured
  for (const p of probes.filter((x) => x.probe === null && !probeList.some((y) => y.baseline === x.baseline))) {
    add({ gate: 'G1P', row: `no probe for ${p.baseline} (${p.age})`, target: 'an unchanged card in its slot', value: '-', verdict: 'info', note: `${p.how}; the lead names one by hand (G1_PROBES)` });
  }
  for (const p of probeList) {
    const name = p.self
      ? `today's ${p.probe} in its own slot against the drop's baseline`
      : `${p.today ? `today's ${p.probe} on the drop's content` : p.probe} for ${p.baseline}`;
    const pendingTarget = p.self
      ? 'today − drop: estimate within the bound and its 95% CI within twice the bound (paired seeds)'
      : 'drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds)';
    const bySize = new Map<number, GateRow>();
    for (const r of all) {
      if (r.tool !== 'balance') continue;
      if (p.self ? r.params['todaySelf'] !== true : r.params['liveRows'] !== true || r.params['variant'] !== (p.today ? `revert.${p.probe}` : undefined)) continue;
      const bound = Number(r.params['ciBound']);
      const c = ((r.data as { cards?: ProbeCard[] } | null)?.cards ?? []).find((x) => x.card === p.probe);
      // a self probe's row is today's card against the drop's (judged against 0); another probe's is its drop row
      // against its live row
      const diff = p.self ? c?.delta : c?.live?.diff;
      if (!c || !diff || bySize.has(bound)) continue;
      const v = estimateWithinCheck(`probe.${p.probe}`, name, diff, bound);
      const window = typeof r.params['cardFormat'] === 'string' ? ` [${r.params['cardFormat'] as string}]` : '';
      bySize.set(bound, {
        gate: 'G1P',
        row: `${name}${window}`,
        target: p.self
          ? `today − drop: estimate within ±${bound} and its 95% CI within ±${2 * bound} (paired seeds)`
          : `drop − live: estimate within ±${bound} and its 95% CI within ±${2 * bound} (paired seeds)`,
        value: p.self
          ? `today − drop ${fmtEstimate(c.delta, 1, ' pts')}`
          : `drop ${fmtEstimate(c.delta, 1, ' pts')}; live ${c.live ? fmtEstimate(c.live.delta, 1, ' pts') : '-'}; drop − live ${fmtEstimate(diff, 1, ' pts')}`,
        verdict: p.info && v.verdict !== 'skipped' ? 'info' : v.verdict,
        contentHash: typeof r.params['contentHash'] === 'string' ? (r.params['contentHash'] as string) : '-',
        date: r.createdAt,
        source: path.relative(o.reportsDir, r.file),
        note: [
          `${bound <= 3 ? 'release' : 'smoke'} size, ${c.matches} matches a row`,
          v.note,
          p.info ? `information only (the lead's ruling); ${p.baseline} is read ${probeList.some((x) => x.self && x.baseline === p.baseline) ? 'on itself' : 'elsewhere'}` : undefined,
          c.replaces !== p.baseline ? `replaces ${c.replaces ?? 'nothing'}, not ${p.baseline}` : undefined,
        ]
          .filter((x) => x)
          .join('; '),
      });
    }
    if (bySize.size === 0) add({ gate: 'G1P', row: name, target: pendingTarget, value: '-', verdict: p.info ? 'info' : 'pending', note: p.info ? 'not measured yet; information only' : 'not measured yet' });
    else rows.push(...[...bySize.values()].sort((a, b) => a.target.localeCompare(b.target)));
  }
  // G1: every changed card has a row: a baseline card is the control (the Balanced mirror measures it, A2.14); the
  // others are pending until their one-age window's batch has run.
  for (const c of changed) {
    if (g1Seen.has(c.card)) continue;
    const control = base[c.age]?.units.includes(c.card) === true;
    const probe = probeList.find((x) => x.baseline === c.card && x.info !== true);
    add({
      gate: 'G1',
      row: `Win-rate delta, ${c.card} (${c.age}, ${c.why})`,
      target: 'estimate within ±6 (smoke) and its 95% CI within ±12, w1 window',
      value: control ? 'control (in the baseline plan)' : '-',
      verdict: control ? 'info' : 'pending',
      note: control
        ? probe
          ? probe.self
            ? "a baseline card has no card row (A2.14): G1's self probe reads today's card in its slot (G1P)"
            : `a baseline card has no card row (A2.14): G1's probe ${probe.probe} reads it (G1P)`
          : 'a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it'
        : 'not measured yet',
    });
  }
  for (const g of ['G5', 'G6', 'G7', 'G9', 'RAID', 'WP'] as const) {
    if (!rows.some((r) => r.gate === g)) add({ gate: g, row: GATES.find((x) => x.id === g)?.name ?? g, target: GATES.find((x) => x.id === g)?.target ?? '', value: '-', verdict: 'pending', note: 'no drop report yet' });
  }
  add({ gate: 'G10', row: 'Readability', target: GATES.find((x) => x.id === 'G10')?.target ?? '', value: '-', verdict: 'pending', note: 'SIG-VIEW captures and the owner\'s video check' });

  const order = new Map(GATES.map((g, i) => [g.id, i]));
  rows.sort((a, b) => (order.get(a.gate) ?? 99) - (order.get(b.gate) ?? 99));
  const checks: Check[] = GATES.map((g) => {
    const rs = rows.filter((r) => r.gate === g.id);
    const fails = rs.filter((r) => r.verdict === 'fail').length;
    const pending = rs.filter((r) => r.verdict === 'pending').length;
    const passes = rs.filter((r) => r.verdict === 'pass').length;
    const verdict: Check['verdict'] = fails > 0 ? 'fail' : pending > 0 && passes === 0 ? 'skipped' : rs.every((r) => r.verdict === 'info') ? 'info' : 'pass';
    // a static gate reads its summary row (it lists only its failing rows); the others count their rows
    const sum = rs.find((r) => r.summary === true);
    const value = sum ? sum.value : `${passes} pass, ${fails} fail, ${pending} pending, ${rs.length - passes - fails - pending} reported`;
    return { id: `gate.${g.id}`, metric: `${g.id} ${g.name}`, target: g.target, value, verdict };
  });
  return rep.finish(
    checks,
    {
      drop: o.drop,
      contentHash: hash,
      matrix,
      rows,
      g2,
      g3,
      g4,
      families,
      changed,
      probes,
      heavyVsInfantry,
      reports: reports.map((r) => ({ file: path.relative(o.reportsDir, r.file), tool: r.tool, createdAt: r.createdAt, contentHash: String(r.params['contentHash'] ?? '-') })),
    },
    matrix.stale ? [`The drop's counter matrix (${matrix.file}) predates the current sim or content (${matrix.expected}): G2, G3, G4 and G8's matrix row are read from it as it is. CONTENT regenerates it after each SIM milestone.`] : [],
  );
}

/** The markdown sections of the gate report: the gate table, then the details. */
export function gatesSections(r: Report<GatesData>): string[] {
  const d = r.data;
  return [
    '## The gate table',
    '',
    markdownTable(
      ['Gate', 'Row', 'Target', 'Value', 'Verdict', 'Content', 'Date', 'Source', 'Note'],
      d.rows.map((x) => [x.gate, x.row, x.target, x.value, x.verdict.toUpperCase(), x.contentHash, x.date.slice(0, 16).replace('T', ' '), x.source, x.note ?? '']),
    ),
    '',
    '## Cards the drop changed (G1)',
    '',
    markdownTable(
      ['Card', 'Age', 'Why'],
      d.changed.map((c) => [c.card, c.age, c.why]),
    ),
    '',
    '## G1 baseline probes',
    '',
    markdownTable(
      ['Age', 'Changed baseline card', 'Probe', 'How'],
      d.probes.map((p) => [p.age, p.baseline, p.probe ?? '-', p.how]),
    ),
    '',
    '## G2 named counters',
    '',
    markdownTable(
      ['Card', 'Family', 'Counter', 'Matrix', 'Scenario', 'Verdict', 'Note'],
      d.g2.map((x) => [x.card, x.family, x.counter, pct(x.matrixBp), x.breaker ? `G6's cut: value ${x.breaker.breaker.value.toFixed(1)}${x.scenario ? `; equal gold ${x.scenario.shown}` : ''}` : x.scenario ? `${x.scenario.kind}: ${x.scenario.shown}` : '-', x.verdict.toUpperCase(), x.note]),
    ),
    '',
    '## G3 answers',
    '',
    markdownTable(
      ['Card', 'Age', 'Cost', 'Answers ≥ 55', 'Verdict'],
      d.g3.map((x) => [x.card, x.age, x.cost, x.answers.map((a) => (a.kept !== undefined ? `${a.card} kept ${a.kept.toFixed(0)}%` : `${a.card} ${pct(a.scoreBp)}`)).join(', ') || '-', x.verdict.toUpperCase()]),
    ),
    '',
    `Matrix: ${d.matrix.file}${d.matrix.stale ? ` (stale; current inputs ${d.matrix.expected})` : ' (fresh)'}. Reports read: ${d.reports.length}.`,
  ];
}
