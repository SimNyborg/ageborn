/**
 * Item 15 phase 4c (`item15-samurai-age.md` 4.10 G2): the First Cut's scenarios. The counter rows `draw_reach` and
 * `cut_shoot` (lane scenarios, with the cut off as a control), the tell scenarios `cut_charge` and `cut_brace`
 * (reported, `firstCut.ts`) and the lane runner's spoiled charge swings. The sim builds the cut inert, so every row
 * reads as not fired (`inert`) for now.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, UnitDef } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { cutTellInfoChecks } from '../exploits';
import { BRACE_SCREEN, braceCounts, cutBrace, cutCharge, tellVerdict } from '../signatures/firstCut';
import { DRAW_REACH_P, DRAW_SCENARIOS, drawKind, lostWhileInert, runLane, runScenario, scenarioKind } from '../signatures/scenarios';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });
const u = (id: string): UnitDef => sh.units[id] as UnitDef;

describe('the First Cut counter kinds (4.10 G2)', () => {
  it('sends the reach troops to draw_reach and the shooters to cut_shoot, from the fields', () => {
    expect(scenarioKind(u('foot_samurai'), u('pike_pair'))).toBe('draw_reach');
    expect(scenarioKind(u('foot_samurai'), u('whistle_archer'))).toBe('cut_shoot');
    expect(scenarioKind(u('foot_samurai'), u('pot_lobber'))).toBe('cut_shoot');
    // the same reach or less: no reach scenario
    expect(drawKind(u('foot_samurai'), u('stirrup_spear'))).toBeNull();
    // a threat without the cut: none
    expect(drawKind(u('pike_pair'), u('whistle_archer'))).toBeNull();
    expect(DRAW_SCENARIOS).toEqual(['draw_reach', 'cut_shoot']);
  });

  it('moves no scenario choice on any content without the age', () => {
    for (const c of [liveContent, contentFor({ signatures: 1 }), contentFor({ signatures: 2 }), contentFor({ signatures: 2, merge15: true })]) {
      const units = Object.values(c.units);
      for (const t of units) for (const x of units) expect(drawKind(t, x), `${t.id} / ${x.id}`).toBeNull();
    }
  });

  it('plays draw_reach 300 lu apart with the cut off beside it, and reads not fired while the cut is inert', () => {
    expect(DRAW_REACH_P).toBe(850);
    const r = runScenario(sh, 'draw_reach', 'foot_samurai', 'pike_pair', 2);
    expect(r.kind).toBe('draw_reach');
    expect(r.fired).toBe(false);
    expect(r.offValue).toBe(r.value);
    expect(r.note).toContain('0 First Cuts');
  });

  it('plays cut_shoot on the front set-up behind a screen without the cut, with the cut off beside it', () => {
    const shoot = runScenario(sh, 'cut_shoot', 'foot_samurai', 'whistle_archer', 2);
    // the plain front kind screens with the age's first Infantry Common, here the Foot Samurai itself
    expect(runScenario(sh, 'front', 'foot_samurai', 'whistle_archer', 2).note).toContain('front of 2 × foot_samurai');
    expect(shoot.note).toContain('front of 2 × pike_pair');
    expect(shoot.fired).toBe(false);
    expect(shoot.offValue).toBe(shoot.value);
  });

  it('fails a First Cut row whose counter lost while no cut fired, and waits on a win', () => {
    expect(lostWhileInert({ kind: 'cut_shoot', pass: false, fired: false })).toBe(true);
    expect(lostWhileInert({ kind: 'draw_reach', pass: false, fired: false })).toBe(true);
    expect(lostWhileInert({ kind: 'draw_reach', pass: true, fired: false })).toBe(false);
    expect(lostWhileInert({ kind: 'cut_shoot', pass: false, fired: true })).toBe(false);
    // other kinds keep drop 2's rule (not fired: not judged)
    expect(lostWhileInert({ kind: 'focus', pass: false, fired: false })).toBe(false);
  });
});

describe('the lane runner counts spoiled charge swings', () => {
  const every1 = (x: UnitDef): UnitDef => ({ ...x, attacks: x.attacks.map((a) => (a.shove ? { ...a, shove: { ...a.shove, every: 1 } } : a)) });
  const c2 = contentFor({ signatures: 2 });
  const shoveEvery1: CompiledContent = { ...c2, hash: `${c2.hash}~shove1`, units: { ...c2.units, hoplite: every1(c2.units['hoplite'] as UnitDef) } };
  const play = (c: CompiledContent, seed: number) =>
    runLane(c, { groups: [[{ card: 'war_chariot', count: 1, p: 250, charged: true }], [{ card: 'hoplite', count: 3, p: 450 }]], hold: [null, 450], seconds: 30, seed });

  it('counts a charge swing a stagger cancels inside its windup', () => {
    // a shove on every swing staggers the chariot's first (charge) swing
    for (const seed of [1, 2, 3]) {
      const r = play(shoveEvery1, seed);
      expect(r.chargeHits, `seed ${seed}`).toBeGreaterThan(0);
      expect(r.chargeSpoiled, `seed ${seed}`).toBe(1);
    }
  });

  it('counts none when the shove comes too late (every third swing)', () => {
    for (const seed of [1, 2, 3]) {
      const r = play(c2, seed);
      expect(r.chargeHits).toBeGreaterThan(0);
      expect(r.chargeSpoiled).toBe(0);
    }
  });
});

describe('the First Cut tell scenarios (4.10 G2, reported)', () => {
  it('judges a tell only when the cut fired with it on and never with it off', () => {
    expect(tellVerdict(0, 0, true)).toBe('inert');
    expect(tellVerdict(3, 1, true)).toBe('invalid');
    expect(tellVerdict(3, 0, true)).toBe('pass');
    expect(tellVerdict(3, 0, false)).toBe('fail');
    expect(tellVerdict(3, 0, null)).toBe('reported');
  });

  it('cut_charge: equal gold, samurai held at the flag, charge swings counted, inert today', () => {
    const r = cutCharge(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect([r.samurai, r.heavy]).toEqual(['foot_samurai', 'stirrup_spear']);
    expect(r.counts.samurai * u('foot_samurai').cost).toBe(r.counts.heavy * u('stirrup_spear').cost);
    expect(r.chargeSwings).toBeGreaterThan(0);
    expect(r.spoiled).toBe(0);
    expect(r.heavyOnBp).toBe(r.heavyOffBp);
    expect(r.verdict).toBe('inert');
    expect(cutCharge(sh, 2)).toEqual(r);
  });

  it('cut_brace: the Brace Anti-heavy at equal gold against the Heavy behind ready samurai, inert today', () => {
    expect(braceCounts(250, 100)).toEqual({ groups: 2, troops: 5, gold: [500, 500] });
    expect(braceCounts(100, 100)).toEqual({ groups: 1, troops: 1, gold: [100, 100] });
    expect(braceCounts(150, 50)).toEqual({ groups: 1, troops: 3, gold: [150, 150] });
    const r = cutBrace(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect([r.samurai, r.heavy, r.brace]).toEqual(['foot_samurai', 'stirrup_spear', 'naginata_sweeper']);
    expect(r.gold[0]).toBe(r.heavyCount * (u('stirrup_spear').cost + BRACE_SCREEN * u('foot_samurai').cost));
    expect(r.gold[1]).toBe(r.gold[0]);
    expect(r.braceOnBp).toBe(r.braceOffBp);
    expect(r.verdict).toBe('inert');
  });

  it('adds both as info rows to a run with a Samurai proxy, and none elsewhere', () => {
    const rows = cutTellInfoChecks(sh, ['draw_hold'], 2);
    expect(rows.map((r) => r.id)).toEqual(['info.shogun.cut_charge', 'info.shogun.cut_brace']);
    expect(rows.every((r) => String(r.value).startsWith('inert'))).toBe(true);
    expect(cutTellInfoChecks(sh, ['flag_ball'], 2)).toEqual([]);
    expect(cutTellInfoChecks(liveContent, ['draw_hold'], 2)).toEqual([]);
    expect(cutCharge(liveContent)).toBeNull();
    expect(cutBrace(liveContent)).toBeNull();
  });
});
