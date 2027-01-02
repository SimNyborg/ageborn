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
import type { AgeId, BotProfile, CardId, CompiledContent, MatchConfig, MatchOutcome, PowerSlot, SaveDoc, SideConfig } from '@/contracts';
import { isReleased, type Content, type DailyDifficulty } from '@/content';
import { fnv1a32, randInt, seedSfc32, sfc32Next } from '@/core';
import { dailyDrawOn, type DailyDraw } from './daily';
import { formatAges } from './formats';
import { fortSlotUnlocked, wallOf } from './forts';
import { allowedPlan, generalDef, levelsFor } from './matchmaking';
import { fieldSlotUnlocked } from './powers';
import { starterPower } from './tables';
import { dayFromKey, dayKeyOf } from './time';

/**
 * The version of the leaderboard's own rules (the builder below, the points, the pairings), which the content hash
 * does not cover: the Daily's challenge table, the difficulty tiers, the Generals' War Plans and the AI's tables
 * can change with the hash standing still. It is part of the game version a run names (`<hash>.<SIM_VERSION>.b<n>`),
 * so a tab opened before a rules change never plays a match the server checks differently. Raise it with any change
 * to what `boardRunSetup` builds or `dayResult` scores (`src/app/test/boardRules.test.ts` pins both).
 * 1: the first builder (Field and Fort slots empty). 2: both sides play Home, Field and Fort (the BOARD-SLOTS ruling).
 * 3: tiers VIII-X build one base turret on spare gold, not two (TOP-TIERS 2a): the veteran and warlord opponents play
 * differently. 4: a bot's lane power counts only enemies over a quarter of their HP, and a lane power or a strike
 * waits while the bot's own harmful cast is still acting (MERGE15 push 57, ruling 4): two runs move.
 */
export const BOARD_RULES_VERSION = 4;

/** The game version a leaderboard run names: content numbers, sim rules and the board's own rules. */
export function boardVersionId(contentHash: string, simVersion: string): string {
  return `${contentHash}.${simVersion}.b${BOARD_RULES_VERSION}`;
}

/**
 * The AI tier of Today's army's Fort cards on every difficulty, so the army is the same at each. The tier only picks the
 * kind of fort (`botFortCard`); today every tier gives the same cards, and it starts to matter when the Mint ships.
 */
export const BOARD_ARMY_FORT_TIER = 8;

/**
 * Whether Today's army and counted leaderboard runs are open for this save: once both the Field and the Fort slot are
 * (design 4.4 as ruled for BOARD-SLOTS: a leaderboard run plays both slots, and forts are not met before they are
 * taught, bug hunt 2026-10-01 #16). Until then the Daily plays exactly as it does without the leaderboard.
 */
export function boardRunsOpen(s: SaveDoc | null): boolean {
  return fieldSlotUnlocked(s) && fortSlotUnlocked(s);
}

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

function starterOr(t: Content, age: AgeId, slot: PowerSlot): CardId | null {
  try {
    return starterPower(t, age, slot);
  } catch {
    return null;
  }
}

/** A plan's power for a slot when it is a released power of that age and slot, else the age's starter. */
function slotPower(t: Content, age: AgeId, slot: PowerSlot, id: CardId | null | undefined): CardId | null {
  const def = id ? t.powers[id] : undefined;
  return id && def && def.age === age && def.slot === slot && isReleased(t, id) ? id : starterOr(t, age, slot);
}

/** Fills Home, Field and Fort in every age of a plan (the Fort from the AI's card for the General at `fortTier`). */
function fullSlots(t: Content, bots: BoardBots, plan: SideConfig['loadouts'], generalId: string, fortTier: number): SideConfig['loadouts'] {
  const out: SideConfig['loadouts'] = {};
  for (const age of Object.keys(plan) as AgeId[]) {
    const l = plan[age];
    if (!l) continue;
    const fort = bots.botFortCard(t, age, { generalId, tier: fortTier }) ?? wallOf(t, age);
    out[age] = { ...l, powers: { home: slotPower(t, age, 'home', l.powers.home), field: slotPower(t, age, 'field', l.powers.field) }, fort };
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
  // Every leaderboard run plays Home, Field and Fort on both sides (DESIGN A2.9.1, A9.1, A16.14.6), from the two
  // Generals' own plans: the save's slot locks never apply (the board ignores the save), and neither does the
  // ownership filter on a bot's powers. The opponent's forts are its own at its tier; Today's army's at tier VIII.
  const player: SideConfig = { label: army.nameKey, isBot: false, loadouts: fullSlots(t, bots, armyPlan, army.id, BOARD_ARMY_FORT_TIER), levels, skins: {} };
  const foe: SideConfig = { label: opp.nameKey, isBot: true, loadouts: fullSlots(t, bots, oppPlan, opp.id, tier), levels: { ...levels }, skins: {} };
  const seed = runSeed(draw.dailySeed, nonce);
  const config: MatchConfig = { seed, format: ch.format, content: t, sides: [player, foe], modifiers: [draw.modifier] };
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
