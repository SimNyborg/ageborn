/**
 * GATES-3's tools for signatures drop 3 (PLAN-3 6.10) on the drop-3-shaped fixture: the kinds read from the data and
 * switched off, the event counts, "AI off" fully off, and the proof that nothing here moves live or drop-2 play.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, BotController, CompiledContent, Observation, SimEvent } from '../../src/contracts';
import { cardBook } from '../../src/ai/book';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { createSim } from '../../src/sim';
import { rulesFor } from '../../src/sim/rules';
import { familyBreaches, signatureCount, type SigRow, vanguardBreach } from '../../tests/integrity/helpers/signatureRules';
import { HeadlessMatch } from '../lib/driver';
import { sigOffContent, stripSignatures } from '../lib/jobs';
import { loadBots } from '../lib/modules';
import { baselinePlan, sideConfig } from '../lib/plans';
import { clearSig3Fields, drop3OffBook, stripDrop3 } from '../signatures/drop3AiOff';
import { Drop3Tally, drop3Counts, dudShareBp, eventRows, spoiledShareBp, sumDrop3Counts } from '../signatures/drop3Events';
import { DROP3_KINDS, diveShape, drop3Variant, hasKind, isEmpSwitch, isFuse, isHardlight, isPrimed, isPulseStatus, isRangedCharger, isSplashStagger, isTaggedHealer, isVolleyRow, kindCards, kindOff3 } from '../signatures/drop3Kinds';
import { drop3Fixture } from './drop3Fixture';

const fx = drop3Fixture();
const ids = (us: readonly { id: string }[]): string[] => us.map((u) => u.id).sort();

describe('the drop-3 fixture', () => {
  it('passes the integrity rules in each of its ages (Modern 20 over 19 families with the carpet variant)', () => {
    for (const age of ['modern', 'future', 'cosmic'] as AgeId[]) {
      const rows: SigRow[] = Object.values(fx.units)
        .filter((u) => u.age === age && u.hidden !== true && u.group !== 'fort')
        .map((u) => ({ id: u.id, family: u.signature?.family as SigRow['family'], variant: u.signature?.variant }));
      expect(rows.length, age).toBe(20);
      expect(familyBreaches(rows), age).toEqual([]);
      expect(signatureCount(rows), age).toBe(20);
    }
  });

  it('sends a front-line vanguard in every age (the Commando is a raider, so Modern sends the Trench Raider)', () => {
    const v = rulesFor(fx).vanguard;
    expect(v.modern).toBe('trench_raider');
    for (const age of Object.keys(v) as AgeId[]) expect(vanguardBreach(fx.units[v[age] ?? ''] ?? { abilities: [] }), age).toBeNull();
  });
});

describe('drop 3\'s kinds read from the data', () => {
  it('finds each kind on the roster\'s cards', () => {
    expect(ids(Object.values(fx.units).filter(isFuse))).toEqual(['sticky_bomber']);
    expect(ids(kindCards(fx, 'dive'))).toEqual(['dive_bomber', 'star_fighter']);
    expect(diveShape(fx.units.dive_bomber!)).toBe('bomb');
    expect(diveShape(fx.units.star_fighter!)).toBe('strafe');
    expect(ids(Object.values(fx.units).filter(isHardlight))).toEqual(['barrier_trooper']);
    expect(ids(Object.values(fx.units).filter(isEmpSwitch))).toEqual(['emp_saboteur']);
    expect(ids(Object.values(fx.units).filter(isTaggedHealer))).toEqual(['bio_weaver', 'repair_drone']);
    expect(ids(Object.values(fx.units).filter(isPulseStatus))).toEqual(['gravity_sage']);
    expect(ids(Object.values(fx.units).filter(isVolleyRow))).toEqual(['star_mortar']);
    expect(ids(Object.values(fx.units).filter(isSplashStagger))).toEqual(['assault_gun']);
    expect(ids(Object.values(fx.units).filter(isRangedCharger))).toEqual(['hover_tank', 'tankette']);
    expect(ids(Object.values(fx.units).filter(isPrimed))).toEqual(['chrono_titan', 'dive_bomber', 'emp_saboteur', 'gravity_sage', 'star_fighter']);
  });

  it('finds none of drop 3\'s kinds on the live, drop-1 or drop-2 content', () => {
    for (const c of [liveContent, contentFor({ signatures: 1 }), contentFor({ signatures: 2 })]) {
      for (const kind of DROP3_KINDS) expect(kindCards(c, kind).map((u) => u.id), kind).toEqual([]);
    }
  });

  it('switches each kind off on its card only, and keeps the rest of the card', () => {
    for (const kind of DROP3_KINDS) {
      for (const u of kindCards(fx, kind)) {
        const off = kindOff3(u, kind);
        expect(hasKind(off, kind), `${kind} ${u.id}`).toBe(false);
        expect(off.attacks.length).toBe(u.attacks.length);
        expect(off.hp).toBe(u.hp);
      }
    }
    // the switch's EMP keeps its stun; the healer keeps its heal; the Assault Gun keeps its splash
    const emp = kindOff3(fx.units.emp_saboteur!, 'hardlight').abilities.find((a) => a.kind === 'emp');
    expect(emp).toMatchObject({ kind: 'emp', stunMs: 1500 });
    expect(emp && 'hardlightOffMs' in emp).toBe(false);
    expect(kindOff3(fx.units.repair_drone!, 'healTags').abilities.find((a) => a.kind === 'heal')).toMatchObject({ hpPerSec: expect.any(Number) });
    expect(kindOff3(fx.units.assault_gun!, 'splashStagger').attacks[0]?.splashRadius).toBe(fx.units.assault_gun!.attacks[0]?.splashRadius);
  });

  it('builds `<kind>.off.<card>` and `<kind>.off` variants, cached, with their own hash; other ids are not drop 3\'s', () => {
    const v = drop3Variant(fx, 'fuse.off.sticky_bomber') as CompiledContent;
    expect(isFuse(v.units.sticky_bomber!)).toBe(false);
    expect(v.units.tankette).toBe(fx.units.tankette);
    expect(v.hash).toBe(`${fx.hash}~fuse.off.sticky_bomber`);
    expect(drop3Variant(fx, 'fuse.off.sticky_bomber')).toBe(v);
    const all = drop3Variant(fx, 'dive.off') as CompiledContent;
    expect(kindCards(all, 'dive')).toEqual([]);
    expect(all.units.dive_bomber?.signature?.primed).toBeUndefined();
    const sw = drop3Variant(fx, 'hardlight.off.emp_saboteur') as CompiledContent;
    expect(isEmpSwitch(sw.units.emp_saboteur!)).toBe(false);
    expect(isHardlight(sw.units.barrier_trooper!)).toBe(true);
    expect(drop3Variant(fx, 'focus.off.antimatter_rifler')).toBeNull();
    expect(drop3Variant(fx, 'live')).toBeNull();
    expect(() => drop3Variant(fx, 'fuse.off.no_such_card')).toThrow(/no unit/);
  });
});

/** A tick-stamped event (the stream the tally reads). */
const ev = (tick: number, e: Record<string, unknown>): SimEvent => ({ tick, ...e }) as unknown as SimEvent;

describe('drop 3\'s event counts', () => {
  const spawn = (tick: number, id: number, card: string, side = 0): SimEvent => ev(tick, { e: 'unitSpawned', id, side, card, x: 0, summoned: false, level: 1 });
  const hit = (tick: number, sourceId: number, sourceCard: string, targetId: number): SimEvent =>
    ev(tick, { e: 'hit', targetId, sourceId, sourceCard, castId: null, sourceKind: 'unit', damage: 10, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: 0, dmgType: 'blast' });

  it('counts each kind from a scripted stream, ties sourceless events to their cause, and closes cycles', () => {
    const stream: SimEvent[] = [
      spawn(0, 1, 'sticky_bomber'),
      spawn(0, 2, 'assault_gun'),
      spawn(0, 3, 'dive_bomber'),
      spawn(0, 4, 'emp_saboteur'),
      spawn(0, 5, 'gravity_sage'),
      spawn(0, 6, 'tankette'),
      spawn(0, 10, 'holo_decoy', 1),
      spawn(0, 11, 'walker_mech', 1),
      ev(1, { e: 'fuse', id: 11, by: 1, phase: 'stuck', x: 0, blastTick: 41 }),
      ev(41, { e: 'fuse', id: 11, by: 1, phase: 'blast', x: 0, blastTick: 41 }),
      ev(42, { e: 'fuse', id: 11, by: 1, phase: 'dud', x: 0, blastTick: 42 }),
      // a splash stagger: the Assault Gun's hit and the knockback in one tick; a knockback with no such hit is none
      hit(50, 2, 'assault_gun', 11),
      ev(50, { e: 'knockback', id: 11, fromX: 5, toX: 5 }),
      ev(51, { e: 'knockback', id: 11, fromX: 5, toX: 5 }),
      // a dive that lands on the decoy only, and a spoiled one
      ev(60, { e: 'dive', id: 3, phase: 'telegraph', shape: 'bomb', x: 0, halfLu: 50, impactTick: 100 }),
      hit(100, 3, 'dive_bomber', 10),
      ev(100, { e: 'dive', id: 3, phase: 'strike', shape: 'bomb', x: 0, halfLu: 50, impactTick: 100 }),
      ev(160, { e: 'dive', id: 3, phase: 'telegraph', shape: 'bomb', x: 0, halfLu: 50, impactTick: 200 }),
      ev(200, { e: 'dive', id: 3, phase: 'spoiled', shape: 'bomb', x: 0, halfLu: 50, impactTick: 200 }),
      // an EMP pulse that stuns the mech and switches a wall off; a pulse that marks the decoy
      ev(300, { e: 'abilityUsed', id: 4, ability: 'emp', x: 0 }),
      ev(300, { e: 'hardlight', id: 12, on: false, by: 4, untilTick: 360 }),
      ev(300, { e: 'statusApplied', id: 11, kind: 'stun', ms: 1500, frozen: false }),
      ev(360, { e: 'hardlight', id: 12, on: true }),
      ev(400, { e: 'abilityUsed', id: 5, ability: 'timeStop', x: 0 }),
      ev(400, { e: 'statusApplied', id: 10, kind: 'mark', ms: 4000, frozen: false }),
      ev(410, { e: 'statusApplied', id: 10, kind: 'mark', ms: 4000, frozen: false }),
      ev(500, { e: 'charged', id: 6, on: true }),
      ev(520, { e: 'charged', id: 6, on: false }),
      ev(600, { e: 'primed', id: 3, on: true }),
      ev(610, { e: 'primed', id: 3, on: false }),
    ];
    const c = drop3Counts(fx, stream, ['holo_decoy']);
    expect(c).toMatchObject({
      fuseStuck: 1, fuseBlast: 1, fuseDud: 1,
      diveLock: { bomb: 2, strafe: 0 }, diveStrike: { bomb: 1, strafe: 0 }, diveSpoiled: { bomb: 1, strafe: 0 },
      hardlightOff: 1, hardlightOn: 1, empPulses: 1, empStuns: 1, pulses: 1, pulseMarks: 1,
      splashStaggers: 1, charges: { tankette: 1 }, primedOn: 1, primedOff: 1,
    });
    // cycles: two dives (one on the decoy only, one spoiled with no touch), the EMP (a mech), the pulse (the decoy)
    expect(c.cycles).toBe(4);
    expect(c.cyclesOnDecoys).toBe(2);
    expect(dudShareBp(c)).toBe(5000);
    expect(spoiledShareBp(c, 'bomb')).toBe(5000);
    expect(spoiledShareBp(c, 'strafe')).toBeNull();
    // the same stream in two batches gives the same counts
    const t = new Drop3Tally(fx, ['holo_decoy']);
    t.push(stream.slice(0, 13));
    t.push(stream.slice(13));
    expect(t.finish()).toEqual(c);
    const two = sumDrop3Counts([c, c]);
    expect(two.fuseStuck).toBe(2);
    expect(two.charges.tankette).toBe(2);
    const rows = eventRows(two, 2);
    expect(rows.find((r) => r.kind === 'fuse: duds')).toEqual({ kind: 'fuse: duds', total: 2, perMatch: 1 });
    expect(rows.find((r) => r.kind === 'charges: tankette')?.perMatch).toBe(1);
  });

  it('reads a real match on the fixture end to end (the drop-3 rules are not built yet, so their kinds count 0)', async () => {
    const bots = await loadBots();
    const plan = baselinePlan(fx);
    const sim = createSim({
      seed: 7,
      format: 'full',
      content: fx,
      sides: [sideConfig(fx, plan, { level: 7, label: 'AI A', isBot: true }), sideConfig(fx, plan, { level: 7, label: 'AI B', isBot: true })],
    });
    const tally = new Drop3Tally(fx);
    const match = new HeadlessMatch(sim, [
      { side: 0, controller: bots.create(fx, { generalId: 'echo', tier: 7, side: 0, seed: 7, format: 'full' }) },
      { side: 1, controller: bots.create(fx, { generalId: 'echo', tier: 7, side: 1, seed: 7, format: 'full' }) },
    ]);
    match.run({ maxTicks: 1200, onEvents: (e) => tally.push(e) });
    const c = tally.finish();
    expect(c.fuseStuck + c.fuseBlast + c.fuseDud).toBe(0);
    expect(c.diveLock.bomb + c.diveLock.strafe).toBe(0);
    expect(c.hardlightOff + c.primedOn + c.pulses).toBe(0);
  }, 60_000);
});

describe('"AI off" fully off for drop 3', () => {
  it('strips drop 3\'s observation fields and keeps everything else', () => {
    const units = [
      { id: 1, hp: 5, fuse: { tick: 9, by: 2 }, diving: { p: 1, halfLu: 50, impactTick: 9 }, coverOff: true, primed: true, charging: true },
      { id: 2, hp: 6 },
    ] as unknown as Observation['units'];
    const o = { units } as Observation;
    expect(stripDrop3(o).units).toEqual([{ id: 1, hp: 5, charging: true }, { id: 2, hp: 6 }]);
    expect(stripSignatures(stripDrop3(o)).units).toEqual([{ id: 1, hp: 5 }, { id: 2, hp: 6 }]);
    const plain = { units: [{ id: 2, hp: 6 }] } as unknown as Observation;
    expect(stripDrop3(plain)).toBe(plain);
  });

  it('clears every sig3 field of a book by name: flags false, the rest null', () => {
    const book: Record<string, unknown> = { sigActive: true, sig3Active: true, sig3Divers: [1], sig3dive: { a: 1 }, links: {} };
    expect(clearSig3Fields(book)).toEqual(['sig3Active', 'sig3Divers', 'sig3dive']);
    expect(book).toEqual({ sigActive: true, sig3Active: false, sig3Divers: null, sig3dive: null, links: {} });
    // the real book: AI-3's fields are not there yet, so nothing is cleared and drops 1 and 2's off stays as it was
    const off = sigOffContent(fx);
    expect(drop3OffBook(off)).toEqual([]);
    expect(cardBook(off).sigActive).toBe(false);
    expect(cardBook(fx).sigActive).toBe(true);
  });

  it('a bot with AI off decides the same on drop-3 content whether or not the observation carries drop 3\'s fields', async () => {
    const bots = await loadBots();
    const off = sigOffContent(fx);
    drop3OffBook(off);
    const seen = (seed: number, side: 0 | 1): BotController => bots.create(off, { generalId: 'echo', tier: 7, side, seed, format: 'full' });
    let ticks = 0;
    let commands = 0;
    /** Feeds one bot the observation with drop 3's fields (stripped, as AI off does) and its twin the plain one. */
    const twin = (side: 0 | 1): BotController => {
      const a = seen(11, side);
      const b = seen(11, side);
      return {
        snapshotDelayTicks: a.snapshotDelayTicks,
        onTick: (o) => {
          const dressed: Observation = { ...o, units: o.units.map((u, i) => ({ ...u, ...(i % 2 === 0 ? { coverOff: true, primed: true } : { fuse: { tick: 1, by: 0 }, diving: { p: 0, halfLu: 50, impactTick: 1 } }) })) };
          const ca = a.onTick(stripSignatures(stripDrop3(dressed)));
          const cb = b.onTick(stripSignatures(o));
          ticks += 1;
          commands += ca.length;
          expect(ca).toEqual(cb);
          return ca;
        },
      };
    };
    const plan = baselinePlan(fx);
    const sim = createSim({
      seed: 11,
      format: 'full',
      content: fx,
      sides: [sideConfig(fx, plan, { level: 7, label: 'AI A', isBot: true }), sideConfig(fx, plan, { level: 7, label: 'AI B', isBot: true })],
    });
    new HeadlessMatch(sim, [
      { side: 0, controller: twin(0) },
      { side: 1, controller: twin(1) },
    ]).run({ maxTicks: 1500 });
    expect(ticks).toBeGreaterThan(100);
    expect(commands).toBeGreaterThan(0);
  }, 60_000);
});

/**
 * Nothing in GATES-3's paths reaches the sim or the content, so a live and a drop-2 match play as on `origin/main-ipy06f`
 * at 6159b8b (the hashes below were recorded there, before this track's first commit).
 */
describe('live and drop-2 play are unchanged', () => {
  const play = async (c: CompiledContent): Promise<number> => {
    const bots = await loadBots();
    const plan = baselinePlan(c);
    const sim = createSim({
      seed: 3,
      format: 'full',
      content: c,
      sides: [sideConfig(c, plan, { level: 7, label: 'AI A', isBot: true }), sideConfig(c, plan, { level: 7, label: 'AI B', isBot: true })],
    });
    new HeadlessMatch(sim, [
      { side: 0, controller: bots.create(c, { generalId: 'echo', tier: 7, side: 0, seed: 3, format: 'full' }) },
      { side: 1, controller: bots.create(c, { generalId: 'echo', tier: 7, side: 1, seed: 3, format: 'full' }) },
    ]).run({ maxTicks: 3000 });
    return sim.hash();
  };

  it('a live match hashes as on main-ipy06f 6159b8b', async () => {
    expect(await play(liveContent)).toBe(LIVE_HASH);
  }, 60_000);

  it('a drop-2 match hashes as on main-ipy06f 6159b8b', async () => {
    expect(await play(contentFor({ signatures: 2 }))).toBe(DROP2_HASH);
  }, 60_000);
});

const LIVE_HASH = 3785497632;
const DROP2_HASH = 3770537752;
