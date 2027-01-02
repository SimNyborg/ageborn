/**
 * A scripted lane for drop 3's G2 scenarios (DESIGN A18.17.18 "Gates", PLAN-3 6.10): the same set-up and score as
 * drop 1 and 2's `runLane` (`scenarios.ts`: equal-gold groups at own-side p, L1, no clock, no Last Stand, no training,
 * no turrets; `M = 0.5 + (hpLeft(side 0) − hpLeft(side 1)) / 2` over the counted units, a summon counted with its
 * counted summoner from its spawn), reading drop 3's events through {@link Drop3Tally} beside the few built ones the
 * scenarios judge (glances, tramples, spoiled windups, charge swings, death-blast kills, heals by the healed troop's
 * tags, shells fired per card).
 *
 * `runLane` reads its events inside its own loop and F2-GATES owns it while F2 runs, so this runner is a separate,
 * smaller copy; after F2 the two should share one loop (an `onEvents` hook on `runLane`; noted in the report).
 *
 * One scripted helper drop 3 needs: `stunPlanters` stuns a planter `afterTicks` after each charge it sticks, for
 * `ticks` (the `fuse_dud` scenario's stun on the planter inside its 2 s), through the sim's own `applyStatus` (as a
 * stun from a power or an EMP would land: windups cancelled, the event emitted).
 *
 * The other, `castAt`, gives one side a power in its slot (for every age of its plan) and casts it, as a command,
 * aimed at the source of each charge stuck (`fuse`) or dive locked (`dive`) by the other side, on the next tick (the
 * `fuse_dud` and `dive_aa` power rows: K3a judges the catch at the cast). With `late`, the cast waits until `late`
 * ticks before the charge's blast or the dive's impact instead (the player's timing: anti-air meets the diver at the
 * point inside the telegraph, A18.17.18). Gold and the reload are topped up before
 * each cast and the lockout cleared, so the row reads the rule, not the economy; rejections are counted by reason.
 */
import type { CardId, CompiledContent, Side, Tag, TimedCommand } from '../../src/contracts';
import { BP, MILLI, PPM } from '../../src/core';
import { createSim } from '../../src/sim';
import { applyStatus, isMarked } from '../../src/sim/damage';
import { devSetGold, devSetPower, devSpawn, simCtx } from '../../src/sim/debug';
import { pOf } from '../../src/sim/geometry';
import { baselinePlan, sideConfig } from '../lib/plans';
import { Drop3Tally, type Drop3Counts } from './drop3Events';

const TICKS_PER_SEC = 20;

/** A group of one card at own-side p (whole lu); a squad card spawns its members each. */
export interface Group3 {
  card: CardId;
  count: number;
  p: number;
  /** A Momentum card starts with its run-up full. */
  charged?: boolean;
}

export interface Lane3 {
  groups: [readonly Group3[], readonly Group3[]];
  /** The Hold flag per side (whole lu), or null for Charge. */
  hold: [number | null, number | null];
  /** The group indexes whose HP counts per side (default: all of the side's groups). */
  counted?: [readonly number[] | null, readonly number[] | null];
  seconds: number;
  seed: number;
  level?: number;
  /** Cards whose bodies count as decoys for the cycles spent on decoys. */
  decoys?: readonly CardId[];
  /** Stun each planter this long after each charge it sticks (`fuse_dud`). */
  stunPlanters?: { afterTicks: number; ticks: number };
  /** One side casts `power` at each enemy planter (`fuse`) or diver (`dive`) as its charge sticks or its dive locks. */
  castAt?: { side: Side; power: CardId; on: 'fuse' | 'dive'; late?: number };
  /** Stop when either side's counted units are all dead (default), or play the whole time. */
  until?: 'wiped' | 'time';
  /** Record the damage enemy troops deal to these groups of `side` (the troops behind a wall), by tick. */
  watch?: { side: Side; groups: readonly number[] };
}

export interface Lane3Run {
  hpLeftBp: [number, number];
  /** Side 0's score against side 1 (bp). */
  scoreBp: number;
  ticks: number;
  counts: Drop3Counts;
  glanced: number;
  trampled: number;
  /** Windups lost to a stagger (`knockback { spoiled: true }`). */
  spoiled: number;
  /** Charge swings started (`attackStarted.charge`). */
  chargeHits: number;
  /** Kills by a death blast (`died` with an `ability` killer of a Death Blast card), and of those, Death Blast cards. */
  blastKills: number;
  chainKills: number;
  /** HP healed by the healed troop's tag (`mech`, `bio`), whole HP × 100 as the sim reports it. */
  healedByTag: Partial<Record<Tag, number>>;
  /** Shots fired per firing card. */
  shells: Record<CardId, number>;
  /** Deaths per card. */
  deaths: Record<CardId, number>;
  /**
   * Hits on a marked troop per side hit (the mark raises the hit's damage after `modBp`, so `modBp` never shows it;
   * the target is read after the step, so a hit on a mark's last tick can be missed).
   */
  raisedHits: [number, number];
  /** `castAt`: casts accepted, and rejections by reason. */
  casts: number;
  castRejected: Record<string, number>;
  /** `watch`: damage taken by the watched groups from enemy troops, as [tick, damage] (HP × 100). */
  watchedDamage: [number, number][];
  /** Hardlight walls switched off, as [from tick, until tick] (the EMP switch's windows). */
  switchWindows: [number, number][];
}

/** Plays one drop-3 lane (see the module doc). */
export function runLane3(content: CompiledContent, s: Lane3): Lane3Run {
  const level = s.level ?? 1;
  const plan = baselinePlan(content);
  const cast = s.castAt;
  const slot = cast ? content.powers[cast.power]?.slot : undefined;
  if (cast && slot === undefined) throw new Error(`castAt: ${cast.power} is not a power`);
  const planOf = (side: Side): typeof plan =>
    cast && slot && cast.side === side
      ? Object.fromEntries(Object.entries(plan).map(([age, l]) => [age, { ...l, powers: { ...l.powers, [slot]: cast.power } }]))
      : plan;
  const sim = createSim({
    seed: s.seed,
    format: 'full',
    content,
    sides: [sideConfig(content, planOf(0), { level, label: 'Scenario A', isBot: false }), sideConfig(content, planOf(1), { level, label: 'Scenario B', isBot: false })],
    training: { noClock: true },
  });
  const ctx = simCtx(sim);
  const tally = new Drop3Tally(content, s.decoys ?? []);
  const counted: [Set<number>, Set<number>] = [new Set(), new Set()];
  const watched = new Set<number>();
  const start: [number, number] = [0, 0];
  for (const side of [0, 1] as const) {
    const st = ctx.s.sides[side];
    st.lastStand = 'used';
    const flag = s.hold[side];
    if (flag !== null) {
      st.stance = 'hold';
      st.holdP = flag * MILLI;
    }
    const want = s.counted?.[side] ?? null;
    s.groups[side].forEach((g, gi) => {
      const members = g.count * (content.units[g.card]?.squad?.count ?? 1);
      for (let i = 0; i < members; i += 1) {
        const u = devSpawn(sim, side, g.card, { p: g.p, level });
        tally.learn(u.id, u.card);
        if (g.charged === true) {
          const rt = ctx.s.units.find((x) => x.id === u.id);
          const m = rt ? ctx.rules.unitList[rt.ci]?.sig?.momentum : undefined;
          if (rt && m && rt.runUp !== undefined) rt.runUp = m.runUp;
        }
        if (s.watch?.side === side && s.watch.groups.includes(gi)) watched.add(u.id);
        if (want === null || want.includes(gi)) {
          counted[side].add(u.id);
          start[side] += u.maxHp;
        }
      }
    });
  }
  const run: Lane3Run = {
    hpLeftBp: [BP, BP],
    scoreBp: BP / 2,
    ticks: 0,
    counts: tally.counts,
    glanced: 0,
    trampled: 0,
    spoiled: 0,
    chargeHits: 0,
    blastKills: 0,
    chainKills: 0,
    healedByTag: {},
    shells: {},
    deaths: {},
    raisedHits: [0, 0],
    casts: 0,
    castRejected: {},
    watchedDamage: [],
    switchWindows: [],
  };
  /** `castAt`: the enemy sources to aim at, by the tick of the cast. */
  const aimAt = new Map<number, number[]>();
  const aimFor = (id: number, due: number): void => {
    const at = cast?.late === undefined ? sim.state.tick + 1 : Math.max(sim.state.tick + 1, due - cast.late);
    aimAt.set(at, [...(aimAt.get(at) ?? []), id]);
  };
  let seq = 0;
  const cardOf = new Map<number, CardId>(ctx.s.units.map((u) => [u.id, u.card]));
  const sideOf = new Map<number, Side>(ctx.s.units.map((u) => [u.id, u.side]));
  const blasters = new Set(Object.values(content.units).filter((u) => u.abilities.some((a) => a.kind === 'onDeathExplode')).map((u) => u.id));
  /** Scheduled planter stuns: tick → planter ids. */
  const stuns = new Map<number, number[]>();
  const max = s.seconds * TICKS_PER_SEC;
  const left: [number, number] = [start[0], start[1]];
  while (sim.state.tick < max && !sim.state.outcome) {
    const due = stuns.get(sim.state.tick);
    if (due && s.stunPlanters) {
      for (const id of due) {
        const u = ctx.s.units.find((x) => x.id === id);
        if (u && u.hp > 0) applyStatus(ctx, u, { kind: 'stun', magnitudeBp: 0, ticks: s.stunPlanters.ticks, amount: 0, frozen: false }, -1);
      }
      stuns.delete(sim.state.tick);
    }
    const commands: TimedCommand[] = [];
    const aims = aimAt.get(sim.state.tick + 1) ?? [];
    aimAt.delete(sim.state.tick + 1);
    const target = aims.map((id) => ctx.s.units.find((x) => x.id === id)).find((u) => u !== undefined && u.hp > 0);
    if (cast && slot && target) {
      devSetGold(sim, cast.side, 100_000);
      devSetPower(sim, cast.side, PPM, slot);
      ctx.s.sides[cast.side].powerLockoutUntil = 0;
      commands.push({ t: 'power', side: cast.side, slot, p: Math.trunc(pOf(target.x, cast.side) / MILLI), tick: sim.state.tick + 1, seq: seq++ });
    }
    const events = sim.step(commands);
    tally.push(events);
    for (const e of events) {
      switch (e.e) {
        case 'unitSpawned':
          cardOf.set(e.id, e.card);
          sideOf.set(e.id, e.side);
          if (e.summoner !== undefined && counted[e.side].has(e.summoner)) {
            const su = ctx.s.units.find((x) => x.id === e.id);
            if (su) {
              counted[e.side].add(su.id);
              start[e.side] += su.maxHp;
            }
          }
          break;
        case 'powerTelegraph':
          if (cast && e.side === cast.side) run.casts += 1;
          break;
        case 'commandRejected':
          if (cast && e.side === cast.side && e.t === 'power') run.castRejected[e.reason] = (run.castRejected[e.reason] ?? 0) + 1;
          break;
        case 'dive':
          if (e.phase === 'telegraph' && cast?.on === 'dive' && sideOf.get(e.id) !== cast.side) aimFor(e.id, e.impactTick);
          break;
        case 'fuse':
          if (e.phase === 'stuck' && cast?.on === 'fuse' && sideOf.get(e.by) !== cast.side) aimFor(e.by, e.blastTick);
          if (e.phase === 'stuck' && s.stunPlanters) {
            const at = e.tick + s.stunPlanters.afterTicks;
            stuns.set(at, [...(stuns.get(at) ?? []), e.by]);
          }
          break;
        case 'hardlight':
          if (!e.on && e.untilTick !== undefined) run.switchWindows.push([e.tick, e.untilTick]);
          break;
        case 'glanced':
          run.glanced += 1;
          break;
        case 'trampled':
          run.trampled += 1;
          break;
        case 'knockback':
          if (e.spoiled === true) run.spoiled += 1;
          break;
        case 'attackStarted':
          if (e.charge === true) run.chargeHits += 1;
          break;
        case 'projectileFired': {
          const card = cardOf.get(e.from);
          if (card !== undefined) run.shells[card] = (run.shells[card] ?? 0) + 1;
          break;
        }
        case 'hit': {
          const side = sideOf.get(e.targetId);
          if (side !== undefined) {
            const target = ctx.s.units.find((x) => x.id === e.targetId);
            if (target && target.hp > 0 && isMarked(target) > 0) run.raisedHits[side] += 1;
          }
          if (watched.has(e.targetId) && e.sourceKind === 'unit' && sideOf.get(e.sourceId) !== side) run.watchedDamage.push([e.tick, e.damage]);
          break;
        }
        case 'died':
          run.deaths[e.card] = (run.deaths[e.card] ?? 0) + 1;
          if (e.killerKind === 'ability' && e.killerCard !== null && blasters.has(e.killerCard)) {
            run.blastKills += 1;
            if (blasters.has(e.card)) run.chainKills += 1;
          }
          break;
        case 'healed': {
          const card = cardOf.get(e.id);
          for (const tag of content.units[card ?? '']?.tags ?? []) if (tag === 'mech' || tag === 'bio') run.healedByTag[tag] = (run.healedByTag[tag] ?? 0) + e.amount;
          break;
        }
        default:
          break;
      }
    }
    left[0] = 0;
    left[1] = 0;
    for (const u of ctx.s.units) if (u.hp > 0 && counted[u.side].has(u.id)) left[u.side] += u.hp;
    if ((s.until ?? 'wiped') === 'wiped' && (left[0] === 0 || left[1] === 0)) break;
  }
  const bp = (side: Side): number => (start[side] > 0 ? Math.trunc((left[side] * BP) / start[side]) : 0);
  run.hpLeftBp = [bp(0), bp(1)];
  run.scoreBp = Math.max(0, Math.min(BP, BP / 2 + Math.trunc((run.hpLeftBp[0] - run.hpLeftBp[1]) / 2)));
  run.ticks = sim.state.tick;
  run.counts = tally.finish();
  return run;
}
