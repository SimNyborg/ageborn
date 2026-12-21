/**
 * The G2 lane scenarios (DESIGN A18.17.14 G2; docs/signatures/gates-1.md task 3): the harness is deterministic, holds,
 * counts and stops as set up, the scenario follows the threat's fields, and each family's scenario judges with its
 * pass line. Balance outcomes are not asserted here (they move with tuning); the gate tool reports them.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import { RAID_KEPT_MAX, runLane, runScenario, scenarioKind, SCENARIO_PASS_BP, type LaneSetup } from '../signatures/scenarios';
import { contentVariant, isVariantId } from '../signatures/variants';

const drop1 = contentFor({ signatures: 1 });
const u = (id: string) => drop1.units[id]!;

describe('the lane harness', () => {
  it('is deterministic per seed and scores like the duels', () => {
    const setup = (): LaneSetup => ({ groups: [[{ card: 'bonker', count: 2, p: 900 }], [{ card: 'bonker', count: 2, p: 900 }]], hold: [null, null], seconds: 40, seed: 7 });
    const a = runLane(drop1, setup());
    const b = runLane(drop1, setup());
    expect(a).toEqual(b);
    expect(a.scoreBp).toBe(5000 + Math.trunc((a.hpLeftBp[0] - a.hpLeftBp[1]) / 2));
    // a mirror is close to even
    expect(Math.abs(a.scoreBp - 5000)).toBeLessThanOrEqual(1500);
  });

  it('holds a side at its flag and keeps playing after the defenders fall (`until: side0`)', () => {
    // a raid on an empty lane reaches the base
    const raid = runLane(drop1, { groups: [[{ card: 'torch_runner', count: 2, p: 700 }], []], hold: [null, 380], seconds: 40, seed: 1, until: 'side0' });
    expect(raid.baseDamage[1]).toBeGreaterThan(0);
    expect(raid.baseDamage[0]).toBe(0);
  });

  it('counts only the counted groups', () => {
    const r = runLane(drop1, {
      groups: [[{ card: 'pebbler', count: 2, p: 300 }, { card: 'bonker', count: 3, p: 500 }], [{ card: 'bonker', count: 1, p: 300 }]],
      hold: [400, 400],
      counted: [[0], [0]],
      seconds: 5,
      seed: 1,
    });
    // nobody met in 5 s: every counted unit is at full HP
    expect(r.hpLeftBp).toEqual([10000, 10000]);
    expect(r.scoreBp).toBe(5000);
  });

  it('counts a summon with its counted summoner from its spawn (A18.17.14\'s G2 readings)', () => {
    const r = runLane(drop1, {
      groups: [[{ card: 'kennel_master', count: 3, p: 400 }], [{ card: 'yeoman_archer', count: 4, p: 300 }]],
      hold: [null, 300],
      seconds: 60,
      seed: 1,
    });
    expect(r.summons[0]).toBeGreaterThan(0);
    expect(r.summons[1]).toBe(0);
  });

  it('counts a carrier\'s riders with it from their spawn (the lead, 2026-12-21)', () => {
    const r = runLane(drop1, { groups: [[{ card: 'wooden_horse', count: 1, p: 400 }], [{ card: 'phalangite', count: 4, p: 500 }]], hold: [null, 500], seconds: 60, seed: 1 });
    const ab = u('wooden_horse').abilities.find((a) => a.kind === 'riders');
    expect(ab?.kind === 'riders' ? r.summons[0] : -1).toBe(ab?.kind === 'riders' ? ab.count : 0);
    expect(r.summons[1]).toBe(0);
  });

  it('starts a `charged` Momentum group with its run-up full', () => {
    const r = runLane(drop1, { groups: [[{ card: 'tuskback', count: 2, p: 250, charged: true }], [{ card: 'bonker', count: 2, p: 450 }]], hold: [null, 450], seconds: 40, seed: 1 });
    expect(r.chargeHits).toBeGreaterThan(0);
  });

  it('sees Cover work: straight shots at a held shield wall glance (SIM M1)', () => {
    const r = runLane(drop1, {
      groups: [[{ card: 'pebbler', count: 3, p: 500 }], [{ card: 'hide_shield', count: 2, p: 480 }, { card: 'pebbler', count: 2, p: 440 }]],
      hold: [null, 480],
      seconds: 30,
      seed: 1,
    });
    expect(r.glanced).toBeGreaterThan(0);
  });
});

describe('the scenario of a pair follows the threat\'s fields', () => {
  it('picks raider, cover, artillery, aim and testudo scenarios; none for a plain Heavy', () => {
    expect(scenarioKind(u('torch_runner'), u('bonker'))).toBe('raider');
    expect(scenarioKind(u('hide_shield'), u('atlatl_thrower'))).toBe('cover');
    expect(scenarioKind(u('scorpion'), u('amazon_rider'))).toBe('artillery');
    expect(scenarioKind(u('cretan_archer'), u('amazon_rider'))).toBe('artillery');
    expect(scenarioKind(u('belly_bowman'), u('hoplite'))).toBe('aim');
    expect(scenarioKind(u('legion'), u('scorpion'))).toBe('testudo');
    expect(scenarioKind(u('tuskback'), u('spear_hunter'))).toBeNull();
    expect(scenarioKind(u('greatsword_knight'), u('pikeman'))).toBeNull();
  });

  it('picks `charge` for a slow or chaff against a charger, and `front` for a shooter against a melee troop', () => {
    expect(scenarioKind(u('tuskback'), u('bolas_thrower'))).toBe('charge');
    expect(scenarioKind(u('tuskback'), u('hunting_wolves'))).toBe('charge');
    expect(scenarioKind(u('destrier_knight'), u('longbowman'))).toBe('charge');
    expect(scenarioKind(u('bonker'), u('pebbler'))).toBe('front');
    expect(scenarioKind(u('greatsword_knight'), u('crossbowman'))).toBe('front');
    // a support is no shooter, and air is no front-line troop
    expect(scenarioKind(u('bonker'), u('herbalist'))).toBeNull();
  });

  it('picks the Square scenario for a charger against a `line` card (drop 2)', () => {
    const line = contentVariant(drop1, 'line.longbowman');
    expect(line.units['longbowman']?.formation).toBe('line');
    expect(line.economy.formation?.links?.square).toBeDefined();
    expect(line.hash).toBe(`${drop1.hash}~line.longbowman`);
    expect(scenarioKind(line.units['destrier_knight']!, line.units['longbowman']!)).toBe('square');
    expect(isVariantId('links.off.shieldWall')).toBe(true);
    expect(isVariantId('links.off.nope')).toBe(false);
  });
});

describe('each scenario judges with its pass line', () => {
  it('raider: the share of the open raid the defended raid keeps', () => {
    const r = runScenario(drop1, 'raider', 'torch_runner', 'bonker', 2);
    expect(r.target).toBe(`≤ ${RAID_KEPT_MAX}% of the open raid`);
    expect(r.pass).toBe(r.value <= RAID_KEPT_MAX);
  });

  it('cover, artillery and aim: the counter\'s score against the 60 bar', () => {
    for (const [kind, threat, counter] of [
      ['cover', 'hide_shield', 'atlatl_thrower'],
      ['artillery', 'scorpion', 'amazon_rider'],
      ['aim', 'belly_bowman', 'hoplite'],
    ] as const) {
      const r = runScenario(drop1, kind, threat, counter, 2);
      expect(Number.isFinite(r.value), kind).toBe(true);
      expect(r.pass, kind).toBe(r.value >= SCENARIO_PASS_BP);
    }
  });

  it('front and charge: the counter\'s score against the 60 bar', () => {
    for (const [kind, threat, counter] of [['front', 'pelt_rager', 'atlatl_thrower'], ['charge', 'tuskback', 'hunting_wolves']] as const) {
      const r = runScenario(drop1, kind, threat, counter, 2);
      expect(r.kind).toBe(kind);
      expect(r.pass).toBe(r.value >= SCENARIO_PASS_BP);
    }
  });

  it('square: judged only once the sim forms a Square (the rule lands with SIM M2)', () => {
    const r = runScenario(drop1, 'square', 'destrier_knight', 'longbowman', 1);
    if (/no Square/.test(r.note)) expect(r.pass).toBeNull();
    else expect(r.pass).toBe(r.value >= SCENARIO_PASS_BP);
  });

  it('testudo: the counter\'s score against the Legion (the shell lands with SIM M3)', () => {
    const r = runScenario(drop1, 'testudo', 'legion', 'war_elephant', 1);
    expect(r.pass).toBe(r.value >= SCENARIO_PASS_BP);
  });
});
