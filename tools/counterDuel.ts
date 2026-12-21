/**
 * The counter matrix's duel for the signature drops (DESIGN B4; A18.17.14, G2's readings: the lead's decisions of
 * 2026-12-21 on CONTENT's question 9 and on riders): the sim's duel harness (`src/sim/duel.ts`) with summons and
 * riders counted.
 *
 * The sim's harness counts only the duelling cards' own units and ends a duel once one side's are all dead, so a
 * summoner that falls while its summons win scores as beaten (in GATES' artillery scenario the Kennel Master
 * scored 4% while its hounds killed every Yeoman Archer), and a carrier that falls while the riders who jump off it
 * win scores the same. Here every unit a side spawns during the duel counts with that side from its spawn: a
 * summoner's summons (the sim spawns them with their `summoner`) and the riders that jump off a fallen carrier (the
 * Mammoth Matriarch, Wooden Horse, Siege Belfry and three later Legendaries; the lead's decision of 2026-12-21, job
 * 4). A spawned unit's full HP joins the side's HP fielded when it appears, its HP counts in the side's HP left while
 * it lives, and a side is down only when its cards' units and everything they spawned are dead. The score is HP left
 * over HP fielded (bp). `riders: false` leaves the riders out (job 3's duel, kept for comparison).
 *
 * Everything else is the sim's duel step for step (the same set-up, start, ticks and limit; a run also ends when a
 * base falls, as a summon that finds nothing to hit marches on), so a pair in which neither side spawns anything
 * duels exactly as in the live matrix (`src/content/test/signatures.summons.test.ts` proves it). `tools/counters.ts` duels with this harness from {@link SUMMONS_COUNT_FROM_DROP} on; the live
 * matrix of drop 0 (`counters.json`) keeps the plain harness it was made with until the switch-on regenerates it.
 *
 * Pure and deterministic (no Node built-ins), so the content tests can import it.
 */
import type { CardId, CompiledContent, Loadout, SideConfig, Sim } from '../src/contracts';
import type { DuelFn } from '../src/content/counters/matrix';
import { BP, LANE_MLU, MILLI, assert } from '../src/core';
import { createSim } from '../src/sim';
import { devSpawn, simCtx } from '../src/sim/debug';
import { runDuel } from '../src/sim/duel';
import { levelBp, scaleCenti } from '../src/sim/rules';

/** The first signature drop whose counter matrix counts summons and riders (the lead's decisions of 2026-12-21). */
export const SUMMONS_COUNT_FROM_DROP = 1;

/**
 * The duel `tools/counters.ts` builds drop `drop`'s matrix with: from {@link SUMMONS_COUNT_FROM_DROP} on the summon
 * duel below, before it the sim's plain duel (the live matrix of drop 0 as it was made).
 */
export function counterDuelFor(content: CompiledContent, drop: number): DuelFn {
  if (drop >= SUMMONS_COUNT_FROM_DROP) return (a, b, na, nb) => runSummonDuel(content, a, b, na, nb);
  return (a, b, na, nb) => runDuel(content, a, b, na, nb);
}

/** Where each group starts, own-side p in whole lu: as the sim's duel, 150 lu before mid-lane (300 lu apart). */
const START_P_LU = (LANE_MLU / 2 - 150 * MILLI) / MILLI;
/** The sim's duel limit: 90 s. */
const MAX_TICKS = 1800;

export interface SummonDuelResult {
  /** HP left of each side (its cards' units and the units they spawned) as bp of its HP fielded. */
  hpLeftBp: [number, number];
  ticks: number;
  /** HP fielded per side (centi-HP): its cards' units at the start, plus each spawned unit at its spawn. */
  fieldedHp: [number, number];
  /** Units each side spawned during the duel and counted: summons, and riders unless `riders: false`. */
  spawned: [number, number];
  /** The tick each side's cards' own units were all down (where the sim's plain duel ends), or null. */
  ownDownTick: [number | null, number | null];
}

export interface SummonDuelOptions {
  /** The duel's limit in ticks (default the sim duel's 90 s). */
  maxTicks?: number;
  /**
   * Count the riders that jump off a fallen carrier (default true: the lead's decision of 2026-12-21); false leaves
   * them out, as job 3's duel did.
   */
  riders?: boolean;
}

type Ctx = ReturnType<typeof simCtx>;

function emptySide(label: string): SideConfig {
  const empty: Loadout = { units: [null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } };
  return { label, isBot: true, loadouts: { stone: empty }, levels: {}, skins: {} };
}

/** An empty duel lane as the sim's duel sets it up: no clock, stances or Last Stand volleys, both sides empty. */
export function duelSim(content: CompiledContent): Sim {
  const sim = createSim({
    seed: 1,
    format: 'full',
    content,
    sides: [emptySide('A'), emptySide('B')],
    training: { noClock: true, manualLastStand: [false, false], stanceEnabled: [false, false] },
  });
  const ctx = simCtx(sim);
  // No Last Stand volleys: the bases are not part of a duel.
  ctx.s.sides[0].lastStand = 'used';
  ctx.s.sides[1].lastStand = 'used';
  return sim;
}

/**
 * The full HP a unit spawned with. A unit spawned and killed within one tick is compacted out of the state before
 * the tick returns; it gets the HP the sim spawns it with (`spawnUnit`; a duel has no research or side modifiers).
 */
export function hpAtSpawn(ctx: Ctx, id: number, card: CardId, level: number): number {
  const u = ctx.s.units.find((x) => x.id === id);
  if (u) return u.maxHp;
  const r = ctx.rules.units[card];
  assert(r !== undefined, `hpAtSpawn: unknown card ${card}`);
  return Math.trunc((scaleCenti(r.hp, levelBp(ctx.econ, level)) * ctx.mods.unitHpBp) / BP);
}

/**
 * `countA` × card `a` on side 0 against `countB` × card `b` on side 1, all at level 1, as the sim's `runDuel`, with
 * each summon and rider counted with its side from its spawn (see the module doc).
 */
export function runSummonDuel(
  content: CompiledContent,
  a: CardId,
  b: CardId,
  countA: number,
  countB: number,
  o: SummonDuelOptions = {},
): SummonDuelResult {
  assert(content.units[a] !== undefined && content.units[b] !== undefined, 'runSummonDuel: unknown card');
  assert(Number.isInteger(START_P_LU), 'runSummonDuel: the start must be a whole lu');
  const sim = duelSim(content);
  const ctx = simCtx(sim);
  const fielded: [number, number] = [0, 0];
  const groups: [CardId, number][] = [
    [a, countA],
    [b, countB],
  ];
  // The cards' own units (a squad card fights as its whole group), spawned as the sim's duel spawns them.
  const own = new Set<number>();
  const counted = new Set<number>();
  for (const side of [0, 1] as const) {
    const [card, n] = groups[side] as [CardId, number];
    const members = n * (ctx.rules.units[card]?.squad ?? 1);
    for (let i = 0; i < members; i += 1) {
      const u = devSpawn(sim, side, card, { p: START_P_LU, level: 1, summoned: true });
      own.add(u.id);
      counted.add(u.id);
      fielded[side] += u.maxHp;
    }
  }
  const max = o.maxTicks ?? MAX_TICKS;
  const left: [number, number] = [fielded[0], fielded[1]];
  const spawned: [number, number] = [0, 0];
  const ownDownTick: [number | null, number | null] = [null, null];
  while (ctx.s.tick < max && !ctx.s.outcome) {
    for (const e of sim.step([])) {
      if (e.e !== 'unitSpawned' || counted.has(e.id)) continue;
      // A summoner's summon carries its summoner; a rider jumping off a fallen carrier does not
      if (e.summoner === undefined && o.riders === false) continue;
      counted.add(e.id);
      spawned[e.side] += 1;
      fielded[e.side] += hpAtSpawn(ctx, e.id, e.card, e.level);
    }
    const ownLeft: [number, number] = [0, 0];
    left[0] = 0;
    left[1] = 0;
    for (const u of ctx.s.units) {
      if (u.hp <= 0 || !counted.has(u.id)) continue;
      left[u.side] += u.hp;
      if (own.has(u.id)) ownLeft[u.side] += u.hp;
    }
    for (const side of [0, 1] as const) if (ownDownTick[side] === null && ownLeft[side] === 0) ownDownTick[side] = ctx.s.tick;
    if (left[0] === 0 || left[1] === 0) break;
  }
  const bp = (side: 0 | 1): number => (fielded[side] > 0 ? Math.trunc((left[side] * BP) / fielded[side]) : 0);
  return { hpLeftBp: [bp(0), bp(1)], ticks: ctx.s.tick, fieldedHp: fielded, spawned, ownDownTick };
}
