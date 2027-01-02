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
 * - **The War Path's early levels, drop against live** (review 9b, PLAN 10.2 and 10.9): the new player's win rate on
 *   the Stone, Bronze and Medieval regions' levels 1-5 (the level's General, Normal tier and bot level, as the raid
 *   rows), on the drop's content and on the content below it (the live game for drop 1), the same plans on the same
 *   seeds, and the paired difference. Two decks (R2F, PLAN 10.9): GATES' stand-in (`newPlayerPlan`) and the deck a new
 *   player owns (`starterLoadout`, `src/meta/warplan.ts`). The player's cards play at the live game's bot level of the
 *   level and the bot's at the content's, so a level's bot level (the `wpbot` variant, or the drop's own
 *   `warPathLevels` patch) moves the bot alone. `variant` plays the drop's rows on a content variant (a diagnosis:
 *   `revert.<card>`, `wpbot.<level><±n>`). Reported.
 */
import type { AgeId, CardId, CompiledContent, FormatId, Loadout } from '../../src/contracts';
import { content as liveContent, type Content } from '../../src/content';
import { starterLoadout } from '../../src/meta/warplan';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import type { MatchSummary } from '../lib/metrics';
import { agesOf, baselinePlan, clonePlan, formatAges, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { referenceContent, signatureDrop } from '../lib/signatures';
import { mean, proportion, type Estimate } from '../lib/stats';
import { rowDiff } from '../balance';
import { crashCheck, fmtEstimate, fmtPct, infoCheck, markdownTable, startReport, type Check, type Report } from '../report';
import { isRaider, unitsWith } from './roles';
import { contentVariant } from './variants';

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
  /** Only these War Path levels (ids) among the early ones; absent: all of them. */
  wpIds?: readonly string[];
  /** A content variant the drop's War Path rows play (a diagnosis; the live rows stay the live game). */
  variant?: string;
  mirrorFormats: FormatId[];
  level: number;
  seed: number;
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export function rowsDefaults(mode: RowsMode): Omit<RowsOptions, 'workers' | 'onProgress'> {
  return mode === 'full'
    ? { mode, shortSeeds: 20, tiers: [2, 3, 4], levelSeeds: 10, regions: ['stone', 'bronze'], mirrorMatches: 400, mirrorFormats: ['short', 'standard'], wpRegions: ['stone', 'bronze', 'medieval'], wpLevels: 5, wpSeeds: 200, level: 7, seed: 1 }
    : { mode, shortSeeds: 4, tiers: [2, 3, 4], levelSeeds: 2, regions: ['stone', 'bronze'], mirrorMatches: 60, mirrorFormats: ['short', 'standard'], wpRegions: ['stone', 'bronze', 'medieval'], wpLevels: 5, wpSeeds: 50, level: 7, seed: 1 };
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

/** The deck a new player owns (`starterLoadout`, A3): the starter Commons and the Anti-heavy Rare, every age. */
export function starterDeckPlan(content: CompiledContent): Plan {
  const plan: Plan = {};
  for (const age of agesOf(content)) {
    const l = starterLoadout(content as Content, age);
    plan[age] = { units: [...l.units], turrets: [...l.turrets], powers: { ...l.powers } };
  }
  return plan;
}

/** The two decks the War Path rows play (PLAN 10.9): GATES' stand-in and the starter deck. */
export const WP_DECKS = ['standin', 'starter'] as const;
export type WpDeck = (typeof WP_DECKS)[number];

/** A War Path row's tag: the stand-in keeps the rows' first tags (`warpath.<id>`), the starter deck adds its name. */
export const wpTag = (deck: WpDeck, id: string): string => (deck === 'standin' ? `warpath.${id}` : `warpath.starter.${id}`);

/** A War Path level's bot level on `content`, or `fallback` when it has no such level. */
function botLevelOn(content: CompiledContent, id: string, fallback: number): number {
  return warPathLevels(content, Object.keys(content.ages) as AgeId[]).find((l) => l.id === id)?.botLevel ?? fallback;
}

/** The live game's bot level of a War Path level: the player's card level on its rows (the bot's moves alone). */
export function liveBotLevel(id: string, fallback: number): number {
  return botLevelOn(liveContent, id, fallback);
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
export function warPathLevels(content: CompiledContent, regions: readonly AgeId[], sideNodes = false): (WarPathLevelRow & { tier: number })[] {
  const wp = (content as unknown as { warPath?: { levels: Record<string, WarPathLevelRow>; order: string[]; regions: { age: AgeId; baseTier: number }[]; difficulty: { tierOffset: Record<string, number>; legendaryTier: number } } }).warPath;
  if (!wp) return [];
  // side nodes are not in `order` (they hang off a level); `sideNodes` appends them after the path
  const ids = sideNodes ? [...wp.order, ...Object.keys(wp.levels).filter((id) => !wp.order.includes(id)).sort()] : wp.order;
  return ids
    .map((id) => wp.levels[id])
    .filter((l): l is WarPathLevelRow => l !== undefined && regions.includes(l.region))
    .map((l) => {
      const base = wp.regions.find((r) => r.age === l.region)?.baseTier ?? 0;
      return { ...l, tier: Math.max(0, Math.min(wp.difficulty.legendaryTier, base + l.tierOffset + (wp.difficulty.tierOffset['normal'] ?? 0))) };
    });
}

export function rowsJobs(content: CompiledContent, o: RowsOptions): MatchJob[] {
  const jobs: MatchJob[] = [];
  const decks: Record<WpDeck, Plan> = { standin: newPlayerPlan(content), starter: starterDeckPlan(content) };
  const me = decks.standin;
  const stand: MatchJob['seats'][number] = { kind: 'proxy', proxy: 'balanced' };
  // `levels`: the player's and the bot's card levels when they differ (a War Path row with a moved bot level)
  const both = (tag: string, seed: number, format: FormatId, level: number, plan: Plan, seat: MatchJob['seats'][number], variant?: string, player: Plan = me, levels?: { player: number; bot: number }): void => {
    const v = variant ? { variant } : {};
    const lv = (subject: 0 | 1): Pick<MatchJob, 'levels'> => (levels && levels.player !== levels.bot ? { levels: subject === 0 ? [levels.player, levels.bot] : [levels.bot, levels.player] } : {});
    jobs.push({ id: jobs.length, tag, seed, format, level, plans: [player, plan], seats: [stand, seat], subject: 0, ...v, ...lv(0) });
    jobs.push({ id: jobs.length, tag, seed, format, level, plans: [plan, player], seats: [seat, stand], subject: 1, ...v, ...lv(1) });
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
  // the War Path's early levels, drop against live: the same plans and seeds on the content below the drop, both
  // decks; the drop's rows read the bot levels of the content they play (a `variant` too)
  const wpContent = o.variant ? contentVariant(content, o.variant) : content;
  const ref = referenceContent(signatureDrop());
  for (const l of wpLevelsOf(wpContent, o)) {
    const plan = generalPlan(content, l.general) ?? baselinePlan(content);
    const seat: MatchJob['seats'][number] = { kind: 'bot', generalId: l.general, tier: l.tier };
    const player = liveBotLevel(l.id, l.botLevel);
    // the live row's bot plays the reference content's bot level of the level (the live game's for drop 1), in the
    // reference's own window: a level the Samurai Age moves one age later (item 15 1.3) keeps its old format there
    const refBot = botLevelOn(ref, l.id, l.botLevel);
    const refFormat = refFormatOf(ref, l.id);
    for (const deck of WP_DECKS) {
      for (let k = 0; k < o.wpSeeds; k += 1) both(wpTag(deck, l.id), o.seed + k, l.format, player, plan, seat, o.variant, decks[deck], { player, bot: l.botLevel });
      // a level the reference lacks (the Samurai region's own) has no live arm
      if (refFormat !== null) for (let k = 0; k < o.wpSeeds; k += 1) both(`live.${wpTag(deck, l.id)}`, o.seed + k, refFormat, player, plan, seat, 'live', decks[deck], { player, bot: refBot });
    }
  }
  const base = baselinePlan(content);
  const vii: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: 7 };
  for (const f of o.mirrorFormats) {
    for (let k = 0; k < o.mirrorMatches; k += 1) jobs.push({ id: jobs.length, tag: `item13.${f}`, seed: o.seed + k, format: f, level: o.level, plans: [base, base], seats: [vii, vii], subject: null });
  }
  return jobs;
}

/**
 * The window a War Path level plays on the reference content: its own format there, or null when the reference has no
 * such level (the Samurai region's levels on the merged drop without the age): that row then has no live arm (push
 * 38's review, fix (e)). Item 15 1.3 moves 13 levels one age later, and the reference knows none of the Samurai
 * formats. Pure.
 */
export function refFormatOf(ref: CompiledContent, id: string): FormatId | null {
  const levels = (ref as unknown as { warPath?: { levels: Record<string, { format: FormatId } | undefined> } }).warPath?.levels;
  return levels?.[id]?.format ?? null;
}

/** The first `wpLevels` War Path levels of each of `wpRegions` (the War Path win-rate rows, review 9b). */
export function earlyLevels(content: CompiledContent, o: Pick<RowsOptions, 'wpRegions' | 'wpLevels'>): (WarPathLevelRow & { tier: number })[] {
  return o.wpRegions.flatMap((r) => warPathLevels(content, [r]).slice(0, o.wpLevels));
}

/**
 * The levels the War Path rows play: the early levels, or with `wpIds` those levels of `wpRegions` wherever they sit
 * in the order, side nodes included (item 15 push 55: Gunpowder s1 and s2 come after L10).
 */
export function wpLevelsOf(content: CompiledContent, o: Pick<RowsOptions, 'wpRegions' | 'wpLevels' | 'wpIds'>): (WarPathLevelRow & { tier: number })[] {
  const ids = o.wpIds;
  if (ids === undefined) return earlyLevels(content, o);
  return warPathLevels(content, o.wpRegions, true).filter((l) => ids.includes(l.id));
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
  /** The player's deck (PLAN 10.9): GATES' stand-in or the starter deck. */
  deck: WpDeck;
  /** The bot's card level on the drop's row, and the player's (the live game's bot level of the level). */
  botLevel: number;
  playerLevel: number;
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
    ...(o.wpIds ? { wpIds: o.wpIds } : {}),
    ...(o.variant ? { variant: o.variant } : {}),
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
  const wpContent = o.variant ? contentVariant(content, o.variant) : content;
  const ref = referenceContent(signatureDrop());
  for (const l of wpLevelsOf(wpContent, o)) {
    const player = liveBotLevel(l.id, l.botLevel);
    const refFormat = refFormatOf(ref, l.id);
    const liveIn = refFormat === null ? ' (no such level)' : refFormat === l.format ? '' : ` in ${refFormat}`;
    for (const deck of WP_DECKS) {
      const tag = wpTag(deck, l.id);
      const d = played.filter((r) => r.tag === tag);
      const lv = played.filter((r) => r.tag === `live.${tag}`);
      const row: WarPathRow = { id: l.id, deck, botLevel: l.botLevel, playerLevel: player, region: l.region, format: l.format, general: l.general, tier: l.tier, matches: d.length, drop: winRate(d), live: winRate(lv), diff: rowDiff(d, lv) };
      warPath.push(row);
      const levels = l.botLevel === player ? `level ${player}` : `the bot at level ${l.botLevel}, the player at ${player}`;
      checks.push(
        infoCheck(
          tag,
          `War Path ${l.id} (${l.format}, ${l.general} at tier ${l.tier}, ${levels}): the new player's win rate with ${deck === 'standin' ? "GATES' stand-in" : 'the starter deck'}, drop against live`,
          `drop ${fmtEstimate(row.drop, 1, '%')}; live${liveIn} ${fmtEstimate(row.live, 1, '%')}; drop − live ${fmtEstimate(row.diff, 1, ' pts')}`,
          'reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding)',
        ),
      );
    }
  }
  const heavy: RowsData['heavy'] = [];
  for (const f of o.mirrorFormats) {
    const shares = played.filter((r) => r.tag === `item13.${f}`).map((r) => heavyShare(content, r.summary)).filter((x): x is number => x !== null);
    heavy.push({ format: f, matches: shares.length, winnersHeavySharePct: mean(shares) });
    checks.push(infoCheck(`item13.heavyShare.${f}`, `Heavy share of winning armies, tier VII mirror (${f})`, `${fmtPct(mean(shares), 1)} over ${shares.length} matches`, 'G8: reported (28.5-31.2% before the drop)'));
  }
  const notes = ["War Path levels play without their modifiers and boss bases; the player's cards play at the live game's bot level of the level, the bot's at the content's (PLAN 10.9)."];
  if (o.variant) notes.push(`The drop's War Path rows play the content variant \`${o.variant}\` (a diagnosis); the live rows play the live game.`);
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
      ['Level', 'Deck', 'Window', 'General (tier)', 'Bot level (player)', 'Matches a content', 'Drop [95% CI]', 'Live [95% CI]', 'Drop − live [95% CI]'],
      (r.data.warPath ?? []).map((x) => [x.id, x.deck ?? 'standin', x.format, `${x.general} (${x.tier})`, x.botLevel === undefined ? '-' : `${x.botLevel} (${x.playerLevel})`, x.matches, fmtEstimate(x.drop, 1, '%'), fmtEstimate(x.live, 1, '%'), fmtEstimate(x.diff, 1, ' pts')]),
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
