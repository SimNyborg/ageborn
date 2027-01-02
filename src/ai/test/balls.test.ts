/**
 * Held long-range balls (SIG-AI job 2, `balls.ts`): from tier V the bot reads Long range troops from their cards and
 * answers a held ball of them: early waves at its plain value, training instead of banking while a set one masses,
 * no War Council item then, no bait into it, and healers and splash in the train scores. Live content, Medieval: the
 * Yeoman Archer is the Long range Rare (an arc, range 430, minimum 90), the Longbowman the Ranged Common (230).
 *
 * Held shield balls (SIG-AI job 3): a held line with Shield Wall troops in front (the Footman's `resist` on the live
 * content, Cover in drop 1), read once the enemy has held it 20 s and remembered 2 minutes: waves at parity with its
 * plain value, no Heavies and no long run of one card (job 4: 4 to 6 in a row, drawn per run; the bot keeps its card
 * variety).
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { MILLI, seedSfc32 } from '@/core';
import {
  BALL_SPLASH_BONUS,
  BALL_SUPPORT_BONUS,
  ballMixBonus,
  isLineBall,
  isShieldBall,
  LINE_BALL_ANSWER_BONUS,
  LINE_BALL_FRONT_BP,
  LINE_BALL_FRONT_MIN,
  LINE_BALL_MIN_VALUE,
  LINE_BALL_READ_TICKS,
  lineAnswers,
  lineFrontValue,
  LONG_RANGE_BALL_MIN,
  longRangeValue,
  SHIELD_BALL_BASE_TURRETS,
  SHIELD_BALL_HEAVY_PENALTY,
  SHIELD_BALL_MEMORY_TICKS,
  SHIELD_BALL_READ_TICKS,
  SHIELD_BALL_RUN_MAX,
  SHIELD_BALL_RUN_MIN,
  SHIELD_BALL_RUN_PENALTY,
  shieldMixBonus,
  shieldRunCap,
  shieldWallValue,
} from '../balls';
import type { Brain } from '../brain';
import { BotMemory } from '../memory';
import { tierParams } from '../tiers';
import { liveBook, observation, sigBook, sigBrain, unit, viewOf } from './sigHelpers';

const book = liveBook;
/** A card's price in whole gold (the book keeps milli-gold). */
const cost = (id: string): number => book.content.units[id]?.cost ?? 0;
const TRAY = ['footman', 'longbowman', 'destrier_knight', 'pikeman', 'friar'];

/** A Medieval lane seen by the bot (side 0): its units and the enemy's at whole-lu p in its frame. */
function lane(o: { mine?: [string, number][]; foes: [string, number][]; foeStance?: 'hold' | 'charge'; tick?: number; gold?: number; foePowerFull?: boolean; myTurret?: boolean }): Observation {
  return observation({
    // One own turret up and a free mount, the income picks owned (no Treasury goal holds the turrets back).
    ...(o.myTurret
      ? {
          turrets: [{ card: 'crossbow_nest', age: 'medieval' }, null, null, null],
          mountsOwned: 2,
          turretCards: ['crossbow_nest', 'pitch_cauldron'],
          research: { owned: ['economy.granary', 'economy.market'], current: null, progressBp: 0, ranksOpen: 1 },
        }
      : {}),
    side: 0,
    tick: o.tick ?? 1200,
    ageIndex: 2,
    gold: o.gold ?? 0,
    stance: 'hold',
    holdP: 400,
    tray: TRAY,
    foe: {
      stance: o.foeStance ?? 'hold',
      ageIndex: 2,
      turrets: [{ card: 'crossbow_nest', age: 'medieval' }, { card: 'pitch_cauldron', age: 'medieval' }, null, null],
      ...(o.foePowerFull ? { powers: { home: { card: null, ppm: 1_000_000 }, field: { card: null, ppm: 0 } } } : {}),
    },
    units: [...(o.mine ?? []).map(([c, p]) => unit(0, c, p)), ...o.foes.map(([c, p]) => unit(1, c, p))],
  });
}

/** A held ball at the enemy's flag (bot frame 1,200-1,400): with two Yeoman Archers, or with Longbowmen instead. */
const ball = (longRange: boolean): [string, number][] => [
  [longRange ? 'yeoman_archer' : 'longbowman', 1360],
  [longRange ? 'yeoman_archer' : 'longbowman', 1380],
  ['longbowman', 1250],
  ['footman', 1200],
  ['friar', 1300],
];

/** Decisions on the same lane at `ticks` (one brain and memory), the last trace returned. */
function decideAt(brain: Brain, make: (tick: number) => Observation, ticks: number[]) {
  const mem = new BotMemory(book);
  let trace = null as ReturnType<Brain['decide']> | null;
  for (const tick of ticks) {
    const obs = make(tick);
    mem.observe(obs);
    trace = brain.decide(viewOf(obs, book), mem, seedSfc32(`balls-${tick}`));
  }
  return trace as ReturnType<Brain['decide']>;
}

describe('held long-range balls (SIG-AI job 2)', () => {
  it('answers from tier V', () => {
    expect(tierParams(4).answersBall).toBe(false);
    expect(tierParams(5).answersBall).toBe(true);
    expect(tierParams(10).answersBall).toBe(true);
  });

  it('reads Long range troops from their cards: a Ranged arc with a minimum range, not any shooter', () => {
    expect(book.units['yeoman_archer']?.shot?.minRange).toBe(90 * MILLI);
    expect(book.units['longbowman']?.shot?.minRange).toBe(0);
    const v = viewOf(lane({ foes: ball(true) }), book);
    expect(longRangeValue(v)).toBe(2 * cost('yeoman_archer'));
    expect(longRangeValue(v)).toBeGreaterThanOrEqual(LONG_RANGE_BALL_MIN);
    expect(longRangeValue(viewOf(lane({ foes: ball(false) }), book))).toBe(0);
  });

  it('trains healers and splash against it', () => {
    const card = (id: string) => book.units[id]!;
    expect(ballMixBonus(card('friar'))).toBe(BALL_SUPPORT_BONUS);
    expect(ballMixBonus(card('grenadier'))).toBe(BALL_SPLASH_BONUS);
    expect(ballMixBonus(card('footman'))).toBe(0);
    // A strong army (the gate passes either way): the same decision with the rules on and off differs by the bonus.
    const mine: [string, number][] = Array.from({ length: 6 }, (_, i) => ['destrier_knight', 400 - i * 5] as [string, number]);
    const score = (answersBall: boolean, id: string): number =>
      decideAt(sigBrain({ tier: 7, book, tierOverride: { answersBall } }).brain, (tick) => lane({ tick, gold: 500 * MILLI, mine, foes: ball(true) }), [1200]).candidates.find((c) => c.action.kind === 'train' && c.action.card === id)?.score ?? -1;
    expect(score(true, 'friar') - score(false, 'friar')).toBe(BALL_SUPPORT_BONUS);
    expect(score(true, 'footman') - score(false, 'footman')).toBe(0);
  });

  it('fights a held long-range ball at its plain value, not its turrets and the held-line bonus', () => {
    // Held 25 s: a set ball. Two enemy turrets stand at its gate (300 each in D).
    const ticks = [1200, 1200 + 25 * 20];
    const value = ball(true).reduce((a, [c]) => a + cost(c), 0);
    const lr = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine: [['footman', 400]], foes: ball(true) }), ticks);
    expect(lr.defence).toBe(value);
    // The same ball without Long range troops keeps the held-line reading (VI+): the turrets plus 1.5 × its value.
    const plain = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine: [['footman', 400]], foes: ball(false) }), ticks);
    expect(plain.defence).toBe(600 + Math.trunc((ball(false).reduce((a, [c]) => a + cost(c), 0) * 15000) / 10000));
  });

  it('sends a wave at 0.6 of the ball, where a ball without Long range troops still banks', () => {
    // 450 gold of troops against a 425-gold ball: well short of the old gate (1.3 × 1.15 × D), past 0.6 × D.
    const mine: [string, number][] = [['destrier_knight', 400], ['destrier_knight', 395], ['footman', 390], ['footman', 385], ['footman', 380]];
    const lr = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine, foes: ball(true) }), [1200]);
    expect(lr.pushOk).toBe(true);
    const plain = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine, foes: ball(false) }), [1200]);
    expect(plain.pushOk).toBe(false);
  });

  it('a set long-range ball is matched by training, not banking, while the army is worth less', () => {
    // Held for 25 s: the ball is set; the bot's 50-gold army is far behind it.
    const ticks = [1200, 1200 + 25 * 20];
    const lr = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, gold: 100 * MILLI, mine: [['footman', 400]], foes: [...ball(true), ['destrier_knight', 1210], ['destrier_knight', 1220]] }), ticks);
    expect(lr.pushOk).toBe(false);
    expect(lr.banking).toBe(false);
    const plain = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, gold: 100 * MILLI, mine: [['footman', 400]], foes: [...ball(false), ['destrier_knight', 1210], ['destrier_knight', 1220]] }), ticks);
    expect(plain.banking).toBe(true);
  });

  it('makes no over-commit into a held ball it reads, where it would against the same army on Charge (F1-AI)', () => {
    const forced = () => sigBrain({ tier: 7, book, tierOverride: { mistakeBp: 10000 } }).brain;
    const held = decideAt(forced(), (tick) => lane({ tick, mine: [['footman', 400]], foes: ball(true) }), [1200]);
    expect(held.mistake).not.toBe('overCommit');
    const open = decideAt(forced(), (tick) => lane({ tick, mine: [['footman', 400]], foes: ball(true), foeStance: 'charge' }), [1200]);
    expect(open.mistake).toBe('overCommit');
  });

  it('sends no bait into a held long-range ball', () => {
    // A wave's worth banked, the gate passed and the enemy's Home ring full: the bait's cheap trains (score 16,000)
    // go into a ball without Long range troops, never into one with them.
    const mine: [string, number][] = Array.from({ length: 6 }, (_, i) => ['destrier_knight', 400 - i * 5] as [string, number]);
    const bait = (longRange: boolean): boolean =>
      decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, gold: 400 * MILLI, mine, foes: ball(longRange), foePowerFull: true }), [1200]).candidates.some((c) => c.action.kind === 'train' && c.score === 16000);
    expect(bait(false)).toBe(true);
    expect(bait(true)).toBe(false);
  });
});

/** A held shield ball at the enemy's flag: four Footmen (Shield Wall) in front of Longbowmen and a Friar. */
const shieldBall: [string, number][] = [
  ['footman', 1200],
  ['footman', 1205],
  ['footman', 1210],
  ['footman', 1215],
  ['longbowman', 1300],
  ['longbowman', 1310],
  ['friar', 1320],
];
/** The same value with one Footman: a held ball, not a shield ball. */
const plainBall: [string, number][] = [['footman', 1200], ['bonker', 1205], ['bonker', 1210], ['bonker', 1215], ['longbowman', 1300], ['longbowman', 1310], ['friar', 1320]];
const worth = (us: [string, number][]): number => us.reduce((a, [c]) => a + cost(c), 0);
/** The first decision on a fresh hold, and one after the read delay plus 5 s. */
const READ = [1200, 1200 + SHIELD_BALL_READ_TICKS + 100];

describe('held shield balls (SIG-AI job 3)', () => {
  it('reads Shield Wall troops from their cards: the live resist and the drop-1 Cover', () => {
    for (const id of ['hide_shield', 'shield_bearer', 'footman', 'highlander', 'iron_mantlet']) expect(liveBook.units[id]?.shieldWall, id).toBe(true);
    for (const id of ['bonker', 'longbowman', 'destrier_knight', 'pikeman', 'friar']) expect(liveBook.units[id]?.shieldWall, id).toBe(false);
    // Drop 1 gives Hide Shield, Shield Bearer and Footman Cover in place of the resist; the Legion's testudo counts too
    // (F1-AI, PLAN 10.1 decision 2).
    for (const id of ['hide_shield', 'shield_bearer', 'footman', 'legion']) expect(sigBook.units[id]?.shieldWall, id).toBe(true);
  });

  it('is a held line with a quarter or more of Shield Wall troops, at least two of them, between mid-lane and the gate zone', () => {
    expect(isShieldBall(100, 400)).toBe(true);
    expect(isShieldBall(100, 401)).toBe(false);
    expect(isShieldBall(75, 300)).toBe(false);
    const v = viewOf(lane({ foes: [...shieldBall, ['footman', 1800], ['footman', 900]] }), book);
    expect(shieldWallValue(v, 1000 * MILLI, 1500 * MILLI)).toBe(4 * cost('footman'));
    expect(isShieldBall(4 * cost('footman'), worth(shieldBall))).toBe(true);
    expect(isShieldBall(cost('footman'), worth(plainBall))).toBe(false);
  });

  it('reads it once the enemy has held 20 s, not on the first frame, then fights it at its plain value', () => {
    const first = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine: [['footman', 400]], foes: shieldBall }), [1200]);
    expect(first.ball).toBe(null);
    expect(first.defence).toBe(600 + worth(shieldBall));
    const read = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine: [['footman', 400]], foes: shieldBall }), READ);
    expect(read.ball).toBe('shield');
    expect(read.defence).toBe(worth(shieldBall));
    // The plain ball keeps the held-line reading (VI+): the turrets plus 1.5 × its value once set.
    const plain = decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine: [['footman', 400]], foes: plainBall }), READ);
    expect(plain.ball).toBe(null);
    expect(plain.defence).toBe(600 + Math.trunc((worth(plainBall) * 15000) / 10000));
  });

  it('sends a wave at parity with it, where a plain held ball still banks', () => {
    // 4 Destrier Knights (600 gold) against a 460-gold ball: past 1.0 × its value, far short of the held-line gate
    // (1.3 × 1.15 × (600 + 1.5 × the value)) and of A18.6's thin-army push (1.5 × the enemy army).
    const mine: [string, number][] = Array.from({ length: 4 }, (_, i) => ['destrier_knight', 400 - i * 5] as [string, number]);
    expect(decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine, foes: shieldBall }), READ).pushOk).toBe(true);
    expect(decideAt(sigBrain({ tier: 7, book }).brain, (tick) => lane({ tick, mine, foes: plainBall }), READ).pushOk).toBe(false);
  });

  it('leaves its Heavies out against it, also while it charges, for 2 minutes after the bot last saw it', () => {
    const card = (id: string) => book.units[id]!;
    expect(shieldMixBonus(card('destrier_knight'), 0, 0)).toBe(-SHIELD_BALL_HEAVY_PENALTY);
    expect(shieldMixBonus(card('footman'), 0, 0)).toBe(0);
    const mine: [string, number][] = Array.from({ length: 8 }, (_, i) => ['destrier_knight', 400 - i * 5] as [string, number]);
    const charging: [string, number][] = shieldBall.map(([c, p]) => [c, p - 500]);
    const decide = (answersBall: boolean, after: number) => {
      const ticks = [...READ, READ[1]! + after];
      const make = (tick: number) => (tick > READ[1]! ? lane({ tick, gold: 500 * MILLI, mine, foes: charging, foeStance: 'charge' }) : lane({ tick, gold: 500 * MILLI, mine, foes: shieldBall }));
      // Tier V reads no held line (VI+), so the gate passes with the rules on and off alike.
      return decideAt(sigBrain({ tier: 5, book, tierOverride: { answersBall } }).brain, make, ticks);
    };
    const score = (t: ReturnType<typeof decide>, id: string): number => t.candidates.find((c) => c.action.kind === 'train' && c.action.card === id)?.score ?? -1;
    // 10 s into the charge: still read; the penalty rides the attack clock like every train term (±1 for truncation).
    const [on, off] = [decide(true, 200), decide(false, 200)];
    expect(on.ball).toBe('shield');
    expect(Math.abs(score(on, 'destrier_knight') - score(off, 'destrier_knight') + Math.trunc((SHIELD_BALL_HEAVY_PENALTY * on.clockBp) / 10000))).toBeLessThanOrEqual(1);
    expect(score(on, 'footman') - score(off, 'footman')).toBe(0);
    // Past the memory: no penalty (the reading has lapsed).
    const [late, lateOff] = [decide(true, SHIELD_BALL_MEMORY_TICKS + 20), decide(false, SHIELD_BALL_MEMORY_TICKS + 20)];
    expect(late.ball).toBe(null);
    expect(score(late, 'destrier_knight') - score(lateOff, 'destrier_knight')).toBe(0);
  });

  it('ends a run of one card after 4 to 6, drawn for each run, and only once a run is drawn', () => {
    const card = (id: string) => book.units[id]!;
    expect(shieldMixBonus(card('footman'), 3, 4)).toBe(0);
    expect(shieldMixBonus(card('footman'), 4, 4)).toBe(-SHIELD_BALL_RUN_PENALTY);
    expect(shieldMixBonus(card('footman'), 5, 6)).toBe(0);
    expect(shieldMixBonus(card('destrier_knight'), 6, 6)).toBe(-SHIELD_BALL_HEAVY_PENALTY - SHIELD_BALL_RUN_PENALTY);
    expect(shieldMixBonus(card('footman'), 9, 0)).toBe(0);
    const caps = Array.from({ length: 60 }, (_, k) => shieldRunCap(seedSfc32(`cap-${k}`)));
    expect(Math.min(...caps)).toBe(SHIELD_BALL_RUN_MIN);
    expect(Math.max(...caps)).toBe(SHIELD_BALL_RUN_MAX);
    expect(new Set(caps).size).toBe(SHIELD_BALL_RUN_MAX - SHIELD_BALL_RUN_MIN + 1);
  });

  it('trains no card more than six times in a row against it, where its plain scores repeat one card (S2-1)', () => {
    // The same lane every second for 14 decisions (nothing it trains reaches the lane, so its plain scores do not move).
    const mine: [string, number][] = Array.from({ length: 8 }, (_, i) => ['destrier_knight', 400 - i * 5] as [string, number]);
    const trains = (answersBall: boolean): string[] => {
      const { brain } = sigBrain({ tier: 5, book, tierOverride: { answersBall } });
      const mem = new BotMemory(book);
      const out: string[] = [];
      for (const tick of [...READ, ...Array.from({ length: 14 }, (_, k) => READ[1]! + 20 * (k + 1))]) {
        // The income picks owned (`myTurret`): no Treasury goal takes the gold.
        const obs = lane({ tick, gold: 500 * MILLI, mine, foes: shieldBall, myTurret: true });
        mem.observe(obs);
        const a = brain.decide(viewOf(obs, book), mem, seedSfc32(`run-${tick}`)).action;
        if (a?.kind === 'train') out.push(a.card);
      }
      return out;
    };
    const longest = (xs: string[]): number => {
      let best = 0;
      let run = 0;
      xs.forEach((x, k) => {
        run = k > 0 && xs[k - 1] === x ? run + 1 : 1;
        best = Math.max(best, run);
      });
      return best;
    };
    const off = trains(false);
    const on = trains(true);
    expect(longest(off)).toBeGreaterThan(SHIELD_BALL_RUN_MAX);
    expect(longest(on)).toBeLessThanOrEqual(SHIELD_BALL_RUN_MAX);
    expect(new Set(on).size).toBeGreaterThan(1);
    expect(on).not.toContain('destrier_knight');
  });

  it('keeps one base turret, not two, while it is read (on a row that keeps two; no live tier does since TOP-TIERS 2a)', () => {
    expect(SHIELD_BALL_BASE_TURRETS).toBe(1);
    expect(tierParams(8).baseTurrets).toBe(1);
    // One own turret up, a free mount, spare gold and an army past both gates: the second base turret is wanted against
    // a plain ball only.
    const mine: [string, number][] = Array.from({ length: 12 }, (_, i) => ['destrier_knight', 400 - i * 5] as [string, number]);
    const build = (foes: [string, number][]): number =>
      decideAt(sigBrain({ tier: 8, book, tierOverride: { baseTurrets: 2 } }).brain, (tick) => lane({ tick, gold: 600 * MILLI, mine, foes, myTurret: true }), READ).candidates.find((c) => c.action.kind === 'build')?.score ?? -1;
    expect(build(shieldBall)).toBeLessThan(build(plainBall));
  });
});

/**
 * Held line balls behind a stagger or Cover front (SIG-AI job 5, drop 1): GATES-2's `line_ball` holds shooters behind
 * the age's Infantry Common, which drop 1 makes a stagger troop (the Hoplite in Bronze) or a Cover troop (the Footman).
 * Bronze lanes on drop content and on live content (the same cards without their drop facts).
 */
describe('held line balls behind a stagger or Cover front (SIG-AI job 5)', () => {
  const BRONZE = ['hoplite', 'javelineer', 'war_chariot', 'phalangite', 'standard_bearer'];
  const bronze = (o: { tick: number; foes: [string, number][]; mine?: [string, number][]; gold?: number; queue?: string[] }): Observation =>
    observation({
      side: 0,
      tick: o.tick,
      ageIndex: 1,
      gold: o.gold ?? 0,
      stance: 'hold',
      holdP: 400,
      tray: BRONZE,
      queue: o.queue ?? [],
      foe: { stance: 'hold', ageIndex: 1, turrets: [{ card: 'ballista_tower', age: 'bronze' }, null, null, null] },
      units: [...(o.mine ?? []).map(([c, p]) => unit(0, c, p)), ...o.foes.map(([c, p]) => unit(1, c, p))],
    });
  /** Six Hoplites in front of four Javelineers, held at the enemy's flag (bot frame 1,200-1,350): 600 gold. */
  const lineBall: [string, number][] = [
    ...Array.from({ length: 6 }, (_, i) => ['hoplite', 1200 + i * 5] as [string, number]),
    ...Array.from({ length: 4 }, (_, i) => ['javelineer', 1300 + i * 10] as [string, number]),
  ];
  const decideOn = (b: typeof sigBook, ticks: number[], mine: [string, number][] = [['hoplite', 400]]) => {
    const { brain } = sigBrain({ tier: 7, book: b });
    const mem = new BotMemory(b);
    let trace = null as ReturnType<Brain['decide']> | null;
    for (const tick of ticks) {
      const obs = bronze({ tick, foes: lineBall, mine });
      mem.observe(obs);
      trace = brain.decide(viewOf(obs, b), mem, seedSfc32(`line-${tick}`));
    }
    return trace as ReturnType<Brain['decide']>;
  };

  it('reads stagger and Cover troops from the drop facts only: the live Hoplite is no front', () => {
    expect(lineFrontValue(viewOf(bronze({ tick: 1200, foes: lineBall }), sigBook), 1000 * MILLI, 1500 * MILLI)).toBe(300);
    expect(lineFrontValue(viewOf(bronze({ tick: 1200, foes: lineBall }), liveBook), 1000 * MILLI, 1500 * MILLI)).toBe(0);
    expect(sigBook.units['footman']?.sig?.cover).not.toBeNull();
    expect(isLineBall(LINE_BALL_FRONT_MIN, 1000)).toBe(true);
    expect(isLineBall(LINE_BALL_FRONT_MIN, 1001)).toBe(LINE_BALL_FRONT_BP > 1000);
    expect(isLineBall(LINE_BALL_FRONT_MIN - 1, 500)).toBe(false);
  });

  it('reads the held line ball once held 10 s and fights it at its plain value; on live content the line reads as before', () => {
    const value = 6 * 50 + 4 * 75;
    const read = decideOn(sigBook, [1200, 1200 + LINE_BALL_READ_TICKS + 10]);
    expect(read.ball).toBe('line');
    expect(read.defence).toBe(value);
    expect(decideOn(sigBook, [1200, 1200 + LINE_BALL_READ_TICKS - 10]).ball).toBe(null);
    expect(LINE_BALL_MIN_VALUE).toBeLessThanOrEqual(value);
    const live = decideOn(liveBook, READ);
    expect(live.ball).toBe(null);
    expect(live.defence).toBeGreaterThan(value);
  });

  it('adds the front cards named counters to the train scores, halved per own answer out or trained', () => {
    const view = (mine: [string, number][], queue: string[] = []) => viewOf(bronze({ tick: 1200, foes: lineBall, mine, queue }), sigBook);
    const answer = lineAnswers(view([]), sigBook, [])!;
    expect(answer(sigBook.units['war_chariot']!)).toBe(LINE_BALL_ANSWER_BONUS);
    expect(answer(sigBook.units['javelineer']!)).toBe(0);
    expect(lineAnswers(view([['war_chariot', 300]]), sigBook, [])!(sigBook.units['war_chariot']!)).toBe(LINE_BALL_ANSWER_BONUS / 2);
    expect(lineAnswers(view([]), sigBook, ['war_chariot', 'hoplite'])!(sigBook.units['war_chariot']!)).toBe(LINE_BALL_ANSWER_BONUS / 2);
    expect(lineAnswers(viewOf(bronze({ tick: 1200, foes: [['javelineer', 1300]] }), sigBook), sigBook, [])).toBeNull();
    expect(lineAnswers(view([]), liveBook, [])).toBeNull();
  });
});

