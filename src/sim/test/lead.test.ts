/**
 * Lead a troop (queue item 28 prototype; `docs/design-history/item28-unit-control.md` 6.1-6.7): the commands and
 * their rejections, the ring, walking, the exclusions, Strike, and determinism. On the frozen fixture.
 */
import { describe, expect, it } from 'vitest';
import type { Command, LeadTuning, SimEvent } from '@/contracts';
import { LEAD_TUNING } from '@/content/lead';
import { createSim } from '../createSim';
import { makeImpact, unitDamage } from '../damage';
import { devPlaceFort, devSpawn, simCtx, stepN } from '../debug';
import { buildReplay, verifyReplay } from '../replay';
import { powerFront } from '../systems/powers';
import { L, arena, matchConfig, ofKind, pLu, Stamper, stun, unitOf } from './helpers';
import { LEGION, phase, still } from './legionHelpers';
import { rt, sigFixture } from './sigHelpers';

const TUNING: LeadTuning = { ...LEAD_TUNING };
const leadArena = () => arena({ lead: TUNING });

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
