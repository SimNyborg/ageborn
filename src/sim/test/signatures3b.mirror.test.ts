/**
 * Tie-break 7 of A18.17.18 ("each kind"), for the four K3b kinds whose own tests run on one side only: heal tags, the
 * pulse status, the splash stagger and primed. Each scene runs with its subject on side 0 and on side 1, in both
 * spawn orders, and as a twin (the same scene on both sides at once, far apart): the picks, marks, staggers and flips
 * must be the same in every run, named by role and timed from the scene's start. The EMP switch and the volley row
 * have theirs beside their own tests.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Sim, SimEvent, UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { unitRules } from '../units';
import { arena, sideConfig } from './helpers';
import { rt } from './sigHelpers';
import { all, EMP_SWITCH, evs, HERMIT_PULSE, primedSig, sig3bFixture, still, withAbility } from './signatures3bHelpers';

type Side = 0 | 1;
const SIDES: Side[] = [0, 1];
const sim2 = (c: CompiledContent): Sim => arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });

/** The own-side progress (lu) at which a `card` of the other side stands `gapLu` edge to edge ahead of unit `from`. */
function ahead(sim: Sim, from: number, card: string, gapLu: number): number {
  const ctx = simCtx(sim);
  const u = rt(sim, from);
  const prog = u.side === 0 ? u.x / 1000 : 2000 - u.x / 1000;
  return 2000 - (prog + unitRules(ctx, u).half / 1000 + gapLu + (ctx.rules.units[card]?.half ?? 0) / 1000);
}

/** A still foe that never fights back. */
const post = (u: UnitDef): UnitDef => ({ ...u, hp: 100000, speed: 0, attacks: [], abilities: [] });

/**
 * Runs `scene` on side 0 alone, side 1 alone (each in both spawn orders) and as a twin on both sides at once; every
 * run must give the same result, which is returned.
 */
function mirrored<R>(scene: (sim: Sim, side: Side, flip: boolean) => () => R, c: CompiledContent, steps: (sim: Sim) => void): R {
  const results: [string, R][] = [];
  for (const side of SIDES) {
    for (const flip of [false, true]) {
      const sim = sim2(c);
      const read = scene(sim, side, flip);
      steps(sim);
      results.push([`side ${side}${flip ? ', flipped' : ''}`, read()]);
    }
  }
  for (const flip of [false, true]) {
    const sim = sim2(c);
    const reads = SIDES.map((side) => scene(sim, side, flip));
    steps(sim);
    reads.forEach((read, side) => results.push([`twin side ${side}${flip ? ', flipped' : ''}`, read()]));
  }
  const base = results[0]![1];
  for (const [name, r] of results) expect(r, name).toEqual(base);
  return base;
}

/** Collects every event of the run, for scenes that read them by role. */
function recorder(sim: Sim): { all: SimEvent[]; steps: (n: number) => void } {
  const rec = { all: [] as SimEvent[], steps: (n: number) => void rec.all.push(...stepN(sim, n)) };
  return rec;
}

// ---------------------------------------------------------------------------------------------

describe('heal tags: mirror, order and twin (A18.17.18 tie-break 7)', () => {
  const C = sig3bFixture({
    units: {
      friar: (u) => ({ ...u, speed: 0, abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, tags: ['mech' as const] } : a)) }),
      battering_ram: still,
      footman: still,
    },
  });

  it('a mech-tagged healer picks the same ally and heals the same amount on either side, in either order', () => {
    const logs = new Map<Sim, SimEvent[]>();
    const r = mirrored(
      (sim, side, flip) => {
        const spawn = {
          friar: () => devSpawn(sim, side, 'friar', { p: 300 }).id,
          mech: () => devSpawn(sim, side, 'battering_ram', { p: 330 }).id,
          bio: () => devSpawn(sim, side, 'footman', { p: 320 }).id,
        };
        const ids: Record<string, number> = {};
        for (const role of flip ? (['bio', 'mech', 'friar'] as const) : (['friar', 'mech', 'bio'] as const)) ids[role] = spawn[role]();
        for (const role of ['mech', 'bio']) rt(sim, ids[role]!).hp = Math.trunc(rt(sim, ids[role]!).maxHp / 2);
        if (!logs.has(sim)) logs.set(sim, []);
        return () => {
          const ev = logs.get(sim)!;
          const sum = (id: number) => evs(ev, 'healed').filter((h) => h.id === id).reduce((a, h) => a + h.amount, 0);
          return { mech: sum(ids.mech!), bio: sum(ids.bio!) };
        };
      },
      C,
      (sim) => {
        const rec = recorder(sim);
        rec.steps(40);
        logs.get(sim)!.push(...rec.all);
      },
    );
    expect(r.mech).toBeGreaterThan(0);
    expect(r.bio).toBe(0);
  });
});

// ---------------------------------------------------------------------------------------------

describe('the pulse status: mirror, order and twin (A18.17.18 tie-break 7)', () => {
  const C = sig3bFixture({ units: { chrono_titan: all(still, withAbility(HERMIT_PULSE)), bonker: post, gyrocopter: still, footman: post } });

  it('marks the same foes, stuns none, on either side and in either order', () => {
    const logs = new Map<Sim, SimEvent[]>();
    const r = mirrored(
      (sim, side, flip) => {
        const foe: Side = side === 0 ? 1 : 0;
        const ids: Record<string, number> = {};
        const hermit = () => (ids.hermit = devSpawn(sim, side, 'chrono_titan', { p: 300 }).id);
        const foes = () => {
          // the foes are placed from the Hermit, so it spawns first in either order; `flip` reverses the foes' ids
          const row: [string, string, number][] = [
            ['near', 'bonker', 50],
            ['air', 'gyrocopter', 80],
            ['out', 'footman', 150],
          ];
          for (const [role, card, gap] of flip ? row.reverse() : row) ids[role] = devSpawn(sim, foe, card, { p: ahead(sim, ids.hermit!, card, gap) }).id;
        };
        hermit();
        foes();
        const t0 = sim.state.tick;
        if (!logs.has(sim)) logs.set(sim, []);
        return () => {
          const role = (id: number) => Object.keys(ids).find((k) => ids[k] === id) ?? `#${id}`;
          const ev = logs.get(sim)!.filter((e) => Object.values(ids).includes((e as { id?: number }).id ?? -1));
          return {
            used: evs(ev, 'abilityUsed').map((e) => [role(e.id), e.ability, e.tick - t0]),
            applied: evs(ev, 'statusApplied').map((e) => [role(e.id), e.kind, e.ms, e.tick - t0]).sort(),
            stunned: Object.keys(ids).filter((k) => rt(sim, ids[k]!).statuses.some((s) => s.kind === 'stun')),
          };
        };
      },
      C,
      (sim) => {
        const rec = recorder(sim);
        rec.steps(2);
        logs.get(sim)!.push(...rec.all);
      },
    );
    expect(r.used).toEqual([['hermit', 'timeStop', 1]]);
    expect(r.applied).toEqual([
      ['air', 'mark', 4000, 1],
      ['near', 'mark', 4000, 1],
    ]);
    expect(r.stunned).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------

describe('the splash stagger: mirror, order and twin (A18.17.18 tie-break 7)', () => {
  const lobber = (u: UnitDef): UnitDef => ({
    ...u,
    speed: 0,
    attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 2, knockback: 0 } } : a)),
  });
  // the foes keep their swing (the stagger spoils it) and live through every shell
  const C = sig3bFixture({ units: { grenadier: lobber, bonker: (u) => ({ ...u, speed: 0, hp: 100000 }) } });

  it('staggers the same primary on the same shells on either side and in either order', () => {
    const scenes: { sim: Sim; ids: Record<string, number>; t0: number; shells: number; knocks: [string, boolean, boolean, number][]; kept: [string, number][] }[] = [];
    const r = mirrored(
      (sim, side, flip) => {
        const foe: Side = side === 0 ? 1 : 0;
        const ids: Record<string, number> = { gren: devSpawn(sim, side, 'grenadier', { p: 300 }).id };
        const pair: [string, number][] = [
          ['near', 100],
          ['far', 120],
        ];
        for (const [role, gap] of flip ? pair.reverse() : pair) ids[role] = devSpawn(sim, foe, 'bonker', { p: ahead(sim, ids.gren!, 'bonker', gap) }).id;
        const scene = { sim, ids, t0: -1, shells: 0, knocks: [] as [string, boolean, boolean, number][], kept: [] as [string, number][] };
        scenes.push(scene);
        return () => ({ shells: scene.shells, knocks: scene.knocks, kept: scene.kept });
      },
      C,
      (sim) => {
        const mine = scenes.filter((s) => s.sim === sim);
        for (let i = 0; i < 400; i += 1) {
          // a swing under way on every foe before every tick
          for (const s of mine) for (const k of ['near', 'far']) rt(sim, s.ids[k]!).attacks[0]!.impactTick = sim.state.tick + 5;
          const ev = stepN(sim, 1);
          for (const s of mine) {
            // only the ticks one of this scene's shells lands on
            if (!evs(ev, 'hit').some((e) => e.sourceId === s.ids.gren)) continue;
            // timed from the scene's first shell: the built de-phase (combat.ts) may move a first swing by a few
            // ticks when another unit starts one on the same tick, as the twin's other Grenadier does
            if (s.t0 < 0) s.t0 = sim.state.tick;
            const t = sim.state.tick - s.t0;
            s.shells += 1;
            for (const k of evs(ev, 'knockback')) {
              if (k.id === s.ids.near) s.knocks.push(['near', k.spoiled === true, k.fromX !== k.toX, t]);
              if (k.id === s.ids.far) s.knocks.push(['far', k.spoiled === true, k.fromX !== k.toX, t]);
            }
            for (const k of ['near', 'far']) if (rt(sim, s.ids[k]!).attacks[0]!.impactTick > 0) s.kept.push([k, t]);
          }
        }
      },
    );
    // every second shell staggers the primary only: spoiled, no push; the other foe keeps its swing
    expect(r.shells).toBeGreaterThanOrEqual(6);
    expect(r.knocks).toHaveLength(Math.trunc(r.shells / 2));
    for (const [who, spoiled, moved] of r.knocks) expect([who, spoiled, moved]).toEqual(['near', true, false]);
    expect(r.kept.filter(([who]) => who === 'near')).toHaveLength(r.shells - r.knocks.length);
    expect(r.kept.filter(([who]) => who === 'far')).toHaveLength(r.shells);
  });
});

// ---------------------------------------------------------------------------------------------

describe('primed: mirror, order and twin (A18.17.18 tie-break 7)', () => {
  const C = sig3bFixture({
    units: {
      emp_saboteur: all(still, withAbility(EMP_SWITCH), primedSig),
      chrono_titan: all(still, primedSig),
      bonker: post,
    },
  });

  it('flips the same cards on the same ticks on either side and in either order; the observation agrees', () => {
    const scenes: { sim: Sim; side: Side; ids: Record<string, number>; t0: number; flips: [string, boolean, number][] }[] = [];
    const r = mirrored(
      (sim, side, flip) => {
        const ids: Record<string, number> = {};
        const spawn = {
          sab: () => devSpawn(sim, side, 'emp_saboteur', { p: 300 }).id,
          titan: () => devSpawn(sim, side, 'chrono_titan', { p: 280 }).id,
        };
        for (const role of flip ? (['titan', 'sab'] as const) : (['sab', 'titan'] as const)) ids[role] = spawn[role]();
        const scene = { sim, side, ids, t0: sim.state.tick, flips: [] as [string, boolean, number][] };
        scenes.push(scene);
        // flips on one tick come in id order, which the spawn order sets: compare them by tick, then role
        return () => [...scene.flips].sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]));
      },
      C,
      (sim) => {
        const mine = scenes.filter((s) => s.sim === sim);
        const role = (s: (typeof mine)[number], id: number) => Object.keys(s.ids).find((k) => s.ids[k] === id);
        for (let i = 0; i < 400; i += 1) {
          if (i === 5) for (const s of mine) s.ids.foe = devSpawn(sim, s.side === 0 ? 1 : 0, 'bonker', { p: ahead(sim, s.ids.sab!, 'bonker', 40) }).id;
          // the foe leaves after the Titan's first stop, so each cycle waits once its timer is up
          if (i === 40) for (const s of mine) rt(sim, s.ids.foe!).hp = 0;
          const ev = stepN(sim, 1);
          for (const s of mine) {
            for (const e of evs(ev, 'primed')) {
              const who = role(s, e.id);
              if (who) s.flips.push([who, e.on, sim.state.tick - s.t0]);
            }
            for (const who of ['sab', 'titan']) {
              const last = [...s.flips].reverse().find(([w]) => w === who);
              const seen = sim.observe(s.side).units.find((u) => u.id === s.ids[who])?.primed === true;
              expect(seen, `${who} tick ${sim.state.tick}`).toBe(last?.[1] === true);
            }
          }
        }
      },
    );
    // on at spawn, off when they fire, on again when their timers are up (8 s and 15 s)
    const of = (who: string) => r.filter(([w]) => w === who).map(([, on, t]) => [on, t]);
    expect(of('sab').map(([on]) => on)).toEqual([true, false, true]);
    expect(of('titan').map(([on]) => on)).toEqual([true, false, true]);
    const sab = of('sab') as [boolean, number][];
    const titan = of('titan') as [boolean, number][];
    expect(sab[2]![1] - sab[1]![1]).toBe(160);
    expect(titan[2]![1] - titan[1]![1]).toBe(300);
  });
});
