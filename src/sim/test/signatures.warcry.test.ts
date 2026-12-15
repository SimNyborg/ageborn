/**
 * War Cry (DESIGN A18.17.3): `periodicShieldAura` gains `statuses`. Every `everyMs` while the crier has a target in
 * range (the built trigger), up to `maxTargets` allies within `radius` get the shield (only when `shield` > 0) and the
 * timed boons, each applied like any status (the larger of old and new) inside the A18.2 caps.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, StatusApply, UnitDef } from '@/contracts';
import { applyStatus, statusBp, unitDamageBonusBp } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { unitRules } from '../units';
import { unitSpeed } from '../systems/movement';
import { arena, ofKind } from './helpers';
import { rt, sigFixture } from './sigHelpers';

const FOLLOW: AbilityDef = { kind: 'followSupport', behindFront: 60, soloMaxP: 200 };
function warCry(everyMs: number, radius: number, shield: number, statuses: StatusApply[]): AbilityDef {
  return { kind: 'periodicShieldAura', everyMs, radius, maxTargets: 8, shield, durationMs: 4000, statuses };
}
const SPEED30: StatusApply = { kind: 'speedBuff', magnitudeBp: 3000, durationMs: 4000 };

/** The Aulos Piper's "Marching Tune" on the Drum Shaman; the Elk Chieftain's horn on the Pebbler; a shield cry on the Ursa. */
const CRY = sigFixture({
  units: {
    drum_shaman: (u: UnitDef): UnitDef => ({ ...u, speed: 0, abilities: [warCry(10000, 180, 0, [SPEED30]), FOLLOW] }),
    pebbler: (u: UnitDef): UnitDef => ({
      ...u,
      speed: 0,
      abilities: [warCry(12000, 200, 0, [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }])],
    }),
    ursa_paladin: (u: UnitDef): UnitDef => ({ ...u, speed: 0, abilities: [warCry(15000, 200, 60, [SPEED30])] }),
    training_dummy: (u: UnitDef): UnitDef => ({ ...u, speed: 0 }),
  },
});

/** A crier at p 300 with a sturdy enemy dummy `gap` lu ahead of it (in range of its attack: a support's 150 lu). */
function stage(card: string, gap = 120): { sim: ReturnType<typeof arena>; crier: number } {
  const sim = arena({ content: CRY });
  const crier = devSpawn(sim, 0, card, { p: 300 }).id;
  const foe = rt(sim, devSpawn(sim, 1, 'training_dummy', { p: 2000 - 300 - gap }).id);
  foe.hp = foe.maxHp = 100000000;
  return { sim, crier };
}

describe('War Cry: the boons (A18.17.3)', () => {
  it('every 10 s while it has a target, the nearest 8 allies within 180 lu move 30% faster for 4 s; no shield', () => {
    const { sim, crier } = stage('drum_shaman');
    const near = [200, 210, 220, 230, 240, 250, 260, 270, 280].map((p) => devSpawn(sim, 0, 'training_dummy', { p }).id);
    const far = devSpawn(sim, 0, 'training_dummy', { p: 520 }).id;
    const ev = stepN(sim, 250);
    const cries = ofKind(ev, 'abilityUsed').filter((a) => a.id === crier && a.ability === 'periodicShieldAura');
    expect(cries.map((c) => c.tick)).toEqual([2, 202]);
    const first = ofKind(ev, 'statusApplied').filter((s) => s.tick === 2);
    // the nearest 8 (the dummy at p 200 is the ninth), never the far one or the crier itself
    expect(first.map((s) => s.id).sort((a, b) => a - b)).toEqual(near.slice(1));
    expect(first.every((s) => s.kind === 'speedBuff' && s.ms === 4000)).toBe(true);
    expect(first.some((s) => s.id === far || s.id === crier)).toBe(false);
    expect(ofKind(ev, 'statusApplied').some((s) => s.kind === 'shield')).toBe(false);
  });

  it('a boosted ally walks 30% faster (a timed buff keeps its value above the +20% cap) until the boon ends', () => {
    const { sim } = stage('drum_shaman');
    const ally = devSpawn(sim, 0, 'bonker', { p: 260 }).id;
    const ctx = simCtx(sim);
    const speed = (): number => unitSpeed(ctx, rt(sim, ally), unitRules(ctx, rt(sim, ally)));
    const base = speed();
    stepN(sim, 2);
    expect(statusBp(rt(sim, ally), 'speedBuff')).toBe(3000);
    expect(speed()).toBe(Math.trunc((base * 13000) / 10000));
    stepN(sim, 80);
    expect(statusBp(rt(sim, ally), 'speedBuff')).toBe(0);
    expect(speed()).toBe(base);
  });

  it('the horn: +20% pace and +15% damage for 4 s', () => {
    const { sim } = stage('pebbler');
    const ally = devSpawn(sim, 0, 'training_dummy', { p: 250 }).id;
    stepN(sim, 2);
    const ctx = simCtx(sim);
    expect(statusBp(rt(sim, ally), 'speedBuff')).toBe(2000);
    expect(unitDamageBonusBp(ctx, rt(sim, ally))).toBe(1500);
    stepN(sim, 80);
    expect(unitDamageBonusBp(ctx, rt(sim, ally))).toBe(0);
  });

  it('a cry with a shield gives the shield and the boons', () => {
    // The Ursa fights in melee: its foe stands 60 lu away (centre to centre), inside its 20 lu reach.
    const { sim } = stage('ursa_paladin', 60);
    const ally = devSpawn(sim, 0, 'training_dummy', { p: 250 }).id;
    const ev = stepN(sim, 2);
    expect(ofKind(ev, 'statusApplied').filter((s) => s.id === ally).map((s) => s.kind)).toEqual(['shield', 'speedBuff']);
    expect(rt(sim, ally).shield).toBe(6000);
  });

  it('the larger of old and new: a stronger, longer buff stays', () => {
    const { sim } = stage('drum_shaman');
    const ally = devSpawn(sim, 0, 'training_dummy', { p: 250 }).id;
    const ctx = simCtx(sim);
    applyStatus(ctx, rt(sim, ally), { kind: 'speedBuff', magnitudeBp: 5000, ticks: 400, amount: 0, frozen: false }, 0);
    const until = rt(sim, ally).statuses.find((s) => s.kind === 'speedBuff')?.untilTick;
    stepN(sim, 2);
    const st = rt(sim, ally).statuses.filter((s) => s.kind === 'speedBuff');
    expect(st).toHaveLength(1);
    expect(st[0]?.magnitudeBp).toBe(5000);
    expect(st[0]?.untilTick).toBe(until);
  });

  it('no target in range, no cry (the built trigger)', () => {
    const sim = arena({ content: CRY });
    const crier = devSpawn(sim, 0, 'drum_shaman', { p: 300 }).id;
    devSpawn(sim, 0, 'training_dummy', { p: 250 });
    const ev = stepN(sim, 250);
    expect(ofKind(ev, 'abilityUsed').filter((a) => a.id === crier)).toHaveLength(0);
  });
});
