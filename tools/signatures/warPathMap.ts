/**
 * WAR-PATH-WALLS (docs/briefs/war-path-walls.md): the new player's win rate on every War Path level, the side nodes
 * included, with `sigrows`' War Path set-up (`rows.ts`): GATES' stand-in and the starter deck against the level's
 * General at the level's Normal tier, with the General's War Plan, the player's cards at the live game's bot level
 * of the level and the bot's at the content's, each seed played from both sides.
 *
 *   npx tsx tools/signatures/warPathMap.ts [--arms live,drop1] [--seeds 40] [--ids a,b] [--regions a,b]
 *                                          [--plan <general>] [--brain <general>] [--all] [--workers 4] [--json out.json]
 *
 * `--arms`: `live` (today's map) and `drop1` (signature drop 1, live next); both by default, on the same seeds.
 * `--drop n` makes the `drop1` arm play signature drop n instead (default 1).
 * `--patch file.json` (the env `AGEBORN_PATCH`, `tools/lib/patch.ts`) deep-merges a content patch over the played
 * content of the `drop1` arm, or of the `live` arm when it is the only one (the bot's brain and the War Plans the jobs
 * play both come from it).
 * `--players standin,starter,tiered` picks the player sides; `--tiered-at region` plays the tier-matched player at the
 * region's Normal base tier instead of the level's.
 * `--skirmish <general> [--tiers 3,5,7] [--formats short] [--level 7]`: the General's Skirmish against the stand-in
 * instead of the map (live content, with `--patch`).
 * `--plan <general>`: the bot plays that General's War Plan instead of its own; `--brain <general>`: the bot seat is
 * that General (its personality and weights) with the level's own plan. Both are the brief's take-one-away reads.
 *
 * A level the stand-in cannot play is "not readable" and not played unless `--all`: the onboarding levels (a scripted
 * start), the levels with a modifier (the job has no `modifiers`) and the bosses (no `sideMods`: the +50% base and the
 * extra turret). Star goals do not change the win and are ignored.
 *
 * Walls (the brief): a readable level more than 30 points under the mean of the two nearest readable levels of its
 * region whose role is the same or harder, a role's hardness being its `tierOffset` (the content's own measure);
 * also any level after region 1 that a new player wins more than 95% of the time.
 */
import { writeFileSync } from 'node:fs';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import type { AgeId, CompiledContent, FormatId } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import { baselinePlan, type Plan } from '../lib/plans';
import { progressPrinter, runJobs } from '../lib/runner';
import { setSignatureDrop } from '../lib/signatures';
import { generalPlan, liveBotLevel, newPlayerPlan, starterDeckPlan } from './rows';

/**
 * The player's side: GATES' stand-in and the starter deck (the Balanced script, `rows.ts`), or the tier-matched
 * player bot of A18.7.2 (`tiered`): the Balanced General at the level's own Normal tier with the baseline plan, its
 * cards at the level's bot level (part 2 of the brief).
 */
export const WP_PLAYERS = ['standin', 'starter', 'tiered'] as const;
export type WpDeck = (typeof WP_PLAYERS)[number];

/** A18.7.2's target win rate per role for the tier-matched player bot on Normal (percent); side nodes have none. */
export const ROLE_BANDS: Readonly<Record<string, readonly [number, number]>> = {
  intro: [85, 95],
  practice: [65, 80],
  mix: [65, 80],
  feature: [60, 75],
  lieutenant: [40, 55],
  relief: [80, 90],
  ramp: [60, 75],
  puzzle: [50, 65],
  spike: [35, 50],
  boss: [25, 40],
};

/** A18.7.2's check: more than `by` points under its band is a wall, more than `by` over it too easy; null inside. */
export function bandMiss(role: string, pct: number, by = 10): 'under' | 'over' | null {
  const band = ROLE_BANDS[role];
  if (!band || Number.isNaN(pct)) return null;
  return pct < band[0] - by ? 'under' : pct > band[1] + by ? 'over' : null;
}

export type WpArm = 'live' | 'drop1';

export interface MapLevel {
  id: string;
  region: AgeId;
  index: number;
  role: string;
  format: FormatId;
  general: string;
  tierOffset: number;
  tier: number;
  /** The region's Normal base tier (before the role's offset), clamped like the level's tier. */
  regionTier: number;
  botLevel: number;
  playerLevel: number;
  /** Why the stand-in cannot play it, or null. */
  unreadable: string | null;
}

interface RawLevel {
  id: string;
  region: AgeId;
  index: number;
  role: string;
  format: FormatId;
  general: string;
  tierOffset: number;
  botLevel: number;
  modifiers: string[];
  boss: unknown;
  onboarding: unknown;
}

interface RawWarPath {
  levels: Record<string, RawLevel>;
  order: string[];
  regions: { age: AgeId; baseTier: number }[];
  difficulty: { tierOffset: Record<string, number>; legendaryTier: number };
}

const warPathOf = (c: CompiledContent): RawWarPath | undefined => (c as unknown as { warPath?: RawWarPath }).warPath;

/** Every level of the content's map, the side nodes after their region's levels, in map order. */
export function mapLevels(content: CompiledContent): MapLevel[] {
  const wp = warPathOf(content);
  if (!wp) return [];
  const sides = Object.keys(wp.levels).filter((id) => !wp.order.includes(id));
  const ids = wp.regions.flatMap((r) => [...wp.order.filter((id) => wp.levels[id]?.region === r.age), ...sides.filter((id) => wp.levels[id]?.region === r.age).sort()]);
  return ids.map((id) => {
    const l = wp.levels[id] as RawLevel;
    const base = wp.regions.find((r) => r.age === l.region)?.baseTier ?? 0;
    const tier = Math.max(0, Math.min(wp.difficulty.legendaryTier, base + l.tierOffset + (wp.difficulty.tierOffset['normal'] ?? 0)));
    const unreadable = l.onboarding ? 'onboarding (a scripted start)' : l.boss ? 'boss base (+50% base HP, an extra turret)' : l.modifiers.length > 0 ? `modifier ${l.modifiers.join(', ')}` : null;
    const regionTier = Math.max(0, Math.min(wp.difficulty.legendaryTier, base + (wp.difficulty.tierOffset['normal'] ?? 0)));
    return { id, region: l.region, index: l.index, role: l.role, format: l.format, general: l.general, tierOffset: l.tierOffset, tier, regionTier, botLevel: l.botLevel, playerLevel: liveBotLevel(id, l.botLevel), unreadable };
  });
}

export interface MapOptions {
  arms: readonly WpArm[];
  seeds: number;
  seed: number;
  ids?: readonly string[];
  regions?: readonly AgeId[];
  /** Play the levels the stand-in cannot model too (for a look, never counted). */
  all?: boolean;
  /** The bot plays this General's War Plan instead of the level's. */
  plan?: string;
  /** The bot seat is this General with the level's own plan. */
  brain?: string;
  /** The player sides to play (default all three). */
  players?: readonly WpDeck[];
  /**
   * The tier-matched player's tier: the level's own (default: the role's offset moves both sides) or the region's
   * Normal base tier (the offset moves the level's General alone).
   */
  tieredAt?: 'level' | 'region';
}

export const mapTag = (arm: WpArm, deck: WpDeck, id: string): string => `${arm}.${deck}.${id}`;

/**
 * The jobs: per level, deck and arm, `seeds` seeds from both sides. The run's content is drop 1 when the `drop1` arm
 * is asked for (the `live` arm then plays the `live` variant, drop 1's reference), else the live game.
 */
export function mapJobs(o: MapOptions, played: CompiledContent = o.arms.includes('drop1') ? contentFor({ signatures: 1 }) : liveContent): MatchJob[] {
  // the played arm reads its levels from the played content (a patched level's tier and bot level included); the live
  // arm beside drop 1 plays the unpatched live game
  const levels = new Map<WpArm, MapLevel[]>([['live', mapLevels(o.arms.includes('drop1') ? liveContent : played)], ['drop1', mapLevels(played)]]);
  const decks: Record<Exclude<WpDeck, 'tiered'>, Plan> = { standin: newPlayerPlan(played), starter: starterDeckPlan(played) };
  const jobs: MatchJob[] = [];
  for (const arm of o.arms) {
    const variant = arm === 'live' && o.arms.includes('drop1') ? { variant: 'live' } : {};
    for (const l of levels.get(arm) ?? []) {
      if (o.ids && !o.ids.includes(l.id)) continue;
      if (o.regions && !o.regions.includes(l.region)) continue;
      if (l.unreadable !== null && o.all !== true) continue;
      const plan = generalPlan(played, o.plan ?? l.general) ?? baselinePlan(played);
      const seat: MatchJob['seats'][number] = { kind: 'bot', generalId: o.brain ?? l.general, tier: l.tier };
      const stand: MatchJob['seats'][number] = { kind: 'proxy', proxy: 'balanced' };
      for (const deck of o.players ?? WP_PLAYERS) {
        const tag = mapTag(arm, deck, l.id);
        if (deck === 'tiered') {
          // the tier-matched player bot: both sides' cards at the level's bot level
          const me: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: o.tieredAt === 'region' ? l.regionTier : l.tier };
          const base = baselinePlan(played);
          for (let k = 0; k < o.seeds; k += 1) {
            jobs.push({ id: jobs.length, tag, seed: o.seed + k, format: l.format, level: l.botLevel, plans: [base, plan], seats: [me, seat], subject: 0, ...variant });
            jobs.push({ id: jobs.length, tag, seed: o.seed + k, format: l.format, level: l.botLevel, plans: [plan, base], seats: [seat, me], subject: 1, ...variant });
          }
          continue;
        }
        for (let k = 0; k < o.seeds; k += 1) {
          const lv = (subject: 0 | 1): Pick<MatchJob, 'levels'> => (l.playerLevel !== l.botLevel ? { levels: subject === 0 ? [l.playerLevel, l.botLevel] : [l.botLevel, l.playerLevel] } : {});
          jobs.push({ id: jobs.length, tag, seed: o.seed + k, format: l.format, level: l.playerLevel, plans: [decks[deck], plan], seats: [stand, seat], subject: 0, ...variant, ...lv(0) });
          jobs.push({ id: jobs.length, tag, seed: o.seed + k, format: l.format, level: l.playerLevel, plans: [plan, decks[deck]], seats: [seat, stand], subject: 1, ...variant, ...lv(1) });
        }
      }
    }
  }
  return jobs;
}

/** The subject's score (draws half) in percent, and the match count. */
export function winPct(rs: readonly JobResult[]): { pct: number; n: number } {
  const score = rs.reduce((a, r) => a + (r.summary.winner === null ? 0.5 : r.summary.winner === r.subject ? 1 : 0), 0);
  return { pct: rs.length > 0 ? (score * 100) / rs.length : Number.NaN, n: rs.length };
}

export interface MapRow extends MapLevel {
  arm: WpArm;
  /** Per deck: win percent and matches (NaN when not played). */
  win: Record<WpDeck, { pct: number; n: number }>;
}

export interface WallRow {
  arm: WpArm;
  deck: WpDeck;
  id: string;
  pct: number;
  neighbours: string[];
  neighbourMean: number;
  kind: 'wall' | 'too easy';
}

/**
 * The walls of one arm and deck (see the module doc). Pure.
 */
export function findWalls(rows: readonly MapRow[], arm: WpArm, deck: WpDeck, gap = 30, easy = 95): WallRow[] {
  const out: WallRow[] = [];
  const mine = rows.filter((r) => r.arm === arm && r.unreadable === null && !Number.isNaN(r.win[deck].pct));
  const firstRegion = mine[0]?.region;
  for (const r of mine) {
    const peers = mine
      .filter((p) => p.region === r.region && p.id !== r.id && p.tierOffset >= r.tierOffset)
      .sort((a, b) => Math.abs(a.index - r.index) - Math.abs(b.index - r.index) || a.index - b.index)
      .slice(0, 2);
    if (peers.length === 2) {
      const m = (peers[0]!.win[deck].pct + peers[1]!.win[deck].pct) / 2;
      if (r.win[deck].pct < m - gap) out.push({ arm, deck, id: r.id, pct: r.win[deck].pct, neighbours: peers.map((p) => p.id), neighbourMean: m, kind: 'wall' });
    }
    if (r.region !== firstRegion && r.win[deck].pct > easy) out.push({ arm, deck, id: r.id, pct: r.win[deck].pct, neighbours: [], neighbourMean: Number.NaN, kind: 'too easy' });
  }
  return out;
}

/**
 * A General's Skirmish read (the brief's side check on a plan change): GATES' stand-in against the General with his
 * War Plan at each tier, each seed from both sides, at card level `level` both (Skirmish plays the player's levels).
 */
export function skirmishJobs(content: CompiledContent, general: string, tiers: readonly number[], formats: readonly FormatId[], seeds: number, seed: number, level: number): MatchJob[] {
  const me = newPlayerPlan(content);
  const plan = generalPlan(content, general) ?? baselinePlan(content);
  const stand: MatchJob['seats'][number] = { kind: 'proxy', proxy: 'balanced' };
  const jobs: MatchJob[] = [];
  for (const format of formats) {
    for (const tier of tiers) {
      const seat: MatchJob['seats'][number] = { kind: 'bot', generalId: general, tier };
      for (let k = 0; k < seeds; k += 1) {
        jobs.push({ id: jobs.length, tag: `skirmish.${format}.t${tier}`, seed: seed + k, format, level, plans: [me, plan], seats: [stand, seat], subject: 0 });
        jobs.push({ id: jobs.length, tag: `skirmish.${format}.t${tier}`, seed: seed + k, format, level, plans: [plan, me], seats: [seat, stand], subject: 1 });
      }
    }
  }
  return jobs;
}

async function skirmishMain(general: string): Promise<void> {
  const patch = arg('--patch');
  if (patch) process.env[PATCH_ENV] = patch;
  setSignatureDrop(0);
  const tiers = (list('--tiers') ?? ['3', '5', '7']).map(Number);
  const formats = (list('--formats') ?? ['short']) as FormatId[];
  const jobs = skirmishJobs(patchedGameContent(), general, tiers, formats, Number(arg('--seeds') ?? 50), Number(arg('--seed') ?? 1), Number(arg('--level') ?? 7));
  const run = await runJobs(jobs, { workers: Number(arg('--workers') ?? 4) });
  const played = playedResults(run.results);
  for (const tag of [...new Set(jobs.map((j) => j.tag))]) {
    const w = winPct(played.filter((r) => r.tag === tag));
    console.log(`${tag} ${general}${patch ? ` (${patch})` : ''}: the stand-in wins ${w.pct.toFixed(1)}% of ${w.n}`);
  }
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const list = (name: string): string[] | undefined => arg(name)?.split(',').filter((x) => x.length > 0);
const f1 = (x: number): string => (Number.isNaN(x) ? '-' : x.toFixed(1));

async function main(): Promise<void> {
  const arms = (list('--arms') ?? ['live', 'drop1']) as WpArm[];
  for (const a of arms) if (a !== 'live' && a !== 'drop1') throw new Error(`--arms: "${a}" is not live or drop1`);
  const patch = arg('--patch');
  if (patch) process.env[PATCH_ENV] = patch;
  // `--drop n`: the `drop1` arm plays signature drop n (BALANCE-WINDOW-1 reads drop 2's bands)
  const drop = Number(arg('--drop') ?? 1);
  setSignatureDrop(arms.includes('drop1') ? drop : 0);
  const o: MapOptions = {
    arms,
    seeds: Number(arg('--seeds') ?? 40),
    seed: Number(arg('--seed') ?? 1),
    ...(list('--ids') ? { ids: list('--ids') as string[] } : {}),
    ...(list('--regions') ? { regions: list('--regions') as AgeId[] } : {}),
    ...(process.argv.includes('--all') ? { all: true } : {}),
    ...(arg('--plan') ? { plan: arg('--plan') as string } : {}),
    ...(arg('--brain') ? { brain: arg('--brain') as string } : {}),
    ...(list('--players') ? { players: list('--players') as WpDeck[] } : {}),
    ...(arg('--tiered-at') === 'region' ? { tieredAt: 'region' as const } : {}),
  };
  // the played content with the patch, so a patched War Plan reaches the job's plan as well as the bot's brain
  const jobs = mapJobs(o, patchedGameContent());
  const run = await runJobs(jobs, { workers: Number(arg('--workers') ?? 4), onProgress: progressPrinter('warpath') });
  const played = playedResults(run.results);
  const crashed = run.results.length - played.length;
  const played1 = patchedGameContent();
  const rows: MapRow[] = [];
  for (const arm of arms) {
    for (const l of mapLevels(arm === 'live' && arms.includes('drop1') ? liveContent : played1)) {
      if (o.ids && !o.ids.includes(l.id)) continue;
      if (o.regions && !o.regions.includes(l.region)) continue;
      const win = Object.fromEntries(WP_PLAYERS.map((d) => [d, winPct(played.filter((r) => r.tag === mapTag(arm, d, l.id)))])) as MapRow['win'];
      rows.push({ ...l, arm, win });
    }
  }
  const walls = arms.flatMap((a) => (['standin', 'starter'] as const).flatMap((d) => findWalls(rows, a, d)));
  const out: string[] = [`# War Path map, ${o.seeds} seeds a side (${jobs.length} matches, ${crashed} crashed; bots: ${run.botSource})`, ''];
  if (o.plan || o.brain || patch) out.push(`Take-one-away: ${[o.plan ? `plan of ${o.plan}` : '', o.brain ? `brain of ${o.brain}` : '', patch ? `patch ${patch}` : ''].filter(Boolean).join(', ')}`, '');
  out.push('| level | role | band | format | General (tier) | bot (player) | live stand-in | live starter | live tiered | drop 1 stand-in | drop 1 starter | drop 1 tiered | note |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const l of mapLevels(played1)) {
    if (o.ids && !o.ids.includes(l.id)) continue;
    if (o.regions && !o.regions.includes(l.region)) continue;
    const at = (arm: WpArm): MapRow | undefined => rows.find((r) => r.arm === arm && r.id === l.id);
    const cell = (arm: WpArm, d: WpDeck): string => f1(at(arm)?.win[d].pct ?? Number.NaN);
    const band = ROLE_BANDS[l.role];
    const tiered = (arm: WpArm): string => {
      const pct = at(arm)?.win.tiered.pct ?? Number.NaN;
      const miss = bandMiss(l.role, pct);
      return `${f1(pct)}${miss === 'under' ? ' **under**' : miss === 'over' ? ' **over**' : ''}`;
    };
    out.push(`| ${l.id.replace('wp.', '')} | ${l.role} | ${band ? `${band[0]}-${band[1]}` : '-'} | ${l.format} | ${l.general} (${l.tier}) | ${l.botLevel} (${l.playerLevel}) | ${cell('live', 'standin')} | ${cell('live', 'starter')} | ${tiered('live')} | ${cell('drop1', 'standin')} | ${cell('drop1', 'starter')} | ${tiered('drop1')} | ${l.unreadable ? `not readable: ${l.unreadable}` : ''} |`);
  }
  out.push('', '## The tier-matched player against the role bands (A18.7.2: more than 10 points off)', '', '| arm | level | role | band | tiered % | miss |', '|---|---|---|---|---|---|');
  for (const r of rows) {
    const miss = r.unreadable === null ? bandMiss(r.role, r.win.tiered.pct) : null;
    if (miss) out.push(`| ${r.arm} | ${r.id.replace('wp.', '')} | ${r.role} | ${(ROLE_BANDS[r.role] ?? []).join('-')} | ${f1(r.win.tiered.pct)} | ${miss} |`);
  }
  out.push('', '## Walls and easy levels', '', '| arm | deck | level | win % | neighbours | their mean | kind |', '|---|---|---|---|---|---|---|');
  for (const w of walls) out.push(`| ${w.arm} | ${w.deck} | ${w.id.replace('wp.', '')} | ${f1(w.pct)} | ${w.neighbours.map((n) => n.replace('wp.', '')).join(', ')} | ${f1(w.neighbourMean)} | ${w.kind} |`);
  console.log(out.join('\n'));
  const json = arg('--json');
  if (json) writeFileSync(json, JSON.stringify({ options: o, patch: patch ?? null, matches: jobs.length, crashed, rows, walls }, null, 1));
}

if (process.argv[1]?.endsWith('warPathMap.ts')) void (arg('--skirmish') ? skirmishMain(arg('--skirmish') as string) : main());
