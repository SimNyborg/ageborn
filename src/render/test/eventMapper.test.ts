import type { CompiledContent, SimEvent, UnitDef } from '@/contracts';
import { LIVE_SIGNATURE_DROP } from '@/content';
import { fakeContent } from '@/contracts/fakes/content';
import { cannedBattleEvents } from '@/contracts/fakes/sim';
import { mulberry32 } from '@/core';
import { describe, expect, it } from 'vitest';
import {
  EventMapper,
  actingSide,
  coinCount,
  crumbleStage,
  decodeTurretSource,
  hitSoundFor,
  sparkFor,
  transposeAfter,
  type UnitInfo,
} from '../eventMapper';
import { defaultFeelConfig } from '../feelConfig';
import type { ViewAction } from '../types';
import { A13_SOUND_IDS, A14_EFFECT_IDS, A14_MUSIC_CUES } from './designIds';
import { contentFor } from '@/content/drops';

/**
 * The file runs for drop 0 (the game before the drops) and for the live drop: one entry while they are the same, two once
 * drop 1 is live (R4-PREP, review round 1 finding 4). A test that only holds for drop 0 names it.
 */
const DROPS = [...new Set([0, LIVE_SIGNATURE_DROP as number])].map((d) => [`drop ${d}`, d, contentFor({ signatures: d })] as const);

describe.each(DROPS)('%s', (_label, drop, content) => {
void drop;

/** Fake content plus a mech Heavy and a Legendary, for the death rules. */
function testContent(): CompiledContent {
  const base = fakeContent.units['tuskback'] as UnitDef;
  const units: Record<string, UnitDef> = {
    ...fakeContent.units,
    tankette: { ...base, id: 'tankette', group: 'heavy', tags: ['armored', 'mech', 'ground'], sfx: { spawn: 'spawn_heavy', die: 'die_mech' } },
    matriarch: { ...base, id: 'matriarch', group: 'legendary', rarity: 'legendary', sfx: { spawn: 'spawn_legendary', die: 'die_bio' } },
    // queue item 38 A8: a pouncer, and one whose pounce is a blink
    sabertooth: { ...(fakeContent.units['bonker'] as UnitDef), id: 'sabertooth', group: 'epic', size: 'medium', abilities: [{ kind: 'pounce', searchRange: 150, cooldownMs: 10000, leapMs: 500, firstBiteBp: 20000 }] },
    warp_stalker: { ...(fakeContent.units['bonker'] as UnitDef), id: 'warp_stalker', group: 'epic', abilities: [{ kind: 'pounce', searchRange: 200, cooldownMs: 10000, leapMs: 400, firstBiteBp: 20000 }] },
  };
  return { ...fakeContent, units };
}

const T = 10;
/** The body of the event kind `E` (distributes over members whose `e` is a union of kinds). */
type EvBody<E extends SimEvent['e']> = SimEvent extends infer U ? (U extends { e: infer K } ? (E extends K ? Omit<U, 'e' | 'tick'> : never) : never) : never;
function ev<E extends SimEvent['e']>(e: E, body: EvBody<E>): SimEvent {
  return { e, tick: T, ...body } as unknown as SimEvent;
}

const UNITS: Record<number, UnitInfo> = {
  1: { side: 0, card: 'bonker', x: 500 },
  // 400 HP: the default 20-damage hit is a light one (5%)
  2: { side: 1, card: 'pebbler', x: 700, maxHp: 40_000 },
  3: { side: 1, card: 'tankette', x: 720 },
  4: { side: 1, card: 'matriarch', x: 760 },
  5: { side: 0, card: 'tuskback', x: 480 },
};

function mapper(rngSeed = 1): EventMapper {
  return new EventMapper({ content: testContent(), feel: defaultFeelConfig, mySide: 0, rng: mulberry32(rngSeed) });
}

function run(events: SimEvent[], m = mapper()): ViewAction[] {
  return m.map(events, (id) => UNITS[id]);
}

function pick<A extends ViewAction['a']>(out: ViewAction[], a: A): Extract<ViewAction, { a: A }>[] {
  return out.filter((x): x is Extract<ViewAction, { a: A }> => x.a === a);
}

function hit(o: Partial<Extract<SimEvent, { e: 'hit' }>> = {}): SimEvent {
  return ev('hit', {
    targetId: 2, sourceId: 1, sourceCard: 'bonker', castId: null, sourceKind: 'unit', damage: 2000,
    shieldAbsorbed: 0, heavy: false, modBp: 10000, x: 700_000, dmgType: 'blunt', ...o,
  });
}

function died(o: Partial<Extract<SimEvent, { e: 'died' }>> = {}): SimEvent {
  return ev('died', {
    id: 2, side: 1, card: 'pebbler', killerId: 1, killerCard: 'bonker', killerKind: 'unit', killerSide: 0,
    bountyGold: 45_000, bountyXp: 75_000, x: 700_000, ...o,
  });
}

describe('event mapper: hits by tier (A12, queue item 38 A2/A3)', () => {
  it('light hit (under 8% of max HP): flash 60 ms, one contact spark sized by its tier, hit sound, a short hit-stop on both, a light reaction', () => {
    const out = run([hit()]);
    expect(pick(out, 'unitFlash')).toEqual([{ a: 'unitFlash', id: 2, ms: 60 }]);
    // the spark plays where the blow lands (the view resolves the contact), with the recipe's tier, kind and dir
    expect(pick(out, 'fx')).toMatchObject([{ effectId: 'fx.contact_spark', count: 1, at: { k: 'unit', id: 2, part: 'hit' }, contact: { from: 1, dir: 1 }, opts: { dir: 1, tier: 0, kind: 0 } }]);
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['hit_blunt']);
    expect(pick(out, 'unitFreeze')).toEqual([
      { a: 'unitFreeze', id: 2, ms: 50 },
      { a: 'unitFreeze', id: 1, ms: 35 },
    ]);
    expect(pick(out, 'trauma')).toEqual([]);
    expect(pick(out, 'kick')).toEqual([]);
    expect(pick(out, 'unitClip')).toMatchObject([{ id: 2, clip: 'hit', tier: 'light', dir: 1 }]);
  });

  it('medium hit (8-15%): flash 70 ms, a medium spark, a slightly longer hit-stop', () => {
    const out = run([hit({ damage: 4000 })]);
    expect(pick(out, 'unitFlash')).toEqual([{ a: 'unitFlash', id: 2, ms: 70 }]);
    expect(pick(out, 'fx')).toMatchObject([{ effectId: 'fx.contact_spark', count: 1, opts: { tier: 1 } }]);
    expect(pick(out, 'unitFreeze').map((f) => f.ms)).toEqual([55, 40]);
    expect(pick(out, 'unitClip')).toMatchObject([{ tier: 'medium' }]);
  });

  it('heavy hit (15%+): a longer hit-stop by share with jitter, trauma without its own kick, a 2.5 px kick, a heavy spark, dust and a glow at the feet', () => {
    const out = run([hit({ heavy: true, dmgType: 'slash', damage: 8000 })]);
    expect(pick(out, 'unitFreeze')).toEqual([
      { a: 'unitFreeze', id: 2, ms: 76, jitterPx: 2 },
      { a: 'unitFreeze', id: 1, ms: 45 },
    ]);
    expect(pick(out, 'trauma')).toEqual([{ a: 'trauma', amount: 0.12 }]);
    expect(pick(out, 'kick')).toEqual([{ a: 'kick', px: 2.5, dir: { x: 1, y: 0 }, at: { k: 'unit', id: 2, part: 'hit' } }]);
    expect(pick(out, 'unitFlash')).toEqual([{ a: 'unitFlash', id: 2, ms: 80 }]);
    expect(pick(out, 'fx')).toMatchObject([
      { effectId: 'fx.contact_spark', count: 1, contact: { from: 1 }, opts: { kind: 1, tier: 2 } },
      { effectId: 'fx.dust_poof', count: 2, at: { k: 'unit', id: 2, part: 'feet' } },
      { effectId: 'fx.ground_glow', count: 1, at: { k: 'unit', id: 2, part: 'feet' } },
    ]);
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['hit_heavy']);
    expect(pick(out, 'freeze')).toEqual([]);
    // half the victim's max HP holds it the longest (110 ms)
    expect(pick(run([hit({ damage: 20_000 })]), 'unitFreeze')[0]?.ms).toBe(110);
  });

  it('killing blow: the strongest reaction, a 3.5 px kick, the kill accent over the hit sound, hit_heavy for a heavy share', () => {
    const out = run([hit(), died()]);
    expect(pick(out, 'unitClip')).toMatchObject([{ id: 2, clip: 'hit', tier: 'kill' }]);
    expect(pick(out, 'unitFreeze').slice(0, 2)).toEqual([
      { a: 'unitFreeze', id: 2, ms: 90, jitterPx: 2 },
      { a: 'unitFreeze', id: 1, ms: 50 },
    ]);
    expect(pick(out, 'kick')[0]).toMatchObject({ px: 3.5 });
    expect(pick(out, 'sound').map((s) => s.id).slice(0, 2)).toEqual(['hit_blunt', 'kill_accent']);
    const big = run([hit({ damage: 8000 }), died()]);
    expect(pick(big, 'sound')[0]?.id).toBe('hit_heavy');
  });

  it('a shot holds only the victim of a heavy hit or a kill; a light one not at all, and never the shooter', () => {
    const light = run([hit({ sourceId: 2, targetId: 1, sourceCard: 'pebbler' })]);
    expect(pick(light, 'unitFreeze')).toEqual([]);
    const heavy = run([hit({ sourceId: 2, targetId: 5, sourceCard: 'pebbler', damage: 15_000 })]);
    expect(pick(heavy, 'unitFreeze').map((f) => f.id)).toEqual([5]);
  });

  it('a heavy shot raises no dust at the victim\'s feet (`hit.heavy.ranged`): only a heavy blow skids the feet', () => {
    const shot = run([hit({ sourceId: 2, targetId: 5, sourceCard: 'pebbler', damage: 15_000 })]);
    expect(pick(shot, 'fx').map((f) => f.effectId)).toEqual(['fx.contact_spark', 'fx.ground_glow']);
    expect(pick(shot, 'sound')[0]?.id).toBe('hit_heavy');
    expect(pick(shot, 'kick')).toHaveLength(1);
    // a heavy melee blow keeps its dust
    const blow = run([hit({ damage: 15_000 })]);
    expect(pick(blow, 'fx').map((f) => f.effectId)).toEqual(['fx.contact_spark', 'fx.dust_poof', 'fx.ground_glow']);
  });

  it('a material rings under the hit: armour clanks on an armoured victim, never under a laser', () => {
    const armour = run([hit({ targetId: 5, sourceId: 2, sourceCard: 'pebbler' })]);
    expect(pick(armour, 'sound').map((s) => s.id)).toEqual(['hit_blunt', 'mat_armour']);
    expect(pick(armour, 'fx')[0]?.opts).toMatchObject({ kind: 4 });
    const laser = run([hit({ targetId: 5, sourceId: 2, sourceCard: 'pebbler', dmgType: 'laser' })]);
    expect(pick(laser, 'sound').map((s) => s.id)).toEqual(['hit_laser']);
  });

  it('a knockback becomes the view\'s eased hop over 220 ms', () => {
    const out = run([ev('knockback', { id: 2, fromX: 700_000, toX: 730_000 })]);
    expect(pick(out, 'unitKnock')).toEqual([{ a: 'unitKnock', id: 2, dx: 30, ms: 220 }]);
    expect(pick(run([ev('knockback', { id: 99, fromX: 700_000, toX: 730_000 })]), 'unitKnock')).toEqual([]);
  });

  it('shows the effective spark at >= x1.5 and the resisted puff at <= x0.75', () => {
    expect(sparkFor('pierce', 15000)).toBe('fx.spark_effective');
    expect(sparkFor('pierce', 7500)).toBe('fx.puff_resisted');
    expect(sparkFor('laser', 10000)).toBe('fx.scorch_laser');
    expect(hitSoundFor('pierce', 15000)).toBe('hit_effective');
    expect(hitSoundFor('blast', 10000)).toBe('explosion_s');
    expect(hitSoundFor('bullet', 10000)).toBe('hit_bullet');
    const out = run([hit({ modBp: 20000 })]);
    expect(pick(out, 'fx')[0]?.effectId).toBe('fx.spark_effective');
  });

  it('numbers: powers, base damage and own turret kills are Important; plain hits are not', () => {
    const plain = pick(run([hit()]), 'number');
    expect(plain).toMatchObject([{ kind: 'damage', value: 20, important: false }]);
    const power = pick(run([hit({ sourceKind: 'power', sourceId: -1, castId: 4 })]), 'number');
    expect(power).toMatchObject([{ kind: 'power', important: true, key: 'c4:2' }]);
    const turretKill = pick(run([hit({ sourceKind: 'turret', sourceId: -10 }), died({ killerId: -10, killerKind: 'turret' })]), 'number');
    expect(turretKill[0]).toMatchObject({ kind: 'kill', important: true });
    const enemyTurret = pick(run([hit({ targetId: 1, sourceKind: 'turret', sourceId: -14 })]), 'number');
    expect(enemyTurret[0]).toMatchObject({ kind: 'damage', important: false });
    const base = pick(run([ev('baseDamaged', { side: 1, sourceId: 1, damage: 4000, hp: 996_000, maxHp: 1_000_000 })]), 'number');
    expect(base).toMatchObject([{ kind: 'base', value: 40, important: true }]);
  });
});

describe('event mapper: A12 deaths', () => {
  it('unit death: falls along the killer\'s direction, local 50 ms, trauma 0.1 and a 3 px kick, dust at the feet, KO stars, die sound; coins and XP fly for player kills', () => {
    const out = run([died()]);
    // the killer stands at 500, the victim at 700: the body falls toward +x; no blow in the batch: a medium fall
    expect(pick(out, 'unitDie')).toEqual([{ a: 'unitDie', id: 2, dir: 1, tier: 'medium', heavy: false, size: 's' }]);
    expect(pick(out, 'unitFreeze')).toEqual([{ a: 'unitFreeze', id: 2, ms: 50 }]);
    expect(pick(out, 'trauma')).toEqual([{ a: 'trauma', amount: 0.1 }]);
    expect(pick(out, 'kick')).toMatchObject([{ px: 3, dir: { x: 1, y: 0 } }]);
    expect(pick(out, 'fx')).toMatchObject([
      { effectId: 'fx.dust_poof', count: 2, at: { k: 'unit', id: 2, part: 'feet' } },
      // the bits it leaves: its age's material along the fall, seeded from match data, its side's cloth
      { effectId: 'fx.bits', count: 1, at: { k: 'unit', id: 2, part: 'feet' }, opts: { dir: 1, age: 0, count: 3, side: 1, mat: 0 } },
      { effectId: 'fx.ko_stars', count: 1 },
    ]);
    expect(pick(out, 'fx')[1]?.opts?.['bitsSeed']).toBe(pick(run([died()]), 'fx')[1]?.opts?.['bitsSeed']);
    // The XP tick waits for the sparkles to reach the bar.
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['die_bio', 'xp_tick']);
    expect(pick(out, 'fxFly')).toMatchObject([
      { effectId: 'fx.coin', to: 'gold', count: 2 },
      { effectId: 'fx.xp_sparkle', to: 'xp' },
    ]);
    expect(pick(out, 'freeze')).toEqual([]);
  });

  it('a small unit\'s kill kicks the screen only when it is the player\'s own; a Heavy, Epic or Legendary always (review A, S5)', () => {
    expect(pick(run([hit(), died()]), 'kick').length).toBeGreaterThan(0);
    const lost = run([
      hit({ targetId: 1, sourceId: 2, sourceCard: 'pebbler', x: 500_000 }),
      died({ id: 1, side: 0, card: 'bonker', killerId: 2, killerCard: 'pebbler', killerSide: 1, x: 500_000 }),
    ]);
    expect(pick(lost, 'kick')).toEqual([]);
    // the shake's trauma and everything else of the death still play
    expect(pick(lost, 'trauma')).toEqual([{ a: 'trauma', amount: 0.1 }]);
    expect(pick(lost, 'unitDie')).toHaveLength(1);
    const heavy = run([
      hit({ targetId: 5, sourceId: 2, sourceCard: 'pebbler', x: 480_000 }),
      died({ id: 5, side: 0, card: 'tuskback', killerId: 2, killerCard: 'pebbler', killerSide: 1, x: 480_000 }),
    ]);
    expect(pick(heavy, 'kick').length).toBeGreaterThan(0);
  });

  it('no coins for enemy kills of your units', () => {
    const out = run([died({ id: 1, side: 0, card: 'bonker', killerId: 2, killerSide: 1 })]);
    expect(pick(out, 'fxFly')).toEqual([]);
  });

  it('heavy death: 70 ms and trauma 0.38 (about 1.7 px, visible); Legendary death: trauma 0.55 and the global 80 ms freeze', () => {
    const heavy = run([died({ id: 5, side: 0, card: 'tuskback', killerSide: 1 })]);
    expect(pick(heavy, 'unitFreeze')).toEqual([{ a: 'unitFreeze', id: 5, ms: 70 }]);
    expect(pick(heavy, 'trauma')).toMatchObject([{ amount: 0.38 }]);
    expect(pick(heavy, 'unitDie')).toMatchObject([{ heavy: true, size: 'm' }]);
    const leg = run([died({ id: 4, card: 'matriarch' })]);
    expect(pick(leg, 'freeze')).toEqual([{ a: 'freeze', ms: 80, exempt: false }]);
    expect(pick(leg, 'trauma')).toMatchObject([{ amount: 0.55 }]);
    // the killing blow's share tier picks the fall (a heavy blow throws the body back)
    const thrown = run([hit({ damage: 8000 }), died()]);
    expect(pick(thrown, 'unitDie')).toMatchObject([{ tier: 'heavy', dir: 1 }]);
  });

  it('mech death: trauma 0.12, flash 60 ms, die_mech; 1 in 3 explodes (cosmetic RNG)', () => {
    const m = mapper(9);
    let explosions = 0;
    const n = 600;
    for (let i = 0; i < n; i++) {
      const out = m.map([died({ id: 3, card: 'tankette' })], (id) => UNITS[id]);
      expect(pick(out, 'trauma').map((t) => t.amount)).toEqual([0.38, 0.12]);
      expect(pick(out, 'unitFlash')).toEqual([{ a: 'unitFlash', id: 3, ms: 60 }]);
      expect(pick(out, 'sound')[0]?.id).toBe('die_mech');
      if (pick(out, 'fx').some((f) => f.effectId === 'fx.explosion_s')) explosions++;
    }
    expect(explosions / n).toBeGreaterThan(0.25);
    expect(explosions / n).toBeLessThan(0.42);
  });

  it('coin count follows the bounty (1-4)', () => {
    expect(coinCount(10_000)).toBe(1);
    expect(coinCount(45_000)).toBe(2);
    expect(coinCount(90_000)).toBe(4);
    expect(coinCount(900_000)).toBe(4);
  });
});

describe('event mapper: turrets, bases, powers', () => {
  it('turret shot: fire clip, 1-frame muzzle, 3 smoke, the turret sound', () => {
    const m = mapper();
    const out = run([ev('turretBuilt', { side: 1, mount: 0, card: 'rock_tosser' }), ev('turretFired', { side: 1, mount: 0, targetId: 1 })], m);
    expect(pick(out, 'turret').map((t) => t.op)).toEqual(['built', 'fire']);
    expect(pick(out, 'fx')).toMatchObject([
      { effectId: 'fx.muzzle', count: 1 },
      { effectId: 'fx.dust_poof', count: 3 },
    ]);
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['shot_catapult']);
    expect(decodeTurretSource(-10)).toEqual({ side: 0, mount: 0 });
    expect(decodeTurretSource(-17)).toEqual({ side: 1, mount: 3 });
    expect(decodeTurretSource(-1)).toBeNull();
  });

  it('base hit: trauma 0.3 (about 1 px) at most once per 0.5 s with a 3 px kick, base flash 60 ms, 4 chunks, base_hit; crumble at 75/50/25%', () => {
    const out = run([ev('baseDamaged', { side: 0, sourceId: 2, damage: 300_000, hp: 700_000, maxHp: 1_000_000 })]);
    expect(pick(out, 'trauma')).toMatchObject([{ amount: 0.3, gap: { gapMs: 500 } }, { amount: 0.15 }]);
    expect(pick(out, 'kick')).toMatchObject([{ px: 3, dir: { x: -1, y: 0 } }]);
    expect(pick(out, 'baseFlash')).toEqual([{ a: 'baseFlash', side: 0, ms: 60 }]);
    expect(pick(out, 'fx')[0]).toMatchObject({ effectId: 'fx.debris', count: 4 });
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['base_hit', 'base_crumble']);
    expect([crumbleStage(80, 100), crumbleStage(75, 100), crumbleStage(50, 100), crumbleStage(25, 100)]).toEqual([0, 1, 2, 3]);
  });

  it('power telegraph and power lands, scaled by family (A2.9.10): a Home bombard 120 ms, trauma 0.5, 1-frame 30% white, duck 6 dB; a charge 60 ms, 0.3, 3 dB', () => {
    const tel = run([ev('powerTelegraph', { side: 0, slot: 'field', power: 'stampede', castId: 1, x: 700_000, zone: 500_000, cost: 100, targetId: -1, telegraphMs: 1000 })]);
    expect(pick(tel, 'telegraph')).toEqual([{ a: 'telegraph', side: 0, castId: 1, power: 'stampede', x: 700, zone: 500, ms: 1000 }]);
    expect(pick(tel, 'sound').map((s) => s.id)).toEqual(['power_telegraph']);
    // Anticipation: the ground rumbles for the telegraph, and a cue rises at the caster's base.
    expect(pick(tel, 'fx').map((f) => [f.effectId, f.opts?.['durationMs']])).toEqual([['fx.tele_rumble', 1000], ['fx.power_cast_cue', undefined]]);
    const out = run([ev('powerImpact', { side: 0, power: 'stampede', castId: 1, x: 703_000, index: 0 })]);
    // Per-power preset: the first aurochs runs 500 lu toward the enemy from x = 703.
    expect(pick(out, 'fx')).toEqual([
      { a: 'fx', effectId: 'fx.aurochs', at: { k: 'world', x: 703, y: 0 }, count: 1, priority: 5, opts: { side: 0, dir: 1, distance: 500, speed: 400 } },
    ]);
    expect(pick(out, 'freeze')).toEqual([{ a: 'freeze', ms: 60, exempt: false }]);
    expect(pick(out, 'trauma')).toMatchObject([{ amount: 0.3 }]);
    expect(pick(out, 'screenFlash')).toEqual([]);
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['pw_stampede']);
    expect(pick(out, 'duck')).toEqual([{ a: 'duck', db: -3, ms: 800 }]);
    const more = run([ev('powerImpact', { side: 0, power: 'stampede', castId: 1, x: 703_000, index: 3 })]);
    expect(pick(more, 'freeze')).toEqual([]);
    expect(pick(more, 'sound')).toEqual([]);
    expect(pick(more, 'fx').map((f) => f.effectId)).toEqual(['fx.aurochs']);
    const bomb = run([
      ev('powerTelegraph', { side: 0, slot: 'home', power: 'meteor_shower', castId: 2, x: 600_000, zone: 400_000, cost: 100, targetId: -1, telegraphMs: 1000 }),
      ev('powerImpact', { side: 0, power: 'meteor_shower', castId: 2, x: 420_000, index: 0 }),
    ]);
    expect(pick(bomb, 'freeze')).toEqual([{ a: 'freeze', ms: 120, exempt: false }]);
    expect(pick(bomb, 'trauma')).toMatchObject([{ amount: 0.5 }]);
    expect(pick(bomb, 'screenFlash')).toEqual([{ a: 'screenFlash', ms: 16, color: 0xffffff, alpha: 0.3 }]);
    // The telegraph's warning, then the power's own sound (the fixture content may leave `sfx` unset).
    expect(pick(bomb, 'sound')).toHaveLength(2);
    expect(pick(bomb, 'sound')[0]?.id).toBe('power_telegraph');
    expect(pick(bomb, 'duck')).toEqual([{ a: 'duck', db: -6, ms: 1500 }]);
  });

  it('Last Stand: armed shows the horn, fire freezes 150 ms with trauma 0.5, red flash 100 ms and the wave', () => {
    const armed = run([ev('lastStandArmed', { side: 1 })]);
    expect(pick(armed, 'baseGlow')).toEqual([{ a: 'baseGlow', side: 1, on: true }]);
    expect(pick(armed, 'sound').map((s) => s.id)).toEqual(['last_stand_armed']);
    const fire = run([ev('lastStandFire', { side: 0 })]);
    expect(pick(fire, 'freeze')).toEqual([{ a: 'freeze', ms: 150, exempt: false }]);
    expect(pick(fire, 'trauma')).toMatchObject([{ amount: 0.5 }]);
    expect(pick(fire, 'screenFlash')[0]).toMatchObject({ ms: 100, color: 0xff3b30 });
    expect(pick(fire, 'fx')[0]).toMatchObject({ effectId: 'fx.last_stand_wave' });
    expect(pick(fire, 'sound').map((s) => s.id)).toEqual(['last_stand_fire']);
  });

  it('base destroyed: the build-up at the end (push, rumble, a light shake), the cheer and stinger wait for the break', () => {
    const m = mapper();
    const out = run([ev('matchEnded', { result: { winner: 0, reason: 'baseDestroyed', tick: T, baseHpBp: [5000, 0] } })], m);
    expect(pick(out, 'base')).toEqual([{ a: 'base', side: 1, op: 'collapse' }]);
    expect(pick(out, 'camera')).toEqual([{ a: 'camera', at: { k: 'base', side: 1, part: 'center' }, zoom: 1.3, inMs: 700, holdMs: 0, outMs: 0 }]);
    // Anticipation only: no freeze, slow motion or flash before the base gives way.
    expect(pick(out, 'freeze')).toEqual([]);
    expect(pick(out, 'slowMo')).toEqual([]);
    expect(pick(out, 'screenFlash')).toEqual([]);
    expect(pick(out, 'trauma')).toMatchObject([{ amount: 0.22 }]);
    expect(pick(out, 'fx')[0]).toMatchObject({ effectId: 'fx.debris', count: 6 });
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['base_doom_rumble']);
    expect(pick(out, 'musicCue')).toEqual([]);
    expect(pick(out, 'cheer')).toEqual([]);
    expect(pick(out, 'view')).toEqual([{ a: 'view', ev: { t: 'matchEnded', outcome: { winner: 0, reason: 'baseDestroyed', tick: T, baseHpBp: [5000, 0] } } }]);

    // The break (A12): 130 ms exempt hit-stop, 0.38x slow motion easing back, trauma 1, a base flash and a soft
    // warm screen flash, a camera punch, the shared crash plus the material's crash and debris, the music ducks.
    const brk = m.collapseBeat('break', 1, 'stone');
    expect(pick(brk, 'freeze')).toEqual([{ a: 'freeze', ms: 130, exempt: true }]);
    expect(pick(brk, 'slowMo')).toEqual([{ a: 'slowMo', scale: 0.38, ms: 980, easeMs: 700 }]);
    expect(pick(brk, 'trauma')).toMatchObject([{ amount: 1 }]);
    expect(pick(brk, 'baseFlash')).toEqual([{ a: 'baseFlash', side: 1, ms: 90 }]);
    expect(pick(brk, 'screenFlash')).toEqual([{ a: 'screenFlash', ms: 110, color: 0xfff4e0, alpha: 0.3 }]);
    expect(pick(brk, 'screenFlash')[0]!.alpha).toBeLessThanOrEqual(0.35);
    expect(pick(brk, 'cameraPunch')).toEqual([{ a: 'cameraPunch', zoom: 0.07, ms: 460 }]);
    expect(pick(brk, 'fx')[0]).toMatchObject({ effectId: 'fx.debris', count: 24 });
    expect(pick(brk, 'sound').map((s) => s.id)).toEqual(['base_destroyed', 'base_break_stone', 'base_debris_stone']);
    expect(pick(brk, 'sound')[2]).toMatchObject({ delayMs: 200 });
    expect(pick(brk, 'duck')).toEqual([{ a: 'duck', db: -8, ms: 1800 }]);
    expect(pick(brk, 'cheer')).toEqual([]);
    expect(m.collapseBeat('break', 1, 'energy').filter((a) => a.a === 'sound').map((s) => (s as { id: string }).id)).toEqual([
      'base_destroyed',
      'base_break_energy',
      'base_debris_energy',
    ]);

    // The stinger beat plays the winner's cheer and the stinger once.
    const sting = m.collapseBeat('stinger', 1, 'stone');
    expect(pick(sting, 'cheer')).toEqual([{ a: 'cheer', side: 0 }]);
    expect(pick(sting, 'musicCue')).toEqual([{ a: 'musicCue', cue: 'stinger.victory', fadeMs: 300 }]);
    expect(m.collapseBeat('stinger', 1, 'stone')).toEqual([]);

    // The biggest landing: a thud and a smaller shake.
    const land = m.collapseBeat('land', 1, 'stone');
    expect(pick(land, 'trauma')).toMatchObject([{ amount: 0.38 }]);
    expect(pick(land, 'sound').map((s) => s.id)).toEqual(['base_settle_thud']);
  });

  it('base destroyed on your side plays the defeat stinger on the break; an end without a fallen base plays it at once', () => {
    const m = mapper();
    run([ev('matchEnded', { result: { winner: 1, reason: 'baseDestroyed', tick: T, baseHpBp: [0, 4000] } })], m);
    expect(pick(m.collapseBeat('stinger', 0, 'stone'), 'musicCue')).toEqual([{ a: 'musicCue', cue: 'stinger.defeat', fadeMs: 300 }]);
    const timeUp = run([ev('matchEnded', { result: { winner: 0, reason: 'finalBell', tick: T, baseHpBp: [6000, 3000] } })]);
    expect(pick(timeUp, 'base')).toEqual([]);
    expect(pick(timeUp, 'cheer')).toEqual([{ a: 'cheer', side: 0 }]);
    expect(pick(timeUp, 'musicCue')).toEqual([{ a: 'musicCue', cue: 'stinger.victory', fadeMs: 300 }]);
  });

  it('every collapse sound the feel config can name exists (A13), for every age material', () => {
    const bc = defaultFeelConfig.tuning.baseCollapse;
    expect(Object.keys(bc.materials).sort()).toEqual(['bronze', 'cosmic', 'future', 'gunpowder', 'industrial', 'medieval', 'modern', 'stone']);
    for (const mat of new Set(Object.values(bc.materials))) {
      for (const beat of ['break', 'land'] as const) {
        for (const s of pick(mapper().collapseBeat(beat, 1, mat), 'sound')) expect(A13_SOUND_IDS.has(s.id), s.id).toBe(true);
      }
    }
    expect(bc.landMs).toBeGreaterThan(bc.breakMs);
  });
});

describe('event mapper: evolve sequence (A11, A12, A13)', () => {
  it('own evolve: riser at Ascension; at age up global 100 ms, trauma 0.4, warm 35% flash 120 ms, pillar, fanfare, key change, cheer, morph, wipe', () => {
    const m = mapper();
    const start = m.map([ev('ascendStart', { side: 0, age: 'medieval' })], (id) => UNITS[id]);
    expect(pick(start, 'sound').map((s) => s.id)).toEqual(['evolve_riser']);
    expect(pick(start, 'fx')[0]).toMatchObject({ effectId: 'fx.evolve_pillar' });
    const up = m.map([ev('ageUp', { side: 0, age: 'medieval' })], (id) => UNITS[id]);
    expect(pick(up, 'freeze')).toEqual([{ a: 'freeze', ms: 100, exempt: false }]);
    expect(pick(up, 'trauma')).toMatchObject([{ amount: 0.4 }]);
    // MR-80 / ui-plan 2.9 #9: a soft tinted flash, warm white at 35% at most, 120 ms.
    expect(pick(up, 'screenFlash')[0]).toMatchObject({ ms: 120, color: 0xfff1d6 });
    expect((pick(up, 'screenFlash')[0] as { alpha: number }).alpha).toBeLessThanOrEqual(0.35);
    expect(pick(up, 'sound').map((s) => s.id)).toEqual(['evolve_fanfare_medieval']);
    expect(pick(up, 'cheer')).toEqual([{ a: 'cheer', side: 0 }]);
    // quality-audio-evolve: the music ducks 8 dB under the riser for the whole Ascension and the new
    // age's cue takes over in 150 ms on the fanfare.
    expect(pick(start, 'duck')).toEqual([{ a: 'duck', db: -8, ms: testContent().economy.ascendMs }]);
    expect(pick(up, 'musicCue')).toEqual([{ a: 'musicCue', cue: 'music.medieval', fadeMs: 150 }]);
    expect(pick(up, 'musicTranspose')).toEqual([{ a: 'musicTranspose', semitones: 2 }]);
    expect(pick(up, 'baseMorph')).toEqual([{ a: 'baseMorph', side: 0, age: 'medieval', ms: 1800 }]);
    expect(pick(up, 'backdropWipe')).toEqual([{ a: 'backdropWipe', side: 0, age: 'medieval', ms: 2000 }]);
    // owner 2026-09-28: the base's build-up runs through the Ascension; the push holds past the beat
    expect(pick(start, 'baseAscend')).toEqual([{ a: 'baseAscend', side: 0, ms: testContent().economy.ascendMs }]);
    expect(pick(start, 'camera')[0]).toMatchObject({ holdMs: testContent().economy.ascendMs + 1400 });
  });

  it('Economy research and new slot moments: base actions and your "+income" pop (A18.5.4)', () => {
    const out = run([
      ev('treasuryUp', { side: 0, level: 1 }),
      ev('researchDone', { side: 0, pick: 'economy.granary' }),
      ev('mountBought', { side: 0, mount: 1 }),
      ev('treasuryUp', { side: 1, level: 1 }),
      ev('researchDone', { side: 1, pick: 'economy.granary' }),
    ]);
    expect(pick(out, 'baseMount')).toEqual([{ a: 'baseMount', side: 0, mount: 1 }]);
    const perSec = 1.5;
    expect(pick(out, 'number').filter((n) => n.kind === 'income')).toEqual([{ a: 'number', kind: 'income', value: perSec, at: { k: 'base', side: 0, part: 'center' }, important: true }]);
  });

  it('a finished Troops pick shimmers along that class only, on either side; other tracks do not (A18.5.1)', () => {
    const c = testContent();
    const weapons = { id: 'troops.heavy.weapons', track: 'troops' as const, group: 'heavy' as const, rank: 1 as const, pick: 1 as const, effects: [], aiHint: 'vsHeavy' as const, nameKey: 'n', descKey: 'd' };
    const content: CompiledContent = { ...c, research: { ...c.research, picks: [...c.research.picks, weapons], classOfRole: { ...c.research.classOfRole, heavy: 'heavy', siegeHeavy: 'heavy' } } };
    const m = new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
    const out = run([ev('researchDone', { side: 1, pick: 'troops.heavy.weapons' }), ev('researchDone', { side: 0, pick: 'economy.granary' })], m);
    const fx = pick(out, 'fxUnits');
    expect(fx).toHaveLength(1);
    expect(fx[0]).toMatchObject({ effectId: 'fx.decree_glow', side: 1 });
    expect(fx[0]?.roles).toContain('heavy');
    expect(fx[0]?.roles).not.toContain('infantry');
  });

  it('enemy evolve: trauma 0.1, smaller pillar, evolve_enemy, no freeze and no key change', () => {
    const up = run([ev('ageUp', { side: 1, age: 'medieval' })]);
    expect(pick(up, 'freeze')).toEqual([]);
    expect(pick(up, 'trauma')).toMatchObject([{ amount: 0.1 }]);
    expect(pick(up, 'fx')[0]).toMatchObject({ effectId: 'fx.evolve_pillar', opts: { small: 1 } });
    expect(pick(up, 'sound').map((s) => s.id)).toEqual(['evolve_enemy']);
    expect(pick(up, 'musicTranspose')).toEqual([]);
    expect(pick(up, 'view')).toEqual([{ a: 'view', ev: { t: 'evolved', side: 1, age: 'medieval' } }]);
  });

  it('transposes +2, +2, +1, +1, +1, +1, +1 over seven own evolves (+9 at Cosmic, A17.8)', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(transposeAfter)).toEqual([2, 4, 5, 6, 7, 8, 9]);
  });

  it('enemy Ascension does not duck your music', () => {
    expect(pick(run([ev('ascendStart', { side: 1, age: 'medieval' })]), 'duck')).toEqual([]);
  });
});

describe('event mapper: coverage', () => {
  const every: SimEvent[] = [
    ev('unitSpawned', { id: 1, side: 0, card: 'bonker', x: 20_000, summoned: false, level: 5 }),
    ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0 }),
    ev('attackStarted', { id: 2, targetId: 1, windupTicks: 14, attackIndex: 0 }),
    ev('projectileFired', { pid: 9, from: 2, targetId: 1, toX: 500_000, travelTicks: 5, visualId: 'proj.rock' }),
    ev('projectileFired', { pid: 10, from: -14, targetId: 1, toX: 500_000, travelTicks: 7, visualId: 'proj.boulder' }),
    hit(),
    ev('healed', { id: 1, amount: 500 }),
    ev('statusApplied', { id: 1, kind: 'stun', ms: 1000, frozen: true }),
    ev('statusApplied', { id: 1, kind: 'shield', ms: 3000, frozen: false }),
    ev('statusApplied', { id: 1, kind: 'mark', ms: 3000, frozen: false }),
    ev('statusApplied', { id: 1, kind: 'slow', ms: 3000, frozen: false }),
    ev('knockback', { id: 2, fromX: 700_000, toX: 703_000 }),
    ev('abilityUsed', { id: 3, ability: 'emp', x: 720_000 }),
    ev('abilityUsed', { id: 3, ability: 'callStrike', x: 400_000 }),
    died(),
    ev('turretBuildStart', { side: 0, mount: 0, card: 'rock_tosser' }),
    ev('turretBuilt', { side: 0, mount: 0, card: 'rock_tosser' }),
    ev('turretFired', { side: 0, mount: 0, targetId: 2 }),
    ev('turretSold', { side: 0, mount: 0, card: 'rock_tosser' }),
    ev('turretReplaced', { side: 0, mount: 1, card: 'crossbow_nest' }),
    ev('baseDamaged', { side: 1, sourceId: 1, damage: 2000, hp: 998_000, maxHp: 1_000_000 }),
    ev('goldEarned', { side: 0, amount: 30_000, reason: 'bounty', x: 700_000 }),
    ev('goldEarned', { side: 0, amount: 6_000, reason: 'passive' }),
    ev('xpEarned', { side: 0, amount: 4_000, reason: 'passive' }),
    ev('queueChanged', { side: 0 }),
    ev('queueConverted', { side: 0, from: 'bonker', to: 'footman' }),
    ev('mountBought', { side: 0, mount: 1 }),
    ev('treasuryUp', { side: 0, level: 1 }),
    ev('ascendStart', { side: 1, age: 'medieval' }),
    ev('ageUp', { side: 1, age: 'medieval' }),
    ev('powerReady', { side: 0, slot: 'home' }),
    ev('powerTelegraph', { side: 1, slot: 'home', power: 'arrow_storm', castId: 2, x: 500_000, zone: 450_000, cost: 100, targetId: -1, telegraphMs: 1000 }),
    ev('powerImpact', { side: 1, power: 'arrow_storm', castId: 2, x: 500_000, index: 0 }),
    ev('stanceChanged', { side: 0, stance: 'hold', holdP: 320 }),
    ev('lastStandArmed', { side: 0 }),
    ev('lastStandCharge', { side: 0 }),
    ev('lastStandFire', { side: 0 }),
    ev('phaseChanged', { phase: 'overdrive' }),
    ev('phaseChanged', { phase: 'siege' }),
    ev('emote', { side: 1, emote: 'gg' }),
    ev('commandRejected', { side: 0, t: 'train', reason: 'gold' }),
    ev('commandRejected', { side: 1, t: 'train', reason: 'gold' }),
    ev('matchEnded', { result: { winner: 1, reason: 'finalBell', tick: T, baseHpBp: [4000, 6000] } }),
  ];

  it('maps every SimEvent kind without throwing, and only uses IDs from A13 / A14', () => {
    const out = run([...every, ...cannedBattleEvents]);
    for (const a of out) {
      if (a.a === 'fx' || a.a === 'fxFly') {
        const ok = A14_EFFECT_IDS.has(a.effectId);
        expect(ok, `effect ${a.effectId}`).toBe(true);
      }
      if (a.a === 'sound') expect(A13_SOUND_IDS.has(a.id), `sound ${a.id}`).toBe(true);
      if (a.a === 'musicCue') expect(A14_MUSIC_CUES.has(a.cue), `cue ${a.cue}`).toBe(true);
    }
    const kinds = new Set(every.map((e) => e.e));
    expect(kinds.size).toBe(34);
  });

  it('every sound and effect in feel.config.json is a DESIGN id (or a placeholder)', () => {
    for (const [key, r] of Object.entries(defaultFeelConfig.events)) {
      if (r.sound && !r.sound.startsWith('$')) expect(A13_SOUND_IDS.has(r.sound), `${key}: ${r.sound}`).toBe(true);
      for (const p of r.particles ?? []) {
        if (!p.effectId.startsWith('$')) expect(A14_EFFECT_IDS.has(p.effectId), `${key}: ${p.effectId}`).toBe(true);
      }
    }
  });

  it('attack clips are time-scaled so the impact lands on the sim impact tick (B5)', () => {
    const out = run([ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0 })]);
    // the target rides along, so a ranged shooter can aim at it from the start of its wind-up (queue item 44)
    expect(pick(out, 'unitClip')).toEqual([{ a: 'unitClip', id: 1, clip: 'attack', impactAtMs: 400, targetId: 2 }]);
    // Melee swing sound lands just before the impact, placed at its unit (pan and fade like its hit; review A, S2)
    expect(pick(out, 'sound')).toEqual([{ a: 'sound', id: 'swing_whoosh', delayMs: 320, x: 500, priority: 1 }]);
  });

  it('a second attacker carries its attackIndex, so the view never restarts the body for it (ANIM_SPEC R3)', () => {
    const out = run([ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 1 })]);
    expect(pick(out, 'unitClip')).toEqual([{ a: 'unitClip', id: 1, clip: 'attack', impactAtMs: 400, targetId: 2, attackIndex: 1 }]);
  });

  it('emits HUD events for emotes, denied commands (own side only) and the match end', () => {
    const out = run([ev('emote', { side: 1, emote: 'gg' }), ev('commandRejected', { side: 0, t: 'evolve', reason: 'xp' }), ev('commandRejected', { side: 1, t: 'train', reason: 'gold' })]);
    expect(pick(out, 'view').map((v) => v.ev.t)).toEqual(['emote', 'denied']);
    expect(pick(out, 'sound').map((s) => s.id)).toEqual(['emote_pop', 'ui_deny']);
  });

  it('a rejected power command keeps its slot, so the HUD flashes the right button (A2.9.7)', () => {
    const out = run([ev('commandRejected', { side: 0, t: 'power', reason: 'powerNoTarget', slot: 'field' })]);
    expect(pick(out, 'view').map((v) => v.ev)).toEqual([{ t: 'denied', command: 'power', reason: 'powerNoTarget', slot: 'field' }]);
  });
});

describe('event mapper: effect presets and sizes on the real content', () => {
  const REAL_UNITS: Record<number, UnitInfo> = {
    1: { side: 0, card: 'emp_saboteur', x: 500 },
    2: { side: 1, card: 'chrono_titan', x: 700 },
    3: { side: 0, card: 'ursa_paladin', x: 480 },
    4: { side: 0, card: 'radio_operator', x: 400 },
    5: { side: 1, card: 'footman', x: 520 },
    6: { side: 1, card: 'footman', x: 530 },
    7: { side: 1, card: 'footman', x: 540 },
  };
  const real = (rngSeed = 1): EventMapper => new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(rngSeed) });
  const runReal = (events: SimEvent[], m = real()): ViewAction[] => m.map(events, (id) => REAL_UNITS[id]);
  const cast = (power: string, side: 0 | 1, index: number, x = 600_000): SimEvent[] => {
    const def = content.powers[power];
    const e = def?.effect;
    const zone = e && 'zone' in e ? e.zone : e?.kind === 'cloud' ? e.width : e?.kind === 'stampede' ? e.distance : 0;
    return [
      ev('powerTelegraph', { side, slot: def?.slot ?? 'home', power, castId: 40, x: 600_000, zone: zone * 1000, cost: def?.cost ?? 100, targetId: -1, telegraphMs: def?.telegraphMs ?? 1000 }),
      ev('powerImpact', { side, power, castId: 40, x, index }),
    ];
  };
  /** The impact's effects (without the telegraph's decorations and cue). */
  const TELEGRAPH_FX = new Set(['fx.telegraph_zone', 'fx.tele_shadow', 'fx.tele_rumble', 'fx.tele_glint', 'fx.tele_gather', 'fx.target_lock', 'fx.storm_cloud', 'fx.power_cast_cue']);
  const fxOf = (out: ViewAction[]) => pick(out, 'fx').filter((f) => !TELEGRAPH_FX.has(f.effectId));

  it('plays a per-power preset for every power, never the HUD icon (A12 "per-power preset", A14.1)', () => {
    for (const id of Object.keys(content.powers)) {
      const out = runReal(cast(id, 0, 0));
      const ids = [...fxOf(out).map((f) => f.effectId), ...pick(out, 'fxUnits').map((f) => f.effectId)];
      expect(ids.length, id).toBeGreaterThan(0);
      for (const e of ids) {
        expect(e.startsWith('power.'), `${id}: ${e}`).toBe(false);
        expect(A14_EFFECT_IDS.has(e), `${id}: ${e}`).toBe(true);
      }
    }
  });

  it('sizes barrages, sweeps, clouds and stampedes from the power data', () => {
    const meteor = fxOf(runReal(cast('meteor_shower', 1, 2, 650_000)));
    expect(meteor).toMatchObject([{ effectId: 'fx.meteor', at: { x: 650 }, opts: { side: 1, dir: -1, radius: 40 } }]);
    expect(fxOf(runReal(cast('arrow_storm', 0, 5)))[0]).toMatchObject({ effectId: 'fx.arrow_rain', opts: { radius: 20 } });
    expect(fxOf(runReal(cast('broadside', 0, 1)))[0]).toMatchObject({ effectId: 'fx.cannonball_rain', opts: { radius: 45 } });
    // The bomber flies once over the zone centre; every bomb explodes where it lands.
    const bomber = fxOf(runReal(cast('carpet_bomber', 0, 0, 380_000)));
    expect(bomber).toMatchObject([
      { effectId: 'fx.plane_bomber', at: { x: 600 }, opts: { zone: 500, durationMs: 1500, dir: 1 } },
      { effectId: 'fx.explosion_m', at: { x: 380 }, opts: { radius: 50 } },
    ]);
    expect(fxOf(runReal(cast('carpet_bomber', 0, 3))).map((f) => f.effectId)).toEqual(['fx.explosion_m']);
    // The Lance sweeps once (2 s over 500 lu); its per-tick impacts add no more effects or shake.
    const lance = runReal(cast('orbital_lance', 0, 0));
    expect(fxOf(lance)).toMatchObject([{ effectId: 'fx.orbital_beam', at: { x: 600 }, opts: { zone: 500, width: 40, durationMs: 2000 } }]);
    const tick = runReal(cast('orbital_lance', 0, 7));
    expect(fxOf(tick)).toEqual([]);
    expect(pick(tick, 'trauma')).toEqual([]);
    expect(fxOf(runReal(cast('smoke_screen', 1, 0)))).toMatchObject([{ effectId: 'fx.smoke_cloud', opts: { width: 350, durationMs: 6000 } }]);
    expect(fxOf(runReal(cast('stampede', 1, 2)))).toMatchObject([{ effectId: 'fx.aurochs', opts: { dir: -1, distance: 500 } }]);
  });

  it('drops one parachute per trooper and puts buffs on the caster\'s 8 frontmost units (A2.9.6)', () => {
    expect(fxOf(runReal(cast('paratroopers', 0, 0)))).toMatchObject([{ effectId: 'fx.parachute', count: 3 }]);
    // The 0.5 s telegraph draws a ring of light into the same units, then the buff glows on them.
    expect(pick(runReal(cast('royal_decree', 0, 0)), 'fxUnits')).toEqual([
      { a: 'fxUnits', effectId: 'fx.tele_rally', side: 0, priority: 3, opts: { side: 0, dir: 1, zone: 0, durationMs: 500 }, max: 8 },
      { a: 'fxUnits', effectId: 'fx.decree_glow', side: 0, priority: 3, opts: { side: 0, durationMs: 15000 }, max: 8 },
    ]);
    expect(pick(runReal(cast('nanite_surge', 1, 0)), 'fxUnits').filter((f) => f.effectId !== 'fx.tele_rally')).toMatchObject([{ effectId: 'fx.nanite_swarm', side: 1, opts: { durationMs: 6000 } }]);
  });

  it('power rework cues (A2.9.10): a strike telegraphs with its lock alone; a field hits once, then rolls its pulses into one number; a silenced mount plays its power\'s jam', () => {
    // One sound per event: the lock replaces the shared warning.
    const spear = runReal([ev('powerTelegraph', { side: 0, slot: 'field', power: 'hunters_spear', castId: 50, x: 600_000, zone: 0, cost: 75, targetId: 5, telegraphMs: 1500 })]);
    expect(pick(spear, 'sound').map((s) => s.id)).toEqual(['power_lock']);
    expect(fxOf(spear)).toEqual([]);
    expect(pick(spear, 'fx').map((f) => f.effectId)).toEqual(expect.arrayContaining(['fx.target_lock', 'fx.tele_glint', 'fx.power_cast_cue']));
    // Sticky Tar: the first pulse plays the hit, the later ones only add to the running number.
    const m = real();
    runReal(cast('sticky_tar', 0, 0), m);
    const pulse = (): ViewAction[] => runReal([hit({ targetId: 5, sourceId: 0, sourceKind: 'power', sourceCard: 'sticky_tar', castId: 40, damage: 500 })], m);
    const first = pulse();
    const later = pulse();
    expect(pick(first, 'unitFlash').length).toBe(1);
    expect(pick(later, 'unitFlash')).toEqual([]);
    expect(pick(later, 'sound')).toEqual([]);
    expect(pick(later, 'number')).toEqual([{ a: 'number', kind: 'power', value: 5, at: { k: 'unit', id: 5, part: 'hit' }, important: true, key: 'c40:5', mergeMs: 700 }]);
    // Undermine silences a mount: its rubble, the shared jam sound and the overlay's mark.
    const mm = real();
    runReal(cast('undermine', 0, 0), mm);
    const jam = runReal([ev('turretSilenced', { side: 1, mount: 2, untilTick: T + 100 })], mm);
    expect(pick(jam, 'jam')).toEqual([{ a: 'jam', side: 1, mount: 2, ms: 5000 }]);
    expect(pick(jam, 'fx').map((f) => f.effectId)).toEqual(['fx.jammed_rubble']);
    expect(pick(jam, 'sound').map((s) => s.id)).toEqual(['turret_jammed']);
    // Any other Suppress (EMP Blackout) uses the shared arcs and sparks.
    const me = real();
    runReal(cast('emp_blackout', 0, 0), me);
    expect(pick(runReal([ev('turretSilenced', { side: 1, mount: 0, untilTick: T + 100 })], me), 'fx').map((f) => f.effectId)).toEqual(['fx.turret_jammed']);
  });

  // drop 0's Roar (drop 1 rings it with its own War Cry tell)
  it.runIf(drop === 0)('sizes ability rings by the ability radius; the Roar shows its ring; the call marker waits for the strike', () => {
    const emp = fxOf(runReal([ev('abilityUsed', { id: 1, ability: 'emp', x: 500_000 })]));
    expect(emp).toMatchObject([{ effectId: 'fx.emp_ring', opts: { radius: 120 } }]);
    expect(fxOf(runReal([ev('abilityUsed', { id: 2, ability: 'timeStop', x: 700_000 })]))).toMatchObject([{ effectId: 'fx.time_ripple', opts: { radius: 200, dir: -1 } }]);
    expect(fxOf(runReal([ev('abilityUsed', { id: 3, ability: 'periodicShieldAura', x: 480_000 })]))).toMatchObject([{ effectId: 'fx.roar_ring', opts: { radius: 200 } }]);
    expect(fxOf(runReal([ev('abilityUsed', { id: 4, ability: 'callStrike', x: 620_000 })]))).toMatchObject([
      { effectId: 'fx.call_marker', at: { k: 'world', x: 620 }, opts: { durationMs: 1000 } },
    ]);
  });

  it('status effects follow their unit and last as long as the status; the shield only pops', () => {
    const stun = fxOf(runReal([ev('statusApplied', { id: 5, kind: 'stun', ms: 1500, frozen: false })]));
    expect(stun).toMatchObject([{ effectId: 'fx.dizzy', at: { k: 'unit', id: 5 }, follow: true, opts: { durationMs: 1500 } }]);
    const frozen = fxOf(runReal([ev('statusApplied', { id: 5, kind: 'stun', ms: 1500, frozen: true })]));
    expect(frozen).toMatchObject([{ effectId: 'fx.time_ripple', follow: true, opts: { durationMs: 1500, radius: 24 } }]);
    const mark = fxOf(runReal([ev('statusApplied', { id: 5, kind: 'mark', ms: 4000, frozen: false })]));
    expect(mark).toMatchObject([{ effectId: 'fx.mark_reticle', follow: true, opts: { durationMs: 4000 } }]);
    const shield = fxOf(runReal([ev('statusApplied', { id: 3, kind: 'shield', ms: 6000, frozen: false })]));
    expect(shield).toMatchObject([{ effectId: 'fx.shield_bubble', follow: true, opts: { durationMs: 500 } }]);
    expect(fxOf(runReal([ev('healed', { id: 3, amount: 900 })]))).toMatchObject([{ effectId: 'fx.heal_glyph', follow: true }]);
  });

  it('shows one splash ring per impact (not per victim) and a gravity swirl for pulls', () => {
    const splash = (targetId: number, sourceCard: string, sourceId: number, sourceKind: 'turret' | 'unit' | 'ability', dmgType = 'blast' as const) =>
      hit({ targetId, sourceId, sourceCard, sourceKind, dmgType, x: 520_000 });
    const treb = fxOf(runReal([splash(5, 'trebuchet', -10, 'turret'), splash(6, 'trebuchet', -10, 'turret'), splash(7, 'trebuchet', -10, 'turret')]));
    expect(treb.filter((f) => f.effectId === 'fx.splash_ring')).toEqual([
      { a: 'fx', effectId: 'fx.splash_ring', at: { k: 'world', x: 520, y: 0 }, count: 1, priority: 2, opts: { radius: 50 } },
    ]);
    const well = fxOf(runReal([splash(5, 'gravity_well', -11, 'turret')]));
    expect(well.filter((f) => f.effectId === 'fx.gravity_swirl')).toMatchObject([{ opts: { radius: 90 } }]);
    const strike = fxOf(runReal([splash(5, 'radio_operator', 4, 'ability')]));
    expect(strike.filter((f) => f.effectId === 'fx.splash_ring')).toMatchObject([{ opts: { radius: 50 } }]);
    // Single-target attacks have no ring.
    expect(fxOf(runReal([hit({ targetId: 5, sourceId: 1, sourceCard: 'emp_saboteur', dmgType: 'laser' })])).some((f) => f.effectId === 'fx.splash_ring')).toBe(false);
  });

  it('points directional effects (sparks, muzzle flashes) along the shot', () => {
    const shot = fxOf(runReal([ev('turretBuilt', { side: 1, mount: 0, card: 'crossbow_nest' }), ev('turretFired', { side: 1, mount: 0, targetId: 3 })]));
    expect(shot[0]).toMatchObject({ effectId: 'fx.muzzle', opts: { side: 1, dir: -1 } });
    const spark = fxOf(runReal([hit({ targetId: 5, sourceId: 1, sourceCard: 'emp_saboteur', dmgType: 'laser', x: 520_000 })]));
    // a plain blow's spark is the contact spark, drawn by its kind (laser 6) along the blow (queue item 38 A5)
    expect(spark[0]).toMatchObject({ effectId: 'fx.contact_spark', opts: { dir: 1, kind: 6 } });
  });
});

describe('event mapper: siege decay and XP ticks', () => {
  it('Siege decay crumbles the base quietly: no hit, shake, flash or sound; its number is not Important', () => {
    const out = run([ev('baseDamaged', { side: 0, sourceId: null, damage: 5000, hp: 900_000, maxHp: 1_000_000 })]);
    expect(pick(out, 'base')).toEqual([]);
    expect(pick(out, 'trauma')).toEqual([]);
    expect(pick(out, 'baseFlash')).toEqual([]);
    expect(pick(out, 'sound')).toEqual([]);
    expect(pick(out, 'fx')).toMatchObject([{ effectId: 'fx.debris', count: 2 }]);
    expect(pick(out, 'number')).toMatchObject([{ kind: 'base', value: 50, important: false }]);
  });

  it('ticks the XP bar when the sparkles of your kill arrive', () => {
    const out = run([died()]);
    expect(pick(out, 'sound').filter((s) => s.id === 'xp_tick')).toEqual([
      { a: 'sound', id: 'xp_tick', delayMs: defaultFeelConfig.tuning.xpTravelMs, gap: { key: 'xp_tick', gapMs: defaultFeelConfig.tuning.coinSoundGapMs }, priority: 1 },
    ]);
    expect(pick(run([died({ id: 1, side: 0, card: 'bonker', killerId: 2, killerSide: 1 })]), 'sound').some((s) => s.id === 'xp_tick')).toBe(false);
  });
});

describe('A13 sound priority', () => {
  it("gives the player's own sounds priority 1 and leaves the opponent's at 0", () => {
    const out = run([
      ev('unitSpawned', { id: 1, side: 0, card: 'bonker', x: 20_000, summoned: false, level: 1 }),
      ev('unitSpawned', { id: 2, side: 1, card: 'pebbler', x: 900_000, summoned: false, level: 1 }),
    ]);
    const sounds = pick(out, 'sound');
    expect(sounds.length).toBe(2);
    expect(sounds[0]!.priority).toBe(1);
    expect(sounds[1]!.priority).toBeUndefined();
  });

  it('finds the side that caused an event', () => {
    const u = (id: number): UnitInfo | undefined => UNITS[id];
    expect(actingSide(ev('attackStarted', { id: 2, targetId: 1, windupTicks: 4, attackIndex: 0 }), u)).toBe(1);
    expect(actingSide(hit({ sourceId: -10 - 5, targetId: 1 }), u)).toBe(1);
    expect(actingSide(hit({ sourceId: 99, targetId: 2 }), u)).toBe(0);
    expect(actingSide(ev('phaseChanged', { phase: 'overdrive' } as never), u)).toBeNull();
  });

  it('plays the Siege horn once when Siege I and the siege phase land on the same tick (A2.10.1)', () => {
    const horn = (events: SimEvent[]) => {
      const out = run(events);
      const once = run([ev('phaseChanged', { phase: 'siege' })]);
      const one = pick(once, 'sound').map((x) => x.id);
      return { sounds: pick(out, 'sound').map((x) => x.id), one };
    };
    const siege = horn([ev('phaseChanged', { phase: 'siege' }), ev('escalated', { step: 1 })]);
    expect(siege.sounds).toEqual(siege.one);
    // Later steps hit the horn on their own.
    const later = run([ev('escalated', { step: 2 })]);
    expect(pick(later, 'sound').length).toBeGreaterThan(0);
  });
});

describe('event mapper: the heal gesture of a healer with no attack (Repair Drone)', () => {
  const HEAL_UNITS: Record<number, UnitInfo> = {
    10: { side: 0, card: 'repair_drone', x: 400 },
    11: { side: 0, card: 'footman', x: 520 },
    12: { side: 0, card: 'footman', x: 700 },
    13: { side: 1, card: 'footman', x: 450 },
    14: { side: 0, card: 'repair_drone', x: 600 },
  };
  const at = (m: EventMapper, tick: number, events: SimEvent[], live: number[]): ViewAction[] => {
    m.tick = tick;
    const units = live.map((id) => [id, HEAL_UNITS[id]!] as const);
    return m.map(events, (id) => HEAL_UNITS[id], () => units);
  };
  const healed = (id: number): SimEvent => ev('healed', { id, amount: 5000 });
  const clips = (out: ViewAction[]) => pick(out, 'unitClip').filter((c) => c.clip === 'attack');
  const fresh = () => new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
  const gesture = (id: number) => [{ a: 'unitClip', id, clip: 'attack', impactAtMs: 300 }];

  it('the drone has no attack of its own, so only its heals can start its clip', () => {
    expect(content.units['repair_drone']?.attacks).toEqual([]);
    expect(content.units['repair_drone']?.abilities.some((a) => a.kind === 'heal')).toBe(true);
  });

  it('a heal within the radius plays the nearest same-side drone attack clip, throttled to one per 1.2 s', () => {
    const m = fresh();
    expect(clips(at(m, 10, [healed(11)], [10, 11]))).toEqual(gesture(10));
    // the next 0.5 s pulse falls inside the gap: no restart
    expect(clips(at(m, 20, [healed(11)], [10, 11]))).toEqual([]);
    expect(clips(at(m, 34, [healed(11)], [10, 11]))).toEqual(gesture(10));
  });

  it('ignores heals out of range or on the other side, and starts fresh after a drone dies', () => {
    const m = fresh();
    // 300 lu away (radius 160) and an enemy unit: no gesture
    expect(clips(at(m, 10, [healed(12)], [10, 12, 13]))).toEqual([]);
    expect(clips(at(m, 40, [healed(13)], [10, 12, 13]))).toEqual([]);
    expect(clips(at(m, 50, [healed(11)], [10, 11]))).toEqual(gesture(10));
    at(m, 52, [ev('died', { id: 10, side: 0, card: 'repair_drone', killerId: 13, killerCard: 'footman', killerKind: 'unit', killerSide: 1, bountyGold: 0, bountyXp: 0, x: 400_000 })], [11]);
    expect(clips(at(m, 60, [healed(11)], [11]))).toEqual([]);
  });

  it('with two drones in range the nearer one gestures; without the live list nothing plays', () => {
    // footman at 520: drone 14 at 600 is 80 lu away, drone 10 at 400 is 120 lu away
    expect(clips(at(fresh(), 10, [healed(11)], [10, 14, 11]))).toEqual(gesture(14));
    expect(clips(fresh().map([healed(11)], (id) => HEAL_UNITS[id]))).toEqual([]);
  });
});

describe('queue item 38 A6: the clash moment', () => {
  const all = () => Object.entries(UNITS).map(([id, u]) => [Number(id), u] as const);
  const unit = (id: number) => UNITS[id];

  it('answers the first melee blow with both lines near: crash, dust along the line, a kick, the view part and intensity', () => {
    const out = mapper().map([hit()], unit, all);
    // the pair's middle (500 and 700); two units a side within 140 lu of it
    expect(pick(out, 'clash')).toEqual([{ a: 'clash', x: 600, freezeMs: 70, lean: false, trauma: 0.4, punchZoom: 0.03, punchMs: 300 }]);
    const dust = pick(out, 'fx').find((f) => f.effectId === 'fx.clash_dust');
    expect(dust).toMatchObject({ at: { k: 'world', x: 600, y: 0 }, count: 1, opts: { widthLu: 116 } });
    // its flat rings are a separate effect (the view draws it on the ground, under the units; review A, S4)
    const ring = pick(out, 'fx').find((f) => f.effectId === 'fx.clash_ring');
    expect(ring).toMatchObject({ at: { k: 'world', x: 600, y: 0 }, count: 1, opts: { widthLu: 116 } });
    // the player's own blow: the crash has the player's priority and pans by the contact line
    expect(pick(out, 'sound').find((s) => s.id === 'clash_crash')).toMatchObject({ x: 600, priority: 1 });
    expect(pick(out, 'kick')).toContainEqual(expect.objectContaining({ px: 3, dir: { x: 0, y: 1 } }));
    expect(pick(out, 'intensity').map((i) => i.amount)).toContain(0.35);
  });

  it('plays once per contact, never for a ranged blow, and needs both lines', () => {
    const m = mapper();
    m.map([hit()], unit, all);
    m.tick = T + 4;
    expect(pick(m.map([hit()], unit, all), 'clash')).toEqual([]);
    const ranged = mapper().map([hit({ targetId: 1, sourceId: 2, sourceCard: 'pebbler', x: 500_000 })], unit, all);
    expect(pick(ranged, 'clash')).toEqual([]);
    const two = { 1: UNITS[1]!, 2: UNITS[2]! };
    const lone = mapper().map([hit()], (id) => two[id as 1 | 2], () => Object.entries(two).map(([id, u]) => [Number(id), u] as const));
    expect(pick(lone, 'clash')).toEqual([]);
  });

  it('meets the same clashes on a replay: the moment follows the sim clock', () => {
    const once = (): number[] => {
      const m = mapper();
      const at: number[] = [];
      for (let t = 0; t < 400; t += 20) {
        m.tick = t;
        // blows every second, with a 4 s lull every 10 s
        if (t % 200 >= 120) continue;
        if (pick(m.map([hit({ tick: t })], unit, all), 'clash').length > 0) at.push(t);
      }
      return at;
    };
    expect(once()).toEqual([0, 200]);
    expect(once()).toEqual(once());
  });
});

describe('queue item 38 A8: pounces and the Legendary slow motion', () => {
  const POUNCERS: Record<number, UnitInfo> = { 6: { side: 0, card: 'sabertooth', x: 400 }, 7: { side: 0, card: 'warp_stalker', x: 400 } };

  it('a pounce hops: its ability clip holds the strike to the touch-down, the view draws the leap', () => {
    const out = mapper().map([ev('abilityUsed', { id: 6, ability: 'pounce', x: 560_000 })], (id) => POUNCERS[id]);
    expect(pick(out, 'unitClip')).toEqual([{ a: 'unitClip', id: 6, clip: 'ability', impactAtMs: 500 }]);
    expect(pick(out, 'unitLeap')).toEqual([{ a: 'unitLeap', id: 6, dx: 160, ms: 500, kind: 'pounce' }]);
  });

  it('a blink keeps its own look and no hop', () => {
    const out = mapper().map([ev('abilityUsed', { id: 7, ability: 'pounce', x: 560_000 })], (id) => POUNCERS[id]);
    expect(pick(out, 'unitClip')).toEqual([{ a: 'unitClip', id: 7, clip: 'ability' }]);
    expect(pick(out, 'unitLeap')).toEqual([]);
  });

  it('a Legendary falls with a slow-motion beat (the view grants it only offline) and its big death voice', () => {
    const leg = run([died({ id: 4, card: 'matriarch' })]);
    expect(pick(leg, 'simSlowMo')).toEqual([{ a: 'simSlowMo', scale: 0.4, ms: 750, easeMs: 400 }]);
    expect(pick(leg, 'sound')[0]).toMatchObject({ id: 'die_bio_l', x: 760 });
    expect(pick(run([died()]), 'simSlowMo')).toEqual([]);
  });
});

describe('queue item 38 A7: sound hooks', () => {
  it('heavy bodies die with a deeper grunt, small ones as recorded', () => {
    const heavy = pick(run([died({ id: 5, side: 0, card: 'tuskback', killerSide: 1 })]), 'sound')[0];
    expect(heavy).toMatchObject({ id: 'die_bio', pitchBp: 9000 });
    const mech = pick(run([died({ id: 3, card: 'tankette' })]), 'sound')[0];
    expect(mech).toMatchObject({ id: 'die_mech', pitchBp: 9000 });
    expect(pick(run([died()]), 'sound')[0]?.pitchBp).toBeUndefined();
  });

  it('world sounds carry their x; a power\'s hits pan but never fade', () => {
    expect(pick(run([hit()]), 'sound')[0]).toMatchObject({ id: 'hit_blunt', x: 700 });
    expect(pick(run([hit()]), 'sound')[0]?.noFade).toBeUndefined();
    const power = pick(run([hit({ sourceKind: 'power', sourceId: 0, sourceCard: 'rockslide', castId: 3 })]), 'sound')[0];
    expect(power).toMatchObject({ x: 700, noFade: true });
  });
});

describe('A5 stuck shafts: every arrow-like projectile sticks (review A, S3)', () => {
  /** Every projectile visual the content shoots that is not a shaft: stones, shot, shells, orbs, beams, nets, notes. */
  const NOT_SHAFTS = new Set([
    'proj.antimatter', 'proj.arc_shell', 'proj.bee', 'proj.bolas', 'proj.bomb', 'proj.boulder', 'proj.bowl_bomb', 'proj.bullet',
    'proj.cannonball', 'proj.chainshot', 'proj.discus', 'proj.flak', 'proj.flare', 'proj.frost', 'proj.goose', 'proj.grapeshot',
    'proj.gravity_orb', 'proj.herb', 'proj.ion', 'proj.lob', 'proj.log', 'proj.mini_star', 'proj.moon_pellet', 'proj.mortar_shell',
    'proj.musket', 'proj.net', 'proj.note', 'proj.nova_orb', 'proj.plasma', 'proj.plasma_mortar', 'proj.rifle_grenade', 'proj.rivet',
    'proj.rock', 'proj.rocket', 'proj.sage_orb', 'proj.shard', 'proj.shell', 'proj.star_shard', 'proj.starburst', 'proj.swarm_glob',
    'proj.twin_laser', 'proj.vial',
  ]);
  const stuck = defaultFeelConfig.tuning.combat?.stuck ?? {};
  const shot = (p: unknown): string | null => (p && typeof p === 'object' && 'visualId' in p ? String((p as { visualId: string }).visualId) : null);

  it('classifies every projectile visual of the units and turrets: a stuck kind, or not a shaft', () => {
    const visuals = new Set<string>();
    for (const u of Object.values(content.units)) for (const a of u.attacks) if (shot(a.projectile)) visuals.add(shot(a.projectile) as string);
    for (const t of Object.values(content.turrets)) if (shot(t.attack.projectile)) visuals.add(shot(t.attack.projectile) as string);
    const sticks = new Set(Object.values(stuck).flat());
    for (const v of visuals) expect(sticks.has(v) !== NOT_SHAFTS.has(v), `${v}: list it as a stuck kind or as not a shaft (exactly one)`).toBe(true);
    for (const v of sticks) expect(visuals.has(v), `${v} is shot by no unit or turret`).toBe(true);
    // the shafts the review found missing
    expect(stuck.arrow).toEqual(expect.arrayContaining(['proj.longarrow']));
    expect(stuck.javelin).toEqual(expect.arrayContaining(['proj.dart', 'proj.spear_bolt']));
  });

  const REAL: Record<number, UnitInfo> = {
    1: { side: 0, card: 'yeoman_archer', x: 500 },
    2: { side: 0, card: 'atlatl_thrower', x: 500 },
    3: { side: 0, card: 'needle_gunner', x: 500 },
    4: { side: 0, card: 'pebbler', x: 500 },
    9: { side: 1, card: 'footman', x: 700, maxHp: 1_000_000 },
  };
  const real = (): EventMapper => new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
  const stuckOf = (out: ViewAction[]) => pick(out, 'fx').filter((f) => f.effectId === 'fx.stuck').map((f) => f.opts?.['kind']);
  const shotBy = (id: number, card: string): SimEvent => hit({ targetId: 9, sourceId: id, sourceCard: card, dmgType: content.units[card]?.attacks[0]?.dmgType ?? 'pierce' });

  it('the Yeoman Archer\'s long arrow, the Atlatl dart and the Needle Gunner\'s flechette stick by kind; a stone does not', () => {
    const run1 = (ev1: SimEvent) => stuckOf(real().map([ev1], (id) => REAL[id]));
    expect(run1(shotBy(1, 'yeoman_archer'))).toEqual([0]);
    expect(run1(shotBy(2, 'atlatl_thrower'))).toEqual([1]);
    expect(run1(shotBy(3, 'needle_gunner'))).toEqual([3]);
    expect(run1(shotBy(4, 'pebbler'))).toEqual([]);
  });

  it('a turret\'s bolt, spear bolt and quill stick too (a turret shot names no unit)', () => {
    const turretHit = (card: string, mount: number): number[] => {
      const m = real();
      const src = -10 - (1 * 4 + mount);
      const out = m.map(
        [ev('turretBuilt', { side: 1, mount, card }), hit({ targetId: 1, sourceId: src, sourceCard: card, sourceKind: 'turret', dmgType: content.turrets[card]?.attack.dmgType ?? 'pierce', x: 500_000 })],
        (id) => (id === 1 ? { side: 0, card: 'footman', x: 500, maxHp: 1_000_000 } : undefined),
      );
      return stuckOf(out) as number[];
    };
    expect(turretHit('crossbow_nest', 0)).toEqual([0]);
    expect(turretHit('springald', 1)).toEqual([1]);
    expect(turretHit('quill_porcupine', 2)).toEqual([2]);
    expect(turretHit('rock_tosser', 3)).toEqual([]);
  });

  it('nothing sticks in a body the shot killed (it falls)', () => {
    const out = real().map([shotBy(1, 'yeoman_archer'), died({ id: 9, card: 'footman', killerId: 1, killerCard: 'yeoman_archer' })], (id) => REAL[id]);
    expect(stuckOf(out)).toEqual([]);
  });
});
});
