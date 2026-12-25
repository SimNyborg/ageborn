/**
 * The leaderboard run: its match setup and the server's re-simulation (item 41 design 4.2, 5.4).
 *
 * The server never takes a match config, a War Plan or a bot command from the client. It builds the whole match
 * itself from (content, date, difficulty, nonce), creates the opponent's bot exactly as the game does
 * (`app/battle.ts opponentController`: `createBot(profile, 1, botSeed(seed, 1), content)`), and steps the same per-tick
 * loop as the browser's `BattleSession` (`core/matchLoop`), injecting only the player's own commands at their ticks.
 *
 * PROTOTYPE NOTE (L0/L1): the design puts `boardRunConfig` in `meta/board.ts` (phase L2, the game's rules builder),
 * called by both the browser and the server. Until L2 lands, `boardRunSetup` below is the prototype of that function,
 * written to the design's rules; L2 moves it to `meta/board.ts` (or replaces it there) and this module then imports
 * it, so there is still exactly one builder. The verifier itself (`BoardCheck`) does not change.
 */
import type { AgeId, BotController, BotProfile, CardId, Command, CompiledContent, MatchConfig, MatchOutcome, SideConfig, Sim, TimedCommand } from '@/contracts';
import type { Content, DailyDifficulty } from '@/content';
import { fnv1a32, MatchLoop, randInt, seedSfc32, sfc32Next } from '@/core';
import { dailyDrawOn, type DailyDraw } from '@/meta/daily';
import { formatAges } from '@/meta/formats';
import { allowedPlan, generalDef, levelsFor } from '@/meta/matchmaking';
import { applyPowerMatchRule } from '@/meta/powers';
import { applyFortMatchRule } from '@/meta/forts';
import { dayFromKey } from '@/meta/time';

/** One version of the game the server can check runs of: its content, sim and AI (design 5.9 bundles two). */
export interface BoardEngine {
  readonly content: Content;
  readonly simVersion: string;
  createSim(cfg: MatchConfig): Sim;
  createBot(profile: BotProfile, side: 0 | 1, seed: number, content: CompiledContent): BotController;
  botProfile(content: CompiledContent, o: { generalId: string; tier: number }): BotProfile;
  botFortCard(content: CompiledContent, age: AgeId, o: { generalId: string; tier: number }): CardId | null;
}

export const DIFFICULTIES: readonly DailyDifficulty[] = ['recruit', 'veteran', 'warlord'];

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
export function botSeed(matchSeed: number, side: 0 | 1): number {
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

function legendariesOf(t: Content, plan: Partial<Record<string, { units: readonly (CardId | null)[] }>>): Partial<Record<string, CardId>> {
  const out: Partial<Record<string, CardId>> = {};
  for (const [age, l] of Object.entries(plan)) {
    const id = l?.units.find((u) => u !== null && t.units[u]?.rarity === 'legendary');
    if (id) out[age] = id;
  }
  return out;
}

/** Throws on an unknown date or difficulty (the routes validate both first). */
export function boardRunSetup(e: BoardEngine, date: string, difficulty: DailyDifficulty, nonce: number): BoardRunSetup {
  const t = e.content;
  const day = dayFromKey(date);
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
      loadouts[age] = (l.fort ?? null) === null ? { ...l, fort: e.botFortCard(t, age, { generalId: opp.id, tier }) } : l;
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
    profile: e.botProfile(t, { generalId: opp.id, tier }),
    bellTick,
    // two minutes past the Bell (the spike's maxTicksFor): a real Daily never meets it
    maxTicks: bellTick + 2400,
  };
}

/** The opponent's controller, built as the game builds it (`opponentController`). */
export function boardOpponent(e: BoardEngine, s: BoardRunSetup): BotController {
  return e.createBot(s.profile, 1, botSeed(s.config.seed, 1), s.config.content);
}

/** A player command at its tick (the run's submission, already rebuilt from the whitelist). */
export type TickedCommand = { tick: number; cmd: Command };

export interface CheckResult {
  /** Null when the sim reached `maxTicks` without an outcome (never for a real run). */
  outcome: MatchOutcome | null;
  finalHash: number;
  ticks: number;
  /** The opponent's commands in the re-simulation (the submitted ones are never used). */
  botCommands: number;
  /** The player's commands the loop injected. */
  playerCommands: number;
}

/**
 * One re-simulation, steppable in slices (design 5.4 branch 2 keeps it in memory between slices). `run(n)` steps at
 * most `n` ticks and returns true once the match has ended (or hit `maxTicks`).
 */
export class BoardCheck {
  private readonly loop: MatchLoop;
  private next = 0;
  private injected = 0;

  constructor(
    readonly setup: BoardRunSetup,
    e: BoardEngine,
    private readonly commands: readonly TickedCommand[],
  ) {
    const sim = e.createSim(setup.config);
    this.loop = new MatchLoop(sim, [{ side: 1, controller: boardOpponent(e, setup) }]);
  }

  get done(): boolean {
    return this.loop.ended || this.loop.sim.state.tick >= this.setup.maxTicks;
  }

  get tick(): number {
    return this.loop.sim.state.tick;
  }

  run(maxSteps: number = Number.MAX_SAFE_INTEGER): boolean {
    let n = 0;
    while (!this.done && n < maxSteps) {
      const t = this.loop.sim.state.tick + 1;
      const human: Command[] = [];
      // commands are sorted by tick; any before this tick were skipped by validation (never reached here)
      while (this.next < this.commands.length && (this.commands[this.next] as TickedCommand).tick <= t) {
        const c = this.commands[this.next] as TickedCommand;
        if (c.tick === t) human.push(c.cmd);
        this.next += 1;
      }
      this.injected += human.length;
      this.loop.step(human);
      n += 1;
    }
    return this.done;
  }

  result(): CheckResult {
    const sim = this.loop.sim;
    const botCommands = this.loop.commands.filter((c: TimedCommand) => c.side === 1).length;
    return { outcome: sim.state.outcome, finalHash: sim.hash(), ticks: sim.state.tick, botCommands, playerCommands: this.injected };
  }
}

/** Re-simulates a whole run in one go (design 5.4 branch 1). */
export function verifyBoardRun(e: BoardEngine, setup: BoardRunSetup, commands: readonly TickedCommand[]): CheckResult {
  const c = new BoardCheck(setup, e, commands);
  c.run();
  return c.result();
}
