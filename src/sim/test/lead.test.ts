/**
 * Lead a troop (queue item 28 prototype; `docs/design-history/item28-unit-control.md` 6.1-6.7): the commands and
 * their rejections, the ring, walking, the exclusions, Strike, and determinism. On the frozen fixture.
 */
import { describe, expect, it } from 'vitest';
import type { Command, LeadTuning, Sim, SimEvent, UnitDef } from '@/contracts';
import { content as realContent } from '@/content';
import { LEAD_TUNING } from '@/content/lead';
import { createSim } from '../createSim';
import { makeImpact, unitDamage } from '../damage';
import { devPlaceFort, devSpawn, simCtx, stepN } from '../debug';
import { buildReplay, verifyReplay } from '../replay';
import { powerFront } from '../systems/powers';
import { fortPadReason, padContext } from '../systems/forts';
import { FORM_NONE, FORM_WALL } from '../sigRules';
import { L, arena, matchConfig, ofKind, pLu, Stamper, stun, unitOf } from './helpers';
import { LEGION, phase, still } from './legionHelpers';
import { LINKS, rt, sigFixture } from './sigHelpers';

const TUNING: LeadTuning = { ...LEAD_TUNING };
const leadArena = () => arena({ lead: TUNING });
const WALLS = sigFixture({
  units: { bonker: (u: UnitDef): UnitDef => ({ ...u, formation: 'cover', abilities: [{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }] }) },
  links: LINKS,
});
const MOM = sigFixture({
  units: { tuskback: (u: UnitDef): UnitDef => ({ ...u, formation: 'charger', abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }] }) },
  links: LINKS,
});

function rejected(ev: readonly SimEvent[]): string[] {
  return ofKind(ev, 'commandRejected').map((e) => e.reason);
}

describe('lead: the switch', () => {
  it('without MatchConfig.lead every lead command is rejected and no lead block appears', () => {
    const sim = arena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 100 });
    const ev = st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadMove', side: 0, dir: 1 }, { t: 'leadStrike', side: 0 }, { t: 'leadEnd', side: 0 });
    expect(rejected(ev)).toEqual(['leadLocked', 'notLeading', 'notLeading', 'notLeading']);
    expect(simCtx(sim).s.sides[0].lead).toBeUndefined();
    expect(sim.observe(0).me.lead).toBeUndefined();
  });

  it('is inert until used: a match with the tuning but no lead command hashes exactly like one without', () => {
    const run = (lead: boolean) => {
      const sim = createSim(matchConfig({ seed: 7, format: 'short', ...(lead ? { lead: TUNING } : {}) }));
      const st = new Stamper(sim);
      for (let i = 0; i < 1200 && !sim.state.outcome; i += 1) {
        const cmds: Command[] = i % 40 === 1 ? [{ t: 'train', side: 0, slot: 0 }, { t: 'train', side: 1, slot: (i % 3) as 0 | 1 | 2 }] : [];
        st.step(...cmds);
      }
      return { hashes: [...sim.state.hashes], h: sim.hash() };
    };
    const off = run(false);
    const on = run(true);
    expect(on.hashes).toEqual(off.hashes);
    expect(on.h).toBe(off.h);
  });
});

describe('lead: commands and rejections (6.3)', () => {
  it('rejects in order: no unit, not own, cannot, same, ring', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const mine = devSpawn(sim, 0, 'bonker', { p: 100 });
    const theirs = devSpawn(sim, 1, 'bonker', { p: 100 });
    const fort = devPlaceFort(sim, 0, 'palisade', { pad: 0, done: true });
    expect(rejected(st.step({ t: 'lead', side: 0, id: 99999 }))).toEqual(['leadNoUnit']);
    expect(rejected(st.step({ t: 'lead', side: 0, id: theirs.id }))).toEqual(['leadNotOwn']);
    expect(rejected(st.step({ t: 'lead', side: 0, id: fort }))).toEqual(['leadCannot']);
    expect(rejected(st.step({ t: 'lead', side: 0, id: 1.5 }))).toEqual(['badCommand']);
    const ok = st.step({ t: 'lead', side: 0, id: mine.id });
    expect(ofKind(ok, 'leadStarted')).toHaveLength(1);
    expect(rejected(st.step({ t: 'lead', side: 0, id: mine.id }))).toEqual(['leadSame']);
    expect(rejected(st.step({ t: 'leadMove', side: 0, dir: 0 }))).toEqual(['leadSameDir']);
    expect(rejected(st.step({ t: 'leadMove', side: 0, dir: 2 as unknown as 1 }))).toEqual(['badCommand']);
  });

  it('the ring: 15 s while leading, then it ends; a new lead needs 3 s, refilled at half speed', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 100 });
    st.step({ t: 'lead', side: 0, id: u.id });
    const ev = stepN(sim, 320);
    const end = ofKind(ev, 'leadEnded');
    expect(end).toHaveLength(1);
    expect(end[0]?.reason).toBe('ring');
    // Started on tick 1, the ring drains 1 tick per tick: 300 ticks of lead.
    expect(end[0]?.tick).toBe(300);
    // 20 ticks of refill at half speed = 0.5 s on the ring: too little to start.
    expect(rejected(st.step({ t: 'lead', side: 0, id: u.id }))).toEqual(['leadRing']);
    // The ring refills from tick 301: 3 s on it at half speed takes 120 ticks.
    stepN(sim, 90);
    expect(sim.observe(0).me.lead?.ringMs).toBeLessThan(3000);
    stepN(sim, 10);
    expect(rejected(st.step({ t: 'lead', side: 0, id: u.id }))).toEqual([]);
    expect(sim.observe(0).me.lead?.led?.id).toBe(u.id);
  });

  it('switching needs no start minimum and ends the old lead with reason switch', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const a = devSpawn(sim, 0, 'bonker', { p: 100 });
    const b = devSpawn(sim, 0, 'bonker', { p: 60 });
    st.step({ t: 'lead', side: 0, id: a.id });
    stepN(sim, 290);
    const ev = st.step({ t: 'lead', side: 0, id: b.id });
    expect(ofKind(ev, 'leadEnded')[0]?.reason).toBe('switch');
    expect(ofKind(ev, 'leadStarted')[0]).toMatchObject({ id: b.id, prevId: a.id });
  });

  it('rejoin and death end the lead; an armed strike disarms', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 100 });
    st.step({ t: 'lead', side: 0, id: u.id });
    st.step({ t: 'leadStrike', side: 0 });
    expect(sim.observe(0).me.lead?.led?.armed).toBe(true);
    expect(ofKind(st.step({ t: 'leadEnd', side: 0 }), 'leadEnded')[0]?.reason).toBe('rejoin');
    expect(sim.observe(0).me.lead?.led).toBeNull();
    stepN(sim, 120);
    st.step({ t: 'lead', side: 0, id: u.id });
    simCtx(sim).s.units.find((x) => x.id === u.id)!.hp = 0;
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'leadEnded')[0]?.reason).toBe('died');
  });
});

describe('lead: walking (6.1, 6.4)', () => {
  it('forward ignores the stance; back walks at 70% of its pace', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    simCtx(sim).s.sides[0].stance = 'hold';
    const u = devSpawn(sim, 0, 'bonker', { p: 700 });
    st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadMove', side: 0, dir: 1 });
    const p0 = pLu(sim, u.id);
    stepN(sim, 10);
    // Bonker: 4.375 lu per tick, past the Hold flag at 320.
    expect(pLu(sim, u.id) - p0).toBeCloseTo(43.75, 5);
    st.step({ t: 'leadMove', side: 0, dir: -1 });
    const p1 = pLu(sim, u.id);
    stepN(sim, 10);
    // 70%: trunc(4,375 × 0.7) = 3,062 mlu per tick.
    expect(p1 - pLu(sim, u.id)).toBeCloseTo(30.62, 5);
    st.step({ t: 'leadMove', side: 0, dir: 0 });
    const p2 = pLu(sim, u.id);
    stepN(sim, 10);
    expect(pLu(sim, u.id)).toBe(p2);
  });

  it('walks through its own troops, and caps none of them', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    // Three stunned allies in front: an unled troop behind them queues; the led one walks through.
    const wall = [0, 1, 2].map(() => devSpawn(sim, 0, 'bonker', { p: 300 }));
    for (const w of wall) stun(sim, w.id, 400);
    const led = devSpawn(sim, 0, 'bonker', { p: 250 });
    const queued = devSpawn(sim, 0, 'bonker', { p: 250 });
    st.step({ t: 'lead', side: 0, id: led.id }, { t: 'leadMove', side: 0, dir: 1 });
    stepN(sim, 30);
    expect(pLu(sim, led.id)).toBeGreaterThan(300 + 60);
    expect(pLu(sim, queued.id)).toBeLessThanOrEqual(300);
    // Standing still ahead of a walking ally, it caps nobody: the ally walks past it.
    st.step({ t: 'leadMove', side: 0, dir: 0 });
    const ally = devSpawn(sim, 0, 'bonker', { p: pLu(sim, led.id) - 40 });
    stepN(sim, 30);
    expect(pLu(sim, ally.id)).toBeGreaterThan(pLu(sim, led.id) + 50);
  });

  it('backing starts no attack; a press on the pad spoils a windup under way', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 500 });
    const foe = devSpawn(sim, 1, 'bonker', { p: 2000 - 530 });
    stun(sim, foe.id, 400);
    st.step({ t: 'lead', side: 0, id: u.id });
    // Wait for a windup to start, then press back.
    let started = false;
    for (let i = 0; i < 60 && !started; i += 1) started = ofKind(stepN(sim, 1), 'attackStarted').some((e) => e.id === u.id);
    expect(started).toBe(true);
    expect(simCtx(sim).s.units.find((x) => x.id === u.id)!.attacks[0]!.impactTick).toBeGreaterThan(0);
    st.step({ t: 'leadMove', side: 0, dir: -1 });
    expect(simCtx(sim).s.units.find((x) => x.id === u.id)!.attacks[0]!.impactTick).toBe(0);
    const ev = stepN(sim, 60);
    expect(ofKind(ev, 'attackStarted').filter((e) => e.id === u.id)).toHaveLength(0);
    expect(ofKind(ev, 'hit').filter((e) => e.sourceId === u.id)).toHaveLength(0);
  });

  it('is never the power front F', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const back = devSpawn(sim, 0, 'bonker', { p: 300 });
    const front = devSpawn(sim, 0, 'bonker', { p: 600 });
    stun(sim, back.id, 400);
    stun(sim, front.id, 400);
    const ctx = simCtx(sim);
    expect(powerFront(ctx, 0)).toBe(600_000);
    st.step({ t: 'lead', side: 0, id: front.id });
    expect(powerFront(ctx, 0)).toBe(300_000);
    expect(unitOf(sim, front.id)).toBeDefined();
  });
});

describe('lead: Strike (6.1)', () => {
  /** A led Bonker beside a stunned, sturdy enemy dummy; returns the damages of the led troop's hits in order. */
  function strikeRun(strikeAtHit: number) {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 500 });
    const foe = devSpawn(sim, 1, 'bonker', { p: 2000 - 525 });
    const ctx = simCtx(sim);
    ctx.s.units.find((x) => x.id === foe.id)!.hp = 1_000_000;
    stun(sim, foe.id, 2000);
    st.step({ t: 'lead', side: 0, id: u.id });
    const hits: number[] = [];
    const strikes: SimEvent[] = [];
    for (let i = 0; i < 200 && hits.length < 4; i += 1) {
      const cmds: Command[] = hits.length === strikeAtHit && strikes.length === 0 ? [{ t: 'leadStrike', side: 0 }] : [];
      const ev = st.step(...cmds);
      for (const e of ev) {
        if (e.e === 'strikeArmed') strikes.push(e);
        if (e.e === 'hit' && e.sourceId === u.id) hits.push(e.damage);
      }
    }
    return { sim, st, hits, u };
  }

  it('the next swing at a troop deals ×1.5 and only that one; then it reloads for 6 s', () => {
    const plain = strikeRun(-1).hits;
    const { hits, sim, st } = strikeRun(1);
    expect(hits[0]).toBe(plain[0]);
    expect(hits[2]).toBe(plain[2]);
    expect(hits[1]).toBe(Math.trunc(((plain[1] as number) * 15000) / 10000));
    expect(rejected(st.step({ t: 'leadStrike', side: 0 }))).toEqual(['strikeReloading']);
    const obs = sim.observe(0).me.lead;
    expect(obs?.strikeInMs).toBeGreaterThan(0);
    expect(obs?.strikeInMs).toBeLessThanOrEqual(6000);
  });

  it('staggers its target: a strike that lands during the target\'s windup spoils it', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 500 });
    const foe = devSpawn(sim, 1, 'bonker', { p: 2000 - 525 });
    simCtx(sim).s.units.find((x) => x.id === foe.id)!.hp = 1_000_000;
    simCtx(sim).s.units.find((x) => x.id === u.id)!.hp = 1_000_000;
    const ev = [...st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadStrike', side: 0 }), ...stepN(sim, 80)];
    const struck = ofKind(ev, 'struck');
    expect(struck).toHaveLength(1);
    expect(struck[0]?.targetId).toBe(foe.id);
    expect(ofKind(ev, 'attackStarted').filter((e) => e.id === u.id && e.strike)).toHaveLength(1);
    // The strike's stagger is a shove's knock on the target (spoiled when it caught a windup).
    expect(ofKind(ev, 'knockback').some((e) => e.id === foe.id)).toBe(true);
  });

  it('waits while the target is the base', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 1982 });
    simCtx(sim).s.sides[1].lastStand = 'used';
    st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadStrike', side: 0 });
    const ev = stepN(sim, 80);
    expect(ofKind(ev, 'hit').filter((e) => e.sourceId === u.id).length).toBe(0);
    expect(ofKind(ev, 'attackStarted').filter((e) => e.id === u.id).length).toBeGreaterThan(1);
    expect(ofKind(ev, 'attackStarted').some((e) => e.strike)).toBe(false);
    expect(sim.observe(0).me.lead?.led?.armed).toBe(true);
  });
});

describe('lead: the larger multiplier, Brace and the testudo (6.1, 6.5)', () => {
  /** The damage a 1,000-centi primary hit with these bonuses would do to `card` (type mods aside: blunt on a fixture troop). */
  function dmg(card: string, o: { bonusBp?: number; strikeBp?: number }): number {
    const sim = leadArena();
    const t = devSpawn(sim, 1, card, { p: 500 });
    const ctx = simCtx(sim);
    const imp = makeImpact(0, 9999, 'bonker');
    imp.dmg = 1000;
    imp.targetId = t.id;
    if (o.bonusBp !== undefined) imp.bonusBp = o.bonusBp;
    if (o.strikeBp !== undefined) imp.strikeBp = o.strikeBp;
    return unitDamage(ctx, imp, rt(sim, t.id), true).dmg;
  }

  it('a strike on a charge or first hit uses the larger multiplier, never both', () => {
    const base = dmg('bonker', {});
    expect(dmg('bonker', { strikeBp: 15000 })).toBe(Math.trunc((base * 15000) / 10000));
    expect(dmg('bonker', { bonusBp: 20000, strikeBp: 15000 })).toBe(dmg('bonker', { bonusBp: 20000 }));
    expect(dmg('bonker', { bonusBp: 12000, strikeBp: 15000 })).toBe(dmg('bonker', { strikeBp: 15000 }));
  });

  it('Brace ignores a charge but not a strike', () => {
    const base = dmg('pikeman', {});
    expect(dmg('pikeman', { bonusBp: 20000 })).toBe(base);
    expect(dmg('pikeman', { bonusBp: 20000, strikeBp: 15000 })).toBe(dmg('pikeman', { strikeBp: 15000 }));
    expect(dmg('pikeman', { strikeBp: 15000 })).toBeGreaterThan(base);
  });

  it('a led legionary opens its shell at once and does not close it while led', () => {
    const sim = arena({ content: sigFixture({ add: [still(LEGION)], units: { training_dummy: still } }), lead: TUNING });
    const st = new Stamper(sim);
    const a = devSpawn(sim, 0, 'legion', { p: 320 }).id;
    const b = devSpawn(sim, 0, 'legion', { p: 300 }).id;
    devSpawn(sim, 1, 'longbowman', { p: L - 520 });
    stepN(sim, 12);
    expect(phase(sim, a)).toBe('closed');
    st.step({ t: 'lead', side: 0, id: a });
    expect(phase(sim, a)).toBe('open');
    stepN(sim, 60);
    expect(phase(sim, a)).toBe('open');
    // Alone in its group now, the other one opens too (a shell needs two).
    expect(phase(sim, b)).not.toBe('closed');
  });
});

describe('lead: determinism', () => {
  it('a match with leads replays to the same hashes', () => {
    const sim = createSim(matchConfig({ seed: 11, format: 'short', lead: TUNING }));
    const st = new Stamper(sim);
    let i = 0;
    while (!sim.state.outcome && i < 40000) {
      const cmds: Command[] = [];
      if (i % 30 === 1) cmds.push({ t: 'train', side: 0, slot: (i % 2) as 0 | 1 }, { t: 'train', side: 1, slot: (i % 3) as 0 | 1 | 2 });
      const mine = sim.state.units.filter((u) => u.side === 0 && !u.air && !u.fort);
      if (i % 200 === 50 && mine.length > 0) cmds.push({ t: 'lead', side: 0, id: (mine[0] as { id: number }).id }, { t: 'leadMove', side: 0, dir: 1 });
      if (i % 200 === 90) cmds.push({ t: 'leadStrike', side: 0 });
      if (i % 200 === 120) cmds.push({ t: 'leadMove', side: 0, dir: -1 });
      if (i % 200 === 160) cmds.push({ t: 'leadEnd', side: 0 });
      st.step(...cmds);
      i += 1;
    }
    expect(sim.state.outcome).not.toBeNull();
    const r = buildReplay(sim);
    expect(r.lead).toEqual(TUNING);
    expect(r.commands.some((c) => c.t === 'lead')).toBe(true);
    expect(verifyReplay(r, sim.config.content).ok).toBe(true);
    expect(simCtx(sim).s.sides[0].lead).toBeDefined();
  });
});

describe('lead: a struck splash shot (review FIX 1, real content)', () => {
  it("a led atlatl_thrower's strike hits its primary ×1.5 and staggers it; one `struck`; the splash gets nothing extra", () => {
    const run = (strike: boolean) => {
      const sim = arena({ content: realContent, lead: TUNING });
      const st = new Stamper(sim);
      const u = devSpawn(sim, 0, 'atlatl_thrower', { p: 500 });
      const primary = devSpawn(sim, 1, 'tuskback', { p: L - 620 });
      const other = devSpawn(sim, 1, 'bonker', { p: L - 640 });
      for (const id of [u.id, primary.id, other.id]) rt(sim, id).hp = 1_000_000;
      const ev = [...st.step({ t: 'lead', side: 0, id: u.id }, ...(strike ? [{ t: 'leadStrike', side: 0 } as const] : [])), ...stepN(sim, 60)];
      const first = (id: number) => ofKind(ev, 'hit').find((h) => h.sourceId === u.id && h.targetId === id)?.damage ?? 0;
      return { ev, p: first(primary.id), o: first(other.id), primary: primary.id };
    };
    const plain = run(false);
    const struck = run(true);
    expect(plain.p).toBeGreaterThan(0);
    expect(struck.p).toBe(Math.trunc((plain.p * 15000) / 10000));
    expect(struck.o).toBe(plain.o);
    expect(ofKind(struck.ev, 'struck')).toEqual([expect.objectContaining({ targetId: struck.primary })]);
    expect(ofKind(struck.ev, 'knockback').some((k) => k.id === struck.primary)).toBe(true);
    expect(ofKind(plain.ev, 'struck')).toHaveLength(0);
  });
});

describe('lead: design rules of 6.16 (review FIX 2)', () => {
  it('(a) a led front-rank troop walked ahead is never the melee front: a ranked shooter keeps its place behind the unled front', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const front = devSpawn(sim, 0, 'tuskback', { p: 400 });
    stun(sim, front.id, 2000);
    const led = devSpawn(sim, 0, 'tuskback', { p: 420 });
    const peb = devSpawn(sim, 0, 'pebbler', { p: 100 });
    st.step({ t: 'lead', side: 0, id: led.id }, { t: 'leadMove', side: 0, dir: 1 });
    // inside the 15 s ring (at its end the troop rejoins and becomes the front again)
    stepN(sim, 250);
    expect(sim.observe(0).me.lead?.led?.id).toBe(led.id);
    expect(pLu(sim, led.id)).toBeGreaterThan(1000);
    // the fixture's Pebbler keeps 42.5-57.5 lu behind its melee front (movement.test.ts)
    const gap = 400 - pLu(sim, peb.id);
    expect(gap).toBeGreaterThanOrEqual(42);
    expect(gap).toBeLessThanOrEqual(58);
  });

  it('(b) the Field-pad front ignores a led troop: the second frontmost led reads as if it were not there', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const ctx = simCtx(sim);
    devSpawn(sim, 0, 'bonker', { p: 1000 });
    const b = devSpawn(sim, 0, 'bonker', { p: 800 });
    devSpawn(sim, 0, 'bonker', { p: 300 });
    for (const u of ctx.s.units) stun(sim, u.id, 400);
    const fr = { pads: 'any', def: { size: 'medium' } } as never;
    const field = (ctx.econ.fort?.pads.pads ?? []).findIndex((p, i) => i >= 3 && p > 0);
    expect(field).toBeGreaterThanOrEqual(3);
    const reason = () => fortPadReason(ctx, field, padContext(ctx, 0, fr, []));
    const unled = reason();
    st.step({ t: 'lead', side: 0, id: b.id });
    const led = reason();
    // the same scene with that troop gone
    const own = padContext(ctx, 0, fr, []);
    const without = fortPadReason(ctx, field, { ...own, own: own.own.filter((x) => x.id !== b.id) });
    expect(led).toBe(without);
    expect(unled).toBeNull();
    expect(led).toBe('fortPadField');
  });

  it('(c) the formation pass skips a led troop: it leaves its wall at once and bridges no link', () => {
    const sim = arena({ content: WALLS, lead: TUNING });
    const st = new Stamper(sim);
    const ids = [300, 270, 240].map((p) => devSpawn(sim, 0, 'bonker', { p }).id);
    stepN(sim, 1);
    for (const id of ids) expect(rt(sim, id).form).toBe(FORM_WALL);
    st.step({ t: 'lead', side: 0, id: ids[1] as number });
    // the led one lost its formation and the wall's bonus; the two others are 60 lu apart (over 48): no link
    for (const id of ids) expect(rt(sim, id).form).toBe(FORM_NONE);
    expect(rt(sim, ids[1] as number).coverBp).not.toBe(3500);
  });

  describe('(d) a strike swing cancelled loses the strike, and the reload stays spent', () => {
    function armed() {
      const sim = leadArena();
      const st = new Stamper(sim);
      const u = devSpawn(sim, 0, 'bonker', { p: 500 });
      const foe = devSpawn(sim, 1, 'bonker', { p: 2000 - 525 });
      rt(sim, foe.id).hp = 1_000_000;
      rt(sim, u.id).hp = 1_000_000;
      stun(sim, foe.id, 2000);
      let ev: readonly SimEvent[] = st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadStrike', side: 0 });
      for (let i = 0; i < 60 && !ofKind(ev, 'attackStarted').some((e) => e.id === u.id && e.strike); i += 1) ev = st.step();
      expect(ofKind(ev, 'attackStarted').some((e) => e.id === u.id && e.strike)).toBe(true);
      return { sim, st, u };
    }
    const after = (sim: Sim) => {
      const ev = stepN(sim, 80);
      expect(ofKind(ev, 'struck')).toHaveLength(0);
      const l = sim.observe(0).me.lead;
      expect(l?.led?.armed ?? false).toBe(false);
      expect(l?.strikeInMs).toBeGreaterThan(0);
    };
    it('by a stun', () => {
      const { sim, u } = armed();
      stun(sim, u.id, 40);
      after(sim);
    });
    it('by a knockback', () => {
      const { sim, u } = armed();
      simCtx(sim).knocks.push({ id: u.id, dp: -20000, drag: false });
      stepN(sim, 1);
      // walk away so no later swing lands before the reload check
      after(sim);
    });
    it('by a press on the pad', () => {
      const { sim, st } = armed();
      st.step({ t: 'leadMove', side: 0, dir: -1 });
      after(sim);
    });
  });

  it('(e) the reload belongs to the side: strike, switch troops, Strike is still reloading', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 500 });
    const other = devSpawn(sim, 0, 'bonker', { p: 300 });
    const foe = devSpawn(sim, 1, 'bonker', { p: 2000 - 525 });
    rt(sim, foe.id).hp = 1_000_000;
    stun(sim, foe.id, 2000);
    let ev: readonly SimEvent[] = st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadStrike', side: 0 });
    for (let i = 0; i < 60 && !ofKind(ev, 'attackStarted').some((e) => e.strike); i += 1) ev = st.step();
    expect(rejected(st.step({ t: 'lead', side: 0, id: other.id }))).toEqual([]);
    expect(rejected(st.step({ t: 'leadStrike', side: 0 }))).toEqual(['strikeReloading']);
  });

  it('(f) the strike waits while the target is a fort', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    devPlaceFort(sim, 1, 'palisade', { pad: 2, done: true });
    // pad 2 is 300 lu out from side 1's gate
    const fortP = L - 300;
    const u = devSpawn(sim, 0, 'bonker', { p: fortP - 40 });
    rt(sim, u.id).hp = 1_000_000;
    st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadStrike', side: 0 });
    const ev = stepN(sim, 120);
    expect(ofKind(ev, 'attackStarted').filter((e) => e.id === u.id).length).toBeGreaterThan(1);
    expect(ofKind(ev, 'attackStarted').some((e) => e.strike)).toBe(false);
    expect(sim.observe(0).me.lead?.led?.armed).toBe(true);
  });

  it('(g) a stunned led troop walking forward does not move', () => {
    const sim = leadArena();
    const st = new Stamper(sim);
    const u = devSpawn(sim, 0, 'bonker', { p: 500 });
    st.step({ t: 'lead', side: 0, id: u.id }, { t: 'leadMove', side: 0, dir: 1 });
    stun(sim, u.id, 40);
    const p0 = pLu(sim, u.id);
    stepN(sim, 20);
    expect(pLu(sim, u.id)).toBe(p0);
  });

  it('(h) a strike on a real charge swing (a Momentum run-up in the full sim) uses the larger multiplier, never both', () => {
    const run = (strike: boolean) => {
      const sim = arena({ content: MOM, lead: TUNING });
      const st = new Stamper(sim);
      simCtx(sim).s.sides[1].stance = 'hold';
      const foe = devSpawn(sim, 1, 'tuskback', { p: 320 });
      rt(sim, foe.id).hp = 1_000_000;
      const t = devSpawn(sim, 0, 'tuskback', { p: 1400 });
      const ev = [...st.step({ t: 'lead', side: 0, id: t.id }, { t: 'leadMove', side: 0, dir: 1 }, ...(strike ? [{ t: 'leadStrike', side: 0 } as const] : [])), ...stepN(sim, 200)];
      const starts = ofKind(ev, 'attackStarted').filter((a) => a.id === t.id);
      const hits = ofKind(ev, 'hit').filter((h) => h.sourceId === t.id).map((h) => h.damage);
      return { starts, hits };
    };
    const plain = run(false);
    const struck = run(true);
    expect(plain.starts[0]?.charge).toBe(true);
    expect(struck.starts[0]?.charge).toBe(true);
    expect(struck.starts[0]?.strike).toBe(true);
    // the charge's ×2 beats the strike's ×1.5: the same first hit, not ×3
    expect(struck.hits[0]).toBe(plain.hits[0]);
    expect(plain.hits[0]).toBe(2 * (plain.hits[1] as number));
  });

  it("(i) Momentum builds from a led troop's forward moves and empties when it backs", () => {
    const sim = arena({ content: MOM, lead: TUNING });
    const st = new Stamper(sim);
    const t = devSpawn(sim, 0, 'tuskback', { p: 100 });
    simCtx(sim).s.sides[0].stance = 'hold';
    st.step({ t: 'lead', side: 0, id: t.id }, { t: 'leadMove', side: 0, dir: 1 });
    stepN(sim, 40);
    expect(rt(sim, t.id).runUp).toBe(120000);
    st.step({ t: 'leadMove', side: 0, dir: -1 });
    stepN(sim, 1);
    expect(rt(sim, t.id).runUp).toBe(0);
  });
});
