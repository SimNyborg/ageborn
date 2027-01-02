/**
 * The run's commands (item 41 design 4.6 "Clean input" and "Plausible input").
 *
 * A client sends `[[tick, command], ...]`, its own side's commands only. Every command is rebuilt from a whitelist of
 * fields and value domains (the spike's `sanitizeCommand`, extended to every command kind of `contracts/commands.ts`):
 * `side`, `tick` and `seq` are never taken from the client, unknown fields are dropped, and the side is always 0.
 */
import type { Command } from '@/contracts';
import type { TickedCommand } from '../shared/boardRun';
import { MAX_COMMANDS, PLAUSIBLE } from './rules';

type Check = (v: unknown) => boolean;
const INT =
  (lo: number, hi: number): Check =>
  (v) =>
    typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi;
const ONE_OF =
  (...xs: readonly string[]): Check =>
  (v) =>
    typeof v === 'string' && xs.includes(v);
/** An aim point or a hold point in lane units; the sim clamps it. Any finite number in range. */
const POINT: Check = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100_000;

type Fields = Record<string, { check: Check; optional?: boolean }>;

/**
 * Every command kind (the `Record` type makes a new kind in the contract a compile error here). `null` marks a kind the
 * board never accepts: a Daily runs without `MatchConfig.lead`, so the lead commands (item 28) are refused here.
 */
const FIELDS: Record<Command['t'], Fields | null> = {
  train: { slot: { check: INT(0, 6) } },
  cancelTrain: { slot: { check: INT(0, 6), optional: true } },
  buildTurret: { mount: { check: INT(0, 3) }, slot: { check: INT(0, 1) } },
  replaceTurret: { mount: { check: INT(0, 3) }, slot: { check: INT(0, 1) } },
  sellTurret: { mount: { check: INT(0, 3) } },
  buyMount: {},
  research: {
    track: { check: ONE_OF('troops', 'defences', 'economy', 'command') },
    group: {
      check: ONE_OF('infantry', 'ranged', 'heavy', 'antiArmor', 'support'),
      optional: true,
    },
    rank: { check: INT(1, 3) },
    pick: { check: INT(0, 1) },
  },
  researchCancel: {},
  evolve: {},
  power: {
    slot: { check: ONE_OF('home', 'field') },
    p: { check: POINT, optional: true },
  },
  stance: {
    mode: { check: ONE_OF('charge', 'hold', 'fallback') },
    holdP: { check: POINT, optional: true },
  },
  fort: { pad: { check: INT(0, 4) } },
  // item 12's turret rank (the same fields as `src/save/replaySchema.ts`): the whitelist checks the shape, the sim
  // decides the rule (content without turret paths refuses it), so a run that uses one is checked, never refused whole
  turretRank: { mount: { check: INT(0, 3) }, branch: { check: INT(0, 1), optional: true } },
  lastStand: {},
  // a starter emote, a collected emote or a fixed quote (A18.9.4); the sim re-checks ids against the content
  emote: {
    emote: {
      check: (v) => typeof v === 'string' && /^(laugh|salute|cry|angry|thumbsUp|gg|(emote|quote)\.[a-zA-Z0-9_.-]{1,40})$/.test(v),
    },
  },
  retreat: {},
  lead: null,
  leadMove: null,
  leadStrike: null,
  leadEnd: null,
};

/** Rebuilds one command from whitelisted fields only, for side 0; null for anything malformed. */
export function sanitizeCommand(c: unknown): Command | null {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  const t = (c as { t?: unknown }).t;
  if (typeof t !== 'string' || !Object.hasOwn(FIELDS, t)) return null;
  const spec = FIELDS[t as Command['t']];
  if (spec === null) return null;
  const out: Record<string, unknown> = { t, side: 0 };
  for (const [k, f] of Object.entries(spec)) {
    const v = (c as Record<string, unknown>)[k];
    if (v === undefined && f.optional) continue;
    if (!f.check(v)) return null;
    out[k] = v;
  }
  return out as unknown as Command;
}

export type CommandsResult = { ok: true; commands: TickedCommand[] } | { ok: false; error: 'badCommands' | 'tooManyCommands' };

/**
 * The submitted list: an array of `[tick, command]`, at most `MAX_COMMANDS`, ticks integers from 1 to `maxTick` and
 * never decreasing (equal ticks keep their order, the sim's order within a tick). Any malformed entry refuses the run;
 * a command for the opponent's side is not malformed but is ignored (the client may only speak for side 0).
 */
export function readCommands(raw: unknown, maxTick: number): CommandsResult {
  if (!Array.isArray(raw)) return { ok: false, error: 'badCommands' };
  if (raw.length > MAX_COMMANDS) return { ok: false, error: 'tooManyCommands' };
  const out: TickedCommand[] = [];
  let last = 0;
  for (const e of raw) {
    if (!Array.isArray(e) || e.length !== 2) return { ok: false, error: 'badCommands' };
    const [tick, c] = e as [unknown, unknown];
    if (typeof tick !== 'number' || !Number.isInteger(tick) || tick < 1 || tick > maxTick || tick < last) return { ok: false, error: 'badCommands' };
    last = tick;
    if (c && typeof c === 'object' && (c as { side?: unknown }).side === 1) continue;
    const cmd = sanitizeCommand(c);
    if (!cmd) return { ok: false, error: 'badCommands' };
    out.push({ tick, cmd });
  }
  return { ok: true, commands: out };
}

/**
 * Plausible input (4.6): null when plausible, else the reason the run is held. Emotes count like any command (a
 * script spamming emotes is still a script).
 */
export function implausible(cmds: readonly TickedCommand[]): 'burst' | 'flood' | 'regular' | null {
  const ticks = cmds.map((c) => c.tick);
  const over = (windowTicks: number, max: number): boolean => {
    let lo = 0;
    for (let hi = 0; hi < ticks.length; hi += 1) {
      while ((ticks[hi] as number) - (ticks[lo] as number) >= windowTicks) lo += 1;
      if (hi - lo + 1 > max) return true;
    }
    return false;
  };
  if (over(20, PLAUSIBLE.perSecond)) return 'burst';
  if (over(200, PLAUSIBLE.perTenSeconds)) return 'flood';
  if (ticks.length >= PLAUSIBLE.regularMin) {
    const gaps = ticks
      .slice(1)
      .map((t, i) => t - (ticks[i] as number))
      .filter((g) => g > 0);
    if (gaps.length >= PLAUSIBLE.regularMin - 1) {
      const sorted = [...gaps].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)] as number;
      const near = gaps.filter((g) => Math.abs(g - median) <= 1).length;
      if (near * 10_000 >= gaps.length * PLAUSIBLE.regularShareBp) return 'regular';
    }
  }
  return null;
}
