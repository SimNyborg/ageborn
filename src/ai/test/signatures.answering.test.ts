/**
 * Answering drop 1 (DESIGN A18.17.11 "Answering", docs/signatures/ai-1.md task 3; item45 4.1): the raid guard and
 * raids into all-ranged armies, the Legion's answers (turrets its shields do not stop, the arrow-turret mistake,
 * closed legionaries in a power's value) and the push gate behind an own Legion. Synthetic observations on
 * drop-1 content; the bot plays side 1, its foe side 0, p in the bot's frame.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { BP, MILLI, seedSfc32 } from '@/core';
import { Brain } from '../brain';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { BALANCED_WEIGHTS, personalityFor, weightsBp } from '../personalities';
import { targetValue, type PowerContext } from '../scoring';
import { RAID_GUARD_BONUS, RAID_OPEN_BONUS, raidGuardMissing, raidOpen, raidersScouted, SHELL_POWER_BP } from '../signatures';
import { tierParams } from '../tiers';
import { buildView } from '../view';
import { liveBook, observation, sig1, sigBook, sigBrain, sigDecide, sigUnit, viewOf } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
const STONE = ['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'torch_runner'];
const BRONZE = ['hoplite', 'javelineer', 'war_chariot', 'phalangite', 'legion'];

function trainScore(t: ReturnType<typeof sigDecide>, card: string): number {
  return t.candidates.find((c) => c.action.kind === 'train' && c.action.card === card)?.score ?? Number.NaN;
}

describe('raids (A18.17.11): a melee guard while raiders are scouted', () => {
  const obs = (o: { scouted?: string[]; units?: Observation['units']; queue?: string[] } = {}) =>
    observation({
      side: ME,
      tick: 1200,
      gold: 300 * MILLI,
      treasury: 3,
      tray: STONE,
      queue: o.queue ?? [],
      foe: { scouted: o.scouted ?? [] },
      units: o.units ?? [sigUnit(ME, 'pebbler', 700)],
    });

  it('reads raiders from the Scouted list or the lane', () => {
    expect(raidersScouted(viewOf(obs({ scouted: ['torch_runner'] })), sigBook)).toBe(true);
    expect(raidersScouted(viewOf(obs({ scouted: ['bonker'] })), sigBook)).toBe(false);
    expect(raidersScouted(viewOf(obs({ units: [sigUnit(FOE, 'torch_runner', 1500), sigUnit(ME, 'pebbler', 700)] })), sigBook)).toBe(true);
  });

  it('a guard is an own melee troop behind the front, or one in the queue; a raider never guards', () => {
    expect(raidGuardMissing(viewOf(obs()), sigBook)).toBe(true);
    expect(raidGuardMissing(viewOf(obs({ units: [sigUnit(ME, 'pebbler', 700), sigUnit(ME, 'bonker', 400)] })), sigBook)).toBe(false);
    expect(raidGuardMissing(viewOf(obs({ units: [sigUnit(ME, 'pebbler', 700), sigUnit(ME, 'bonker', 620)] })), sigBook)).toBe(true);
    expect(raidGuardMissing(viewOf(obs({ queue: ['bonker'] })), sigBook)).toBe(false);
    expect(raidGuardMissing(viewOf(obs({ units: [sigUnit(ME, 'pebbler', 700), sigUnit(ME, 'torch_runner', 300)] })), sigBook)).toBe(true);
    // A fight at the gate needs no guard behind it.
    expect(raidGuardMissing(viewOf(obs({ units: [sigUnit(ME, 'pebbler', 250)] })), sigBook)).toBe(false);
  });

  it('the cheapest melee card scores the guard bonus while raiders are scouted (III+), never on live content', () => {
    const guarded = sigDecide(sigBrain({ tier: 5 }).brain, obs({ scouted: ['torch_runner'] }));
    const calm = sigDecide(sigBrain({ tier: 5 }).brain, obs());
    expect(trainScore(guarded, 'bonker') - trainScore(calm, 'bonker')).toBe(RAID_GUARD_BONUS);
    // The raider itself and the shooters get nothing.
    expect(trainScore(guarded, 'torch_runner')).toBe(trainScore(calm, 'torch_runner'));
    expect(trainScore(guarded, 'pebbler')).toBe(trainScore(calm, 'pebbler'));
    // Tiers 0-II (counter depth 0) do not answer.
    const low = sigDecide(sigBrain({ tier: 2 }).brain, obs({ scouted: ['torch_runner'] }));
    const lowCalm = sigDecide(sigBrain({ tier: 2 }).brain, obs());
    expect(trainScore(low, 'bonker')).toBe(trainScore(lowCalm, 'bonker'));
  });

  it('raiders score more against an all-ranged army or a held line with no melee troop on the lane', () => {
    const army = (stance: 'charge' | 'hold', foes: [string, number][]) =>
      viewOf(observation({ side: ME, tick: 1200, tray: STONE, foe: { stance }, units: foes.map(([c, p]) => sigUnit(FOE, c, p)) }));
    expect(raidOpen(army('charge', [['pebbler', 1200], ['bolas_thrower', 1250]]))).toBe(true);
    expect(raidOpen(army('charge', [['pebbler', 1200]]))).toBe(false);
    expect(raidOpen(army('hold', [['pebbler', 1200]]))).toBe(true);
    expect(raidOpen(army('charge', [['pebbler', 1200], ['bolas_thrower', 1250], ['bonker', 1300]]))).toBe(false);
    expect(raidOpen(army('charge', []))).toBe(false);
    const scoreAt = (stance: 'charge' | 'hold') =>
      trainScore(sigDecide(sigBrain({ tier: 5 }).brain, observation({ side: ME, tick: 1200, gold: 300 * MILLI, treasury: 3, tray: STONE, foe: { stance }, units: [sigUnit(FOE, 'pebbler', 1200)] })), 'torch_runner');
    expect(scoreAt('hold') - scoreAt('charge')).toBe(RAID_OPEN_BONUS);
  });
});

describe('the Legion (A18.17.11, item45 4.1)', () => {
  const bronze = (o: { tier: number; units?: Observation['units']; scouted?: string[]; turrets?: Observation['foe']['turrets'] }) => ({
    obs: observation({
      side: ME,
      tick: 1200,
      ageIndex: 1,
      gold: 300 * MILLI,
      treasury: 3,
      tray: BRONZE,
      turretCards: ['polybolos', 'sun_mirror'],
      foe: { scouted: o.scouted ?? [], ...(o.turrets ? { turrets: o.turrets } : {}) },
      units: o.units ?? [],
    }),
    brain: sigBrain({ tier: o.tier }).brain,
  });
  const built = (t: ReturnType<typeof sigDecide>) => {
    const b = t.candidates.find((c) => c.action.kind === 'build')?.action;
    return b?.kind === 'build' ? b.card : null;
  };

  it('a turret its shields do not stop gets +50% once a legionary is seen (V+); VII+ remember a scouted one', () => {
    // By strength the Polybolos (35) beats the Sun Mirror (30); ×1.5 lifts the Sun Mirror to 45.
    const none = bronze({ tier: 5 });
    expect(built(sigDecide(none.brain, none.obs))).toBe('polybolos');
    const seen = bronze({ tier: 5, units: [sigUnit(FOE, 'legion', 1500)] });
    expect(built(sigDecide(seen.brain, seen.obs))).toBe('sun_mirror');
    const low = bronze({ tier: 4, units: [sigUnit(FOE, 'legion', 1500)] });
    expect(built(sigDecide(low.brain, low.obs))).toBe('polybolos');
    // Only on the Scouted list: tier V does not remember it, tier VII does.
    const v = bronze({ tier: 5, scouted: ['legion'] });
    expect(built(sigDecide(v.brain, v.obs))).toBe('polybolos');
    const vii = bronze({ tier: 7, scouted: ['legion'] });
    expect(built(sigDecide(vii.brain, vii.obs))).toBe('sun_mirror');
  });

  it('the arrow-turret mistake builds the turret the shields stop instead', () => {
    let seenMistake = false;
    for (let i = 0; i < 40 && !seenMistake; i += 1) {
      const brain = new Brain(
        {
          book: sigBook,
          tier: { ...tierParams(5), mistakeBp: 10000, researchFromTicks: 1_000_000_000 },
          persona: personalityFor(sig1, 'echo'),
          weights: weightsBp(BALANCED_WEIGHTS),
          mistakeBonusBp: 0,
          openings: [],
        },
        seedSfc32(`arrow-${i}`),
      );
      const { obs } = bronze({ tier: 5, units: [sigUnit(FOE, 'legion', 1500)] });
      const mem = new BotMemory(sigBook);
      mem.observe(obs);
      const t = brain.decide(buildView(obs, obs.tick + 6, sigBook, new Ledger(sigBook)), mem, seedSfc32(`arrow-${i}`));
      if (t.mistake === 'arrowTurretVsLegion') {
        seenMistake = true;
        expect(t.action).toMatchObject({ kind: 'build', card: 'polybolos', mount: 0 });
      }
    }
    expect(seenMistake).toBe(true);
  });

  it('a closing or closed legionary counts ×1.2 in a power value (V+)', () => {
    const info = Object.values(sigBook.powerInfo).find((p) => p.harmful && p.perUnit > 0 && p.def.effect.kind === 'barrage');
    if (!info) throw new Error('no barrage power');
    const ctx = (shellBp: number): PowerContext => ({
      reach: sigBook.econ.powerReach,
      turretCover: sigBook.econ.turretCover,
      legendaryPowerDamageBp: sigBook.econ.legendaryPowerDamageBp,
      strikeEpicBp: sigBook.econ.strikeEpicBp,
      strikeK: 1,
      rng: null,
      shellBp,
    });
    const v = viewOf(observation({ side: ME, units: [sigUnit(FOE, 'legion', 900, { testudo: 'closed' }), sigUnit(FOE, 'legion', 900), sigUnit(FOE, 'legion', 900, { testudo: 'opening' })] }));
    const [closed, open, opening] = v.foes;
    const plain = targetValue(open!, info, BP, ctx(SHELL_POWER_BP));
    expect(targetValue(closed!, info, BP, ctx(SHELL_POWER_BP))).toBe(Math.trunc((plain * SHELL_POWER_BP) / BP));
    expect(targetValue(opening!, info, BP, ctx(SHELL_POWER_BP))).toBe(plain);
    expect(targetValue(closed!, info, BP, ctx(BP))).toBe(plain);
  });

  it('the push gate counts an enemy turret its shields stop at half while a legionary leads (V+)', () => {
    const turrets: Observation['foe']['turrets'] = [{ card: 'archer_tower', age: 'bronze' }, { card: 'sun_mirror', age: 'bronze' }, null, null];
    const lead = (card: string, tier: number) => {
      const b = bronze({ tier, turrets, units: [sigUnit(ME, card, 800), sigUnit(ME, 'javelineer', 700)] });
      return sigDecide(b.brain, b.obs).defence;
    };
    expect(lead('legion', 5)).toBe(150 + 300);
    expect(lead('legion', 4)).toBe(600);
    expect(lead('hoplite', 5)).toBe(600);
  });

  it('none of it on live content: the live book has no shields to read', () => {
    expect(Object.values(liveBook.units).some((u) => u.sig !== null)).toBe(false);
  });
});
