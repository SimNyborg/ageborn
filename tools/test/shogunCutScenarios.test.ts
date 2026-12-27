/**
 * Item 15 phase 4c (`item15-samurai-age.md` 4.10 G2): the First Cut's scenarios. The counter rows `draw_reach` and
 * `cut_shoot` (lane scenarios, with the cut off as a control), the tell scenarios `cut_charge` and `cut_brace`
 * (reported, `firstCut.ts`) and the lane runner's spoiled charge swings. The sim builds the cut inert, so every row
 * reads as not fired (`inert`) for now.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, UnitDef } from '../../src/contracts';
import { duelCounts } from '../../src/content/counters/duel';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { cutBraceRowValue, cutChargeRowValue, cutShoot, cutShootRowValue, cutTellInfoChecks, cutTellRows } from '../exploits';
import {
  BRACE_ATTACK_P,
  BRACE_HOLD_P,
  BRACE_SCREEN,
  braceCounts,
  bpPctText,
  CHARGE_HOLD_P,
  CHARGE_START_P,
  CUT_CHARGE_SPOIL_MIN_BP,
  CUT_TELL_SEEDS,
  cutBrace,
  cutBraceSetup,
  cutCharge,
  cutChargeMet,
  CUT_CHARGE_HEAVY_DROP_MAX_BP,
  cutChargeSetup,
  heldLine,
  LINE_EVERY_MS,
  judgeCutCharge,
  spoiledRunsOf,
  tellVerdict,
  type CutChargeRun,
} from '../signatures/firstCut';
import { contentVariant } from '../signatures/variants';
import { cutShootSetup, DRAW_REACH_P, DRAW_SCENARIOS, drawKind, drawReachSetup, engagement, engages, lostWhileInert, runLane, runScenario, scenarioKind, type LaneSetup } from '../signatures/scenarios';
import { scenarioRowVerdict } from '../signatures/static';
import { expectEngages } from './engage';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });
const u = (id: string): UnitDef => sh.units[id] as UnitDef;
const seeds = (n: number): number[] => Array.from({ length: n }, (_, k) => 1 + k);

describe('the shared engagement pin', () => {
  it('needs the share of the fielded troops to attack and the share of those to open on a target, at the bar', () => {
    const e = { fielded: 4, opened: 3, on: { pike_pair: 2, stirrup_spear: 1 } };
    expect(engages(e, ['pike_pair'], 7500, 6666)).toBe(true);
    expect(engages(e, ['pike_pair'], 7501, 6666)).toBe(false);
    expect(engages(e, ['pike_pair'], 7500, 6667)).toBe(false);
    expect(engages(e, ['pike_pair', 'stirrup_spear'], 7500, 10000)).toBe(true);
    expect(engages({ fielded: 0, opened: 0, on: {} }, ['pike_pair'], 0, 0)).toBe(false);
    expect(engages({ fielded: 4, opened: 0, on: {} }, ['pike_pair'], 0, 0)).toBe(false);
  });

  it('reads the fielded troops and their openings off a run', () => {
    const r = runLane(sh, drawReachSetup(u('foot_samurai'), u('pike_pair'), 1));
    const e = engagement(r, 1, 'foot_samurai');
    expect(e.fielded).toBe(duelCounts(u('foot_samurai').cost, u('pike_pair').cost)[0]);
    expect(e.opened).toBeLessThanOrEqual(e.fielded);
  });
});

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

  it('plays draw_reach 300 lu apart with the cut off beside it, and reads fired now that the sim cuts (SIM-C3)', () => {
    expect(DRAW_REACH_P).toBe(850);
    const r = runScenario(sh, 'draw_reach', 'foot_samurai', 'pike_pair', 2);
    expect(r.kind).toBe('draw_reach');
    expect(r.fired).toBe(true);
    expect(r.note).not.toContain(' 0 First Cuts');
    // every samurai meets the pikes
    expectEngages(seeds(3).map((k) => runLane(sh, drawReachSetup(u('foot_samurai'), u('pike_pair'), k))), { side: 1, attacker: 'foot_samurai', targets: ['pike_pair'], minOnBp: 10000 }, 'draw_reach');
  });

  it('plays cut_shoot on the front set-up behind a screen without the cut, with the cut off beside it', () => {
    const shoot = runScenario(sh, 'cut_shoot', 'foot_samurai', 'whistle_archer', 2);
    // the plain front kind screens with the age's first Infantry Common, here the Foot Samurai itself
    expect(runScenario(sh, 'front', 'foot_samurai', 'whistle_archer', 2).note).toContain('front of 2 × foot_samurai');
    expect(shoot.note).toContain('front of 2 × pike_pair');
    expect(shoot.fired).toBe(true);
    // most samurai swing (12 or 13 of 15 in the inert trace, 11 of 15 in a run since SIM-C3, where cut pikes fall sooner),
    // and a good share of them open on the archers, past the screen
    expectEngages(seeds(3).map((k) => runLane(sh, cutShootSetup(sh, u('foot_samurai'), u('whistle_archer'), k))), { side: 1, attacker: 'foot_samurai', targets: ['whistle_archer'], minOpenedBp: 7000, minOnBp: 4000 }, 'cut_shoot');
  });

  it('gives a G2 row its verdict: a First Cut loss while inert fails, other kinds not fired are not judged', () => {
    expect(scenarioRowVerdict({ kind: 'cut_shoot', pass: false, fired: false }).verdict).toBe('fail');
    expect(scenarioRowVerdict({ kind: 'cut_shoot', pass: false, fired: false }).suffix).toContain('the loss stands');
    expect(scenarioRowVerdict({ kind: 'draw_reach', pass: true, fired: false }).verdict).toBe('skipped');
    expect(scenarioRowVerdict({ kind: 'draw_reach', pass: true, fired: false }).suffix).toContain('never fired');
    expect(scenarioRowVerdict({ kind: 'focus', pass: false, fired: false }).verdict).toBe('skipped');
    expect(scenarioRowVerdict({ kind: 'cut_shoot', pass: true, fired: true })).toEqual({ verdict: 'pass', suffix: '' });
    expect(scenarioRowVerdict({ kind: 'cut_shoot', pass: false, fired: true })).toEqual({ verdict: 'fail', suffix: '' });
    expect(scenarioRowVerdict({ kind: 'front', pass: null })).toEqual({ verdict: 'skipped', suffix: '' });
    expect(scenarioRowVerdict({ kind: 'front', pass: true })).toEqual({ verdict: 'pass', suffix: '' });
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
    // a cut with the kind off is invalid even when none fired with it on
    expect(tellVerdict(0, 1, true)).toBe('invalid');
    expect(tellVerdict(3, 0, true)).toBe('pass');
    expect(tellVerdict(3, 0, false)).toBe('fail');
    expect(tellVerdict(3, 0, null)).toBe('reported');
  });

  it('cut_charge\'s bar: every swing spoiled in 95% of the runs, and the Heavy within 10 points of its score without the cut', () => {
    expect(CUT_CHARGE_SPOIL_MIN_BP).toBe(9500);
    expect(CUT_CHARGE_HEAVY_DROP_MAX_BP).toBe(1000);
    expect(CUT_TELL_SEEDS).toBe(80);
    expect(cutChargeMet(19, 20, 4000, 4000)).toBe(true);
    expect(cutChargeMet(18, 20, 4000, 4000)).toBe(false);
    expect(cutChargeMet(95, 100, 4000, 4000)).toBe(true);
    expect(cutChargeMet(94, 100, 4000, 4000)).toBe(false);
    expect(cutChargeMet(0, 0, 9000, 0)).toBe(false);
    // a charge into held Infantry loses in every age: below 50% is no fail; more than 10 points under the control is
    expect(cutChargeMet(19, 20, 3000, 4000)).toBe(true);
    expect(cutChargeMet(19, 20, 2999, 4000)).toBe(false);
    expect(cutChargeMet(19, 20, 6000, 4000)).toBe(true);
  });

  it('cut_charge\'s runs: a run counts only with every charge swing spoiled, and the share is over runs (push 26 FIX 1)', () => {
    const run = (chargeHits: number, chargeSpoiled: number, scoreBp = 6000, cuts = chargeSpoiled): CutChargeRun => ({ chargeHits, chargeSpoiled, scoreBp, cuts });
    const runs = (full: number, partial: number): CutChargeRun[] => [...Array.from({ length: full }, () => run(3, 3)), ...Array.from({ length: partial }, () => run(3, 2))];
    expect(spoiledRunsOf(runs(19, 1))).toEqual({ runs: 20, spoiledRuns: 19 });
    // 2 of 3 spoiled does not count, nor does a run with no charge swing
    expect(spoiledRunsOf([run(3, 2)])).toEqual({ runs: 1, spoiledRuns: 0 });
    expect(spoiledRunsOf([run(0, 0)])).toEqual({ runs: 1, spoiledRuns: 0 });
    expect(spoiledRunsOf([run(1, 1), run(3, 3)])).toEqual({ runs: 2, spoiledRuns: 2 });
    const off = Array.from({ length: 20 }, () => run(3, 0, 4000, 0));
    const pass = judgeCutCharge(runs(19, 1), off);
    expect([pass.runs, pass.spoiledRuns, pass.spoiledRunsBp, pass.verdict]).toEqual([20, 19, 9500, 'pass']);
    // per swing that is 59 of 60 (9,833 bp), per run 19 of 20: the bar reads runs
    expect([pass.chargeSwings, pass.spoiled, pass.spoiledBp]).toEqual([60, 59, 9833]);
    const fail = judgeCutCharge(runs(18, 2), off);
    expect([fail.spoiledRuns, fail.spoiledRunsBp, fail.verdict]).toEqual([18, 9000, 'fail']);
    // 17 full runs and 3 at 2 of 3 is 57 of 60 swings, 95% per swing, but 85% per run: fails
    const perSwing = judgeCutCharge(runs(17, 3), off);
    expect([perSwing.spoiledBp, perSwing.spoiledRunsBp, perSwing.verdict]).toEqual([9500, 8500, 'fail']);
    // the Heavy may lose, but the cut may pull it at most 10 points under the control; the controls read as in tellVerdict
    expect(judgeCutCharge(runs(20, 0).map((r) => ({ ...r, scoreBp: 3000 })), off).verdict).toBe('pass');
    expect(judgeCutCharge(runs(20, 0).map((r) => ({ ...r, scoreBp: 2999 })), off).verdict).toBe('fail');
    expect(judgeCutCharge(runs(20, 0).map((r) => ({ ...r, cuts: 0 })), off).verdict).toBe('inert');
    expect(judgeCutCharge(runs(20, 0), [run(3, 0, 4000, 1)]).verdict).toBe('invalid');
    expect([pass.heavyOnBp, pass.heavyOffBp, pass.cutsOn, pass.cutsOff]).toEqual([6000, 4000, 59, 0]);
  });

  it('prints a share truncated to one decimal, so a value under a bar never reads as the bar', () => {
    expect(bpPctText(5999)).toBe('59.9');
    expect(bpPctText(6000)).toBe('60.0');
    expect(bpPctText(6476)).toBe('64.7');
    expect(bpPctText(9500)).toBe('95.0');
    expect(bpPctText(0)).toBe('0.0');
    expect(bpPctText(-150)).toBe('-1.5');
  });

  it('cut_charge: a held line trained one every 400 ms, the Heavies released charged once it stands, every samurai opening on a Heavy (ruling 2)', () => {
    const s = cutChargeSetup('foot_samurai', 15, 'stirrup_spear', 5, 1);
    expect(s.hold).toEqual([null, CHARGE_HOLD_P]);
    expect([CHARGE_START_P, CHARGE_HOLD_P, LINE_EVERY_MS]).toEqual([250, 450, 400]);
    expect(s.groups[0]).toEqual([{ card: 'stirrup_spear', count: 5, p: CHARGE_START_P, charged: true, when: 'held' }]);
    expect(s.groups[1]).toEqual(heldLine('foot_samurai', 15));
    expect(s.groups[1].map((g) => g.delayMs)).toEqual(Array.from({ length: 15 }, (_, k) => k * 400));
    const runs = seeds(3).map((k) => runLane(sh, cutChargeSetup('foot_samurai', 15, 'stirrup_spear', 5, k)));
    expectEngages(runs, { side: 1, attacker: 'foot_samurai', targets: ['stirrup_spear'], minOnBp: 10000 }, 'cut_charge');
    // rule 2a: the three charge swings are each spoiled, not one of them
    for (const r of runs) expect([r.chargeHits, r.chargeSpoiled]).toEqual([3, 3]);
  });

  it('cut_charge: equal gold, samurai held at the flag, charge swings counted and spoiled since SIM-C3', () => {
    const r = cutCharge(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect([r.samurai, r.heavy]).toEqual(['foot_samurai', 'stirrup_spear']);
    expect(r.counts.samurai * u('foot_samurai').cost).toBe(r.counts.heavy * u('stirrup_spear').cost);
    expect(r.chargeSwings).toBeGreaterThan(0);
    expect(r.spoiled).toBeGreaterThan(0);
    expect(r.spoiled).toBeLessThanOrEqual(r.chargeSwings);
    expect(r.runs).toBe(2);
    expect(r.cutsOn).toBeGreaterThan(0);
    expect(['pass', 'fail']).toContain(r.verdict);
    expect(cutCharge(sh, 2)).toEqual(r);
    // cutCharge's reading is judgeCutCharge over its own runs
    const play = (c: CompiledContent) => seeds(2).map((k) => runLane(c, cutChargeSetup('foot_samurai', r.counts.samurai, 'stirrup_spear', r.counts.heavy, k)));
    expect(r).toEqual({ samurai: r.samurai, heavy: r.heavy, counts: r.counts, ...judgeCutCharge(play(sh), play(contentVariant(sh, 'draw.off'))) });
  });

  it('cut_brace: the Brace troops held, the Heavies charging in behind their samurai, every samurai on a Brace troop (push 25 FIX 1)', () => {
    const s = cutBraceSetup('foot_samurai', 'stirrup_spear', 2, 'naginata_sweeper', 5, 1);
    expect(s.hold).toEqual([BRACE_HOLD_P, null]);
    expect(s.groups[0]).toEqual([{ card: 'naginata_sweeper', count: 5, p: BRACE_HOLD_P }]);
    expect(s.groups[1]).toEqual([
      { card: 'foot_samurai', count: 2 * BRACE_SCREEN, p: BRACE_ATTACK_P },
      { card: 'stirrup_spear', count: 2, p: BRACE_ATTACK_P - 30 },
    ]);
    const runs = seeds(3).map((k) => runLane(sh, cutBraceSetup('foot_samurai', 'stirrup_spear', 2, 'naginata_sweeper', 5, k)));
    expectEngages(runs, { side: 1, attacker: 'foot_samurai', targets: ['naginata_sweeper'], minOnBp: 10000 }, 'cut_brace');
  });

  it('the shared pin itself fails push 25\'s cut_brace hold, where half the samurai never swung (push 26 nit 9)', () => {
    // push 25's set-up: the Brace troops attacking from p 300 into the samurai and Heavies held at the flag
    const held = (seed: number): LaneSetup => ({
      groups: [[{ card: 'naginata_sweeper', count: 5, p: 300 }], [{ card: 'foot_samurai', count: 2 * BRACE_SCREEN, p: 450 }, { card: 'stirrup_spear', count: 2, p: 420 }]],
      hold: [null, 450],
      seconds: 60,
      seed,
    });
    for (const seed of seeds(3)) {
      const e = engagement(runLane(sh, held(seed)), 1, 'foot_samurai');
      expect(e.fielded, `seed ${seed}`).toBe(4);
      expect(engages(e, ['naginata_sweeper'], 10000, 10000), `seed ${seed}: ${JSON.stringify(e)}`).toBe(false);
    }
  });

  it('cut_brace: the Brace Anti-heavy at equal gold against the Heavy behind ready samurai, reported since SIM-C3', () => {
    expect(braceCounts(250, 100)).toEqual({ groups: 2, troops: 5, gold: [500, 500] });
    expect(braceCounts(100, 100)).toEqual({ groups: 1, troops: 1, gold: [100, 100] });
    expect(braceCounts(150, 50)).toEqual({ groups: 1, troops: 3, gold: [150, 150] });
    const r = cutBrace(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect([r.samurai, r.heavy, r.brace]).toEqual(['foot_samurai', 'stirrup_spear', 'naginata_sweeper']);
    expect(r.gold[0]).toBe(r.heavyCount * (u('stirrup_spear').cost + BRACE_SCREEN * u('foot_samurai').cost));
    expect(r.gold[1]).toBe(r.gold[0]);
    expect(r.cutsOn).toBeGreaterThan(0);
    expect(r.verdict).toBe('reported');
  });

  it('prints cut_charge per run with the per-swing share beside it, every share truncated (push 27 nit 2)', () => {
    const v = cutChargeRowValue({ verdict: 'fail', spoiledRuns: 18, runs: 20, spoiledRunsBp: 9499, spoiled: 57, chargeSwings: 60, heavy: 'stirrup_spear', heavyOnBp: 5009, heavyOffBp: 4049, cutsOn: 40, idleOn: 2, idleOff: 7, idleAltOn: 1, idleAltOff: 7 });
    expect(v).toBe('fail: every charge swing spoiled in 18 of 20 runs (94.9%; 57 of 60 swings); stirrup_spear scores 50.0% with the cut, 40.4% without (cuts 40; idle in contact ≥ 2 s (another troop in reach/nothing in reach): 1/1 with the cut, 7/0 without)');
    expect(cutBraceRowValue({ verdict: 'reported', brace: 'naginata_sweeper', braceOnBp: 6999, braceOffBp: 6789, cutsOn: 3, idleOn: 0, idleOff: 1, idleAltOn: 0, idleAltOff: 0 })).toBe('reported: naginata_sweeper scores 69.9% with the cut, 67.8% without (cuts 3; idle in contact ≥ 2 s (another troop in reach/nothing in reach): 0/0 with the cut, 0/1 without)');
  });

  it('adds the three tells as info rows to a run with a Samurai proxy, and none elsewhere', () => {
    // the default 20 seeds for all three tells, played once: their shares have a remainder digit, so a row rebuilt with a
    // rounded print goes red (push 28 nit 1, push 29 nit 1; at 2 seeds every share rounds and truncates alike)
    const ch = cutCharge(sh, 20);
    const br = cutBrace(sh, 20);
    const shoot = cutShoot(sh, 20);
    expect(ch).not.toBeNull();
    expect(br).not.toBeNull();
    expect(shoot?.counter).toBe('whistle_archer');
    expect(shoot?.seeds).toBe(20);
    const rows = cutTellRows({ ch, br, sh: shoot });
    expect(rows.map((r) => r.id)).toEqual(['info.shogun.cut_charge', 'info.shogun.cut_brace', 'info.shogun.cut_shoot']);
    expect(rows.some((r) => String(r.value).startsWith('inert'))).toBe(false);
    // each row is its pure text over the scenario's own result (push 27 nits 1 and 2)
    if (ch) expect(rows[0]?.value).toBe(cutChargeRowValue(ch));
    if (br) expect(rows[1]?.value).toBe(cutBraceRowValue(br));
    if (shoot) expect(rows[2]?.value).toBe(cutShootRowValue(shoot));
    // the guard can tell, row by row: a printed share rounds differently from its truncation (push 29 nit 1)
    const rounds = (vs: number[]): boolean => vs.some((v) => v % 10 >= 5);
    expect(rounds(ch ? [ch.heavyOnBp, ch.heavyOffBp] : []) || rounds(br ? [br.braceOnBp, br.braceOffBp] : [])).toBe(true);
    expect(rounds(shoot ? [shoot.value, shoot.offValue ?? 0] : []), `cut_shoot ${shoot?.value} / ${shoot?.offValue}`).toBe(true);
    // the run passes its seeds to every tell: at 2 seeds its rows are the 2-seed results' rows (push 31 nit 1)
    expect(cutTellInfoChecks(sh, ['draw_hold'], 2)).toEqual(cutTellRows({ ch: cutCharge(sh, 2), br: cutBrace(sh, 2), sh: cutShoot(sh, 2) }));
    expect(cutTellInfoChecks(sh, ['flag_ball'], 2)).toEqual([]);
    expect(cutTellInfoChecks(liveContent, ['draw_hold'], 2)).toEqual([]);
    expect(cutCharge(liveContent)).toBeNull();
    expect(cutBrace(liveContent)).toBeNull();
  }, 60_000);
});
