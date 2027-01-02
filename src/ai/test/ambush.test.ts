/**
 * Lady Angler's personality, `ambush` (the Samurai Age's build, `docs/design-history/item15-samurai-age.md` 7.1): the
 * lure (rule 2), the ambush drop (rule 3) and the bank-then-push around the foe's evolve (rule 4). No live General
 * plays any of them.
 */
import { describe, expect, it } from 'vitest';
import type { Command, Observation } from '@/contracts';
import { contentFor } from '@/content/drops';
import { ANGLER, SHOGUN } from '@/content/raw/shogun';
import { botProfile, createBot, personalityFor } from '@/ai';
import { content, observation, unit } from './helpers';

const s2 = contentFor({ signatures: 2, shogun: true });
const TRAY = ['pike_pair', 'foot_samurai', 'whistle_archer', 'teppo_gunner', 'naginata_sweeper', 'rice_steward', 'taketaba_bearer'];

/** Lady Angler at tier VI on her own age, seat 1, seed 7. */
function angler() {
  return createBot(botProfile(s2, { generalId: ANGLER, tier: 6 }), 1, 7, s2);
}

/** Past the opening build (30 s), where the shared rules decide. */
const T0 = 1000;

/** The commands over `ticks` ticks of one observation (its tick moving on), from a fresh bot. */
function run(make: (tick: number) => Observation, ticks: number, bot = angler(), from = T0): Command[] {
  const out: Command[] = [];
  for (let t = from; t < from + ticks; t += 1) out.push(...bot.onTick(make(t)));
  return out;
}

/** As {@link run}, with the observed stance following the stance commands (as the sim would). */
function runStance(make: (tick: number, stance: Stance) => Observation, ticks: number, start: Stance = 'hold', bot = angler(), from = T0): Stance[] {
  const out: Stance[] = [];
  let stance = start;
  for (let t = from; t < from + ticks; t += 1) {
    for (const c of bot.onTick(make(t, stance))) {
      if (c.t !== 'stance') continue;
      stance = c.mode;
      out.push(c.mode);
    }
  }
  return out;
}
type Stance = 'charge' | 'hold' | 'fallback';

/** A `w1.shogun` observation (the window's one age, position 0), Lady Angler holding unless `o` says otherwise. */
const shogunObs = (tick: number, o: Parameters<typeof observation>[0] = {}): Observation => ({
  ...observation({ tick, ageIndex: 0, tray: TRAY, turretCards: ['arrow_slit', 'long_gallery'], stance: 'hold', ...o, foe: { ageIndex: 0, ...o.foe } }),
  ages: [SHOGUN],
});
/** A `w2.medieval` observation at the Samurai Age (position 1), for the foe's evolve. */
const w2Obs = (tick: number, o: Parameters<typeof observation>[0] = {}): Observation => ({
  ...observation({ tick, ageIndex: 1, tray: TRAY, turretCards: ['arrow_slit', 'long_gallery'], stance: 'hold', ...o, foe: { ageIndex: 0, ...o.foe } }),
  ages: ['medieval', SHOGUN],
});

const stances = (cs: Command[]) => cs.filter((c): c is Extract<Command, { t: 'stance' }> => c.t === 'stance').map((c) => c.mode);

describe('the ambush personality', () => {
  it('is Lady Angler\'s alone', () => {
    const p = personalityFor(s2, ANGLER);
    expect(p).toMatchObject({ id: 'ambush', lure: true, ambushDrop: true, evolvePush: true, holdAnyTier: true });
    for (const id of (content as unknown as typeof s2).generals.order) {
      const q = personalityFor(content, id);
      expect([q.lure, q.ambushDrop, q.evolvePush], id).toEqual([false, false, false]);
    }
  });
});

describe('rule 2: the lure', () => {
  const mine = [unit(1, 'pike_pair', 600), unit(1, 'foot_samurai', 590)];

  it('falls back when a foe Heavy comes within 300 lu of her front, then holds again', () => {
    const near = (tick: number, stance: Stance) => shogunObs(tick, { stance, units: [...mine, unit(0, 'greatsword_knight', 820)] });
    const cs = runStance(near, 400);
    expect(cs.slice(0, 2)).toEqual(['fallback', 'hold']);
  });

  it('does not fall back for a light troop at the same distance, or a Heavy far away', () => {
    expect(stances(run((tick) => shogunObs(tick, { units: [...mine, unit(0, 'footman', 820)] }), 200))).not.toContain('fallback');
    expect(stances(run((tick) => shogunObs(tick, { units: [...mine, unit(0, 'greatsword_knight', 1100)] }), 200))).not.toContain('fallback');
  });
});

describe('rule 4: bank, then push', () => {
  it('charges in the 20 s after the foe evolves, where the shared rules would hold', () => {
    const bot = angler();
    // Two turrets and a foe army a little bigger than hers: the shared rules hold at the flag
    const mine = [unit(1, 'pike_pair', 400), unit(1, 'foot_samurai', 390), unit(1, 'teppo_gunner', 320)];
    const foe = [unit(0, 'footman', 1300), unit(0, 'footman', 1310), unit(0, 'longbowman', 1400), unit(0, 'longbowman', 1410)];
    const at = (foeAge: number) => (tick: number, stance: Stance) =>
      w2Obs(tick, { stance, units: [...mine, ...foe], turrets: [{ card: 'arrow_slit', level: 1 }, { card: 'long_gallery', level: 1 }, null, null] as never, foe: { ageIndex: foeAge, xpBp: 0 } });
    // Before the evolve the shared rules hold at least once; in the 20 s after it every stance she sends is a charge
    expect(runStance(at(0), 300, 'hold', bot, T0)).toContain('hold');
    const after = runStance(at(1), 400, 'hold', bot, T0 + 300);
    expect(after.length).toBeGreaterThan(0);
    expect(new Set(after)).toEqual(new Set(['charge']));
    // ... for 20 s only: then the shared rules again
    expect(runStance(at(1), 400, 'charge', bot, T0 + 900)).toContain('hold');
  });

  it('spends nothing while the foe\'s XP bar is nearly full, and spends again after 15 s', () => {
    const SPEND = ['train', 'research', 'buildTurret', 'buyMount', 'replaceTurret', 'turretRank', 'fort'];
    const trains = (cs: Command[]) => cs.filter((c) => SPEND.includes(c.t)).length;
    const rich = (xpBp: number) => (tick: number) => shogunObs(tick, { gold: 900000, stance: 'hold', foe: { ageIndex: 3, xpBp } });
    expect(trains(run(rich(2000), 200))).toBeGreaterThan(0);
    const bot = angler();
    expect(trains(run(rich(9000), 280, bot, T0))).toBe(0);
    expect(trains(run(rich(9000), 200, bot, T0 + 300))).toBeGreaterThan(0);
  });
});

describe('rule 3: the ambush drop', () => {
  const field = { home: null, field: { card: 'reed_beds', ppm: 1000000, cost: 75, reloadMs: 30000, rateBp: 10000 } };
  const mine = [unit(1, 'pike_pair', 300), unit(1, 'teppo_gunner', 250)];

  it('waits while the foe\'s front is in its own half or has fewer than two shooters behind it', () => {
    const early = (tick: number) => shogunObs(tick, { gold: 300000, powers: field, units: [...mine, unit(0, 'footman', 1300), unit(0, 'longbowman', 1400), unit(0, 'longbowman', 1450)] });
    expect(run(early, 300).filter((c) => c.t === 'power')).toEqual([]);
    const alone = (tick: number) => shogunObs(tick, { gold: 300000, powers: field, units: [...mine, unit(0, 'footman', 800), unit(0, 'longbowman', 900)] });
    expect(run(alone, 300).filter((c) => c.t === 'power')).toEqual([]);
  });

  it('rallies as soon as the foe\'s front passes mid-lane with two shooters behind it and a front troop of hers in contact', () => {
    const foes = [unit(0, 'footman', 800), unit(0, 'longbowman', 900), unit(0, 'longbowman', 950)];
    const ready = (tick: number) => shogunObs(tick, { gold: 300000, powers: field, units: [...mine, unit(1, 'foot_samurai', 820), ...foes] });
    const casts = run(ready, 300).filter((c) => c.t === 'power');
    expect(casts.length).toBeGreaterThan(0);
    expect(casts[0]).toMatchObject({ slot: 'field' });
    // the same ambush with nobody of hers in contact: a rally would buff nobody who fights (mutation: the contact check dropped)
    const apart = (tick: number) => shogunObs(tick, { gold: 300000, powers: field, units: [...mine, ...foes] });
    expect(run(apart, 300).filter((c) => c.t === 'power')).toEqual([]);
  });
});
