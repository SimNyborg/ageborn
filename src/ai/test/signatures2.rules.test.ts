/**
 * The bots' drop-2 rules (DESIGN A18.17.17, item51 4.2 and 5.5, docs/signatures/PLAN-2.md 6.6) on a fake drop-2
 * content (`sig2Helpers.ts`) with synthetic observations: the book's drop-2 facts, Tunnel (the turrets, the gate
 * guard, using it against turtles and forts), Burn against healers, the Spotting marker, the Firing Line and the
 * Square. Live and drop-1 content carry none of the facts, so their play is unchanged (`signatures.live.test.ts`,
 * drop 1's AI tests).
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { BP, MILLI } from '@/core';
import { PAIR_BONUS, FORM_UP_TICKS } from '../signatures';
import {
  BURN_VS_HEAL_BONUS,
  MARKER_BONUS,
  SQUARE_CHARGE_PENALTY,
  SQUARE_GUN_BONUS,
  TUNNEL_GATE_TURRET_BP,
  TUNNEL_GUARD_BONUS,
  TUNNEL_OFF_CHARGE_PENALTY,
  TUNNEL_USE_BONUS,
  surfaceEta,
  tunnelOpen,
  tunnelThreat,
  tunnelTurretValue,
} from '../signatures2';
import { tierParams } from '../tiers';
import { fake2Book } from './sig2Helpers';
import { liveBook, observation, sigBook, sigBrain, sigDecide, sigUnit, viewOf } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
const book = fake2Book;
type Trace = ReturnType<typeof sigDecide>;
type Over = NonNullable<Parameters<typeof sigBrain>[0]>['tierOverride'];

function score(t: Trace, card: string): number {
  return t.candidates.find((c) => c.action.kind === 'train' && c.action.card === card)?.score ?? Number.NaN;
}
const stanceTo = (t: Trace, s: string) => t.candidates.some((c) => c.action.kind === 'stance' && c.action.stance === s);

/** One decision on the fake drop-2 book at `tier`, with tier columns overridden. */
function decide(obs: Observation, tier: number, over: Over = {}): Trace {
  return sigDecide(sigBrain({ tier, book, tierOverride: over }).brain, obs, { book });
}
/** The score difference a rule makes: the tier as is minus the tier with the rule's column off. */
function delta(obs: Observation, tier: number, card: string, off: Over): number {
  return score(decide(obs, tier), card) - score(decide(obs, tier, off), card);
}

const INDUSTRIAL_TRAY = ['riveter', 'carbineer', 'steam_golem', 'sapper', 'flare_spotter', 'trench_mortar', 'steam_driller'];
const INDUSTRIAL_TURRETS = ['mortar_pit', 'boiler_mortar', 'steam_hammer', 'gatling_gun'];

describe('the book reads the drop-2 facts from the content fields', () => {
  it('reads every kind on the fake drop-2 cards', () => {
    expect(book.units.sapper?.sig?.tunnel).toEqual({ surface: 40 * MILLI });
    expect(book.units.fusilier?.sig?.role).toBe('line');
    expect(book.units.steam_driller?.sig?.focus).toBe(true);
    expect(book.units.lindworm?.sig?.burn).toBe(true);
    expect(book.units.voltigeurs?.sig?.backstep).toBe(true);
    expect(book.units.mammoth_matriarch?.sig?.overrun).toBe(true);
    expect(book.units.hydra?.sig?.rampage).toBe(true);
    // Spotting: the Flare Spotter's Sunder mark makes it a marker; Long range and siege range guns are spotters.
    expect(book.units.flare_spotter?.sig?.marker).toBe(true);
    expect(book.units.trench_mortar?.sig?.spotter).toBe(true);
    expect(book.units.carbineer?.sig?.spotter).toBe(false);
    expect(book.spotting).toEqual({ extra: 100 * MILLI });
    expect(book.units.field_surgeon?.healer).toBe(true);
  });

  it('live and drop-1 content carry none of them', () => {
    for (const b of [liveBook, sigBook]) {
      expect(b.spotting).toBeNull();
      for (const u of Object.values(b.units)) {
        const s = u.sig;
        if (!s) continue;
        expect([s.burn, s.focus, s.backstep, s.overrun, s.rampage, s.marker, s.spotter, s.tunnel, s.role === 'line']).toEqual([false, false, false, false, false, false, false, null, false]);
      }
    }
    // Live content: no card has signature facts at all (A18.17.13).
    expect(Object.values(liveBook.units).every((u) => u.sig === null)).toBe(true);
    expect(sigBook.links?.firingLine).toBeUndefined();
    expect(sigBook.links?.square).toBeUndefined();
  });
});

describe('the drop-2 tier columns', () => {
  it('answers from III, plans from V', () => {
    expect([2, 3, 4, 5, 10].map((t) => tierParams(t).sig2Answers)).toEqual([false, true, true, true, true]);
    expect([3, 4, 5, 10].map((t) => tierParams(t).sig2Plans)).toEqual([false, false, true, true]);
  });
});

describe('Tunnel: the enemy trail (A18.17.17, item51 4.2)', () => {
  const sapperAt = (pLu: number) => sigUnit(FOE, 'sapper', pLu);
  const burrowed = (u: Observation['units'][number]): Observation['units'][number] => ({ ...u, burrowed: true });
  const at = (units: Observation['units'], o: { gold?: number; queue?: string[] } = {}) =>
    observation({ side: ME, tick: 2400, ageIndex: 4, gold: o.gold ?? 300 * MILLI, treasury: 3, mountsOwned: 2, tray: INDUSTRIAL_TRAY, turretCards: INDUSTRIAL_TURRETS, queue: o.queue ?? [], units });

  it('counts a burrowed tunneler as a base threat for the turrets (III+), wherever it is', () => {
    const v = viewOf(at([burrowed(sapperAt(900))]), book);
    expect(tunnelThreat(v)).toBe(200);
    expect(tunnelThreat(viewOf(at([sapperAt(900)]), book))).toBe(0);
    const on = decide(at([burrowed(sapperAt(900))]), 3);
    const off = decide(at([burrowed(sapperAt(900))]), 3, { sig2Answers: false });
    expect(on.turretPressureBp).toBeGreaterThan(off.turretPressureBp);
    expect(off.turretPressureBp).toBe(decide(at([]), 3).turretPressureBp);
  });

  it('estimates when it surfaces from its speed', () => {
    const v = viewOf(at([burrowed(sapperAt(40 + 85))]), book);
    const u = v.foes[0];
    if (!u) throw new Error('no foe');
    const speed = u.def?.speed ?? 0;
    expect(surfaceEta(u)).toBe(Math.ceil((85 * 20) / speed));
    expect(surfaceEta({ ...u, p: 30 * MILLI })).toBe(0);
  });

  it('wants a gate turret that reaches the surfacing point', () => {
    const mortar = book.turrets.boiler_mortar;
    const hammer = book.turrets.steam_hammer;
    const gatling = book.turrets.gatling_gun;
    if (!mortar || !hammer || !gatling) throw new Error('turrets');
    const foes = viewOf(at([burrowed(sapperAt(900))]), book).foes;
    expect(mortar.minRange).toBeGreaterThan(40 * MILLI);
    expect(tunnelTurretValue(1000, mortar, foes)).toBe(1);
    expect(tunnelTurretValue(1000, hammer, foes)).toBe(Math.trunc((1000 * (BP + TUNNEL_GATE_TURRET_BP)) / BP));
    expect(tunnelTurretValue(1000, gatling, foes)).toBe(1000);
    expect(tunnelTurretValue(1000, mortar, viewOf(at([sapperAt(900)]), book).foes)).toBe(1000);
  });

  it('trains one melee troop for the gate as a tunneler nears it (V+), not while one stands there or is queued', () => {
    const near = at([burrowed(sapperAt(300))]);
    expect(delta(near, 5, 'riveter', { sig2Plans: false })).toBe(TUNNEL_GUARD_BONUS);
    expect(delta(near, 5, 'carbineer', { sig2Plans: false })).toBe(0);
    // Not the Sapper itself, though it fights in melee range.
    expect(delta(near, 5, 'sapper', { sig2Plans: false })).not.toBe(TUNNEL_GUARD_BONUS);
    expect(decide(near, 5).sig2?.guard).toBe(true);
    // Far off (more than 8 s out), guarded or queued: no guard.
    expect(delta(at([burrowed(sapperAt(1800))]), 5, 'riveter', { sig2Plans: false })).toBe(0);
    expect(delta(at([burrowed(sapperAt(300)), sigUnit(ME, 'riveter', 100)]), 5, 'riveter', { sig2Plans: false })).toBe(0);
    expect(delta(at([burrowed(sapperAt(300))], { queue: ['riveter'] }), 5, 'riveter', { sig2Plans: false })).toBe(0);
    // Tier IV does not guard.
    expect(score(decide(near, 4), 'riveter')).toBe(score(decide(near, 4, { sig2Plans: false }), 'riveter'));
    // A Sapper walking the lane (not burrowed) is answered by the counter matrix as before; one up at the gate
    // (surfaced) still wants its guard.
    expect(delta(at([sapperAt(300)]), 5, 'riveter', { sig2Plans: false })).toBe(0);
    expect(delta(at([sapperAt(40)]), 5, 'riveter', { sig2Plans: false })).toBe(TUNNEL_GUARD_BONUS);
  });

});

describe('Raiders: the same gate guard (F2, PLAN-2 8.1 item 5; V+, drop-2 content only)', () => {
  const at = (units: Observation['units'], o: { queue?: string[] } = {}) =>
    observation({ side: ME, tick: 2400, ageIndex: 4, gold: 300 * MILLI, treasury: 3, mountsOwned: 2, tray: INDUSTRIAL_TRAY, turretCards: INDUSTRIAL_TURRETS, queue: o.queue ?? [], units });
  const raider = (pLu: number) => sigUnit(FOE, 'brigand', pLu);

  it('reads drop 2 from its economy: on for drop-2 content, off for drop 1 and live', () => {
    expect(book.sig2Active).toBe(true);
    expect(sigBook.sig2Active).toBe(false);
    expect(liveBook.sig2Active).toBe(false);
  });

  it('trains one melee troop for the gate while an enemy raider nothing stops runs for it', () => {
    const open = at([raider(600)]);
    expect(delta(open, 5, 'riveter', { sig2Plans: false })).toBe(TUNNEL_GUARD_BONUS);
    expect(delta(open, 5, 'carbineer', { sig2Plans: false })).toBe(0);
    expect(decide(open, 5).sig2?.guard).toBe(true);
    // An own melee troop between it and the gate stops it; a guard queued or at the gate: no guard.
    expect(delta(at([raider(600), sigUnit(ME, 'riveter', 400)]), 5, 'riveter', { sig2Plans: false })).toBe(0);
    expect(delta(at([raider(600)], { queue: ['riveter'] }), 5, 'riveter', { sig2Plans: false })).toBe(0);
    // Own shooters do not stop it.
    expect(delta(at([raider(600), sigUnit(ME, 'carbineer', 400)]), 5, 'riveter', { sig2Plans: false })).toBe(TUNNEL_GUARD_BONUS);
    // Tier IV does not guard.
    expect(score(decide(open, 4), 'riveter')).toBe(score(decide(open, 4, { sig2Plans: false }), 'riveter'));
  });

  it('leaves drop-1 play alone: the same raider on drop 1 trains nothing extra', () => {
    const obs = at([raider(600)]);
    const on = sigDecide(sigBrain({ tier: 5, book: sigBook }).brain, obs, { book: sigBook });
    const off = sigDecide(sigBrain({ tier: 5, book: sigBook, tierOverride: { sig2Plans: false } }).brain, obs, { book: sigBook });
    expect(score(on, 'riveter')).toBe(score(off, 'riveter'));
  });
});

describe('Tunnel: the own tunneler against turtles and forts (V+)', () => {
  const tunnelObs = (stance: 'charge' | 'hold', foe: Partial<Observation['foe']>) =>
    observation({ side: ME, tick: 2400, ageIndex: 4, gold: 400 * MILLI, treasury: 3, stance, tray: INDUSTRIAL_TRAY, turretCards: INDUSTRIAL_TURRETS, foe, units: [sigUnit(FOE, 'carbineer', 1500)] });
  const turrets: Observation['foe']['turrets'] = [{ card: 'gatling_gun', age: 'industrial' }, { card: 'mortar_pit', age: 'industrial' }, null, null];

  it('scores the tunneler up on Charge against a held line or two turrets, down off Charge', () => {
    expect(delta(tunnelObs('charge', { stance: 'hold' }), 5, 'sapper', { sig2Plans: false })).toBe(TUNNEL_USE_BONUS);
    expect(delta(tunnelObs('charge', {}), 5, 'sapper', { sig2Plans: false })).toBe(0);
    expect(delta(tunnelObs('hold', { stance: 'hold' }), 5, 'sapper', { sig2Plans: false })).toBe(-TUNNEL_OFF_CHARGE_PENALTY);
    expect(delta(tunnelObs('charge', { stance: 'hold' }), 5, 'riveter', { sig2Plans: false })).toBe(0);
  });

  it('reads a turtle from a held line, two built turrets or a built fort', () => {
    expect(tunnelOpen(viewOf(tunnelObs('charge', { turrets }), book))).toBe(true);
    expect(tunnelOpen(viewOf(tunnelObs('charge', { turrets: [turrets[0] ?? null, null, null, null] }), book))).toBe(false);
    expect(tunnelOpen(viewOf(tunnelObs('charge', { stance: 'hold' }), book))).toBe(true);
    expect(tunnelOpen(viewOf(tunnelObs('charge', {}), book))).toBe(false);
  });
});

describe('Burn against healers (III+, the vsHeal hint)', () => {
  const burnObs = (foeUnits: Observation['units'], scouted: string[] = []) =>
    observation({ side: ME, tick: 2400, ageIndex: 2, gold: 600 * MILLI, treasury: 3, tray: ['footman', 'longbowman', 'lindworm', 'pikeman'], foe: { scouted }, units: foeUnits });

  it('scores Burn cards up while the enemy fields a healer on the lane or on its Scouted list', () => {
    expect(delta(burnObs([sigUnit(FOE, 'field_surgeon', 1500), sigUnit(FOE, 'fusilier', 1400)]), 3, 'lindworm', { sig2Answers: false })).toBe(BURN_VS_HEAL_BONUS);
    expect(delta(burnObs([sigUnit(FOE, 'fusilier', 1400)], ['field_surgeon']), 3, 'lindworm', { sig2Answers: false })).toBe(BURN_VS_HEAL_BONUS);
    expect(delta(burnObs([sigUnit(FOE, 'fusilier', 1400)]), 3, 'lindworm', { sig2Answers: false })).toBe(0);
    expect(delta(burnObs([sigUnit(FOE, 'field_surgeon', 1500)]), 3, 'footman', { sig2Answers: false })).toBe(0);
    expect(decide(burnObs([sigUnit(FOE, 'field_surgeon', 1500)]), 3).sig2?.burn).toBe(true);
  });
});

describe('Spotting: a marker kept alive behind own guns (V+)', () => {
  const spotObs = (units: Observation['units'], queue: string[] = []) =>
    observation({ side: ME, tick: 2400, ageIndex: 4, gold: 400 * MILLI, treasury: 3, tray: INDUSTRIAL_TRAY, turretCards: INDUSTRIAL_TURRETS, queue, units: [sigUnit(FOE, 'carbineer', 1500), ...units] });

  it('scores the marker up while own Spotting guns have none', () => {
    expect(delta(spotObs([sigUnit(ME, 'trench_mortar', 200)]), 5, 'flare_spotter', { sig2Plans: false })).toBe(MARKER_BONUS);
    expect(delta(spotObs([], ['trench_mortar']), 5, 'flare_spotter', { sig2Plans: false })).toBe(MARKER_BONUS);
    expect(delta(spotObs([sigUnit(ME, 'trench_mortar', 200), sigUnit(ME, 'flare_spotter', 150)]), 5, 'flare_spotter', { sig2Plans: false })).toBe(0);
    expect(delta(spotObs([sigUnit(ME, 'carbineer', 200)]), 5, 'flare_spotter', { sig2Plans: false })).toBe(0);
    expect(delta(spotObs([sigUnit(ME, 'trench_mortar', 200)]), 5, 'trench_mortar', { sig2Plans: false })).toBe(0);
  });
});

describe('the Firing Line: line cards in pairs of one card, Hold to gather (V+)', () => {
  const GATE_TURRETS: Observation['foe']['turrets'] = [{ card: 'gatling_gun', age: 'industrial' }, { card: 'mortar_pit', age: 'industrial' }, null, null];
  const waveObs = (o: { tick?: number; queue?: string[] } = {}) =>
    observation({ side: ME, tick: o.tick ?? 2400, ageIndex: 4, gold: 800 * MILLI, treasury: 3, stance: 'hold', tray: ['riveter', 'carbineer', 'steam_golem', 'bomb_bowler', 'iron_mantlet'], turretCards: INDUSTRIAL_TURRETS, queue: o.queue ?? [], foe: { turrets: GATE_TURRETS } });

  it('a line card trained in a banked wave makes its own card (not another line card) score the pair bonus next', () => {
    const { brain } = sigBrain({ tier: 5, book });
    const first = sigDecide(brain, waveObs(), { book });
    expect(first.action).toMatchObject({ kind: 'train', card: 'carbineer' });
    const next = waveObs({ tick: 2440, queue: ['carbineer'] });
    const paired = sigDecide(brain, next, { book });
    const fresh = sigDecide(sigBrain({ tier: 5, book }).brain, next, { book });
    expect(score(paired, 'carbineer') - score(fresh, 'carbineer')).toBe(PAIR_BONUS);
    expect(score(paired, 'bomb_bowler')).toBe(score(fresh, 'bomb_bowler'));
  });

  it('waits at the flag while a lone line troop has its partner on the way, then charges', () => {
    const held = (units: Observation['units'], o: { tick?: number; queue?: string[] } = {}) =>
      observation({ side: ME, tick: o.tick ?? 2400, ageIndex: 4, gold: 0, treasury: 3, stance: 'hold', queue: o.queue ?? [], units });
    const { brain } = sigBrain({ tier: 5, book });
    const coming = [sigUnit(ME, 'carbineer', 320), sigUnit(ME, 'carbineer', 60)];
    expect(stanceTo(sigDecide(brain, held(coming), { book }), 'charge')).toBe(false);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5, book }).brain, held([sigUnit(ME, 'carbineer', 320)], { queue: ['carbineer'] }), { book }), 'charge')).toBe(false);
    // Together at the flag, or alone with none coming: go.
    expect(stanceTo(sigDecide(sigBrain({ tier: 5, book }).brain, held([sigUnit(ME, 'carbineer', 320), sigUnit(ME, 'carbineer', 300)]), { book }), 'charge')).toBe(true);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5, book }).brain, held([sigUnit(ME, 'carbineer', 320)]), { book }), 'charge')).toBe(true);
    // At most FORM_UP_TICKS, and tier IV never waits.
    expect(stanceTo(sigDecide(brain, held(coming, { tick: 2400 + FORM_UP_TICKS + 20 }), { book }), 'charge')).toBe(true);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5, book, tierOverride: { sig2Plans: false } }).brain, held(coming), { book }), 'charge')).toBe(true);
  });
});

describe('the Square: no charge into it, guns first (V+)', () => {
  const sqObs = (formation: 'square' | 'firingLine' | undefined, stance: 'charge' | 'hold' = 'charge', mine: Observation['units'] = []) =>
    observation({
      side: ME,
      tick: 2400,
      ageIndex: 3,
      gold: stance === 'hold' ? 0 : 600 * MILLI,
      treasury: 3,
      stance,
      tray: ['corsair', 'fusilier', 'cuirassier', 'grenadier', 'hussar', 'coehorn_crew'],
      units: [sigUnit(FOE, 'fusilier', 1300, formation ? { formation } : {}), sigUnit(FOE, 'fusilier', 1330, formation ? { formation } : {}), ...mine],
    });

  it('scores chargers and leapers down and guns up against a Square or a line that would form one', () => {
    for (const f of ['square', 'firingLine'] as const) {
      const obs = sqObs(f);
      expect(delta(obs, 5, 'hussar', { sig2Plans: false })).toBe(-SQUARE_CHARGE_PENALTY);
      expect(delta(obs, 5, 'grenadier', { sig2Plans: false })).toBe(SQUARE_GUN_BONUS);
      expect(delta(obs, 5, 'coehorn_crew', { sig2Plans: false })).toBe(SQUARE_GUN_BONUS);
      expect(delta(obs, 5, 'corsair', { sig2Plans: false })).toBe(0);
      expect(decide(obs, 5).sig2?.square).toBe(true);
    }
    expect(delta(sqObs(undefined), 5, 'hussar', { sig2Plans: false })).toBe(0);
  });

  it('keeps held chargers or leapers at the flag while a Square stands ahead within their reach', () => {
    const hussar = [sigUnit(ME, 'hussar', 320)];
    const ahead = (f: 'square' | undefined, pFoe: number) =>
      observation({ side: ME, tick: 2400, ageIndex: 3, gold: 0, treasury: 3, stance: 'hold', units: [...hussar, sigUnit(FOE, 'fusilier', pFoe, f ? { formation: f } : {})] });
    expect(stanceTo(decide(ahead('square', 450), 5), 'charge')).toBe(false);
    expect(stanceTo(decide(ahead(undefined, 450), 5), 'charge')).toBe(true);
    expect(stanceTo(decide(ahead('square', 450), 5, { sig2Plans: false }), 'charge')).toBe(true);
    // Out of their reach (beyond the trigger), the push goes.
    expect(stanceTo(decide(ahead('square', 900), 5), 'charge')).toBe(true);
  });
});
