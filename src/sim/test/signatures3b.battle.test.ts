/**
 * Lesson 22 (PLAN-3 6.2's "event counts in a scripted 80-unit battle"): every track-B kind fires in a plain scripted
 * battle on a fixture copy that carries all of them, with no hand on any timer. A kind that cannot fire there is a
 * blocking finding. The counts are reported in `docs/signatures/reports/d3-sim-b.md`.
 */
import { describe, expect, it } from 'vitest';
import type { SimEvent, UnitDef } from '@/contracts';
import { devSpawn, simCtx } from '../debug';
import { arena, sideConfig } from './helpers';
import { all, dive, EMP_SWITCH, HERMIT_PULSE, LINKS3, primedSig, sig3bFixture, trooper, withAbility } from './signatures3bHelpers';

const walking = (u: UnitDef): UnitDef => u;
const tagHeal = (tags: ('mech' | 'bio')[]) => (u: UnitDef): UnitDef => ({
  ...u,
  abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, tags } : a)),
});
const firstAttack = (patch: Record<string, unknown>) => (u: UnitDef): UnitDef => ({
  ...u,
  attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, ...patch } : a)),
});

/**
 * The drop-3 track-B cast on fixture bodies: Barrier Troopers (Footman), EMP Saboteurs with the switch, a Repair Drone
 * (`mech`) and a Tendril Nurse (`bio`), a Sky Hermit (Ursa Paladin), a Clock Titan, a Star Mortar (the Grenadier's
 * three-star row), an Assault Gun (the Bronze Cannon's every-third-shell stagger) and a primed Dive Bomber (the
 * Gyrocopter's body, SIM-A3's real dive search); Battering Rams as the mechs.
 */
const CAST = sig3bFixture({
  units: {
    footman: all(trooper, (u) => ({ ...u, speed: 70 })),
    emp_saboteur: all(withAbility(EMP_SWITCH), primedSig),
    repair_drone: tagHeal(['mech']),
    friar: tagHeal(['bio']),
    ursa_paladin: all(withAbility(HERMIT_PULSE), primedSig),
    chrono_titan: primedSig,
    grenadier: firstAttack({ volley: 3, volleyStepLu: 40 }),
    bronze_cannon: firstAttack({ shove: { every: 3, knockback: 0 } }),
    battering_ram: walking,
    gyrocopter: all(withAbility(dive('bomb')), primedSig),
  },
  links: LINKS3,
});

const ROSTER = ['footman', 'footman', 'pulse_trooper', 'emp_saboteur', 'repair_drone', 'friar', 'rifleman', 'ursa_paladin', 'chrono_titan', 'grenadier', 'bronze_cannon', 'battering_ram'];

describe('lesson 22: every track-B kind fires in a scripted 80-unit battle', () => {
  it('counts each kind\'s events', () => {
    const sim = arena({ content: CAST, sides: [sideConfig(CAST), sideConfig(CAST, { isBot: true })] });
    const ctx = simCtx(sim);
    const healers = new Map<number, string>();
    const counts: Record<string, number> = {};
    const add = (k: string, n = 1) => (counts[k] = (counts[k] ?? 0) + n);
    let spawned = 0;
    let divers = 0;
    for (let t = 0; t < 4800 && !sim.state.outcome; t += 1) {
      if (t % 60 === 0 && spawned < 80) {
        for (const side of [0, 1] as const) {
          const card = ROSTER[(t / 60 + side * 3) % ROSTER.length] as string;
          const u = devSpawn(sim, side, card);
          if (card === 'repair_drone' || card === 'friar') healers.set(u.id, card);
          spawned += 1;
        }
      }
      // a primed Dive Bomber on each side every 12 s, beside the 80 (so the roster's order stays as before)
      if (t % 600 === 300 && divers < 8) {
        for (const side of [0, 1] as const) devSpawn(sim, side, 'gyrocopter');
        divers += 2;
      }
      const ev: readonly SimEvent[] = sim.step([]);
      // the heals come per target, so tie them to the healers' tags through the target's tags
      for (const e of ev) {
        if (e.e === 'hardlight') add(e.on ? 'hardlight on' : 'hardlight off');
        else if (e.e === 'primed') {
          add(e.on ? 'primed on' : 'primed off');
          if (ctx.s.units.find((x) => x.id === e.id)?.card === 'gyrocopter') add(e.on ? 'diver primed on' : 'diver primed off');
        } else if (e.e === 'dive' && e.phase === 'telegraph') add('dive');
        else if (e.e === 'statusApplied' && e.kind === 'mark') add('pulse mark');
        else if (e.e === 'knockback' && e.spoiled === true) add('splash stagger spoil');
        else if (e.e === 'healed') {
          const u = ctx.s.units.find((x) => x.id === e.id);
          const tags = u ? ctx.rules.units[u.card]!.tags : 0;
          add((tags & 8) !== 0 ? 'healed mech' : 'healed bio');
        } else if (e.e === 'projectileFired') {
          const src = ctx.s.units.find((x) => x.id === e.from);
          if (src?.card === 'grenadier') add('star shells');
        } else if (e.e === 'glanced') add('glanced');
      }
    }
    expect(spawned).toBe(80);
    expect(divers).toBe(8);
    for (const k of ['dive', 'diver primed on', 'diver primed off', 'hardlight off', 'hardlight on', 'primed on', 'primed off', 'pulse mark', 'splash stagger spoil', 'healed mech', 'healed bio', 'star shells', 'glanced']) {
      expect(counts[k] ?? 0, k).toBeGreaterThan(0);
    }
    expect(healers.size).toBeGreaterThan(4);
    // the counts as the report quotes them (re-read if the fixture or a rule changes)
    expect(counts).toEqual({
      dive: 22,
      'diver primed off': 14,
      'diver primed on': 15,
      glanced: 98,
      'hardlight off': 7,
      'hardlight on': 6,
      'healed bio': 313,
      'healed mech': 882,
      'primed off': 35,
      'primed on': 37,
      'pulse mark': 35,
      'splash stagger spoil': 11,
      'star shells': 63,
    });
  });
});
