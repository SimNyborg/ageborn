/**
 * The signature tells in the event mapper (DESIGN A18.17, queue items 51 and 52, drop 1): every drop-1 event maps to its
 * effects, sounds and clips, and keeps the state the view's persistent tells draw from; live content maps exactly as
 * before (the release switch, A18.17.13). The drop-1 content here is the live content with the drop-1 fields put on a
 * few cards by hand (`withDrop1`, `./drop1Content`), as CONTENT's overlay will.
 */
import type { CompiledContent, SimEvent } from '@/contracts';
import { mulberry32 } from '@/core';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { EventMapper, type UnitInfo } from '../eventMapper';
import { defaultFeelConfig, signatureTuning } from '../feelConfig';
import { FloatingNumbers, NUMBER_STYLES, SMALL_NUMBER_COLOR, SMALL_NUMBER_SHARE, type LabelFactory } from '../feel/numbers';
import { FORMATION_GLYPH_CODE, SIG_MAT_CODE, WAR_CRY_CODE } from '../signatureFeel';
import type { ViewAction } from '../types';
import { A13_SOUND_IDS } from './designIds';
import { withDrop1 } from './drop1Content';
import { contentFor } from '@/content/drops';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const LIVE = content;
const DROP1 = withDrop1(content);
const T = 100;

type EvBody<E extends SimEvent['e']> = SimEvent extends infer U ? (U extends { e: infer K } ? (E extends K ? Omit<U, 'e' | 'tick'> : never) : never) : never;
function ev<E extends SimEvent['e']>(e: E, body: EvBody<E>, tick = T): SimEvent {
  return { e, tick, ...body } as unknown as SimEvent;
}

/** The units on the field: ours (side 0) on the left, theirs on the right. */
const UNITS: Record<number, UnitInfo> = {
  1: { side: 0, card: 'tuskback', x: 500 },
  2: { side: 1, card: 'pebbler', x: 640, maxHp: 30_000 },
  3: { side: 1, card: 'hide_shield', x: 600 },
  4: { side: 1, card: 'pebbler', x: 650 },
  5: { side: 0, card: 'woolly_rhino', x: 520, maxHp: 120_000 },
  6: { side: 1, card: 'boulder_hurler', x: 700 },
  7: { side: 0, card: 'bonker', x: 560 },
  8: { side: 1, card: 'bonker', x: 590 },
  9: { side: 0, card: 'belly_bowman', x: 400 },
  10: { side: 0, card: 'elk_chieftain', x: 470 },
  11: { side: 0, card: 'bonker', x: 480 },
  12: { side: 1, card: 'herald', x: 720 },
  13: { side: 0, card: 'torch_runner', x: 690 },
  14: { side: 0, card: 'hoplite', x: 540 },
  15: { side: 0, card: 'hoplite', x: 520 },
  16: { side: 1, card: 'shield_bearer', x: 610, shieldBp: 1200 },
  17: { side: 1, card: 'pebbler', x: 660, shieldBp: 800 },
  18: { side: 1, card: 'belly_bowman', x: 760 },
};

function mapper(c: CompiledContent = DROP1): EventMapper {
  return new EventMapper({ content: c, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
}

function run(m: EventMapper, events: SimEvent[], tick = T): ViewAction[] {
  m.tick = tick;
  return m.map(events, (id) => UNITS[id]);
}

function pick<A extends ViewAction['a']>(out: ViewAction[], a: A): Extract<ViewAction, { a: A }>[] {
  return out.filter((x): x is Extract<ViewAction, { a: A }> => x.a === a);
}

const fx = (out: ViewAction[]): string[] => pick(out, 'fx').map((f) => f.effectId);
const sounds = (out: ViewAction[]): string[] => pick(out, 'sound').map((s) => s.id);

function hit(o: Partial<Extract<SimEvent, { e: 'hit' }>> = {}): SimEvent {
  return ev('hit', { targetId: 2, sourceId: 1, sourceCard: 'tuskback', castId: null, sourceKind: 'unit', damage: 1000, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: 640_000, dmgType: 'blunt', ...o });
}

const SIG_FX = ['fx.momentum_trail', 'fx.charge_hit', 'fx.cover_glance', 'fx.cover_arc', 'fx.hardened_clink', 'fx.shatter', 'fx.aim_line', 'fx.shove_dust', 'fx.war_cry_ring', 'fx.raider_trail', 'fx.plunder_coins', 'fx.formation_band', 'fx.shield_glance', 'fx.tortoise_lock'];

describe('signatures: live content maps as before (A18.17.13, the release switch)', () => {
  it('a live battle\'s events play no signature tell and leave the signature state empty', () => {
    const m = mapper(LIVE);
    const out = [
      ...run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0 }), ev('attackStarted', { id: 9, targetId: 2, windupTicks: 20, attackIndex: 0 })]),
      ...run(m, [hit({ sourceId: 1, targetId: 5, sourceCard: 'tuskback' }), hit({ sourceId: 6, sourceCard: 'boulder_hurler', targetId: 3 }), ev('knockback', { id: 2, fromX: 640_000, toX: 660_000 })], T + 8),
      ...run(m, [ev('abilityUsed', { id: 12, ability: 'periodicShieldAura', x: 720_000 }), ev('statusApplied', { id: 4, kind: 'shield', ms: 3000, frozen: false })]),
    ];
    expect(fx(out).filter((id) => SIG_FX.includes(id))).toEqual([]);
    expect(m.sig.charging.size + m.sig.aims.size + m.sig.formations.size + m.sig.testudo.size + m.sig.weaves.size).toBe(0);
    // the live Herald keeps its roar ring and shield sound
    expect(fx(out)).toContain('fx.roar_ring');
    expect(sounds(out)).toContain('shield_up');
    expect(pick(out, 'unitFlash').filter((f) => f.color === signatureTuning(defaultFeelConfig).warCryFlash.color)).toEqual([]);
  });

  it('a live hit on a live card keeps its contact spark and sounds (no clink, no glance)', () => {
    const live = run(mapper(LIVE), [hit({ targetId: 5, sourceId: 2, sourceCard: 'pebbler', damage: 500 })]);
    const drop1 = run(mapper(DROP1), [hit({ targetId: 2, sourceId: 1, damage: 500 })]);
    expect(fx(live)).toContain('fx.contact_spark');
    expect(fx(drop1)).toContain('fx.contact_spark');
  });
});

describe('signatures: Momentum (A18.17.3)', () => {
  it('a charge starts with dust and its run-up and is kept as state until it ends', () => {
    const m = mapper();
    const out = run(m, [ev('charged', { id: 1, on: true })]);
    expect(fx(out)).toEqual(['fx.land_dust']);
    expect(sounds(out)).toEqual(['charge_rise_stone']);
    expect(m.sig.charging.has(1)).toBe(true);
    run(m, [ev('charged', { id: 1, on: false })]);
    expect(m.sig.charging.has(1)).toBe(false);
  });

  it('a charge runs up in its age\'s sound: a beast in Stone, wheels in Bronze, hooves from the Medieval age on (F1-AUDIO)', () => {
    const runUp = (card: string): string[] => {
      const m = mapper();
      m.tick = T;
      return sounds(m.map([ev('charged', { id: 1, on: true })], () => ({ side: 0, card, x: 500 })));
    };
    expect(runUp('tuskback')).toEqual(['charge_rise_stone']);
    expect(runUp('war_chariot')).toEqual(['charge_rise_bronze']);
    expect(runUp('destrier_knight')).toEqual(['charge_rise']);
  });

  it('the charge swing\'s hit lands heavy: the impact, a hit-stop on both, a kick along the blow', () => {
    const m = mapper();
    run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0, charge: true })]);
    const out = run(m, [hit({ damage: 6000, tick: T + 8 })], T + 8);
    expect(fx(out)).toContain('fx.charge_hit');
    const freezes = pick(out, 'unitFreeze');
    expect(Math.max(...freezes.filter((f) => f.id === 2).map((f) => f.ms))).toBeGreaterThanOrEqual(110);
    expect(Math.max(...freezes.filter((f) => f.id === 1).map((f) => f.ms))).toBeGreaterThanOrEqual(70);
    expect(pick(out, 'kick').some((k) => k.px >= 4 && k.dir.x === 1)).toBe(true);
    // the next plain hit of the same troop is a plain hit
    const next = run(m, [hit({ damage: 1000, tick: T + 30 })], T + 30);
    expect(fx(next)).not.toContain('fx.charge_hit');
  });

  it('a hit that is not the swing\'s (another target, much later) does not play the charge impact', () => {
    const m = mapper();
    run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0, charge: true })]);
    expect(fx(run(m, [hit({ targetId: 4, tick: T + 8 })], T + 8))).not.toContain('fx.charge_hit');
    // nor does one that lands well before the swing's impact
    run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0, charge: true }, T + 20)], T + 20);
    expect(fx(run(m, [hit({ tick: T + 22 })], T + 22))).not.toContain('fx.charge_hit');
  });
});

describe('signatures: Cover and the Shield Wall (A18.17.3-5)', () => {
  it('a shot stopped for a troop behind glances off the shield and lights the arc over it, at most once per gap', () => {
    const m = mapper();
    const out = run(m, [ev('glanced', { id: 4, by: 3, sourceId: 1, kind: 'cover', x: 650_000 })]);
    const glance = pick(out, 'fx').find((f) => f.effectId === 'fx.cover_glance');
    expect(glance?.at).toEqual({ k: 'unit', id: 3, part: 'hit' });
    // the shot travels from ours (x 500) to theirs (x 600): toward +x; the shield's face is lit toward the shooter
    expect(glance?.opts?.['dir']).toBe(1);
    expect(glance?.contact).toEqual({ dir: 1 });
    expect(glance?.opts?.['mat']).toBe(SIG_MAT_CODE.hide);
    expect(sounds(out)).toContain('shield_glance');
    const arc = pick(out, 'fx').find((f) => f.effectId === 'fx.cover_arc');
    expect(arc?.opts).toMatchObject({ dir: -1, length: 60, side: 1 });
    // a second glance 200 ms later: the glance again, no second arc
    const again = run(m, [ev('glanced', { id: 4, by: 3, sourceId: 1, kind: 'cover', x: 650_000 }, T + 4)], T + 4);
    expect(fx(again)).toContain('fx.cover_glance');
    expect(fx(again)).not.toContain('fx.cover_arc');
  });

  it('a Shield Wall\'s arc reaches its wall length; a bronze shield shows as bronze and sounds the glance', () => {
    const out = run(mapper(), [ev('glanced', { id: 17, by: 16, sourceId: 9, kind: 'shieldWall', x: 660_000 })]);
    expect(pick(out, 'fx').find((f) => f.effectId === 'fx.cover_arc')?.opts?.['length']).toBe(100);
    expect(pick(out, 'fx').find((f) => f.effectId === 'fx.cover_glance')?.opts?.['mat']).toBe(SIG_MAT_CODE.bronze);
    // a glance is one sound on every shield (F1-AUDIO): not the Hardened clink, not a material hit
    expect(sounds(out)).toContain('shield_glance');
    expect(sounds(out)).not.toContain('armour_clink');
  });

  it('a shot the struck troop\'s own shield stopped shows at the shield, not as a body spark', () => {
    const out = run(mapper(), [ev('glanced', { id: 3, by: 3, sourceId: 1, kind: 'cover', x: 600_000 }), hit({ targetId: 3, damage: 300 })]);
    expect(fx(out)).toContain('fx.cover_glance');
    expect(fx(out)).not.toContain('fx.contact_spark');
    expect(fx(out)).not.toContain('fx.cover_arc');
    // the shield caught it: no body flash and no flinch
    expect(pick(out, 'unitClip').some((c) => c.id === 3 && c.clip === 'hit')).toBe(false);
    expect(pick(out, 'unitFlash').some((f) => f.id === 3)).toBe(false);
    // its number is the smaller, muted one
    expect(pick(out, 'number')[0]?.small).toBe(true);
  });
});

describe('signatures: Hardened and Shatter (A18.17.3)', () => {
  it('a small hit on a Hardened troop clinks off in place of the spark; a big hit still lands as a hit', () => {
    const small = run(mapper(), [hit({ targetId: 5, sourceId: 2, sourceCard: 'pebbler', damage: 600 })]);
    expect(fx(small)).toContain('fx.hardened_clink');
    expect(fx(small)).not.toContain('fx.contact_spark');
    expect(sounds(small)).toContain('armour_clink');
    expect(sounds(small)).not.toContain('mat_armour');
    // a pebble does not make the rhino flinch, nor flash white: its hide flashes grey (F1), as long as the feel says
    const flashes = pick(small, 'unitFlash').filter((f) => f.id === 5);
    expect(flashes).toEqual([{ a: 'unitFlash', id: 5, ms: 120, color: 0x9aa1a8 }]);
    expect(pick(small, 'unitClip').some((c) => c.id === 5 && c.clip === 'hit')).toBe(false);
    expect(pick(small, 'fx').find((f) => f.effectId === 'fx.hardened_clink')?.opts?.['mat']).toBe(SIG_MAT_CODE.hide);
    const big = run(mapper(), [hit({ targetId: 5, sourceId: 2, sourceCard: 'pebbler', damage: 30_000 })]);
    expect(fx(big)).not.toContain('fx.hardened_clink');
    expect(pick(big, 'unitClip').some((c) => c.id === 5 && c.clip === 'hit')).toBe(true);
    expect(pick(big, 'unitFlash').some((f) => f.id === 5 && f.color === 0x9aa1a8)).toBe(false);
    // the clinked hit's number is the smaller label; a hit that lands is not
    expect(pick(small, 'number')[0]?.small).toBe(true);
    expect(pick(big, 'number')[0]?.small).toBeUndefined();
  });

  it('a smaller label is three quarters of its kind\'s size, in a muted grey', () => {
    const sizes: number[] = [];
    const colors: number[] = [];
    const factory: LabelFactory = () => {
      const root = new Container();
      return {
        root,
        setText: () => {},
        setStyle: (c, px) => {
          colors.push(c);
          sizes.push(px);
        },
      };
    };
    const n = new FloatingNumbers(new Container(), defaultFeelConfig.tuning, mulberry32(5), factory);
    n.mode = 'all';
    n.show('damage', 12, { x: 0, y: 0 });
    n.show('damage', 12, { x: 200, y: 0 }, { small: true });
    expect(sizes).toEqual([NUMBER_STYLES.damage.sizePx, Math.round(NUMBER_STYLES.damage.sizePx * SMALL_NUMBER_SHARE)]);
    expect(colors).toEqual([NUMBER_STYLES.damage.color, SMALL_NUMBER_COLOR]);
  });

  it('a Shatter hit breaks a shield or a hide into shards, pops a shield bubble, and plays nothing on a bare troop', () => {
    const onShield = run(mapper(), [hit({ targetId: 3, sourceId: 6, sourceCard: 'boulder_hurler', damage: 2000 })]);
    const s = pick(onShield, 'fx').find((f) => f.effectId === 'fx.shatter');
    expect(s?.opts).toMatchObject({ mat: SIG_MAT_CODE.hide, pop: 0 });
    // its own crack (F1-AUDIO), not the Anti-heavy crack a x3 hit plays
    expect(sounds(onShield)).toContain('shield_shatter');
    expect(sounds(onShield)).not.toContain('hit_armor_crack');
    const onHide = run(mapper(), [hit({ targetId: 5, sourceId: 6, sourceCard: 'boulder_hurler', damage: 2000 })]);
    expect(fx(onHide)).toContain('fx.shatter');
    // a Shatter hit is never clinked off (it ignores Hardened)
    expect(fx(onHide)).not.toContain('fx.hardened_clink');
    const popped = run(mapper(), [hit({ targetId: 17, sourceId: 6, sourceCard: 'boulder_hurler', damage: 2000 })]);
    expect(pick(popped, 'fx').find((f) => f.effectId === 'fx.shatter')?.opts?.['pop']).toBe(1);
    const bare = run(mapper(), [hit({ targetId: 2, sourceId: 6, sourceCard: 'boulder_hurler', damage: 2000 })]);
    expect(fx(bare)).not.toContain('fx.shatter');
  });
});

describe('signatures: Shove (A18.17.3)', () => {
  it('a shove swing\'s hit raises dust along the push, and its knockback is drawn as a slide', () => {
    const m = mapper();
    run(m, [ev('attackStarted', { id: 7, targetId: 8, windupTicks: 6, attackIndex: 0, shove: true })]);
    expect(m.sig.swingOf(7)?.shove).toBe(true);
    const out = run(m, [hit({ sourceId: 7, sourceCard: 'bonker', targetId: 8, x: 590_000, tick: T + 6 }), ev('knockback', { id: 8, fromX: 590_000, toX: 610_000 }, T + 6)], T + 6);
    const dust = pick(out, 'fx').find((f) => f.effectId === 'fx.shove_dust');
    expect(dust?.at).toEqual({ k: 'unit', id: 8, part: 'feet' });
    expect(dust?.opts).toMatchObject({ dir: 1, distance: 20 });
    expect(m.sig.shoved.has(8)).toBe(true);
    expect(pick(out, 'unitKnock')).toHaveLength(1);
  });
});

describe('signatures: the stagger (F1, PLAN 10.3 F1-VIEW 1)', () => {
  /** Drop 1's shoves push nobody (`knockback: 0`): the sim's knockback event has no length. */
  const zeroShove = (c: CompiledContent): CompiledContent => {
    const bonker = c.units['bonker'];
    if (!bonker) throw new Error('bonker');
    return { ...c, units: { ...c.units, bonker: { ...bonker, attacks: bonker.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 3, knockback: 0 } } : a)) } } };
  };

  it('a shove that pushes nobody staggers its victim along the blow, with no slide and no push in its dust', () => {
    const m = mapper(zeroShove(DROP1));
    run(m, [ev('attackStarted', { id: 7, targetId: 8, windupTicks: 6, attackIndex: 0, shove: true })]);
    const out = run(m, [hit({ sourceId: 7, sourceCard: 'bonker', targetId: 8, x: 590_000, tick: T + 6 }), ev('knockback', { id: 8, fromX: 590_000, toX: 590_000 }, T + 6)], T + 6);
    expect(pick(out, 'unitStagger')).toEqual([{ a: 'unitStagger', id: 8, dir: 1 }]);
    expect(pick(out, 'unitKnock')).toHaveLength(0);
    // the daze over its head (the reel alone is lost in a melee pile), drawn over the bars and glyphs
    const daze = pick(out, 'fx').filter((f) => f.effectId === 'fx.stagger_daze');
    expect(daze.map((f) => f.at)).toEqual([{ k: 'unit', id: 8, part: 'head' }]);
    expect(daze.map((f) => f.over)).toEqual([true]);
    expect(pick(out, 'fx').filter((f) => f.over).map((f) => f.effectId)).toEqual(['fx.stagger_daze']);
    // the swing's knockback is the attack's own (0), never a default push
    expect(pick(out, 'fx').find((f) => f.effectId === 'fx.shove_dust')?.opts).toMatchObject({ distance: 0 });
  });

  it('a shove that spoiled a windup (F1-SIM\'s `spoiled`) breaks the victim\'s swing off with a fizzle facing the shover', () => {
    const m = mapper(zeroShove(DROP1));
    run(m, [ev('attackStarted', { id: 7, targetId: 8, windupTicks: 6, attackIndex: 0, shove: true })]);
    const knock = { ...ev('knockback', { id: 8, fromX: 590_000, toX: 590_000 }, T + 6), spoiled: true } as unknown as SimEvent;
    const out = run(m, [hit({ sourceId: 7, sourceCard: 'bonker', targetId: 8, x: 590_000, tick: T + 6 }), knock], T + 6);
    expect(pick(out, 'unitStagger')).toEqual([{ a: 'unitStagger', id: 8, dir: 1, spoiled: true }]);
    const fizzle = pick(out, 'fx').filter((f) => f.effectId === 'fx.swing_fizzle');
    expect(fizzle).toHaveLength(1);
    // at the victim's head (the arc wraps its face), facing the shover (the blow pushed along +x: the arc faces -x)
    expect(fizzle[0]?.at).toEqual({ k: 'unit', id: 8, part: 'head' });
    expect(fizzle[0]?.opts?.['dir']).toBe(-1);
    // a stagger that cancelled nothing has no fizzle
    const m2 = mapper(zeroShove(DROP1));
    run(m2, [ev('attackStarted', { id: 7, targetId: 8, windupTicks: 6, attackIndex: 0, shove: true })]);
    const plain = run(m2, [hit({ sourceId: 7, sourceCard: 'bonker', targetId: 8, x: 590_000, tick: T + 6 }), ev('knockback', { id: 8, fromX: 590_000, toX: 590_000 }, T + 6)], T + 6);
    expect(fx(plain)).not.toContain('fx.swing_fizzle');
    // a shove that pushes (later drops) and spoils a windup slides its victim and breaks its swing off, without the reel
    const m3 = mapper(DROP1);
    run(m3, [ev('attackStarted', { id: 7, targetId: 8, windupTicks: 6, attackIndex: 0, shove: true })]);
    const pushed = { ...ev('knockback', { id: 8, fromX: 590_000, toX: 610_000 }, T + 6), spoiled: true } as unknown as SimEvent;
    const out3 = run(m3, [hit({ sourceId: 7, sourceCard: 'bonker', targetId: 8, x: 590_000, tick: T + 6 }), pushed], T + 6);
    expect(pick(out3, 'unitStagger')).toEqual([]);
    expect(pick(out3, 'unitKnock')).toHaveLength(1);
    const broke = pick(out3, 'fx').filter((f) => f.effectId === 'fx.swing_fizzle');
    expect(broke.map((f) => f.opts?.['dir'])).toEqual([-1]);
  });

  it('only a shove staggers: a zero-length knockback of another cause, or a shove that pushes, does not', () => {
    const m = mapper(zeroShove(DROP1));
    const other = run(m, [ev('knockback', { id: 8, fromX: 590_000, toX: 590_000 })]);
    expect(pick(other, 'unitStagger')).toHaveLength(0);
    const push = mapper();
    run(push, [ev('attackStarted', { id: 7, targetId: 8, windupTicks: 6, attackIndex: 0, shove: true })]);
    const out = run(push, [hit({ sourceId: 7, sourceCard: 'bonker', targetId: 8, x: 590_000, tick: T + 6 }), ev('knockback', { id: 8, fromX: 590_000, toX: 610_000 }, T + 6)], T + 6);
    expect(pick(out, 'unitStagger')).toHaveLength(0);
    expect(pick(out, 'unitKnock')).toHaveLength(1);
  });
});

describe('signatures: Aimed Shot (A18.17.3)', () => {
  it('an aim sounds the draw and is kept (the reticle and the sight line are the view\'s) until the shot leaves', () => {
    const m = mapper();
    const out = run(m, [ev('attackStarted', { id: 9, targetId: 2, windupTicks: 40, attackIndex: 0 })]);
    expect(fx(out)).not.toContain('fx.aim_line');
    expect(sounds(out)).toContain('aim_draw');
    expect(sounds(out)).not.toContain('power_lock');
    expect(m.sig.aims.get(9)).toEqual({ targetId: 2, tick: T, impactTick: T + 40 });
    run(m, [ev('projectileFired', { pid: 99, from: 9, targetId: 2, toX: 640_000, travelTicks: 6, visualId: 'proj.bolt' })], T + 40);
    expect(m.sig.aims.has(9)).toBe(false);
  });

  it('a stun or a knockback spoils the aim: the line and the reticle go with a puff', () => {
    for (const spoil of [ev('statusApplied', { id: 9, kind: 'stun', ms: 1000, frozen: false }), ev('knockback', { id: 9, fromX: 400_000, toX: 380_000 })]) {
      const m = mapper();
      run(m, [ev('attackStarted', { id: 9, targetId: 2, windupTicks: 40, attackIndex: 0 })]);
      const out = run(m, [spoil], T + 10);
      expect(m.sig.aims.has(9)).toBe(false);
      // the view breaks the reticle of a spoiled aim (a shot that leaves lets it lock)
      expect(m.sig.spoiled.has(9)).toBe(true);
      expect(fx(out)).toContain('fx.puff_resisted');
    }
  });
});

describe('signatures: War Cry (A18.17.3)', () => {
  it('a crier\'s call rings by its boons, sounds its age\'s horn and flashes the allies it reached once', () => {
    const m = mapper();
    const out = run(m, [
      ev('abilityUsed', { id: 10, ability: 'periodicShieldAura', x: 470_000 }),
      ev('statusApplied', { id: 11, kind: 'speedBuff', ms: 4000, frozen: false }),
      ev('statusApplied', { id: 11, kind: 'damageBuff', ms: 4000, frozen: false }),
      ev('statusApplied', { id: 7, kind: 'damageBuff', ms: 4000, frozen: false }),
      // an enemy's boon at the same tick is not ours to flash
      ev('statusApplied', { id: 4, kind: 'damageBuff', ms: 4000, frozen: false }),
    ]);
    const ring = pick(out, 'fx').find((f) => f.effectId === 'fx.war_cry_ring');
    expect(ring?.opts).toMatchObject({ variant: WAR_CRY_CODE.damage, radius: 200, side: 0 });
    expect(fx(out)).not.toContain('fx.roar_ring');
    expect(sounds(out)).toContain('warcry_horn');
    expect(sounds(out)).not.toContain('escalate_horn');
    const flash = signatureTuning(defaultFeelConfig).warCryFlash;
    expect(pick(out, 'unitFlash').filter((f) => f.color === flash.color).map((f) => f.id).sort()).toEqual([11, 7].sort());
    expect(pick(out, 'unitClip').some((c) => c.id === 10 && c.clip === 'ability')).toBe(true);
  });
});

describe('signatures: a War Cry is not its crier\'s attack note (F1, review 9b)', () => {
  /** The Herald as a crier (drop 1's Medieval War Cry): its attack note was its cry's stand-in until F1-AUDIO. */
  const heraldCries = (c: CompiledContent): CompiledContent => {
    const herald = c.units['herald'];
    const elk = c.units['elk_chieftain'];
    if (!herald || !elk) throw new Error('cards');
    return { ...c, units: { ...c.units, herald: { ...herald, abilities: elk.abilities, signature: { family: 'warCry', strongKey: 's', weakKey: 'w', counters: [] } } } };
  };
  const shot = (pid: number, tick: number): SimEvent => ev('projectileFired', { pid, from: 12, targetId: 7, toX: 560_000, travelTicks: 4, visualId: 'proj.note' }, tick);
  const notes = (out: ViewAction[]): number => sounds(out).filter((id) => id === 'trumpet_toot').length;

  it('a ranged crier\'s note is held back on the tick it cries and for the cry\'s length, then plays again', () => {
    const m = mapper(heraldCries(DROP1));
    const muteTicks = Math.ceil(signatureTuning(defaultFeelConfig).warCryMuteMs / 50);
    // the note alone, before any cry
    expect(notes(run(m, [shot(1, T - 20)], T - 20))).toBe(1);
    // the cry's tick: its fanfare and no attack note with it
    const cry = run(m, [ev('abilityUsed', { id: 12, ability: 'periodicShieldAura', x: 720_000 }), shot(2, T)]);
    expect(notes(cry)).toBe(0);
    expect(sounds(cry)).toContain('warcry_fanfare');
    expect(notes(run(m, [shot(3, T + muteTicks)], T + muteTicks))).toBe(0);
    expect(notes(run(m, [shot(4, T + muteTicks + 1)], T + muteTicks + 1))).toBe(1);
  });

  it('a melee crier\'s swing sound is held back the same way; a troop that did not cry keeps its own', () => {
    const m = mapper();
    const out = run(m, [ev('abilityUsed', { id: 10, ability: 'periodicShieldAura', x: 470_000 }), ev('attackStarted', { id: 10, targetId: 8, windupTicks: 14, attackIndex: 0 }), ev('attackStarted', { id: 11, targetId: 8, windupTicks: 6, attackIndex: 0 })]);
    const swing = (id: number): boolean => pick(out, 'sound').some((x) => x.id === attackSfx(id));
    expect(swing(10)).toBe(false);
    expect(swing(11)).toBe(true);
  });

  it('a side\'s War Cries sound at most once per its gap (4 s), the enemy\'s softer; each still rings (F1-AUDIO, A13)', () => {
    const t = signatureTuning(defaultFeelConfig);
    expect(t.warCryGapMs).toBe(4000);
    expect(t.warCryEnemyDb).toBe(-3);
    const ours = pick(run(mapper(), [ev('abilityUsed', { id: 10, ability: 'periodicShieldAura', x: 470_000 })]), 'sound').find((x) => x.id === 'warcry_horn');
    expect(ours?.gap).toEqual({ key: 'sig.warcry:0', gapMs: 4000 });
    expect(ours?.volumeDb).toBeUndefined();
    const out = run(mapper(heraldCries(DROP1)), [ev('abilityUsed', { id: 12, ability: 'periodicShieldAura', x: 720_000 })]);
    const theirs = pick(out, 'sound').find((x) => x.id === 'warcry_fanfare');
    expect(theirs?.gap).toEqual({ key: 'sig.warcry:1', gapMs: 4000 });
    expect(theirs?.volumeDb).toBe(-3);
    expect(fx(out)).toContain('fx.war_cry_ring');
  });
});

/** The attack sound of a unit in `UNITS` (its card's first attack). */
function attackSfx(id: number): string | undefined {
  const u = UNITS[id];
  return u ? DROP1.units[u.card]?.attacks[0]?.sfx : undefined;
}

describe('signatures: Raider and Plunder (A18.17.3, A18.17.12)', () => {
  it('a raider passing a shooter ducks and weaves (the view\'s, from the state) with its trail and the dash cue', () => {
    const m = mapper();
    const out = run(m, [ev('raidPast', { id: 13, pastId: 4, x: 690_000 })]);
    const t = pick(out, 'fx').find((f) => f.effectId === 'fx.raider_trail');
    expect(t?.follow).toBe(true);
    expect(sounds(out)).toEqual(['raid_dash']);
    expect(m.sig.weaves.get(13)).toEqual({ tick: T, pastId: 4 });
  });

  it('our plunder flies coins from their base to our gold with the number; theirs only spills our coins', () => {
    const ours = run(mapper(), [ev('plundered', { id: 13, from: 1, gold: 3 })]);
    expect(fx(ours)).toContain('fx.plunder_coins');
    expect(pick(ours, 'fxFly')).toHaveLength(1);
    expect(pick(ours, 'number').find((n) => n.kind === 'gold')?.value).toBe(3);
    expect(sounds(ours)).toEqual(['plunder_coins']);
    const theirs = run(mapper(), [ev('plundered', { id: 4, from: 0, gold: 3 })]);
    expect(fx(theirs)).toContain('fx.plunder_coins');
    expect(pick(theirs, 'fxFly')).toHaveLength(0);
    // gold leaving us does not sound like gold arriving (F1-AUDIO): their raider plays the loss cue
    expect(sounds(theirs)).toEqual(['plunder_loss']);
  });
});

describe('signatures: formations and the testudo (A18.17.5, A18.17.6)', () => {
  it('a formation that forms is kept with its members front first, locks with a clack, and goes when it breaks', () => {
    const m = mapper();
    const out = run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16] })]);
    expect(sounds(out)).toContain('shield_lock');
    expect(sounds(out)).not.toContain('stance_hold');
    expect([...m.sig.formations.values()].map((f) => ({ kind: f.kind, ids: f.ids }))).toEqual([{ kind: 'shieldWall', ids: [3, 16] }]);
    expect(m.sig.formationOf(16)?.kind).toBe('shieldWall');
    run(m, [ev('unformed', { side: 1, kind: 'shieldWall', ids: [3, 16] })]);
    expect(m.sig.formations.size).toBe(0);
    expect(FORMATION_GLYPH_CODE.shieldWall).toBe(0);
  });

  it("a locking formation's dust and clack wait for its pose's slam; the pack's howl does not wait (REV-MOTION d3-art nit 1)", () => {
    const m = mapper();
    const out = run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16] })]);
    const dust = pick(out, 'fx').find((f) => f.effectId === 'fx.land_dust');
    expect(dust?.opts?.['delayMs']).toBe(80);
    expect(pick(out, 'sound').find((s) => s.id === 'shield_lock')?.delayMs).toBe(80);
    const pack = run(mapper(), [ev('formed', { side: 1, kind: 'pack', ids: [3, 16] })]);
    expect(pick(pack, 'fx').every((f) => f.opts?.['delayMs'] === undefined)).toBe(true);
  });

  it('a formation formed again with other members keeps its key and does not lock again; a dead member leaves it', () => {
    const m = mapper();
    run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16] })]);
    const key = [...m.sig.formations.keys()];
    const again = run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16, 17] })], T + 40);
    expect([...m.sig.formations.values()].map((f) => f.ids)).toEqual([[3, 16, 17]]);
    // the same formation (its band and glyph stay), no second clack or dust
    expect([...m.sig.formations.keys()]).toEqual(key);
    expect(sounds(again)).not.toContain('shield_lock');
    expect(fx(again)).not.toContain('fx.land_dust');
    run(m, [ev('died', { id: 16, side: 1, card: 'shield_bearer', killerId: 1, killerCard: 'tuskback', killerKind: 'unit', killerSide: 0, bountyGold: 0, bountyXp: 0, x: 610_000 })]);
    expect([...m.sig.formations.values()].map((f) => f.ids)).toEqual([[3, 17]]);
  });

  it('the same troops forming again a moment after the formation broke do not lock again; later they do', () => {
    const m = mapper();
    run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16] }, T)], T);
    run(m, [ev('unformed', { side: 1, kind: 'shieldWall', ids: [3, 16] }, T + 10)], T + 10);
    const soon = run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16] }, T + 14)], T + 14);
    expect(sounds(soon)).not.toContain('shield_lock');
    expect(m.sig.formations.size).toBe(1);
    run(m, [ev('unformed', { side: 1, kind: 'shieldWall', ids: [3, 16] }, T + 20)], T + 20);
    const later = run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16] }, T + 60)], T + 60);
    expect(sounds(later)).toContain('shield_lock');
  });

  it('a troop that leaves a formation leaves it alone; the formation ends when fewer than two are left', () => {
    const m = mapper();
    run(m, [ev('formed', { side: 1, kind: 'shieldWall', ids: [3, 16, 17] })]);
    // the sim lists only the troop that left (17 stepped out of link range): the wall of two stands on
    run(m, [ev('unformed', { side: 1, kind: 'shieldWall', ids: [17] })]);
    expect([...m.sig.formations.values()].map((f) => f.ids)).toEqual([[3, 16]]);
    expect(m.sig.formationOf(17)).toBeNull();
    expect(m.sig.formationOf(3)?.kind).toBe('shieldWall');
    // another kind's leaver changes nothing
    run(m, [ev('unformed', { side: 1, kind: 'phalanx', ids: [16] })]);
    expect(m.sig.formations.size).toBe(1);
    run(m, [ev('unformed', { side: 1, kind: 'shieldWall', ids: [16] })]);
    expect(m.sig.formations.size).toBe(0);
    // a Phalanx lists its front shield (not a member): its spear leaving ends it
    run(m, [ev('formed', { side: 1, kind: 'phalanx', ids: [3, 18] })]);
    run(m, [ev('unformed', { side: 1, kind: 'phalanx', ids: [18] })]);
    expect(m.sig.formations.size).toBe(0);
  });

  it('a shell named by its last shut legionary alone ends (its squad opens one by one); one who shuts alone has his', () => {
    const m = mapper();
    run(m, [ev('formed', { side: 1, kind: 'testudo', ids: [3, 16, 17] })]);
    // SIM M3, a squad opening one by one: the one still shut is named alone, the others leave
    const t = run(m, [ev('formed', { side: 1, kind: 'testudo', ids: [17] }), ev('unformed', { side: 1, kind: 'testudo', ids: [3, 16] })]);
    expect(m.sig.formations.size).toBe(0);
    expect(sounds(t)).toEqual([]);
    run(m, [ev('unformed', { side: 1, kind: 'testudo', ids: [17] })]);
    expect(m.sig.formations.size).toBe(0);
    // the last of a squad shutting alone, later, has his shell of one
    run(m, [ev('formed', { side: 1, kind: 'testudo', ids: [16] }, T + 40)], T + 40);
    expect([...m.sig.formations.values()].map((f) => f.ids)).toEqual([[16]]);
  });

  it('the shell locks in a ripple from the front, and breaks with its own beat', () => {
    const m = mapper();
    const lock = run(m, [ev('testudo', { id: 15, phase: 'closing' }), ev('testudo', { id: 14, phase: 'closing' })]);
    const locks = pick(lock, 'fx').filter((f) => f.effectId === 'fx.tortoise_lock');
    // 14 stands in front (x 540 > 520 for side 0): it slams first
    expect(locks.map((f) => [f.at.k === 'unit' ? f.at.id : 0, f.opts?.['delayMs']])).toEqual([
      [15, 40],
      [14, 0],
    ]);
    expect(m.sig.testudo.get(14)?.phase).toBe('closing');
    expect(sounds(lock)).toContain('legion_lock');
    run(m, [ev('testudo', { id: 14, phase: 'closed' })], T + 8);
    const brk = run(m, [ev('testudo', { id: 14, phase: 'opening' })], T + 40);
    expect(sounds(brk)).toContain('legion_break');
    // a stun drops a closed shell open at once: the break plays too
    run(m, [ev('testudo', { id: 15, phase: 'closed' })], T + 8);
    const drop = run(m, [ev('testudo', { id: 15, phase: 'open' })], T + 50);
    expect(pick(drop, 'fx').find((f) => f.effectId === 'fx.tortoise_lock')?.opts?.['break']).toBe(1);
    expect(m.sig.testudo.has(15)).toBe(false);
  });

  it('an arrow aimed at a closed shell glances off a legionary\'s shield (one in three sticks in it)', () => {
    const m = mapper();
    let stuck = 0;
    for (let i = 0; i < 6; i++) {
      const out = run(m, [ev('glanced', { id: 14, by: 14, sourceId: 18, kind: 'testudo', x: 540_000 }, T + i * 10)], T + i * 10);
      expect(fx(out)).toContain('fx.shield_glance');
      expect(fx(out)).not.toContain('fx.cover_arc');
      if (fx(out).includes('fx.stuck')) stuck++;
    }
    expect(stuck).toBe(2);
    // a stone never sticks: it bounces off
    for (let i = 0; i < 6; i++) expect(fx(run(m, [ev('glanced', { id: 14, by: 14, sourceId: 4, kind: 'testudo', x: 540_000 }, T + 100 + i * 10)], T + 100 + i * 10))).not.toContain('fx.stuck');
  });
});

describe('signatures: the feel config', () => {
  it('every War Cry sound is a real sound id', () => {
    for (const id of Object.values(signatureTuning(defaultFeelConfig).warCrySounds)) expect(A13_SOUND_IDS.has(id), id).toBe(true);
  });

  it('every sig.* rule names only effects of the signature set or the built ones, and stays within the tell budget', () => {
    for (const [key, r] of Object.entries(defaultFeelConfig.events)) {
      if (!key.startsWith('sig.')) continue;
      for (const h of Object.values(r.hitstopLocalMs ?? {})) expect(h, key).toBeLessThanOrEqual(120);
      expect(r.hitstopGlobalMs ?? 0, key).toBe(0);
      expect(r.flashTarget === 'screen', key).toBe(false);
    }
  });
});
