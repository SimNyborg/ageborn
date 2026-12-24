/**
 * A signature drop's reported match rows (`sim-cli sigrows --signatures <n>`; docs/signatures/gates-1.md task 5):
 *
 * - **The new-player raid report** (DESIGN A18.17.12): in the matches new players play, how often raids decide them:
 *   the share of matches where raiders (cards with the `raider` ability) dealt more than 30% of the loser's base
 *   damage. Two sets: Short Wars of a new-player stand-in against AI tiers II, III and IV, each opponent playing a
 *   General's War Plan in turn (Kettle raids); and the War Path's Stone and Bronze levels (the level's General and
 *   War Plan at the level's Normal tier and bot level). The stand-in is the Balanced script with the baseline plan
 *   and the age's raider in an empty slot (a new player owns the Commons). Level modifiers and boss bases are not
 *   applied (noted). Reported, not gated; the hold-back order (A18.17.12) is the lever.
 * - **G8's Heavy share of winning armies** (A18.17.14, item 13): the tier VII mirror on the baseline plan in Short
 *   and Standard War; the winner's unit gold spent on Heavy-group cards. Reported (expected to fall from
 *   28.5-31.2%).
 * - **The War Path's early levels, drop against live** (review 9b, PLAN 10.2): the new-player stand-in's win rate on
 *   the Bronze and Medieval regions' levels 1-3 (the level's General, Normal tier and bot level, as the raid rows),
 *   on the drop's content and on the content below it (the live game for drop 1), the same plans on the same seeds,
 *   and the paired difference. Reported.
 */
import type { AgeId, CardId, CompiledContent, FormatId, Loadout } from '../../src/contracts';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import type { MatchSummary } from '../lib/metrics';
import { agesOf, baselinePlan, clonePlan, formatAges, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { mean, proportion, type Estimate } from '../lib/stats';
import { rowDiff } from '../balance';
import { crashCheck, fmtEstimate, fmtPct, infoCheck, markdownTable, startReport, type Check, type Report } from '../report';
import { isRaider, unitsWith } from './roles';

export type RowsMode = 'smoke' | 'full';

/** A18.17.12: a match counts when raids dealt more than this share of the loser's base damage (percent). */
export const RAID_SHARE = 30;

export interface RowsOptions {
  mode: RowsMode;
  /** Seeds per opponent tier and General in Short War (each played on both sides). */
  shortSeeds: number;
  /** AI tiers the Short Wars face (A18.17.12: II-IV). */
  tiers: number[];
  /** Seeds per War Path level (each played on both sides). */
  levelSeeds: number;
  /** War Path regions (A18.17.12: Stone and Bronze). */
  regions: AgeId[];
  /** Tier VII mirror matches per format (G8's Heavy share). */
  mirrorMatches: number;
  /** The War Path regions whose first `wpLevels` levels get a win-rate row, drop against live (review 9b). */
  wpRegions: AgeId[];
  wpLevels: number;
  /** Seeds per War Path win-rate row (each played on both sides, on the drop's content and the live one). */
  wpSeeds: number;
  mirrorFormats: FormatId[];
  level: number;
  seed: number;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export function rowsDefaults(mode: RowsMode): Omit<RowsOptions, 'workers' | 'onProgress'> {
  return mode === 'full'
    ? { mode, shortSeeds: 20, tiers: [2, 3, 4], levelSeeds: 10, regions: ['stone', 'bronze'], mirrorMatches: 400, mirrorFormats: ['short', 'standard'], wpRegions: ['bronze', 'medieval'], wpLevels: 3, wpSeeds: 200, level: 7, seed: 1 }
    : { mode, shortSeeds: 4, tiers: [2, 3, 4], levelSeeds: 2, regions: ['stone', 'bronze'], mirrorMatches: 60, mirrorFormats: ['short', 'standard'], wpRegions: ['bronze', 'medieval'], wpLevels: 3, wpSeeds: 50, level: 7, seed: 1 };
}

interface GeneralRow {
  warPlan?: Partial<Record<AgeId, { units?: (CardId | null)[]; turrets?: (CardId | null)[]; powers?: Loadout['powers'] }>>;
}

/** A General's War Plan as a full plan (the baseline fills what the General's plan leaves out). */
export function generalPlan(content: CompiledContent, general: string): Plan | null {
  const list = (content as unknown as { generals?: { list?: Record<string, GeneralRow> } }).generals?.list ?? {};
  const wp = list[general]?.warPlan;
  if (!wp) return null;
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const g = wp[age];
    const l = plan[age];
    if (!g || !l) continue;
    if (g.units) l.units = Array.from({ length: 7 }, (_, i) => g.units?.[i] ?? null);
    if (g.turrets) l.turrets = [g.turrets[0] ?? l.turrets[0] ?? null, g.turrets[1] ?? l.turrets[1] ?? null];
    if (g.powers) l.powers = { ...l.powers, ...g.powers };
  }
  return plan;
}

/** The Generals with a War Plan for every age of `format`, in content order. */
export function plannedGenerals(content: CompiledContent, format: FormatId): string[] {
  const g = (content as unknown as { generals?: { order?: string[]; list?: Record<string, GeneralRow> } }).generals;
  return (g?.order ?? Object.keys(g?.list ?? {})).filter((id) => formatAges(content, format).every((age) => (g?.list?.[id]?.warPlan?.[age]?.units ?? []).filter((c) => c !== null).length >= 3));
}

/** The new-player stand-in's plan: the baseline with the age's raider in the first empty troop slot. */
export function newPlayerPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const r = unitsWith(content, age, isRaider)[0];
    const free = l.units.indexOf(null);
    if (r && free >= 0 && !l.units.includes(r.id)) l.units[free] = r.id;
  }
  return plan;
}

interface WarPathLevelRow {
  id: string;
  region: AgeId;
  format: FormatId;
  general: string;
  tierOffset: number;
  botLevel: number;
  modifiers: string[];
  boss: unknown;
}

/** The War Path levels of the regions, with their Normal tier (A18.6.2's rule). */
export function warPathLevels(content: CompiledContent, regions: readonly AgeId[]): (WarPathLevelRow & { tier: number })[] {
  const wp = (content as unknown as { warPath?: { levels: Record<string, WarPathLevelRow>; order: string[]; regions: { age: AgeId; baseTier: number }[]; difficulty: { tierOffset: Record<string, number>; legendaryTier: number } } }).warPath;
  if (!wp) return [];
  return wp.order
    .map((id) => wp.levels[id])
    .filter((l): l is WarPathLevelRow => l !== undefined && regions.includes(l.region))
    .map((l) => {
      const base = wp.regions.find((r) => r.age === l.region)?.baseTier ?? 0;
      return { ...l, tier: Math.max(0, Math.min(wp.difficulty.legendaryTier, base + l.tierOffset + (wp.difficulty.tierOffset['normal'] ?? 0))) };
    });
}

export function rowsJobs(content: CompiledContent, o: RowsOptions): MatchJob[] {
  const jobs: MatchJob[] = [];
  const me = newPlayerPlan(content);
  const stand: MatchJob['seats'][number] = { kind: 'proxy', proxy: 'balanced' };
  const both = (tag: string, seed: number, format: FormatId, level: number, plan: Plan, seat: MatchJob['seats'][number], variant?: string): void => {
    const v = variant ? { variant } : {};
    jobs.push({ id: jobs.length, tag, seed, format, level, plans: [me, plan], seats: [stand, seat], subject: 0, ...v });
    jobs.push({ id: jobs.length, tag, seed, format, level, plans: [plan, me], seats: [seat, stand], subject: 1, ...v });
  };
  const generals = plannedGenerals(content, 'short');
  for (const tier of o.tiers) {
    for (const g of generals) {
      const plan = generalPlan(content, g) as Plan;
      for (let k = 0; k < o.shortSeeds; k += 1) both(`raid.short.t${tier}`, o.seed + k, 'short', o.level, plan, { kind: 'bot', generalId: g, tier });
    }
  }
  for (const l of warPathLevels(content, o.regions)) {
    const plan = generalPlan(content, l.general) ?? baselinePlan(content);
    for (let k = 0; k < o.levelSeeds; k += 1) both(`raid.warpath.${l.region}`, o.seed + k, l.format, l.botLevel, plan, { kind: 'bot', generalId: l.general, tier: l.tier });
  }
  // the War Path's early levels, drop against live: the same plans and seeds on the content below the drop
  for (const l of earlyLevels(content, o)) {
    const plan = generalPlan(content, l.general) ?? baselinePlan(content);
    const seat: MatchJob['seats'][number] = { kind: 'bot', generalId: l.general, tier: l.tier };
    for (let k = 0; k < o.wpSeeds; k += 1) both(`warpath.${l.id}`, o.seed + k, l.format, l.botLevel, plan, seat);
    for (let k = 0; k < o.wpSeeds; k += 1) both(`live.warpath.${l.id}`, o.seed + k, l.format, l.botLevel, plan, seat, 'live');
  }
  const base = baselinePlan(content);
  const vii: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: 7 };
  for (const f of o.mirrorFormats) {
    for (let k = 0; k < o.mirrorMatches; k += 1) jobs.push({ id: jobs.length, tag: `item13.${f}`, seed: o.seed + k, format: f, level: o.level, plans: [base, base], seats: [vii, vii], subject: null });
  }
  return jobs;
}

/** The first `wpLevels` War Path levels of each of `wpRegions` (the War Path win-rate rows, review 9b). */
export function earlyLevels(content: CompiledContent, o: Pick<RowsOptions, 'wpRegions' | 'wpLevels'>): (WarPathLevelRow & { tier: number })[] {
  return o.wpRegions.flatMap((r) => warPathLevels(content, [r]).slice(0, o.wpLevels));
}

/** The subject's score in a set of results, as a proportion (draws count half). */
function winRate(rs: readonly JobResult[]): Estimate {
  const score = rs.reduce((a, r) => a + (r.summary.winner === null ? 0.5 : r.summary.winner === r.subject ? 1 : 0), 0);
  return proportion(score, rs.length);
}

/** The share of the loser's base damage its enemy's raiders dealt (percent), or null without a winner or damage. */
export function raidShare(content: CompiledContent, m: MatchSummary): number | null {
  if (m.winner === null) return null;
  const w = m.sides[m.winner];
  if (w.baseDamage <= 0) return null;
  let raid = 0;
  for (const [card, d] of Object.entries(w.baseDamageBy ?? {})) if (content.units[card] && isRaider(content.units[card])) raid += d;
  return (raid * 100) / w.baseDamage;
}

/** The winner's unit gold spent on Heavy-group cards (percent), or null without a winner. */
export function heavyShare(content: CompiledContent, m: MatchSummary): number | null {
  if (m.winner === null) return null;
  let heavy = 0;
  let all = 0;
  for (const [card, g] of Object.entries(m.sides[m.winner].spent)) {
    const u = content.units[card];
    if (!u) continue;
    all += g;
    if (u.group === 'heavy') heavy += g;
  }
  return all > 0 ? (heavy * 100) / all : null;
}

export interface RaidRow {
  tag: string;
  label: string;
  matches: number;
  /** Matches with a winner and base damage. */
  judged: number;
  /** Share of judged matches where raids dealt more than 30% of the loser's base damage. */
  over: ReturnType<typeof proportion>;
  meanRaidShare: number;
}

/** A War Path win-rate row: the new player's win rate on one early level, drop against live (review 9b). */
export interface WarPathRow {
  id: string;
  region: AgeId;
  format: FormatId;
  general: string;
  tier: number;
  matches: number;
  drop: Estimate;
  live: Estimate;
  /** The drop's row minus the live row, paired by seed (points). */
  diff: Estimate;
}

export interface RowsData {
  bots: { source: string; reason: string | null };
  raids: RaidRow[];
  warPath: WarPathRow[];
  heavy: { format: FormatId; matches: number; winnersHeavySharePct: number }[];
  notes: string[];
  matches: number;
}

export async function runRows(o: RowsOptions, content: CompiledContent): Promise<Report<RowsData>> {
  const rep = startReport<RowsData>('sigrows', 'Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8)', {
    mode: o.mode,
    shortSeeds: o.shortSeeds,
    tiers: o.tiers,
    levelSeeds: o.levelSeeds,
    regions: o.regions,
    mirrorMatches: o.mirrorMatches,
    wpRegions: o.wpRegions,
    wpLevels: o.wpLevels,
    wpSeeds: o.wpSeeds,
    level: o.level,
    seed: o.seed,
    workers: o.workers,
    contentHash: content.hash,
  });
  const jobs = rowsJobs(content, o);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const played = playedResults(run.results);
  const checks: Check[] = jobs.length > 0 ? [crashCheck('run.crashes', run.results)] : [];
  const tags = [...new Set(jobs.map((j) => j.tag))];
  const raids: RaidRow[] = [];
  for (const tag of tags.filter((t) => t.startsWith('raid.'))) {
    const rs: JobResult[] = played.filter((r) => r.tag === tag);
    const shares = rs.map((r) => raidShare(content, r.summary)).filter((x): x is number => x !== null);
    const over = proportion(shares.filter((x) => x > RAID_SHARE).length, shares.length);
    const label = tag.startsWith('raid.short.') ? `Short War vs tier ${tag.slice('raid.short.t'.length)} (the Generals' War Plans)` : `War Path ${tag.slice('raid.warpath.'.length)} levels (Normal)`;
    raids.push({ tag, label, matches: rs.length, judged: shares.length, over, meanRaidShare: mean(shares) });
    checks.push(infoCheck(`${tag}`, `Raids > ${RAID_SHARE}% of the loser's base damage: ${label}`, `${fmtEstimate(over, 1, '%')} of ${shares.length} matches; mean raid share ${fmtPct(mean(shares), 1)}`, 'A18.17.12: reported; the hold-back order is the lever'));
  }
  const warPath: WarPathRow[] = [];
  for (const l of earlyLevels(content, o)) {
    const d = played.filter((r) => r.tag === `warpath.${l.id}`);
    const lv = played.filter((r) => r.tag === `live.warpath.${l.id}`);
    const row: WarPathRow = { id: l.id, region: l.region, format: l.format, general: l.general, tier: l.tier, matches: d.length, drop: winRate(d), live: winRate(lv), diff: rowDiff(d, lv) };
    warPath.push(row);
    checks.push(
      infoCheck(
        `warpath.${l.id}`,
        `War Path ${l.id} (${l.format}, ${l.general} at tier ${l.tier}): the new player's win rate, drop against live`,
        `drop ${fmtEstimate(row.drop, 1, '%')}; live ${fmtEstimate(row.live, 1, '%')}; drop − live ${fmtEstimate(row.diff, 1, ' pts')}`,
        'reported (review 9b, PLAN 10.2)',
      ),
    );
  }
  const heavy: RowsData['heavy'] = [];
  for (const f of o.mirrorFormats) {
    const shares = played.filter((r) => r.tag === `item13.${f}`).map((r) => heavyShare(content, r.summary)).filter((x): x is number => x !== null);
    heavy.push({ format: f, matches: shares.length, winnersHeavySharePct: mean(shares) });
    checks.push(infoCheck(`item13.heavyShare.${f}`, `Heavy share of winning armies, tier VII mirror (${f})`, `${fmtPct(mean(shares), 1)} over ${shares.length} matches`, 'G8: reported (28.5-31.2% before the drop)'));
  }
  const notes = ['War Path levels play without their modifiers and boss bases; the stand-in plays at the level\'s bot level.'];
  if (run.botSource !== 'src/ai' && jobs.length > 0) notes.push(`Bots: the scripted Balanced proxy stood in for the AI (${run.botReason ?? 'src/ai unavailable'}). Results do not judge balance.`);
  return rep.finish(checks, { bots: { source: run.botSource, reason: run.botReason }, raids, warPath, heavy, notes, matches: run.results.length }, notes);
}

export function rowsSections(r: Report<RowsData>): string[] {
  return [
    '## New-player raid report (A18.17.12)',
    '',
    markdownTable(
      ['Set', 'Matches', 'Judged', `Raids > ${RAID_SHARE}% [95% CI]`, 'Mean raid share'],
      r.data.raids.map((x) => [x.label, x.matches, x.judged, fmtEstimate(x.over, 1, '%'), fmtPct(x.meanRaidShare, 1)]),
    ),
    '',
    '## The War Path\'s early levels, drop against live (review 9b, reported)',
    '',
    markdownTable(
      ['Level', 'Window', 'General (tier)', 'Matches a content', 'Drop [95% CI]', 'Live [95% CI]', 'Drop − live [95% CI]'],
      (r.data.warPath ?? []).map((x) => [x.id, x.format, `${x.general} (${x.tier})`, x.matches, fmtEstimate(x.drop, 1, '%'), fmtEstimate(x.live, 1, '%'), fmtEstimate(x.diff, 1, ' pts')]),
    ),
    '',
    '## Heavy share of winning armies (G8, reported)',
    '',
    markdownTable(
      ['Format', 'Matches with a winner', 'Winners\' Heavy share'],
      r.data.heavy.map((h) => [h.format, h.matches, fmtPct(h.winnersHeavySharePct, 1)]),
    ),
    '',
    `Bots: ${r.data.bots.source}${r.data.bots.reason ? ` (${r.data.bots.reason})` : ''}. ${r.data.matches} matches.`,
  ];
}
