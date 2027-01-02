/**
 * The war's ledger model (queue item 58 change 6, part b, review round 1): what the Result draws from the recorded
 * match story, from the player's own seat. The line and the words agree; a comeback is named; ruling (b): facts and
 * the leader only.
 */
import { describe, expect, it } from 'vitest';
import stakesEn from '@/i18n/stakes.en.json';
import { ageBandsOf, ageRaceOf, economyNameKey, flip, headKeyOf, headOf, ledgerView, momentOf, sampleTimes, spread, timeAbove, yAt, ZERO_Y, type LedgerStory } from '../model';

function story(o: Partial<LedgerStory> = {}): LedgerStory {
  return {
    side: 0,
    winner: 0,
    durationMs: 10_000,
    armyLead: [0, 100, 400, -200, 400],
    armyShown: [0, 0, 400, -200, 400],
    armyAheadMs: [4_000, 2_000],
    baseGap: [0, 0, 1_000, 2_000, 10_000],
    sampleMs: 2_000,
    frameMs: [2_000, 4_000, 6_000, 8_000, 10_000],
    markers: [
      { kind: 'evolve', side: 0, atMs: 3_000 },
      { kind: 'evolve', side: 1, atMs: 4_000 },
      { kind: 'lastStand', side: 1, atMs: 7_000 },
      { kind: 'overdrive', side: null, atMs: 5_000 },
      { kind: 'siege', side: null, atMs: 6_000 },
      { kind: 'rope', side: 1, atMs: 6_500 },
    ],
    ageSteps: [
      [
        { atMs: 0, age: 'stone' },
        { atMs: 3_000, age: 'bronze' },
      ],
      [
        { atMs: 0, age: 'stone' },
        { atMs: 4_000, age: 'bronze' },
      ],
    ],
    evolveGapMs: 1_000,
    tradeGold: [420, 310],
    turningPoint: { atMs: 6_000, leader: 0, by: 'army', decisiveMs: 9_000, moment: { kind: 'lastStand', side: 1, atMs: 7_000 } },
    idle: { ms: 0, peakGold: 0 },
    economy: [
      { id: 'mint', side: 1, cost: 200, returned: 100, fromMs: 2_000 },
      { id: 'economy.granary', side: 0, cost: 150, returned: 400, fromMs: 5_000 },
    ],
    rope: [null, { startMs: 6_500, damageBp: 2_000, shareBp: 2_250 }],
    ...o,
  };
}

describe('the ledger line', () => {
  it('starts even at 0, lies on the lane while the armies are even by the rule, and puts the player above', () => {
    const v = ledgerView(story());
    expect(v.armyPts[0]).toEqual([0, ZERO_Y]);
    // the raw lead of 100 at 4 s is inside the even band: on the lane
    expect(v.armyPts[2]).toEqual([400, ZERO_Y]);
    // the peak (400) swings the full 40 units up; -200 is half as far down
    expect(v.armyPts[3]).toEqual([600, ZERO_Y - 40]);
    expect(v.armyPts[4]).toEqual([800, ZERO_Y + 20]);
    expect(v.army.startsWith(`M0 ${ZERO_Y} L`)).toBe(true);
  });

  it('agrees with the words: the time the line spends above the lane is the army lead the ledger states, within one sample', () => {
    const s = story();
    const v = ledgerView(s);
    expect(Math.abs(timeAbove(v.armyPts, s.durationMs) - v.numbers.armyAhead.mineMs)).toBeLessThanOrEqual(s.sampleMs);
    // a player on side 1 reads the same match from the other seat
    const v1 = ledgerView({ ...s, side: 1 });
    expect(v1.numbers.armyAhead).toEqual({ mineMs: 2_000, theirsMs: 4_000, totalMs: 10_000 });
    expect(Math.abs(timeAbove(v1.armyPts, s.durationMs) - v1.numbers.armyAhead.mineMs)).toBeLessThanOrEqual(s.sampleMs);
  });

  it('reads the time off the line itself for a story without the recorder count', () => {
    const v = ledgerView(story({ armyAheadMs: undefined }));
    expect(v.numbers.armyAhead).toEqual({ mineMs: 4_000, theirsMs: 2_000, totalMs: 10_000 });
  });

  it('falls back to the raw lead for an older story, and keeps a floor under the scale', () => {
    const v = ledgerView(story({ armyShown: undefined, armyLead: [10, 20], baseGap: [0, 0], frameMs: [5_000, 10_000] }));
    expect(v.armyPts[2]![1]).toBeCloseTo(ZERO_Y - (20 / 200) * 40, 0);
  });

  it('places samples by their recorded times, or sampleMs apart with the end last', () => {
    expect(sampleTimes(story())).toEqual([2_000, 4_000, 6_000, 8_000, 10_000]);
    expect(sampleTimes({ armyLead: [1, 2, 3], sampleMs: 1_000, durationMs: 2_500 })).toEqual([1_000, 2_000, 2_500]);
    expect(sampleTimes({ armyLead: [1, 2], frameMs: [5], sampleMs: 1_000, durationMs: 9_000 })).toEqual([1_000, 9_000]);
  });

  it('interpolates the height between points', () => {
    const p: [number, number][] = [
      [0, 50],
      [100, 10],
    ];
    expect(yAt(p, 50)).toBe(30);
    expect(yAt(p, 200)).toBe(10);
    expect(yAt([], 5)).toBe(ZERO_Y);
  });
});

describe('the page around the line', () => {
  it('bands your ages along the match and caps each base with its last age', () => {
    const v = ledgerView(story());
    expect(v.ageBands).toEqual([
      { age: 'stone', fromPct: 0, toPct: 30 },
      { age: 'bronze', fromPct: 30, toPct: 100 },
    ]);
    expect(v.baseAges).toEqual({ me: 'bronze', foe: 'bronze' });
    expect(ageBandsOf(undefined, 10_000)).toEqual([]);
  });

  it('puts your evolves and Last Stands on the top rail and theirs on the bottom; Siege is a line, Overdrive nothing', () => {
    const v = ledgerView(story());
    expect(v.pennants.map((m) => [m.kind, m.who, m.xPct])).toEqual([
      ['evolve', 'me', 30],
      ['evolve', 'foe', 40],
      ['lastStand', 'foe', 70],
    ]);
    expect(v.siegePct).toBe(60);
  });

  it('keeps the crumble a measured fact: no cause, no blame', () => {
    const v = ledgerView(story());
    expect(v.crumble).toEqual([{ who: 'foe', fromPct: 65, startMs: 6_500, sharePct: 23 }]);
    expect(JSON.stringify(v)).not.toMatch(/cause|blame|because/i);
  });

  it('pushes pennants on one rail apart and pulls the rail back from the right edge', () => {
    expect(spread([{ xPct: 10 }, { xPct: 11 }, { xPct: 12 }], 5).map((x) => x.xPct)).toEqual([10, 15, 20]);
    expect(spread([{ xPct: 98 }, { xPct: 99 }], 5).map((x) => x.xPct)).toEqual([95, 100]);
  });

  it('flies a pennant left near their base, and the one beside it too, so two cloths never fly into each other', () => {
    const ways = (xs: number[], gap = 7): boolean[] => flip(xs.map((xPct) => ({ xPct, left: false })), gap).map((x) => x.left);
    expect(ways([50, 92])).toEqual([false, false]);
    expect(ways([98])).toEqual([true]);
    // an evolve at 91% and a Last Stand at 98%: both left
    expect(ways([91, 98])).toEqual([true, true]);
    // further than two cloths apart they may face each other
    expect(ways([84, 98])).toEqual([false, true]);
    expect(ways([70, 82, 95])).toEqual([true, true, true]);
    // each side's rail on its own
    const v = ledgerView(story({ durationMs: 10_000, markers: [{ kind: 'evolve', side: 0, atMs: 9_100 }, { kind: 'lastStand', side: 1, atMs: 9_800 }] }), { pennantGapPct: 7 });
    expect(v.pennants.map((p) => [p.who, p.left])).toEqual([['me', false], ['foe', true]]);
  });
});

describe('the turning point', () => {
  it('stamps the coin on the army line for an army-lead change, with the event that names it', () => {
    const v = ledgerView(story());
    expect(v.coin).toMatchObject({ atMs: 6_000, xPct: 60, yPct: ZERO_Y - 40, who: 'me', headKey: 'stakes.story.tp.army.me', moment: { key: 'stakes.story.moment.lastStand.foe', atMs: 7_000 } });
  });

  it('names a comeback: the player far behind on the base from 25% to 85% of the match, then the winner', () => {
    const gap = Array.from({ length: 20 }, (_, i) => (i >= 5 && i < 17 ? -6_000 : i >= 17 ? 3_000 : 0));
    const s = story({
      durationMs: 20_000,
      armyLead: gap.map(() => 300),
      armyShown: gap.map(() => 300),
      baseGap: gap,
      frameMs: gap.map((_, i) => (i + 1) * 1_000),
      turningPoint: { atMs: 16_000, levelMs: 18_000, lowBp: 2_460, leader: 0, by: 'comeback', decisiveMs: 19_000, moment: { kind: 'fight', side: 0, atMs: 17_000 } },
    });
    const v = ledgerView(s);
    // dated where it began, the coin there on the army line; the sheet says when the base drew level
    expect(v.coin).toMatchObject({ atMs: 16_000, xPct: 80, who: 'me', headKey: 'stakes.story.tp.comeback.me' });
    expect(v.head).toEqual({ key: 'stakes.story.tp.comeback.me', atMs: 16_000, favours: 'me', comeback: true, turned: false });
    expect(v.level).toEqual({ who: 'me', atMs: 18_000 });
    // the short line carries the base's depth (the ink draws the army), in whole percent
    expect([v.noteKey, v.noteParams]).toEqual(['stakes.story.note.low.me', { pct: 25 }]);
    expect(ledgerView({ ...s, side: 1 }).noteKey).toBe('stakes.story.note.low.foe');
    expect(headKeyOf(s.turningPoint, 1)).toBe('stakes.story.tp.comeback.foe');
  });

  it('is absent in a draw, whose headline says no side pulled clear', () => {
    const v = ledgerView(story({ winner: null, turningPoint: null }));
    expect(v.coin).toBeNull();
    expect(v.headKey).toBe('stakes.story.tp.draw');
  });

  it('names the army in a draw when one army led for more than half of the match', () => {
    const v = ledgerView(story({ winner: null, turningPoint: null, armyAheadMs: [1_000, 6_000], endReason: 'bothDestroyed' }));
    expect(v.head).toEqual({ key: 'stakes.story.tp.drawArmy.foe.fell', atMs: null, favours: 'foe', comeback: false, turned: false });
    expect(ledgerView(story({ winner: null, turningPoint: null, armyAheadMs: [6_000, 1_000], endReason: 'finalBell' })).headKey).toBe('stakes.story.tp.drawArmy.me.even');
    // exactly half is not more than half
    expect(ledgerView(story({ winner: null, turningPoint: null, armyAheadMs: [5_000, 0] })).headKey).toBe('stakes.story.tp.draw');
  });

  it('says "led all match" for a lead taken in the first 30 s and never lost, and "for good" after a quarter held before', () => {
    const tp = (atMs: number) => ({ atMs, leader: 0 as const, by: 'army' as const, decisiveMs: 90_000, moment: { kind: 'none' as const } });
    const base = { durationMs: 100_000, armyAheadMs: [60_000, 20_000] as const, endReason: 'baseDestroyed' };
    expect(headOf({ ...base, turningPoint: tp(20_000), leadChanges: [{ atMs: 20_000, side: 0 }] }, 0, [60_000, 20_000])).toEqual({ key: 'stakes.story.tp.all.me', atMs: null, favours: 'me', comeback: false, turned: false });
    // lost later: not all match
    expect(headOf({ ...base, turningPoint: tp(20_000), leadChanges: [{ atMs: 20_000, side: 0 }, { atMs: 95_000, side: 1 }] }, 0, [60_000, 20_000]).key).toBe('stakes.story.tp.army.me');
    // held 10 s to 40 s (30% of the match) before losing it, then took it back at 60 s: for good
    expect(headOf({ ...base, turningPoint: tp(60_000), leadChanges: [{ atMs: 10_000, side: 0 }, { atMs: 40_000, side: 1 }, { atMs: 60_000, side: 0 }] }, 0, [60_000, 20_000]).key).toBe('stakes.story.tp.good.me');
    // held 20% before: a plain change
    expect(headOf({ ...base, turningPoint: tp(60_000), leadChanges: [{ atMs: 10_000, side: 0 }, { atMs: 30_000, side: 1 }, { atMs: 60_000, side: 0 }] }, 0, [60_000, 20_000]).key).toBe('stakes.story.tp.army.me');
    // the fifth rule comes first: the last leader's ink is the smaller, so the war turned
    expect(headOf({ ...base, turningPoint: tp(60_000), leadChanges: [{ atMs: 10_000, side: 0 }, { atMs: 40_000, side: 1 }, { atMs: 60_000, side: 0 }] }, 0, [20_000, 50_000])).toEqual({ key: 'stakes.story.tp.turned.me', atMs: 60_000, favours: 'me', comeback: false, turned: true });
    expect(headOf({ ...base, turningPoint: tp(20_000), leadChanges: [{ atMs: 20_000, side: 0 }] }, 1, [10_000, 30_000]).key).toBe('stakes.story.tp.turned.foe');
    // from the other seat the same match is "They ..."
    expect(headOf({ ...base, turningPoint: tp(20_000), leadChanges: [{ atMs: 20_000, side: 0 }] }, 1, [60_000, 20_000]).key).toBe('stakes.story.tp.all.foe');
  });

  it('names the rope by the side whose base crumbled', () => {
    expect(momentOf({ kind: 'rope', side: 1, atMs: 5 }, 0)).toEqual({ key: 'stakes.story.moment.rope.foe', atMs: 5 });
    expect(momentOf({ kind: 'rope', side: 1, atMs: 5 }, 1)).toEqual({ key: 'stakes.story.moment.rope.me', atMs: 5 });
    expect(momentOf({ kind: 'none' }, 0)).toBeNull();
  });
});

describe('the card line and the sheet numbers', () => {
  it('gives the card one short line, the age race, and none when no age was raced by both', () => {
    expect(ledgerView(story()).noteKey).toBe('stakes.story.note.ahead');
    expect(ledgerView(story({ evolveGapMs: null })).noteKey).toBeNull();
    expect(ageRaceOf(400, 0)).toEqual({ kind: 'level' });
    expect(ageRaceOf(-6_000, 0)).toEqual({ kind: 'behind', s: 6 });
  });

  it('reads bounty and the economy from the player seat, yours first, on one bar scale', () => {
    const v = ledgerView(story({ side: 1 }));
    expect(v.numbers.trade).toEqual({ mine: 310, theirs: 420 });
    expect(ledgerView(story()).economy).toEqual([
      { id: 'economy.granary', nameKey: 'research.economy.granary.name', who: 'me', cost: 150, returned: 400, returnedPct: 100, costPct: 37.5 },
      { id: 'mint', nameKey: 'fort.kind.mint', who: 'foe', cost: 200, returned: 100, returnedPct: 25, costPct: 50 },
    ]);
    expect(economyNameKey('economy.bounty_hunters')).toBe('research.economy.bounty_hunters.name');
  });
});

describe('the strings', () => {
  const en = stakesEn as unknown as Record<string, unknown>;
  const get = (key: string): unknown => key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], en);

  it('has every key the model can name', () => {
    const keys = new Set<string>([headKeyOf(null, 0)]);
    for (const by of ['army', 'base', 'comeback'] as const) for (const leader of [0, 1] as const) keys.add(headKeyOf({ atMs: 0, leader, by, decisiveMs: 0, moment: { kind: 'none' } }, 0));
    for (const w of ['me', 'foe']) {
      for (const k of ['good', 'all', 'turned']) keys.add(`stakes.story.tp.${k}.${w}`);
      for (const k of ['fell', 'even']) keys.add(`stakes.story.tp.drawArmy.${w}.${k}`);
      keys.add(`stakes.story.line.level.${w}`);
      keys.add(`stakes.story.note.low.${w}`);
    }
    for (const kind of ['lastStand', 'rope', 'fight', 'power', 'evolve', 'wave'] as const) for (const side of [0, 1] as const) keys.add(momentOf({ kind, side, atMs: 0 }, 0)!.key);
    for (const k of ['ahead', 'behind', 'level']) keys.add(`stakes.story.note.${k}`);
    for (const k of keys) expect(typeof get(k), k).toBe('string');
  });

  it('has no blame sentence (ruling (b)) and no em dash', () => {
    const all = JSON.stringify(get('stakes.story'));
    expect(all).not.toMatch(/because|fault|you lost/i);
    expect(all).not.toContain('\u2014');
  });
});
