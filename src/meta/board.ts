/**
 * The Daily leaderboard's rules (queue item 41, design 4.2-4.5): the one builder of a leaderboard run's match, the
 * points, seasons and places. Pure and deterministic: the browser and the board server (`server/shared/boardRun.ts`)
 * both call `boardRunSetup`, so the match a player plays and the match the server re-simulates are built by the same
 * code and cannot drift.
 *
 * A leaderboard run ignores the save: everyone on a date and difficulty fights the same AI General with the same
 * modifier, leading the same army (Today's army, design 4.2), at the Daily's standard level. Only the dice differ: the
 * run's seed comes from a nonce the server deals at the start.
 *
 * The AI's own tables (the bot profile, the bot's Fort cards) arrive by injection (`BoardBots`): meta never imports
 * the AI (DESIGN B2).
 */
import type { AgeId, BotProfile, CardId, CompiledContent, MatchConfig, MatchOutcome, SideConfig } from '@/contracts';
import type { Content, DailyDifficulty } from '@/content';
import { fnv1a32, randInt, seedSfc32, sfc32Next } from '@/core';
import { dailyDrawOn, type DailyDraw } from './daily';
import { formatAges } from './formats';
import { applyFortMatchRule } from './forts';
import { allowedPlan, generalDef, levelsFor } from './matchmaking';
import { applyPowerMatchRule } from './powers';
import { dayFromKey, dayKeyOf } from './time';

/** The day of a canonical `YYYY-MM-DD` key (a real calendar date), or null. */
export function boardDayIndex(key: string): number | null {
  const day = dayFromKey(key);
  return day !== null && dayKeyOf(day) === key ? day : null;
}

/** The AI tables a run's setup needs (the app and the server pass `@/ai`'s). */
export interface BoardBots {
  botProfile(content: CompiledContent, o: { generalId: string; tier: number }): BotProfile;
  botFortCard(content: CompiledContent, age: AgeId, o: { generalId: string; tier: number }): CardId | null;
}

export const BOARD_DIFFICULTIES: readonly DailyDifficulty[] = ['recruit', 'veteran', 'warlord'];

/** Everything a leaderboard run is: the same for every player on a date and difficulty except the dice (the nonce). */
export interface BoardRunSetup {
  date: string;
  difficulty: DailyDifficulty;
  nonce: number;
  draw: DailyDraw;
  /** The AI General the player fights (labelled AI). */
  opponentGeneral: string;
  /** Today's army: the Daily General whose War Plan the player leads (never the opponent's own). */
  armyGeneral: string;
  tier: number;
  config: MatchConfig;
  /** The opponent's bot profile (no new-player mistakes, ever). */
  profile: BotProfile;
  /** The Final Bell's tick (points' speed term) and the hard cap the re-simulation never passes. */
  bellTick: number;
  maxTicks: number;
}

/** A7.2: "The bot RNG is seeded from hash(matchSeed, side)" (the same as `app/battle.ts botSeed`). */
export function boardBotSeed(matchSeed: number, side: 0 | 1): number {
  return fnv1a32(`${matchSeed}:${side}`);
}

/** The run's seed (design 4.2): `fnv1a32(dailySeed + ':' + nonce)`. */
export function runSeed(dailySeed: number, nonce: number): number {
  return fnv1a32(`${dailySeed}:${nonce >>> 0}`);
}

/**
 * Today's army (design 4.2): another Daily General, drawn from the day seed after the day's own draws (modifier,
 * General, match seed), so every date keeps its modifier, General and seed. Never the opponent's own.
 */
export function todaysArmy(t: Content, draw: DailyDraw): string {
  const ch = t.dailyModifiers.challenge;
  const rng = seedSfc32(draw.dailySeed);
  // replay the day's three draws (daily.ts dailyDrawOn): modifier, General, match seed
  randInt(rng, t.dailyModifiers.order.length);
  randInt(rng, ch.generals.length);
  sfc32Next(rng);
  const others = ch.generals.filter((g) => g !== draw.generalId);
  return others[randInt(rng, others.length)] ?? others[0] ?? draw.generalId;
}

/** The day's General and Today's army for a date key, or null for a bad date (the Daily card and the board). */
export function boardDay(t: Content, date: string): { draw: DailyDraw; opponent: string; army: string } | null {
  const day = boardDayIndex(date);
  if (day === null) return null;
  const draw = dailyDrawOn(t, day);
  return { draw, opponent: draw.generalId, army: todaysArmy(t, draw) };
}

function legendariesOf(t: Content, plan: Partial<Record<string, { units: readonly (CardId | null)[] }>>): Partial<Record<string, CardId>> {
  const out: Partial<Record<string, CardId>> = {};
  for (const [age, l] of Object.entries(plan)) {
    const id = l?.units.find((u) => u !== null && t.units[u]?.rarity === 'legendary');
    if (id) out[age] = id;
  }
  return out;
}

/** Builds a leaderboard run's whole match. Throws on an unknown date or difficulty (callers validate both first). */
export function boardRunSetup(t: Content, bots: BoardBots, date: string, difficulty: DailyDifficulty, nonce: number): BoardRunSetup {
  const day = boardDayIndex(date);
  if (day === null) throw new Error(`board: bad date ${date}`);
  const ch = t.dailyModifiers.challenge;
  const tier = ch.difficulties[difficulty];
  if (tier === undefined) throw new Error(`board: bad difficulty ${difficulty}`);
  const draw = dailyDrawOn(t, day);
  const opp = generalDef(t, draw.generalId) ?? generalDef(t, 'pip');
  const armyId = todaysArmy(t, draw);
  const army = generalDef(t, armyId);
  if (!opp || !army) throw new Error('board: the content has no Daily Generals');
  const ages = formatAges(t, ch.format);
  const std = ch.standardLevel;
  const armyPlan = allowedPlan(t, army.warPlan, ages, 'epic', {}, null);
  // A6.8's Legendary rule reads Today's army, so the opponent is the same for everyone
  const oppPlan = allowedPlan(t, opp.warPlan, ages, 'epic', legendariesOf(t, armyPlan), null);
  const levels = levelsFor(t, std);
  const player: SideConfig = { label: army.nameKey, isBot: false, loadouts: armyPlan, levels, skins: {} };
  const foe: SideConfig = { label: opp.nameKey, isBot: true, loadouts: oppPlan, levels: { ...levels }, skins: {} };
  const seed = runSeed(draw.dailySeed, nonce);
  let config: MatchConfig = { seed, format: ch.format, content: t, sides: [player, foe], modifiers: [draw.modifier] };
  config = applyPowerMatchRule(config, null, 'daily');
  // the opponent brings its own Fort cards (app/matchSetup.ts withBotForts), then the fort match rule applies
  const withForts = (s: SideConfig): SideConfig => {
    const loadouts: SideConfig['loadouts'] = {};
    for (const age of Object.keys(s.loadouts) as AgeId[]) {
      const l = s.loadouts[age];
      if (!l) continue;
      loadouts[age] = (l.fort ?? null) === null ? { ...l, fort: bots.botFortCard(t, age, { generalId: opp.id, tier }) } : l;
    }
    return { ...s, loadouts };
  };
  config = applyFortMatchRule({ ...config, sides: [config.sides[0], withForts(config.sides[1])] }, null, 'daily');
  const f = t.formats[ch.format];
  const bellMs = f?.finalBellMs ?? f?.endByMs ?? 750_000;
  const bellTick = Math.ceil(bellMs / 50);
  return {
    date,
    difficulty,
    nonce: nonce >>> 0,
    draw,
    opponentGeneral: opp.id,
    armyGeneral: army.id,
    tier,
    config,
    profile: bots.botProfile(t, { generalId: opp.id, tier }),
    bellTick,
    // two minutes past the Bell (the spike's maxTicksFor): a real Daily never meets it
    maxTicks: bellTick + 2400,
  };
}

// ---- points (design 4.3) --------------------------------------------------------------------------------------

/** A win's base points by difficulty, the speed and loss maxima. */
export const BOARD_POINTS = { win: { recruit: 100, veteran: 200, warlord: 300 }, speed: 100, loss: 50 } as const;

/** `round(n / d)` for non-negative integers, halves up. */
function roundDiv(n: number, d: number): number {
  return Math.floor((2 * n + d) / (2 * d));
}

export interface DayResult {
  points: number;
  /** 'w' won, 'l' lost (a Retreat included), 'd' a draw. */
  r: 'w' | 'l' | 'd';
  /** The sim's reason (baseDestroyed, retreat, finalBell, ...). */
  why: string;
  tick: number;
  /** The player's base and the enemy base left, whole percent (0-100). */
  base: number;
  foe: number;
}

/**
 * Daily points from an outcome. A win: 100 / 200 / 300 by difficulty, plus speed `round(100 × (bell − endTick) /
 * bell)`, plus the base's HP in whole percent. Not won: `round(50 × the share of the enemy base destroyed)`, 0-50.
 */
export function dayResult(o: MatchOutcome, difficulty: DailyDifficulty, bellTick: number): DayResult {
  const base = Math.max(0, Math.min(100, roundDiv(Math.max(0, o.baseHpBp[0]), 100)));
  const foe = Math.max(0, Math.min(100, roundDiv(Math.max(0, o.baseHpBp[1]), 100)));
  const r = o.winner === 0 ? 'w' : o.winner === 1 ? 'l' : 'd';
  let points: number;
  if (r === 'w') {
    const left = Math.max(0, bellTick - Math.min(o.tick, bellTick));
    points = BOARD_POINTS.win[difficulty] + roundDiv(BOARD_POINTS.speed * left, bellTick) + base;
  } else {
    const destroyedBp = 10_000 - Math.max(0, Math.min(10_000, o.baseHpBp[1]));
    points = roundDiv(BOARD_POINTS.loss * destroyedBp, 10_000);
  }
  return { points, r, why: o.reason, tick: o.tick, base, foe };
}

// ---- seasons and places (design 4.4, 4.5) -----------------------------------------------------------------------

/** A season is the calendar month of the Daily's date key: `YYYY-MM`, or null for a bad date. */
export function seasonOf(date: string): string | null {
  return boardDayIndex(date) === null ? null : date.slice(0, 7);
}

/** The days that count in a season. */
export const SEASON_BEST_DAYS = 10;

/** A season total: the sum of the best 10 day values (a day's value is its best counted run). */
export function seasonTotal(dayValues: readonly number[]): number {
  return [...dayValues]
    .filter((v) => Number.isInteger(v) && v >= 0)
    .sort((a, b) => b - a)
    .slice(0, SEASON_BEST_DAYS)
    .reduce((s, v) => s + v, 0);
}

/**
 * Where a score would place among a board's points (design 4.3: equal points share a place, so 1, 2, 2, 4). The
 * "You (not listed)" row: worked out on the device from the public board, nothing sent.
 */
export function placeFor(score: number, points: readonly number[]): number {
  let better = 0;
  for (const p of points) if (p > score) better += 1;
  return better + 1;
}
