/**
 * The war ledger's card model (queue item 58 change 6, part b): what the Result draws from the recorded match story,
 * from the player's own seat. Ruling (b): facts and the leader only.
 */
import { describe, expect, it } from 'vitest';
import stakesEn from '@/i18n/stakes.en.json';
import type { MatchStory } from '@/app/matchStory';
import { ageRaceOf, economyNameKey, headKeyOf, ledgerView, momentOf, sampleTimes, spread, yAt, ZERO_Y, type LedgerStory } from '../model';

function story(o: Partial<LedgerStory> = {}): LedgerStory {
  return {
    side: 0,
    winner: 0,
    durationMs: 10_000,
    armyLead: [0, 100, 400, -200, 400],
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
    armyLeadMs: [6_000, 2_000],
    evolveGapMs: 1_000,
    tradeGold: [420, 310],
    turningPoint: { atMs: 8_000, leader: 0, by: 'army', decisiveMs: 9_000, moment: { kind: 'lastStand', side: 1, atMs: 7_000 } },
    idle: { ms: 0, peakGold: 0 },
    economy: [
      { id: 'mint', side: 1, cost: 200, returned: 100, fromMs: 2_000 },
      { id: 'economy.granary', side: 0, cost: 150, returned: 400, fromMs: 5_000 },
    ],
    rope: [null, { startMs: 6_500, damageBp: 2_000, shareBp: 2_250 }],
    ...o,
  };
}

/** Parses "M x y L x y ..." into points. */
function pts(d: string): [number, number][] {
  return [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
}

describe('the ledger lines', () => {
  it('start even at 0 and put the player ahead above the zero line, each scaled to its own peak', () => {
    const v = ledgerView(story());
    const army = pts(v.army.line);
    expect(army[0]).toEqual([0, ZERO_Y]);
    expect(army).toHaveLength(6);
    // the peak (400) swings the full 43 units up; -200 is half as far down
    expect(army[3]).toEqual([600, ZERO_Y - 43]);
    expect(army[4]).toEqual([800, ZERO_Y + 21.5]);
    const base = pts(v.base.line);
    expect(base[5]).toEqual([1000, ZERO_Y - 43]);
    expect(base[3]![1]).toBeCloseTo(ZERO_Y - 4.3, 5);
  });

  it('flip for a player on side 1, so "you" stays above', () => {
    const v = ledgerView(story({ side: 1 }));
    expect(pts(v.army.line)[3]).toEqual([600, ZERO_Y + 43]);
  });

  it('keep a floor under the scale, so a near-even match does not look like a landslide', () => {
    const v = ledgerView(story({ armyLead: [10, 20], baseGap: [100, 0], frameMs: [5_000, 10_000] }));
    expect(pts(v.army.line)[2]![1]).toBeCloseTo(ZERO_Y - (20 / 200) * 43, 0);
    expect(pts(v.base.line)[1]![1]).toBeCloseTo(ZERO_Y - (100 / 2_000) * 43, 0);
  });

  it('close the army area on the zero line', () => {
    expect(ledgerView(story()).army.area.endsWith(`L1000 ${ZERO_Y} L0 ${ZERO_Y}Z`)).toBe(true);
  });

  it('place samples by their recorded times, or sampleMs apart with the end last', () => {
    expect(sampleTimes(story())).toEqual([2_000, 4_000, 6_000, 8_000, 10_000]);
    expect(sampleTimes({ armyLead: [1, 2, 3], sampleMs: 1_000, durationMs: 2_500 })).toEqual([1_000, 2_000, 2_500]);
    // a frame list that does not match is ignored
    expect(sampleTimes({ armyLead: [1, 2], frameMs: [5], sampleMs: 1_000, durationMs: 9_000 })).toEqual([1_000, 9_000]);
    expect(sampleTimes({ armyLead: [], sampleMs: 1_000, durationMs: 9_000 })).toEqual([]);
  });

  it('interpolate the height between points', () => {
    const p: [number, number][] = [
      [0, 50],
      [100, 10],
    ];
    expect(yAt(p, 50)).toBe(30);
    expect(yAt(p, 200)).toBe(10);
    expect(yAt([], 5)).toBe(ZERO_Y);
  });
});

describe('the markers', () => {
  it('put your evolves and Last Stands on the top rail and theirs on the bottom, Siege as a line, Overdrive not at all', () => {
    const v = ledgerView(story());
    expect(v.pennants.map((m) => [m.kind, m.who, m.xPct])).toEqual([
      ['evolve', 'me', 30],
      ['evolve', 'foe', 40],
      ['lastStand', 'foe', 70],
    ]);
    expect(v.siegePct).toBe(60);
    expect(v.siegeMs).toBe(6_000);
  });

  it('draw the crumble as a measured fact from where it began: no cause, no blame', () => {
    const v = ledgerView(story());
    expect(v.crumble).toEqual([{ who: 'foe', fromPct: 65, startMs: 6_500, sharePct: 23 }]);
    expect(JSON.stringify(v)).not.toMatch(/cause|blame|because/i);
  });

  it('push pennants on one rail apart and pull the rail back from the right edge', () => {
    expect(spread([{ xPct: 10 }, { xPct: 11 }, { xPct: 12 }], 5).map((x) => x.xPct)).toEqual([10, 15, 20]);
    expect(spread([{ xPct: 98 }, { xPct: 99 }], 5).map((x) => x.xPct)).toEqual([95, 100]);
  });

  it('keep minute rules to at most twelve', () => {
    expect(ledgerView(story({ durationMs: 185_000 })).minutes).toHaveLength(3);
    expect(ledgerView(story({ durationMs: 30 * 60_000 })).minutes.length).toBeLessThanOrEqual(12);
  });
});

describe('the turning point', () => {
  it('stamps the coin on the army line for an army-lead change, with the event that names it', () => {
    const v = ledgerView(story());
    expect(v.coin).toMatchObject({ atMs: 8_000, xPct: 80, who: 'me', headKey: 'stakes.story.tp.army.me', moment: { key: 'stakes.story.moment.lastStand.foe', atMs: 7_000 } });
    expect(v.coin?.yPct).toBe(71.5);
  });

  it('sits on the base line when no army lead changed before the decisive lead', () => {
    const v = ledgerView(story({ turningPoint: { atMs: 10_000, leader: 1, by: 'base', decisiveMs: 10_000, moment: { kind: 'none' } } }));
    expect(v.coin).toMatchObject({ who: 'foe', headKey: 'stakes.story.tp.base.foe', moment: null, yPct: 7 });
  });

  it('is absent in a draw, whose headline says no side pulled clear', () => {
    const v = ledgerView(story({ winner: null, turningPoint: null }));
    expect(v.coin).toBeNull();
    expect(v.headKey).toBe('stakes.story.tp.draw');
    expect(headKeyOf(null, 1)).toBe('stakes.story.tp.draw');
  });

  it('names the rope by the side whose base crumbled', () => {
    expect(momentOf({ kind: 'rope', side: 1, atMs: 5 }, 0)).toEqual({ key: 'stakes.story.moment.rope.foe', atMs: 5 });
    expect(momentOf({ kind: 'rope', side: 1, atMs: 5 }, 1)).toEqual({ key: 'stakes.story.moment.rope.me', atMs: 5 });
    expect(momentOf({ kind: 'none' }, 0)).toBeNull();
  });
});

describe('the three numbers and the tap', () => {
  it('read from the player seat', () => {
    expect(ledgerView(story()).numbers).toEqual({ armyLead: { mineMs: 6_000, totalMs: 10_000 }, ageRace: { kind: 'ahead', s: 1 }, trade: { mine: 420, theirs: 310 } });
    expect(ledgerView(story({ side: 1 })).numbers).toEqual({ armyLead: { mineMs: 2_000, totalMs: 10_000 }, ageRace: { kind: 'behind', s: 1 }, trade: { mine: 310, theirs: 420 } });
  });

  it('call the age race level under half a second, and none when no age was raced by both', () => {
    expect(ageRaceOf(400, 0)).toEqual({ kind: 'level' });
    expect(ageRaceOf(null, 0)).toEqual({ kind: 'none' });
    expect(ageRaceOf(-6_000, 0)).toEqual({ kind: 'behind', s: 6 });
  });

  it('list the economy picks yours first, on one bar scale, with their names', () => {
    const v = ledgerView(story());
    expect(v.economy).toEqual([
      { id: 'economy.granary', nameKey: 'research.economy.granary.name', who: 'me', cost: 150, returned: 400, returnedPct: 100, costPct: 37.5 },
      { id: 'mint', nameKey: 'fort.kind.mint', who: 'foe', cost: 200, returned: 100, returnedPct: 25, costPct: 50 },
    ]);
    expect(economyNameKey('economy.bounty_hunters')).toBe('research.economy.bounty_hunters.name');
    expect(ledgerView(story({ economy: [] })).economy).toEqual([]);
  });
});

describe('the strings', () => {
  const en = stakesEn as unknown as { stakes: { story: Record<string, unknown> } };
  const get = (key: string): unknown => key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], en);

  it('has every key the model can name', () => {
    const keys = new Set<string>([headKeyOf(null, 0)]);
    for (const by of ['army', 'base'] as const) for (const leader of [0, 1] as const) keys.add(headKeyOf({ atMs: 0, leader, by, decisiveMs: 0, moment: { kind: 'none' } }, 0));
    for (const kind of ['lastStand', 'rope', 'fight', 'power', 'evolve', 'wave'] as const) for (const side of [0, 1] as const) keys.add(momentOf({ kind, side, atMs: 0 }, 0)!.key);
    for (const k of keys) expect(typeof get(k), k).toBe('string');
  });

  it('has no blame sentence (ruling (b)) and no em dash', () => {
    const all = JSON.stringify(en.stakes.story);
    expect(all).not.toMatch(/because|fault|you lost/i);
    expect(all).not.toContain('\u2014');
  });
});

it('the recorded MatchStory is a LedgerStory (the app passes it as it is)', () => {
  const s = null as unknown as MatchStory;
  const asLedger: LedgerStory | null = s;
  expect(asLedger).toBeNull();
});
