/**
 * The First Cut, sim kind `draw` (the Samurai Age, `docs/design-history/item15-samurai-age.md` 4.2; SIM-C3), on the
 * Samurai build's content (`contentFor({ signatures: 2, merge15: true, shogun: true })`, behind `SHOGUN_LIVE`). One
 * case per rule: ready at spawn, the cut and its spoil, never on a fort or the base, caught, stuns, the sheathe, the
 * same-tick order in both spawn orders, the mirror, Brace, the observation and the hash; the kind inert on every other
 * build; and a recorded Samurai match of its own (the kind's golden).
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, FormatId, ReplayDoc, Sim, SimEvent, UnitDef } from '@/contracts';
import { contentFor } from '@/content/drops';
import { content as liveContent } from '@/content';
import { devPlaceFort, devSpawn, simCtx, stepN } from '../debug';
import { emptyUnitFx } from '../researchRules';
import { hashState } from '../hashState';
import { buildReplay, verifyReplay } from '../replay';
import { rulesFor } from '../rules';
import { cutStarts, cutTarget } from '../systems/draw';
import { unitRules } from '../units';
import { dephaseMoves, type FreshSwing } from '../systems/combat';
import { arena, matchConfig, ofKind, runMatch, scriptedPlayer, sideConfig, STRATEGIES, stun } from './helpers';
import { rt } from './sigHelpers';
import { compileForSim } from '../shim';
import { rawFirstCut, rawFirstCutStunOnly } from '../../../tests/fixtures/firstCut';

const C = contentFor({ signatures: 2, merge15: true, shogun: true });
/** The Foot Samurai's First Cut as 4.2 first set it, frozen here for the fixture golden. */
const lane = (c: CompiledContent = C): Sim => arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
/** Own-side progress of a lane position `x` (lu from side 0's gate). */
const pAt = (side: 0 | 1, x: number): number => (side === 0 ? x : 2000 - x);
const spawn = (sim: Sim, side: 0 | 1, card: string, x: number): number => devSpawn(sim, side, card, { p: pAt(side, x) }).id;
const phase = (sim: Sim, id: number): string | undefined => rt(sim, id).draw?.phase;
/** The Samurai content with some cards changed (test data: its own object, so its own rules cache). */
function variant(mods: Record<string, (u: UnitDef) => UnitDef>): CompiledContent {
  const units = { ...C.units };
  for (const [id, f] of Object.entries(mods)) units[id] = f(units[id]!);
  return { ...C, units };
}
const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
/** A still foe that never swings. */
const post = (u: UnitDef): UnitDef => ({ ...u, speed: 0, attacks: [], abilities: [] });
const by = (ev: readonly SimEvent[], id: number) => ({
  starts: ofKind(ev, 'attackStarted').filter((e) => e.id === id),
  hitsOn: ofKind(ev, 'hit').filter((e) => e.targetId === id),
  hitsBy: ofKind(ev, 'hit').filter((e) => e.sourceId === id),
  knocks: ofKind(ev, 'knockback').filter((e) => e.id === id),
});

describe('the kind is inert on every build without a Draw card', () => {
  it('compiles no draw rule on the live game, drops 1 to 3 and the merged builds', () => {
    const builds = [liveContent, contentFor({ signatures: 1 }), contentFor({ signatures: 2 }), contentFor({ signatures: 2, merge15: true }), contentFor({ signatures: 3 }), contentFor({ signatures: 3, merge15: true })];
    // drops 3 and merged 3 have other drop-3 flags on (push 30 nit 3)
    expect(rulesFor(builds[4]!).sig3.dive || rulesFor(builds[4]!).sig3.hardlightOff).toBe(true);
    for (const c of builds) {
      expect(rulesFor(c).sig3.draw).toBe(false);
    }
    expect(rulesFor(C).sig3.draw).toBe(true);
  });
});

describe('rule 1 and the observation: ready at spawn, public', () => {
  it('spawns ready, shows `ready` to both sides, and only on the Draw troop', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 400);
    const o = spawn(sim, 1, 'stirrup_spear', 1600);
    expect(rt(sim, s).draw).toEqual({ phase: 'ready', tick: 0 });
    expect(rt(sim, s).attacks[0]?.cutSwing).toBe(false);
    expect(rt(sim, o).draw).toBeUndefined();
    expect(rt(sim, o).attacks[0]?.cutSwing).toBeUndefined();
    for (const side of [0, 1] as const) {
      const us = sim.observe(side).units;
      expect(us.find((u) => u.id === s)?.ready).toBe(true);
      expect(us.find((u) => u.id === o)?.ready).toBeUndefined();
    }
  });
});

describe('rules 2 and 3: the cut', () => {
  /** A Foot Samurai and a Stirrup Spear walking into each other (no run-up: the Spear does not charge). */
  const duel = (): { sim: Sim; s: number; o: number; ev: SimEvent[] } => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const o = spawn(sim, 1, 'stirrup_spear', 1000);
    return { sim, s, o, ev: stepN(sim, 120) };
  };

  it('is the fresh first swing: windup 2 ticks plus A9a\'s wait, spent from the start, ×2 on the first-hit path', () => {
    const { sim, s, ev } = duel();
    const first = by(ev, s).starts[0]!;
    expect(first.draw).toBe(true);
    expect([2, 3, 4, 5]).toContain(first.windupTicks);
    const hits = by(ev, s).hitsBy;
    expect(hits[0]?.draw).toBe(true);
    expect(hits[0]?.tick).toBe(first.tick + first.windupTicks);
    expect(hits[0]?.damage).toBe(2 * (hits[1]?.damage ?? 0));
    expect(hits.slice(1).every((h) => h.draw === undefined)).toBe(true);
    // one cut per fight: the later swings of the engagement are plain
    expect(by(ev, s).starts.slice(1).every((e) => e.draw === undefined)).toBe(true);
    expect(rt(sim, s).draw?.phase).toBe('spent');
    expect(rt(sim, s).draw?.tick).toBe(first.tick);
  });

  it('spoils the target\'s pending swing through Shove\'s stagger: a zero-length knockback, spoiled, and no hit from it', () => {
    const { s, o, ev } = duel();
    const cut = by(ev, s).hitsBy[0]!;
    const spoil = by(ev, o).knocks[0]!;
    expect(spoil).toMatchObject({ spoiled: true, tick: cut.tick });
    expect(spoil.fromX).toBe(spoil.toX);
    // the Spear's first swing started before the cut landed, and never lands
    const spearFirst = by(ev, o).starts[0]!;
    expect(spearFirst.tick).toBeLessThan(cut.tick);
    expect(spearFirst.tick + spearFirst.windupTicks).toBeGreaterThan(cut.tick);
    expect(by(ev, s).hitsOn.every((h) => h.tick > spearFirst.tick + spearFirst.windupTicks)).toBe(true);
  });

  it('never fires at the base: a plain swing, and the troop stays ready', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 1960);
    const ev = stepN(sim, 60);
    const starts = by(ev, s).starts;
    expect(starts.length).toBeGreaterThan(0);
    expect(starts.every((e) => e.targetId === -1 && e.draw === undefined)).toBe(true);
    expect(phase(sim, s)).toBe('ready');
  });

  it('never fires at a fort: the start test refuses a fort target, so the swing is plain and the troop stays ready', () => {
    const sim = lane();
    const ctx = simCtx(sim);
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const o = spawn(sim, 1, 'stirrup_spear', 960);
    const u = rt(sim, s);
    const st = u.attacks[0]!;
    st.targetId = o;
    expect(cutStarts(ctx, u, unitRules(ctx, u), 0, st)).toBe(true);
    // the same target as a fort (the rule reads `fort` and nothing else), attack 1, a spent troop
    const t = rt(sim, o);
    t.fort = {} as never;
    expect(cutStarts(ctx, u, unitRules(ctx, u), 0, st)).toBe(false);
    t.fort = null as never;
    expect(cutStarts(ctx, u, unitRules(ctx, u), 1, st)).toBe(false);
    u.draw = { phase: 'spent', tick: 0 };
    expect(cutStarts(ctx, u, unitRules(ctx, u), 0, st)).toBe(false);
    // the base (no unit target)
    u.draw = { phase: 'ready', tick: 0 };
    st.targetId = -1;
    expect(cutStarts(ctx, u, unitRules(ctx, u), 0, st)).toBe(false);
  });
});

describe('rule 4: caught', () => {
  it('a pike that hits first spends the cut: drawCaught, and the samurai\'s first swing is plain', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const p = spawn(sim, 1, 'pike_pair', 1000);
    const ev = stepN(sim, 120);
    const caught = ofKind(ev, 'drawCaught');
    expect(caught.length).toBe(1);
    expect(caught[0]?.id).toBe(s);
    const pikeIds = new Set(ofKind(ev, 'hit').filter((h) => h.targetId === s).map((h) => h.sourceId));
    expect(pikeIds.has(caught[0]!.by)).toBe(true);
    // the pike outreaches the samurai: it is caught before its cut starts or while it winds up, and it lands plain
    expect(ofKind(ev, 'hit').some((h) => h.draw === true)).toBe(false);
    expect(by(ev, p).knocks.filter((k) => k.spoiled)).toEqual([]);
    expect(rt(sim, s).attacks[0]?.cutSwing ?? false).toBe(false);
  });

  it('a ranged hit does not: a still samurai under arrows stays ready', () => {
    const sim = lane(variant({ foot_samurai: still }));
    const s = spawn(sim, 0, 'foot_samurai', 400);
    spawn(sim, 1, 'whistle_archer', 560);
    const ev = stepN(sim, 120);
    expect(by(ev, s).hitsOn.length).toBeGreaterThan(0);
    expect(ofKind(ev, 'drawCaught')).toEqual([]);
    expect(phase(sim, s)).toBe('ready');
  });

  it('a melee hit on a cut still in its windup makes it land plain: no ×2, no spoil', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const o = spawn(sim, 1, 'stirrup_spear', 1000);
    let ev: SimEvent[] = [];
    while (!by(ev, s).starts.some((e) => e.draw)) ev = [...ev, ...stepN(sim, 1)];
    // the cut is pending: land a Spear blow on the samurai first
    const st = rt(sim, s).attacks[0]!;
    expect(st.cutSwing).toBe(true);
    const sp = rt(sim, o).attacks[0]!;
    sp.impactTick = sim.state.tick + 1;
    sp.targetId = s;
    st.impactTick = sim.state.tick + 2;
    const more = stepN(sim, 2);
    expect(ofKind(more, 'drawCaught').map((e) => e.id)).toEqual([s]);
    const cut = by(more, s).hitsBy[0]!;
    expect(cut.draw).toBeUndefined();
    expect(by(more, o).knocks.filter((k) => k.spoiled)).toEqual([]);
  });
});

describe('rule 5: stuns', () => {
  it('a stun on a ready troop spends the cut; a stun on a sheathing troop does not pause the sheathe', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 300);
    stepN(sim, 2);
    stun(sim, s, 10);
    expect(rt(sim, s).draw).toEqual({ phase: 'spent', tick: sim.state.tick });
    const sh = spawn(sim, 0, 'foot_samurai', 200);
    rt(sim, sh).draw = { phase: 'sheathing', tick: sim.state.tick };
    stun(sim, sh, 4);
    expect(phase(sim, sh)).toBe('sheathing');
    const ev = stepN(sim, 8);
    expect(ofKind(ev, 'drawReady').map((e) => e.id)).toEqual([sh]);
  });
});

describe('rule 6: the sheathe', () => {
  it('sheathes 6 s after the cut once no enemy ground troop is within 60 lu, starts nothing for 400 ms, then is ready', () => {
    // a still, weak foe the cut kills: nothing is near afterwards
    const sim = lane(variant({ foot_samurai: still, taketaba_bearer: (u) => ({ ...post(u), hp: 10 }) }));
    const s = spawn(sim, 0, 'foot_samurai', 900);
    spawn(sim, 1, 'taketaba_bearer', 930);
    const ev = stepN(sim, 200);
    const cutTick = by(ev, s).starts.find((e) => e.draw)!.tick;
    const sheathe = ofKind(ev, 'drawSheathe').filter((e) => e.id === s);
    const ready = ofKind(ev, 'drawReady').filter((e) => e.id === s);
    expect(sheathe.map((e) => e.tick)).toEqual([cutTick + 120]);
    expect(ready.map((e) => e.tick)).toEqual([cutTick + 128]);
    expect(phase(sim, s)).toBe('ready');
  });

  it('waits while an enemy ground troop is within 60 lu, and starts no attack while it sheathes', () => {
    const sim = lane(variant({ foot_samurai: still, taketaba_bearer: post }));
    const s = spawn(sim, 0, 'foot_samurai', 900);
    rt(sim, s).draw = { phase: 'spent', tick: 0 };
    // edge to edge within 60 lu and beyond the samurai's 18 lu reach
    const near = spawn(sim, 1, 'taketaba_bearer', 960);
    const gap = (): number => {
      const ctx = simCtx(sim);
      return Math.abs(rt(sim, near).x - rt(sim, s).x) - unitRules(ctx, rt(sim, s)).half - unitRules(ctx, rt(sim, near)).half;
    };
    expect(gap()).toBeGreaterThan(18000);
    expect(gap()).toBeLessThanOrEqual(60000);
    const ev = stepN(sim, 200);
    expect(ofKind(ev, 'drawSheathe').filter((e) => e.id === s)).toEqual([]);
    expect(by(ev, s).starts).toEqual([]);
    // the foe goes: the sheathe starts on the next status pass; a foe in reach then gets no swing until it ends
    rt(sim, near).hp = 0;
    stepN(sim, 2);
    stepN(sim, 1);
    expect(phase(sim, s)).toBe('sheathing');
    const st = rt(sim, s).draw!.tick;
    spawn(sim, 1, 'taketaba_bearer', 910);
    const during = stepN(sim, st + 8 - sim.state.tick - 1);
    expect(by(during, s).starts).toEqual([]);
    const after = stepN(sim, 3);
    expect(ofKind(after, 'drawReady').map((e) => [e.id, e.tick])).toEqual([[s, st + 8]]);
    expect(by(after, s).starts.length).toBeGreaterThan(0);
    // the first swing after the sheathe, at a foe already in reach, is a cut (push 30 F1)
    expect(by(after, s).starts[0]?.draw).toBe(true);
  });
});

describe('rule 2: a cut and an enemy melee impact on the same tick resolve the cut first', () => {
  /** Both swings land on the next tick; `spearFirst` spawns the Spear first, so its impact is collected first. */
  const run = (spearFirst: boolean): { cut: SimEvent | undefined; onSamurai: number; spoiled: boolean } => {
    const sim = lane();
    const o0 = spearFirst ? spawn(sim, 1, 'stirrup_spear', 1000) : 0;
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const o = spearFirst ? o0 : spawn(sim, 1, 'stirrup_spear', 1000);
    let ev: SimEvent[] = [];
    while (!by(ev, s).starts.some((e) => e.draw)) ev = [...ev, ...stepN(sim, 1)];
    const t = sim.state.tick + 1;
    rt(sim, s).attacks[0]!.impactTick = t;
    const sp = rt(sim, o).attacks[0]!;
    sp.impactTick = t;
    sp.targetId = s;
    const land = stepN(sim, 1);
    return {
      cut: by(land, s).hitsBy.find((h) => h.draw),
      onSamurai: by(land, s).hitsOn.length,
      spoiled: by(land, o).knocks.some((k) => k.spoiled === true),
    };
  };

  it('in both collection orders: the cut lands ×2, the Spear\'s blow is lost, and the spoil is reported', () => {
    for (const first of [false, true]) {
      const r = run(first);
      expect(r.cut, `spear first: ${first}`).toBeDefined();
      expect(r.onSamurai, `spear first: ${first}`).toBe(0);
      expect(r.spoiled, `spear first: ${first}`).toBe(true);
    }
  });
});

describe('rule 7: mirrors', () => {
  const meet = (): { ev: SimEvent[]; a: number; b: number; hash: number } => {
    const sim = lane();
    const a = spawn(sim, 0, 'foot_samurai', 900);
    const b = spawn(sim, 1, 'foot_samurai', 1000);
    const ev = stepN(sim, 60);
    return { ev, a, b, hash: hashState(simCtx(sim).s) };
  };

  it('two ready Foot Samurai: exactly one cut lands, and the other is spoiled; the same on every replay', () => {
    const r = meet();
    const cuts = ofKind(r.ev, 'hit').filter((h) => h.draw);
    expect(cuts.length).toBe(1);
    const loser = cuts[0]!.targetId;
    expect([r.a, r.b]).toContain(loser);
    expect(by(r.ev, loser).knocks.some((k) => k.spoiled)).toBe(true);
    expect(ofKind(r.ev, 'attackStarted').filter((e) => e.draw).length).toBe(2);
    const again = meet();
    expect(again.ev).toEqual(r.ev);
    expect(again.hash).toBe(r.hash);
  });
});

describe('Brace ignores the multiplier, never the spoil', () => {
  it('a cut on a braced Teppo Gunner deals a plain blow and still staggers it', () => {
    const sim = lane(variant({ teppo_gunner: still }));
    const ctx = simCtx(sim);
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const t = spawn(sim, 1, 'teppo_gunner', 1000);
    expect(unitRules(ctx, rt(sim, t)).brace).toBeTruthy();
    const ev = stepN(sim, 120);
    const hits = by(ev, s).hitsBy;
    expect(hits[0]?.draw).toBe(true);
    expect(hits[0]?.damage).toBe(hits[1]?.damage);
    expect(by(ev, t).knocks.some((k) => k.tick === hits[0]?.tick && k.fromX === k.toX)).toBe(true);
  });
});

describe('push 30\'s review: the cut without A9a\'s fresh test, cut against cut, the repick, research and the sheathe', () => {
  it('E1: a sheathe that ends with a foe already in reach: the first swing is a cut, without A9a\'s wait', () => {
    const sim = lane(variant({ foot_samurai: still, taketaba_bearer: post }));
    const s = spawn(sim, 0, 'foot_samurai', 900);
    spawn(sim, 1, 'taketaba_bearer', 925);
    rt(sim, s).draw = { phase: 'sheathing', tick: sim.state.tick };
    const ev = stepN(sim, 30);
    const ready = ofKind(ev, 'drawReady').find((e) => e.id === s)!;
    const first = by(ev, s).starts[0]!;
    expect(first.draw).toBe(true);
    expect(first.tick).toBe(ready.tick);
    // engaged on every tick of the sheathe, so not fresh: no A9a wait on the cut's windup
    expect(first.windupTicks).toBe(2);
    expect(by(ev, s).hitsBy[0]?.draw).toBe(true);
  });

  it('E2: from the base to a troop walking up: the swing at the troop is a cut', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 1960);
    const pre = stepN(sim, 40);
    expect(by(pre, s).starts.every((e) => e.targetId === -1 && e.draw === undefined)).toBe(true);
    const o = spawn(sim, 1, 'taketaba_bearer', 1990);
    const ev = stepN(sim, 80);
    const atTroop = by(ev, s).starts.find((e) => e.targetId === o);
    expect(atTroop?.draw).toBe(true);
    expect(by(ev, s).hitsBy.find((h) => h.targetId === o)?.draw).toBe(true);
  });

  it('E7: a cut never drops another cut: A cuts B while C cuts A on one tick, in both spawn orders', () => {
    const run = (cFirst: boolean): string[] => {
      const sim = lane();
      const ids: Record<string, number> = {};
      const order: [string, 0 | 1, string, number][] = [
        ['A', 0, 'foot_samurai', 900],
        ['B', 1, 'stirrup_spear', 920],
        ['C', 1, 'foot_samurai', 920],
      ];
      for (const [k, side, card, x] of cFirst ? [...order].reverse() : order) ids[k] = spawn(sim, side, card, x);
      const t = sim.state.tick + 1;
      const arm = (who: string, target: string): void => {
        const u = rt(sim, ids[who]!);
        u.draw = { phase: 'spent', tick: sim.state.tick };
        const st = u.attacks[0]!;
        st.targetId = ids[target]!;
        st.cutSwing = true;
        st.impactTick = t;
      };
      arm('A', 'B');
      arm('C', 'A');
      const land = stepN(sim, 1);
      const name = (id: number): string => Object.keys(ids).find((k) => ids[k] === id) ?? '?';
      return ofKind(land, 'hit').filter((h) => h.draw).map((h) => `${name(h.sourceId)}>${name(h.targetId)}`).sort();
    };
    expect(run(false)).toEqual(['A>B', 'C>A']);
    expect(run(true)).toEqual(['A>B', 'C>A']);
  });

  it('E3: a cut whose troop dies in its windup lands plain on the repicked fort (no ×2, no hit.draw)', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const wall = devPlaceFort(sim, 1, 'earthen_wall', { p: 2000 - 925, done: true });
    const o = spawn(sim, 1, 'taketaba_bearer', 925);
    const u = rt(sim, s);
    u.draw = { phase: 'spent', tick: sim.state.tick };
    const st = u.attacks[0]!;
    st.targetId = o;
    st.cutSwing = true;
    st.impactTick = sim.state.tick + 2;
    rt(sim, o).hp = 0;
    const ev = stepN(sim, 60);
    const onWall = by(ev, s).hitsBy.filter((h) => h.targetId === wall);
    expect(onWall.length).toBeGreaterThan(1);
    expect(onWall[0]?.draw).toBeUndefined();
    expect(onWall[0]?.damage).toBe(onWall[1]?.damage);
  });

  it('E3b: a cut whose troop dies in its windup lands plain on a repicked troop (no ×2, no hit.draw, no spoil)', () => {
    const sim = lane(variant({ taketaba_bearer: post }));
    const s = spawn(sim, 0, 'foot_samurai', 900);
    const b = spawn(sim, 1, 'taketaba_bearer', 925);
    const d = spawn(sim, 1, 'stirrup_spear', 930);
    const u = rt(sim, s);
    u.draw = { phase: 'spent', tick: sim.state.tick };
    const st = u.attacks[0]!;
    st.targetId = b;
    st.cutSwing = true;
    st.impactTick = sim.state.tick + 2;
    rt(sim, b).hp = 0;
    const ev = stepN(sim, 2);
    const onD = by(ev, s).hitsBy.filter((h) => h.targetId === d);
    expect(onD.length).toBe(1);
    expect(onD[0]?.draw).toBeUndefined();
    expect(onD[0]?.damage).toBe(1890);
    expect(by(ev, d).knocks.some((k) => k.spoiled)).toBe(false);
  });

  it('first-hit research and the cut: the larger multiplier, never the sum (×2 below, ×2.5 above)', () => {
    const ratio = (firstHitBp: number): [number, number] => {
      const sim = lane();
      const s = spawn(sim, 0, 'foot_samurai', 900);
      rt(sim, s).fx = { ...emptyUnitFx(), firstHitBp };
      spawn(sim, 1, 'stirrup_spear', 1000);
      const hits = by(stepN(sim, 120), s).hitsBy;
      expect(hits[0]?.draw).toBe(true);
      return [hits[0]!.damage, hits[1]!.damage];
    };
    const [a1, a2] = ratio(5000);
    expect(a1).toBe(2 * a2);
    const [b1, b2] = ratio(15000);
    expect(2 * b1).toBe(5 * b2);
  });

  it('a spent troop past readyTicks with attack 0\'s windup pending does not sheathe until it lands', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 1960);
    const pre = stepN(sim, 1);
    void pre;
    const u = rt(sim, s);
    u.draw = { phase: 'spent', tick: sim.state.tick - 500 };
    const st = u.attacks[0]!;
    st.impactTick = sim.state.tick + 6;
    st.targetId = -1;
    const during = stepN(sim, 5);
    expect(ofKind(during, 'drawSheathe')).toEqual([]);
    const after = stepN(sim, 40);
    expect(ofKind(after, 'drawSheathe').map((e) => e.id)).toEqual([s]);
  });
});

describe('push 32\'s review: rule 7 for non-fresh cuts, and A9a\'s wait only when fresh', () => {
  const seeded = (seed: number, c: CompiledContent = C): Sim => arena({ seed, content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });

  it('FIX 2: two ready samurai that cut each other without a fresh engagement: exactly one cut lands, by A9a\'s coin', () => {
    const winners: string[] = [];
    for (let seed = 1; seed <= 12; seed += 1) {
      for (const swap of [false, true]) {
        const sim = seeded(seed, variant({ foot_samurai: still }));
        const ids: Record<string, number> = {};
        const order: [string, 0 | 1, number][] = [['A', 0, 900], ['B', 1, 930]];
        for (const [k, side, x] of swap ? [...order].reverse() : order) ids[k] = spawn(sim, side, 'foot_samurai', x);
        // both sheathe in reach of each other (engaged on every tick), so both cuts start on one tick, not fresh
        for (const k of ['A', 'B']) rt(sim, ids[k]!).draw = { phase: 'sheathing', tick: sim.state.tick };
        const ev = stepN(sim, 30);
        const starts = ofKind(ev, 'attackStarted').filter((e) => e.draw);
        expect(starts.length, `seed ${seed}`).toBe(2);
        expect(starts[0]!.tick).toBe(starts[1]!.tick);
        expect(starts.map((e) => e.windupTicks).sort()).toEqual([2, 5]);
        const cuts = ofKind(ev, 'hit').filter((h) => h.draw);
        expect(cuts.length, `seed ${seed} swap ${swap}`).toBe(1);
        const name = Object.keys(ids).find((k) => ids[k] === cuts[0]!.sourceId)!;
        winners.push(`${name}${ids[name]! < ids[name === 'A' ? 'B' : 'A']! ? '<' : '>'}`);
      }
    }
    // the coin, not the unit order, picks: both cards and both id orders win somewhere
    expect(new Set(winners.map((w) => w[0]))).toEqual(new Set(['A', 'B']));
    expect(new Set(winners.map((w) => w[1]))).toEqual(new Set(['<', '>']));
  });

  it('a non-fresh cut is never kept apart from a plain swing on it: a spent samurai walks up to a sheathing one', () => {
    let close = 0;
    for (let seed = 1; seed <= 6; seed += 1) {
      for (let k = 1; k <= 6; k += 1) {
        const sim = seeded(seed);
        const a = spawn(sim, 0, 'foot_samurai', 860);
        const b = spawn(sim, 1, 'foot_samurai', 930);
        rt(sim, a).draw = { phase: 'spent', tick: sim.state.tick };
        // b's sheathe ends k ticks after a's plain swing starts, so its cut is not fresh and a's blow is pending on it
        rt(sim, b).draw = { phase: 'sheathing', tick: sim.state.tick + k };
        const ev = stepN(sim, 40);
        const plain = by(ev, a).starts[0]!;
        const cut = by(ev, b).starts.find((e) => e.draw)!;
        expect(plain.draw).toBeUndefined();
        expect(cut.tick, `seed ${seed} k ${k}`).toBeGreaterThan(plain.tick);
        expect(cut.windupTicks, `seed ${seed} k ${k}`).toBe(2);
        if (Math.abs(cut.tick + 2 - (plain.tick + plain.windupTicks)) < 3) close += 1;
      }
    }
    // the cases where keep-apart would have moved the cut (the impacts within 3 ticks) are among them
    expect(close).toBeGreaterThan(5);
  });

  it('dephaseMoves: a plain fresh swing on a non-fresh cut adapts alone; the cut never moves for a plain swing', () => {
    for (let tick = 0; tick < 64; tick += 1) {
      for (const salt of [0, 1, 0x9e3779b1]) {
        // 1's fresh plain swing and 2's non-fresh cut start on one tick, on each other, landing together
        const fresh: FreshSwing[] = [
          { id: 1, d: 0, impact: tick + 10, target: 2 },
          { id: 2, d: 0, impact: tick + 10, target: 1, cutOnly: true },
        ];
        const pending = (id: number) => (id === 1 ? { target: 2, impact: tick + 10 } : { target: 1, impact: tick + 10, cut: true });
        const moves = dephaseMoves(fresh, pending, tick, 3, salt);
        expect(moves.has(2), `tick ${tick} salt ${salt}`).toBe(false);
        expect(moves.get(1)).toBe(3);
        // and alone: a non-fresh cut against a plain pending swing stays put
        expect(dephaseMoves([fresh[1]!], (id) => (id === 1 ? { target: 2, impact: tick + 10 } : null), tick, 3, salt).size).toBe(0);
      }
    }
  });

  it('FIX 3: a non-fresh cut never takes A9a\'s wait, and the same samurai walking in fresh sometimes does', () => {
    const nonFresh = new Set<number>();
    const freshW = new Set<number>();
    for (let seed = 1; seed <= 12; seed += 1) {
      const sim = seeded(seed, variant({ foot_samurai: still, taketaba_bearer: post }));
      const s = spawn(sim, 0, 'foot_samurai', 900);
      spawn(sim, 1, 'taketaba_bearer', 925);
      rt(sim, s).draw = { phase: 'sheathing', tick: sim.state.tick };
      nonFresh.add(by(stepN(sim, 30), s).starts[0]!.windupTicks);
      const sim2 = seeded(seed, variant({ taketaba_bearer: post }));
      const s2 = spawn(sim2, 0, 'foot_samurai', 860);
      spawn(sim2, 1, 'taketaba_bearer', 960);
      freshW.add(by(stepN(sim2, 120), s2).starts[0]!.windupTicks);
    }
    expect([...nonFresh]).toEqual([2]);
    expect([...freshW].sort()).toEqual([2, 5]);
  });
});

describe('rule 2a: spread the cuts (the orchestrator\'s ruling on push 34\'s review)', () => {
  /** Fills a Momentum troop's run-up, so its next swing is a charge swing. */
  const charged = (sim: Sim, id: number): void => {
    const u = rt(sim, id);
    const m = simCtx(sim).rules.unitList[u.ci]?.sig?.momentum;
    if (m && u.runUp !== undefined) u.runUp = m.runUp;
  };

  it('three charging Heavies in one rank against three samurai: each samurai cuts a different one, all three spoiled', () => {
    for (const spearsFirst of [false, true]) {
      const sim = lane(variant({ foot_samurai: still }));
      const ids: number[] = [];
      const spears: number[] = [];
      const add = (): void => {
        for (let i = 0; i < 3; i += 1) ids.push(spawn(sim, 0, 'foot_samurai', 900));
      };
      if (!spearsFirst) add();
      for (let i = 0; i < 3; i += 1) spears.push(spawn(sim, 1, 'stirrup_spear', 1060));
      for (const id of spears) charged(sim, id);
      if (spearsFirst) add();
      const ev = stepN(sim, 120);
      const cuts = ofKind(ev, 'attackStarted').filter((e) => e.draw);
      expect(cuts.map((e) => e.id).sort()).toEqual([...ids].sort());
      expect(new Set(cuts.map((e) => e.targetId))).toEqual(new Set(spears));
      const chargeSwings = ofKind(ev, 'attackStarted').filter((e) => e.charge && spears.includes(e.id));
      expect(chargeSwings.length).toBe(3);
      for (const sp of spears) expect(by(ev, sp).knocks.some((k) => k.spoiled), `spear ${sp}`).toBe(true);
    }
  });

  it('one troop alone in reach of three samurai takes all three cuts (the cut never waits)', () => {
    const sim = lane(variant({ foot_samurai: still, taketaba_bearer: post }));
    const ids = [0, 1, 2].map(() => spawn(sim, 0, 'foot_samurai', 900));
    const t = spawn(sim, 1, 'taketaba_bearer', 925);
    const cuts = ofKind(stepN(sim, 30), 'attackStarted').filter((e) => e.draw);
    expect(cuts.map((e) => e.id).sort()).toEqual([...ids].sort());
    expect(cuts.every((e) => e.targetId === t)).toBe(true);
  });

  it('two troops and three samurai: by id, the first two take one each and the third falls back to its A2.7 target', () => {
    for (const troopsFirst of [false, true]) {
      const sim = lane(variant({ foot_samurai: still, taketaba_bearer: post }));
      let ids: number[] = [];
      const sam = (): void => {
        ids = [0, 1, 2].map(() => spawn(sim, 0, 'foot_samurai', 900));
      };
      if (!troopsFirst) sam();
      const ts = [0, 1].map(() => spawn(sim, 1, 'taketaba_bearer', 925));
      if (troopsFirst) sam();
      const cuts = ofKind(stepN(sim, 30), 'attackStarted').filter((e) => e.draw);
      const of = (id: number): number => cuts.find((e) => e.id === id)!.targetId;
      const [lo, hi] = [Math.min(...ts), Math.max(...ts)];
      // equal class and distance: the lower id first
      expect(of(ids[0]!)).toBe(lo);
      expect(of(ids[1]!)).toBe(hi);
      // both have a cut pending: A2.7's own pick (equal distance, the lower id)
      expect(of(ids[2]!)).toBe(lo);
    }
  });

  it('a caught cut frees its target; a pending cut on it steers the next samurai away', () => {
    const sim = lane(variant({ foot_samurai: still, taketaba_bearer: post }));
    const a = spawn(sim, 0, 'foot_samurai', 900);
    const b = spawn(sim, 0, 'foot_samurai', 900);
    const near = spawn(sim, 1, 'taketaba_bearer', 920);
    const far = spawn(sim, 1, 'taketaba_bearer', 930);
    const ctx = simCtx(sim);
    const sa = rt(sim, a).attacks[0]!;
    sa.targetId = near;
    sa.cutSwing = true;
    sa.impactTick = ctx.tick + 2;
    const ub = rt(sim, b);
    const r = unitRules(ctx, ub);
    const st = ub.attacks[0]!;
    st.targetId = near;
    cutTarget(ctx, ub, r, r.attacks[0]!, st);
    expect(st.targetId).toBe(far);
    // caught (rule 4 clears `cutSwing`): the nearer troop is free again
    sa.cutSwing = false;
    st.targetId = near;
    cutTarget(ctx, ub, r, r.attacks[0]!, st);
    expect(st.targetId).toBe(near);
  });
});

describe('the hash covers the cut', () => {
  it('a pending cut and the phase change the state hash', () => {
    const sim = lane();
    const s = spawn(sim, 0, 'foot_samurai', 400);
    const s0 = simCtx(sim).s;
    const h0 = hashState(s0);
    rt(sim, s).attacks[0]!.cutSwing = true;
    expect(hashState(s0)).not.toBe(h0);
    rt(sim, s).attacks[0]!.cutSwing = false;
    expect(hashState(s0)).toBe(h0);
    rt(sim, s).draw = { phase: 'sheathing', tick: 0 };
    expect(hashState(s0)).not.toBe(h0);
  });
});

describe('the kind\'s golden: a recorded match on a frozen fixture copy (golden/sig3c-first-cut.json)', () => {
  /** The shared fixture copy (`tests/fixtures/firstCut.ts`): the First Cut on the Bonker, a 1.5 s freeze on the Footman. */
  const F = compileForSim(rawFirstCut);
  const play = (c: CompiledContent, seed: number, format: FormatId = 'short') => {
    const cfg = matchConfig({ seed, format, content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true, label: 'AI Golden' })] });
    // stuns that land on a ready troop (its draw phase was ready after the tick before)
    let ready = new Set<number>();
    let stunOnReady = 0;
    const onTick = (sim: Sim, ev: readonly SimEvent[]): void => {
      for (const e of ofKind(ev, 'statusApplied')) if (e.kind === 'stun' && ready.has(e.id)) stunOnReady += 1;
      ready = new Set(simCtx(sim).s.units.filter((u) => u.draw?.phase === 'ready').map((u) => u.id));
    };
    const r = runMatch(cfg, [scriptedPlayer(c, 0, seed, STRATEGIES.balanced!), scriptedPlayer(c, 1, seed + 1, STRATEGIES.rush!)], { maxTicks: 30000, keepEvents: true, onTick });
    return { ...r, stunOnReady };
  };
  const count = (events: readonly SimEvent[]) => ({
    cuts: ofKind(events, 'hit').filter((h) => h.draw).length,
    spoiled: ofKind(events, 'knockback').filter((k) => k.spoiled).length,
    caught: ofKind(events, 'drawCaught').length,
    sheathes: ofKind(events, 'drawSheathe').length,
    ready: ofKind(events, 'drawReady').length,
  });

  it('plays cuts, spoils, catches, stuns on ready troops and sheathes, and replays the recorded file', async () => {
    const { sim, events, stunOnReady } = play(F, 1915);
    expect(sim.state.outcome).not.toBeNull();
    const n = { ...count(events), stunOnReady };
    for (const [k, v] of Object.entries(n)) expect(v, k).toBeGreaterThan(0);
    const doc = buildReplay(sim);
    if (env.UPDATE_GOLDEN === '1') await writeGoldenFile(doc);
    const recorded = GOLDEN_FILE ?? doc;
    // the recorded file re-simulates to its own hashes, and today's match is that match
    expect(verifyReplay(recorded, F).ok).toBe(true);
    // a minor SIM_VERSION bump that keeps every hash (10.1.0, the 7.4.0 precedent) leaves the file as recorded
    expect({ ...doc, simVersion: recorded.simVersion }).toEqual(recorded);
    expect({ tick: sim.state.tick, hash: sim.state.hashes[sim.state.hashes.length - 1], winner: sim.state.outcome?.winner, ...n }).toEqual(GOLDEN);
  });

  it('without the drop\'s second pass, two non-fresh cuts on each other: the unit processed first keeps its timing (finding 1)', () => {
    // The fixture copy has no signature active, so rule 7 runs once, in step 8's id order (`cutApart`).
    for (const first of [0, 1] as const) {
      const sim = lane(F);
      const a = spawn(sim, first, 'bonker', 980);
      const b = spawn(sim, first === 0 ? 1 : 0, 'bonker', 1020);
      const ctx = simCtx(sim);
      expect(rulesFor(F).sigActive).toBe(false);
      for (const id of [a, b]) rt(sim, id).lastEngagedTick = ctx.tick;
      const cuts = ofKind(stepN(sim, 3), 'attackStarted').filter((e) => e.draw);
      const of = (id: number) => cuts.find((e) => e.id === id)!;
      expect(cuts.length).toBe(2);
      expect(of(a).tick).toBe(of(b).tick);
      // the lower id (processed first) keeps the draw's windup; the other adapts by A9a's wait
      expect(of(a).windupTicks).toBe(rulesFor(F).unitList[rt(sim, a).ci]!.draw!.drawTicks);
      expect(Math.abs(of(b).windupTicks - of(a).windupTicks)).toBeGreaterThanOrEqual(ctx.econ.dephaseTicks);
    }
  });

  it('without the second pass, a non-fresh cut is never kept apart from a plain swing on it (the guard in `cutApart`)', () => {
    let close = 0;
    for (let k = -8; k <= 4; k += 1) {
      const sim = lane(F);
      const a = spawn(sim, 0, 'bonker', 980);
      const b = spawn(sim, 1, 'bonker', 1020);
      rt(sim, a).draw = { phase: 'spent', tick: sim.state.tick };
      // b's sheathe (8 ticks) ends k ticks after a's plain swing would land; b stays engaged, so its cut is not fresh
      rt(sim, b).draw = { phase: 'sheathing', tick: sim.state.tick + k };
      const ev: SimEvent[] = [];
      for (let i = 0; i < 40; i += 1) {
        rt(sim, b).lastEngagedTick = sim.state.tick;
        ev.push(...stepN(sim, 1));
      }
      const plain = by(ev, a).starts[0]!;
      const cut = by(ev, b).starts.find((e) => e.draw)!;
      expect(plain.draw).toBeUndefined();
      expect(cut.windupTicks, `k ${k}`).toBe(rulesFor(F).unitList[rt(sim, b).ci]!.draw!.drawTicks);
      const landed = plain.tick + plain.windupTicks;
      if (cut.tick < landed && Math.abs(cut.tick + cut.windupTicks - landed) < simCtx(sim).econ.dephaseTicks) close += 1;
    }
    // the cases where keep-apart would have moved the cut (a's blow pending, the impacts within the wait) are among them
    expect(close).toBeGreaterThan(1);
  });

  it('the same match without the cut plays none of it (the kind is the only change)', () => {
    const { events } = play(compileForSim(rawFirstCutStunOnly), 1915);
    expect(count(events)).toEqual({ cuts: 0, spoiled: 0, caught: 0, sheathes: 0, ready: 0 });
  });

  it('a whole Samurai match plays the cut on the Samurai build too, and replays', () => {
    const { sim, events } = play(C, 1915, 'w1.shogun' as FormatId);
    expect(sim.state.outcome).not.toBeNull();
    expect(count(events).cuts).toBeGreaterThan(0);
    expect(verifyReplay(buildReplay(sim), C).ok).toBe(true);
  });
});

/** The recorded replay (re-record with UPDATE_GOLDEN=1 after an intended rule change). */
const GOLDEN_FILE = import.meta.glob<ReplayDoc>('./golden/sig3c-first-cut.json', { eager: true, import: 'default' })['./golden/sig3c-first-cut.json'];
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

/** Writes the kind's golden replay (Node only; the module name is computed so src needs no Node types, as golden.test.ts). */
async function writeGoldenFile(doc: ReplayDoc): Promise<void> {
  const fs = (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as { writeFileSync(path: string, data: string): void };
  fs.writeFileSync(new URL('./golden/sig3c-first-cut.json', import.meta.url).pathname, `${JSON.stringify(doc)}\n`);
}

/** Recorded on push 32 (2026-12-27; the cut without A9a's fresh test, cut against cut, the repick), a short match that ends level at the time limit; a rule change moves it on purpose. */
const GOLDEN = { tick: 7200, hash: 2762120447, winner: null, cuts: 19, spoiled: 8, caught: 6, sheathes: 12, ready: 12, stunOnReady: 14 };
