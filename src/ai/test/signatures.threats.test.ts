/**
 * Threats (DESIGN A18.17.11 "Threats", docs/signatures/ai-1.md task 2): raiders are base threats, a charging troop
 * counts double, a closed testudo counts more against ranged-only answers. And the counter sample that reads them,
 * with the formation breakers of "Answering" (×1.25 against an observed formation).
 */
import { describe, expect, it } from 'vitest';
import { BP, MILLI } from '@/core';
import { counterScore, FORMATION_BREAK_BP, sampleOfUnits } from '../counters';
import { CHARGE_THREAT_BP, gateThreat, raidThreat, raiderUnblocked, SHELL_THREAT_BP, threatBp, threatValue } from '../estimate';
import { PRESSURE_RADIUS } from '../scoring';
import { foeValueIn, plunderReserve } from '../view';
import { liveBook, observation, sigBook, sigBrain, sigDecide, sigUnit, viewOf } from './sigHelpers';

/** The bot plays side 1; its own units are side 1, the foe's side 0 (p in the bot's frame). */
const ME = 1 as const;
const FOE = 0 as const;
const MID = sigBook.econ.midLane;

function viewWith(units: Parameters<typeof observation>[0]['units'], book = sigBook) {
  return viewOf(observation({ side: ME, units: units ?? [] }), book);
}

describe('threat weights (A18.17.11)', () => {
  it('a charging troop counts double; the same troop walking counts its card value', () => {
    const v = viewWith([sigUnit(FOE, 'tuskback', 400, { charging: true }), sigUnit(FOE, 'tuskback', 600)]);
    const [charging, walking] = v.foes;
    expect(threatBp(charging!, v.mine)).toBe(CHARGE_THREAT_BP);
    expect(threatValue(charging!, v.mine)).toBe(300);
    expect(threatBp(walking!, v.mine)).toBe(BP);
    expect(threatValue(walking!, v.mine)).toBe(150);
  });

  it('a closed or closing testudo counts ×1.5 while the answers near it are ranged-only', () => {
    const shell = (phase: 'closing' | 'closed' | 'opening' | undefined, mine: Parameters<typeof sigUnit>[]) => {
      const v = viewWith([sigUnit(FOE, 'legion', 700, phase ? { testudo: phase } : {}), ...mine.map((a) => sigUnit(...a))]);
      return threatBp(v.foes[0]!, v.mine);
    };
    expect(shell('closed', [[ME, 'javelineer', 600]])).toBe(SHELL_THREAT_BP);
    expect(shell('closing', [[ME, 'javelineer', 600], [ME, 'rhodian_slingers', 550]])).toBe(SHELL_THREAT_BP);
    // A melee answer opens it; a laser or a siege bolt is not stopped; nobody near means no answer to read.
    expect(shell('closed', [[ME, 'javelineer', 600], [ME, 'hoplite', 650]])).toBe(BP);
    expect(shell('closed', [[ME, 'scorpion', 500]])).toBe(BP);
    expect(shell('closed', [[ME, 'javelineer', 300]])).toBe(BP);
    expect(shell('opening', [[ME, 'javelineer', 600]])).toBe(BP);
    expect(shell(undefined, [[ME, 'javelineer', 600]])).toBe(BP);
  });

  it('live content: every unit counts its card value', () => {
    const v = viewWith([unitLive('tuskback', 400), unitLive('torch_runner', 800)], liveBook);
    for (const u of v.foes) expect(threatBp(u, v.mine)).toBe(BP);
  });
});

/** A live-content foe unit (no signature fields; the sim never reports them on live content). */
function unitLive(card: string, pLu: number) {
  return sigUnit(FOE, card, pLu);
}

describe('raiders are base threats (A18.17.11)', () => {
  const raider = (mine: Parameters<typeof sigUnit>[], at = 900) => {
    const v = viewWith([sigUnit(FOE, 'torch_runner', at), ...mine.map((a) => sigUnit(...a))]);
    return { v, r: v.foes[0]! };
  };

  it('runs past ranked troops and supports: only own melee or a fort between it and the gate stops it', () => {
    expect(raiderUnblocked(raider([[ME, 'pebbler', 800]]).r, raider([[ME, 'pebbler', 800]]).v)).toBe(true);
    expect(raiderUnblocked(raider([[ME, 'drum_shaman', 600]]).r, raider([[ME, 'drum_shaman', 600]]).v)).toBe(true);
    const blocked = raider([[ME, 'pebbler', 800], [ME, 'bonker', 700]]);
    expect(raiderUnblocked(blocked.r, blocked.v)).toBe(false);
    // A melee troop already past the raider (further up the lane) no longer stands between it and the gate.
    const passed = raider([[ME, 'bonker', 950]]);
    expect(raiderUnblocked(passed.r, passed.v)).toBe(true);
    // A non-raider is never "unblocked".
    const v = viewWith([sigUnit(FOE, 'bonker', 900)]);
    expect(raiderUnblocked(v.foes[0]!, v)).toBe(false);
  });

  it('counts an unblocked raider in the bot half as a base threat; a blocked one, or one beyond mid-lane, does not', () => {
    const open = raider([[ME, 'pebbler', 800]]);
    expect(raidThreat(open.v, PRESSURE_RADIUS, MID)).toBe(50);
    expect(gateThreat(open.v, PRESSURE_RADIUS)).toBe(0);
    const shut = raider([[ME, 'bonker', 700]]);
    expect(raidThreat(shut.v, PRESSURE_RADIUS, MID)).toBe(0);
    const far = raider([[ME, 'pebbler', 1300]], 1200);
    expect(raidThreat(far.v, PRESSURE_RADIUS, MID)).toBe(0);
    // Near the gate it is an ordinary threat, counted once.
    const near = raider([[ME, 'pebbler', 600]], 400);
    expect(gateThreat(near.v, PRESSURE_RADIUS)).toBe(50);
    expect(raidThreat(near.v, PRESSURE_RADIUS, MID)).toBe(0);
  });

  it('the charge doubles a troop near the gate in the pressure sum', () => {
    const v = viewWith([sigUnit(FOE, 'tuskback', 300, { charging: true }), sigUnit(FOE, 'bonker', 200)]);
    expect(gateThreat(v, PRESSURE_RADIUS)).toBe(300 + 50);
  });

  it('on live content the pressure sum is the plain value sum (A7.2) and no raider is a base threat', () => {
    const v = viewWith([unitLive('torch_runner', 900), unitLive('tuskback', 300), unitLive('bonker', 450), sigUnit(ME, 'pebbler', 800)], liveBook);
    expect(gateThreat(v, PRESSURE_RADIUS)).toBe(foeValueIn(v, 0, PRESSURE_RADIUS));
    expect(gateThreat(v, PRESSURE_RADIUS)).toBe(200);
    expect(raidThreat(v, PRESSURE_RADIUS, liveBook.econ.midLane)).toBe(0);
  });

  it('the brain reads an unblocked raid for its turrets at once, not as urgency', () => {
    const raidObs = (blocker: boolean) =>
      observation({
        side: ME,
        tick: 1200,
        gold: 0,
        units: [sigUnit(FOE, 'torch_runner', 900), sigUnit(FOE, 'torch_runner', 950), sigUnit(FOE, 'torch_runner', 980), sigUnit(FOE, 'torch_runner', 990), sigUnit(ME, 'pebbler', 1100), ...(blocker ? [sigUnit(ME, 'bonker', 600)] : [])],
      });
    const open = sigDecide(sigBrain({ tier: 7 }).brain, raidObs(false));
    expect(open.turretPressureBp).toBe(5000);
    expect(open.pressureBp).toBe(0);
    expect(sigDecide(sigBrain({ tier: 7 }).brain, raidObs(true)).turretPressureBp).toBe(0);
  });
});

describe('the counter sample reads threats and formations (A18.17.11)', () => {
  it('weighs a charging troop double and flags a troop seen in a link formation', () => {
    const v = viewWith([
      sigUnit(FOE, 'tuskback', 400, { charging: true }),
      sigUnit(FOE, 'hide_shield', 500, { formation: 'shieldWall' }),
      sigUnit(FOE, 'legion', 600, { formation: 'testudo', testudo: 'closed' }),
    ]);
    expect(sampleOfUnits(v.foes, v.mine)).toEqual([
      { card: 'tuskback', weight: 300 },
      { card: 'hide_shield', weight: 50, formed: true },
      { card: 'legion', weight: 50 },
    ]);
  });

  it('a formation breaker scores ×1.25 against formed enemies when asked (tiers V+), capped at 1', () => {
    const formed = [{ card: 'hide_shield', weight: 50, formed: true }];
    const loose = [{ card: 'hide_shield', weight: 50 }];
    const base = counterScore(sigBook, 'boulder_hurler', loose, true);
    expect(counterScore(sigBook, 'boulder_hurler', formed, false)).toBe(base);
    expect(counterScore(sigBook, 'boulder_hurler', formed, true)).toBe(Math.min(BP, Math.trunc((base * FORMATION_BREAK_BP) / BP)));
    // Not a breaker: unchanged.
    const jav = counterScore(sigBook, 'javelineer', loose, true);
    expect(counterScore(sigBook, 'javelineer', formed, true)).toBe(jav);
  });

  it('tiers V+ break formations in the brain (the tier column on and off)', () => {
    const units = [sigUnit(FOE, 'hide_shield', 450, { formation: 'shieldWall' }), sigUnit(FOE, 'hide_shield', 480, { formation: 'shieldWall' })];
    const tray = ['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'boulder_hurler'];
    const score = (breaks: boolean, card: string) => {
      const t = sigDecide(sigBrain({ tier: 5, tierOverride: { sigFormations: breaks } }).brain, observation({ side: ME, tick: 1200, gold: 500 * MILLI, tray, units }));
      return t.candidates.find((c) => c.action.kind === 'train' && c.action.card === card)?.score ?? 0;
    };
    // The Boulder Hurler (Shatter) and the Bonker (Shove) rise; the Pebbler (a ricochet) and the Tuskback do not.
    expect(score(true, 'boulder_hurler')).toBeGreaterThan(score(false, 'boulder_hurler'));
    expect(score(true, 'bonker')).toBeGreaterThan(score(false, 'bonker'));
    expect(score(true, 'pebbler')).toBe(score(false, 'pebbler'));
    expect(score(true, 'tuskback')).toBe(score(false, 'tuskback'));
  });
});

describe('Plunder: the gold a plunderer at the gate may take is kept back (A18.17.3)', () => {
  it('reserves each plunderer in reach of the gate, one hit per interval of the span and one more', () => {
    const brigand = sigBook.units.brigand?.sig;
    expect(brigand?.plunder).toBe(3 * MILLI);
    const ticks = brigand?.plunderTicks ?? 0;
    expect(ticks).toBeGreaterThan(0);
    const obs = observation({ side: ME, tick: 1000, gold: 100 * MILLI, units: [sigUnit(FOE, 'brigand', 20), sigUnit(FOE, 'brigand', 900)] });
    // viewOf decides 6 ticks after the observation: the command runs 7 ticks after it.
    expect(plunderReserve(obs, 1006, sigBook)).toBe(3 * MILLI * (1 + Math.trunc(7 / ticks)));
    expect(viewOf(obs).gold).toBe(100 * MILLI - plunderReserve(obs, 1006, sigBook));
    // A Torch Runner raids without Plunder; live content has none.
    expect(plunderReserve(observation({ side: ME, tick: 1000, units: [sigUnit(FOE, 'torch_runner', 20)] }), 1006, sigBook)).toBe(0);
    expect(plunderReserve(observation({ side: ME, tick: 1000, units: [unitLive('brigand', 20)] }), 1006, liveBook)).toBe(0);
  });
});
