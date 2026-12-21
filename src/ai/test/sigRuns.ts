/**
 * Fixed bot-vs-bot matches for the signature AI (docs/signatures/ai-1.md, DESIGN A18.17.11, A18.17.13).
 *
 * - The live regression: the same matches on the live content (`contentFor({ signatures: 0 })`) must end in the
 *   same final state hash and the same bot command stream before and after the signature rules, because every
 *   rule keys on drop-1 fields that live content does not carry. The table in `signatures.live.test.ts` was
 *   recorded at c05a3fd, before any signature rule existed; re-record it only for an intended live change.
 * - The drop-1 runs: the same driver on `contentFor({ signatures: 1 })` (fuzz, tiers, scenarios).
 *
 * Test files may import the sim and content (they are exempt from the layer rules).
 */
import type { AgeId, BotProfile, CardId, CompiledContent, FormatId, Loadout, MatchConfig, Side, SideConfig, TimedCommand } from '@/contracts';
import { fnv1a32, pick, randInt, seedSfc32, type Sfc32State } from '@/core';
import { createSim } from '@/sim';
import { BALANCED_BRAIN_ID, botProfile, createBot, runHeadless, type HeadlessResult } from '@/ai';
import { baselineLoadout } from './helpers';

/** One fixed match: format, seed, the two Generals (or the Balanced brain), their tiers and how they plan. */
export interface FixedCase {
  name: string;
  format: FormatId;
  seed: number;
  generals: [string, string];
  tiers: [number, number];
  /** Card level of both sides (1 = the A2.14 reference, 7 = the strength gates). */
  level: number;
  /** `general`: each General's own War Plan (the Balanced brain plays the baseline plan); `baseline`: both baseline. */
  plans: 'general' | 'baseline';
}

/** What a fixed match ends in. */
export interface FixedResult {
  ticks: number;
  /** 0 or 1, or -1 for a draw (or no outcome by the tick limit). */
  winner: number;
  commands: number;
  /** FNV-1a of the bots' stamped command stream (JSON). */
  commandHash: number;
  /** The sim's state hash at the end (DESIGN B3). */
  finalHash: number;
}

/** A General's War Plan from the content's General table, or null (the Balanced brain, unknown ids). */
export function generalPlan(c: CompiledContent, general: string): Partial<Record<AgeId, Loadout>> | null {
  const list = (c.generals as { list?: Record<string, { warPlan?: Partial<Record<AgeId, Loadout>> | null }> } | null)?.list;
  return list?.[general]?.warPlan ?? null;
}

/** A bot side: every card at `level`, the given plan per age (the baseline plan where it has none). */
export function botSide(c: CompiledContent, level: number, plan: Partial<Record<AgeId, Loadout>> | null): SideConfig {
  const levels: Record<CardId, number> = {};
  for (const id of [...Object.keys(c.units), ...Object.keys(c.turrets)]) levels[id] = level;
  const loadouts: Partial<Record<AgeId, Loadout>> = {};
  const ages = (Object.keys(c.ages) as AgeId[]).sort((a, b) => c.ages[a].index - c.ages[b].index);
  for (const age of ages) loadouts[age] = plan?.[age] ?? baselineLoadout(c, age);
  return { label: 'AI Test', isBot: true, loadouts, levels, skins: {} };
}

/** The match config of a fixed case on a content object. */
export function fixedConfig(c: CompiledContent, k: FixedCase): MatchConfig {
  const side = (s: Side): SideConfig => botSide(c, k.level, k.plans === 'general' ? generalPlan(c, k.generals[s]) : null);
  return { seed: k.seed, format: k.format, content: c, sides: [side(0), side(1)] };
}

/** The bot profiles of a fixed case. */
export function fixedProfiles(c: CompiledContent, k: FixedCase): [BotProfile, BotProfile] {
  return [0, 1].map((s) => botProfile(c, { generalId: k.generals[s] ?? BALANCED_BRAIN_ID, tier: k.tiers[s] ?? 5 })) as [BotProfile, BotProfile];
}

/** Plays a match with bots in both seats; returns the headless result and the sim's final hash. */
export function playBots(cfg: MatchConfig, profiles: [BotProfile, BotProfile], maxTicks?: number): HeadlessResult & { finalHash: number } {
  const sim = createSim(cfg);
  const seats = profiles.map((p, side) => ({ side: side as Side, controller: createBot(p, side as Side, cfg.seed, cfg.content) }));
  const r = runHeadless(sim, seats, maxTicks === undefined ? {} : { maxTicks });
  return { ...r, finalHash: sim.hash() };
}

/** Plays one fixed case on a content object. */
export function playFixed(c: CompiledContent, k: FixedCase): FixedResult {
  const r = playBots(fixedConfig(c, k), fixedProfiles(c, k));
  const stream: TimedCommand[] = r.commands;
  return {
    ticks: r.ticks,
    winner: r.outcome?.winner ?? -1,
    commands: stream.length,
    commandHash: fnv1a32(JSON.stringify(stream)),
    finalHash: r.finalHash,
  };
}

/**
 * The live regression set: every personality with its War Plan (and the Balanced brain on the baseline plan),
 * tiers 0-X, card levels 1 and 7, the drop-1 ages (Short War: Stone, Bronze, Medieval; their one- and two-age
 * windows) and a Standard War beyond them.
 */
export const LIVE_CASES: readonly FixedCase[] = [
  { name: 'short pip I vs kettle III', format: 'short', seed: 101, generals: ['pip', 'kettle'], tiers: [1, 3], level: 1, plans: 'general' },
  { name: 'short moss III vs ledger V', format: 'short', seed: 102, generals: ['moss', 'ledger'], tiers: [3, 5], level: 1, plans: 'general' },
  { name: 'short boomsworth VI vs twins VII', format: 'short', seed: 103, generals: ['boomsworth', 'twins'], tiers: [6, 7], level: 7, plans: 'general' },
  { name: 'short rook VIII vs tempest VIII', format: 'short', seed: 104, generals: ['rook', 'tempest'], tiers: [8, 8], level: 7, plans: 'general' },
  { name: 'short warden X vs echo V', format: 'short', seed: 105, generals: ['warden', 'echo'], tiers: [10, 5], level: 7, plans: 'general' },
  { name: 'w1.stone echo 0 vs echo II', format: 'w1.stone', seed: 106, generals: ['echo', 'echo'], tiers: [0, 2], level: 1, plans: 'baseline' },
  { name: 'w1.bronze kettle IV vs rook VII', format: 'w1.bronze', seed: 107, generals: ['kettle', 'rook'], tiers: [4, 7], level: 7, plans: 'general' },
  { name: 'w1.medieval moss IV vs boomsworth VII', format: 'w1.medieval', seed: 108, generals: ['moss', 'boomsworth'], tiers: [4, 7], level: 7, plans: 'general' },
  { name: 'w2.stone tempest IX vs ledger VI', format: 'w2.stone', seed: 109, generals: ['tempest', 'ledger'], tiers: [9, 6], level: 7, plans: 'general' },
  { name: 'w2.bronze twins VIII vs pip II', format: 'w2.bronze', seed: 110, generals: ['twins', 'pip'], tiers: [8, 2], level: 1, plans: 'general' },
  { name: 'standard rook IX vs warden X', format: 'standard', seed: 111, generals: ['rook', 'warden'], tiers: [9, 10], level: 7, plans: 'general' },
  { name: 'standard echo VII vs echo V', format: 'standard', seed: 112, generals: ['echo', 'echo'], tiers: [7, 5], level: 1, plans: 'baseline' },
];

// ---------------------------------------------------------------------------------------------
// Drop-1 runs (docs/signatures/ai-1.md "Checks")

const FUZZ_GENERALS = ['pip', 'kettle', 'moss', 'ledger', 'boomsworth', 'twins', 'rook', 'tempest', 'warden', 'echo'];
/** The drop-1 ages (Short War) and their one- and two-age windows, plus a Standard War past them. */
const FUZZ_FORMATS: FormatId[] = ['short', 'short', 'w1.stone', 'w1.bronze', 'w1.medieval', 'w2.stone', 'w2.bronze', 'standard'];
const FUZZ_MODIFIERS = ['gold_rush', 'glass_armies', 'power_hour', 'fast_forward', 'heavy_metal', 'sudden_siege'];

function ageIds(c: CompiledContent): AgeId[] {
  return (Object.keys(c.ages) as AgeId[]).sort((a, b) => c.ages[a].index - c.ages[b].index);
}

/**
 * A random plan on a content object: five troops per age (at most one Legendary; held-back cards such as the
 * Legion included, so every drop-1 card is exercised), one or two turrets, powers per slot; sometimes a gap.
 */
function randomPlanOn(c: CompiledContent, rng: Sfc32State): Record<AgeId, Loadout> {
  const out = {} as Record<AgeId, Loadout>;
  for (const age of ageIds(c)) {
    const pool = Object.values(c.units).filter((u) => u.age === age && !u.hidden && !u.fort && !u.levy && !u.summon);
    const units: (string | null)[] = [];
    let legendary = false;
    while (units.length < 5 && pool.length > 0) {
      const u = pool.splice(randInt(rng, pool.length), 1)[0];
      if (!u || (u.rarity === 'legendary' && legendary)) continue;
      legendary ||= u.rarity === 'legendary';
      units.push(u.id);
    }
    while (units.length < 5) units.push(null);
    if (randInt(rng, 4) === 0) units[randInt(rng, 5)] = null;
    const turrets = Object.values(c.turrets).filter((t) => t.age === age);
    const t1 = turrets.splice(randInt(rng, turrets.length), 1)[0];
    const t2 = randInt(rng, 5) === 0 ? null : turrets[randInt(rng, turrets.length)];
    const powers = Object.values(c.powers).filter((p) => p.age === age);
    const slot = (s: 'home' | 'field'): string | null => (randInt(rng, 6) === 0 ? null : pick(rng, powers.filter((p) => p.slot === s)).id);
    out[age] = { units, turrets: [t1?.id ?? null, t2?.id ?? null], powers: { home: slot('home'), field: slot('field') } };
  }
  return out;
}

export interface SigFuzzCase {
  cfg: MatchConfig;
  generals: [string, string];
  tiers: [number, number];
  bonus: [number, number];
}

/** A random but reproducible match on a content object (drop 1 by default): Generals, tiers 0-X, plans, levels, formats, modifiers. */
export function sigFuzzCase(c: CompiledContent, i: number): SigFuzzCase {
  const rng = seedSfc32(`ai-sig-fuzz:${i}`);
  const generals = [pick(rng, FUZZ_GENERALS), pick(rng, FUZZ_GENERALS)] as [string, string];
  const sides = generals.map((g) => {
    const own = generalPlan(c, g);
    const plan = own && randInt(rng, 2) === 0 ? own : randomPlanOn(c, rng);
    const base = botSide(c, 1, plan);
    for (const id of Object.keys(base.levels)) base.levels[id] = 1 + randInt(rng, 10);
    return base;
  }) as [SideConfig, SideConfig];
  const cfg: MatchConfig = {
    seed: 50000 + i,
    format: pick(rng, FUZZ_FORMATS),
    content: c,
    sides,
    ...(randInt(rng, 3) === 0 ? { modifiers: [pick(rng, FUZZ_MODIFIERS)] } : {}),
  };
  return { cfg, generals, tiers: [randInt(rng, 11), randInt(rng, 11)], bonus: [randInt(rng, 3) === 0 ? 2000 : 0, 0] };
}

/**
 * The tier's action cap (A7.3 "Max actions / 10 s") over a side's stamped commands: no 10 s window (200 ticks)
 * holds more. Returns the worst window's count.
 */
export function worstWindow(commands: readonly TimedCommand[], side: Side): number {
  const ticks = commands.filter((c) => c.side === side).map((c) => c.tick).sort((a, b) => a - b);
  let worst = 0;
  let lo = 0;
  for (let hi = 0; hi < ticks.length; hi += 1) {
    while ((ticks[hi] as number) - (ticks[lo] as number) >= 200) lo += 1;
    worst = Math.max(worst, hi - lo + 1);
  }
  return worst;
}

/** Tier A vs tier B, the Balanced brain on the baseline plan, mirrored seeds, on a content object and format. */
export function tierMatchesOn(c: CompiledContent, tierA: number, tierB: number, n: number, format: FormatId): { winsA: number; winsB: number; draws: number; rateBp: number; rejected: number } {
  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  let rejected = 0;
  for (let i = 0; i < n; i += 1) {
    const aSide = (i % 2) as Side;
    const k: FixedCase = { name: '', format, seed: 7000 + Math.floor(i / 2), generals: [BALANCED_BRAIN_ID, BALANCED_BRAIN_ID], tiers: aSide === 0 ? [tierA, tierB] : [tierB, tierA], level: 1, plans: 'baseline' };
    const r = playBots(fixedConfig(c, k), fixedProfiles(c, k));
    rejected += r.rejected.length;
    const w = r.outcome?.winner;
    if (w === aSide) winsA += 1;
    else if (w === null || w === undefined) draws += 1;
    else winsB += 1;
  }
  return { winsA, winsB, draws, rateBp: Math.floor((winsA * 10000) / n), rejected };
}
