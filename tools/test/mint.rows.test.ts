/**
 * The Mint's phase 4 round 2 rows (queue item 42, design 5.5): the snowball and income summary of a row (the winner's
 * evolve lead, Mint gold share, Mints placed, comeback share), the greed and mint_turtle rows (only with the Mint), and
 * the Mint proxies' placement driver.
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Command, FortKind, Observation } from '../../src/contracts';
import { fortRows, fortsDefaults, snowball } from '../forts';
import type { FortResult, FortSideStats } from '../lib/fortMatch';
import { MintDriver } from '../proxies';

const side = (o: Partial<FortSideStats> = {}): FortSideStats => ({
  placed: 0, gold: 0, destroyed: 0, decayed: 0, levies: 0, bountyGiven: 0, kills: 0, fortKills: 0,
  mintGold: 0, mintPayouts: 0, mintEmptied: 0, mintPaidBack: 0, mintAhead: 0, mintAheadPaid: 0, mintBehind: 0, mintBehindPaid: 0,
  evolve3Tick: null, goldEarned: 0, hpPctAtOverdrive: null, ...o,
});
const res = (seed: number, winner: 0 | 1 | null, a: Partial<FortSideStats>, b: Partial<FortSideStats>, ticks = 10000): FortResult =>
  ({ id: seed, tag: 'mirror.mint@standard', seed, subject: null, winner, bell: false, ticks, ms: 0, sides: [side(a), side(b)] });
const both = (): (0 | 1)[] => [0, 1];

describe('the snowball and income rows', () => {
  it('reads the winner\'s evolve lead, the comeback share, the Mint gold share and the Mints placed', () => {
    const s = snowball(
      [
        // the winner evolved 20 s earlier and was behind at Overdrive (a comeback)
        res(1, 0, { evolve3Tick: 4000, hpPctAtOverdrive: 40, mintGold: 100_000, goldEarned: 2_000_000, placed: 2 }, { evolve3Tick: 4400, hpPctAtOverdrive: 60, goldEarned: 2_000_000, placed: 1 }),
        // the loser never made the 3rd evolve: it counts at the match end (10000 ticks)
        res(2, 1, { goldEarned: 1_000_000, placed: 0 }, { evolve3Tick: 9000, hpPctAtOverdrive: 70, goldEarned: 1_000_000, placed: 3 }),
        // a draw counts for gold and placements only; equal HP is left out of the comeback share
        res(3, null, { evolve3Tick: 100, goldEarned: 0, placed: 4 }, { goldEarned: 0, placed: 4 }),
        res(4, 0, { hpPctAtOverdrive: 50 }, { hpPctAtOverdrive: 50 }),
      ],
      both,
    );
    expect(s.evolveLeadN).toBe(2);
    expect(s.evolveLead).toBe((20 + 50) / 2);
    expect(s.comebackN).toBe(1);
    expect(s.comebackPct).toBe(100);
    expect(s.mintGoldSharePct).toBeCloseTo((100 * 100_000) / 6_000_000);
    expect(s.placedMedian).toBe(1.5);
  });
});

describe('the Mint proxy rows', () => {
  it('come only with the Mint kind', () => {
    const tags = (kinds: FortKind[]): string[] =>
      fortRows({ ...fortsDefaults('smoke'), groups: ['greed', 'turtle'], kinds }).map((r) => r.tag);
    const live = tags(['wall']);
    expect(live.some((t) => t.includes('mint'))).toBe(false);
    const mint = tags(['mint']);
    expect(mint).toEqual(expect.arrayContaining(['greed.mint_rush.none', 'greed.mint_rush.mint', 'greed.sanity.rush', 'greed.sanity.rush.none', 'greed.sanity.turret_turtle', 'turtle.mint_turtle.none', 'turtle.mint_turtle.mint', 'turtle.mint_steady_turtle.none', 'turtle.mint_steady_turtle.mint']));
    const rows = fortRows({ ...fortsDefaults('smoke'), groups: ['greed', 'turtle'], kinds: ['mint'] });
    expect(rows.find((r) => r.tag === 'greed.mint_rush.mint')?.seats[0]).toEqual({ kind: 'proxy', proxy: 'mint_rush', mint: 'rush' });
    expect(rows.find((r) => r.tag === 'turtle.mint_turtle.mint')?.seats[0]).toEqual({ kind: 'proxy', proxy: 'mint_turtle', mint: 'pad0' });
    expect(rows.find((r) => r.tag === 'turtle.mint_steady_turtle.mint')?.seats[0]).toEqual({ kind: 'proxy', proxy: 'mint_steady_turtle', mint: 'pad0' });
  });
});

describe('MintDriver', () => {
  const inner: BotController = { snapshotDelayTicks: 6, onTick: () => [{ t: 'train', side: 0, slot: 0 } as Command, { t: 'stance', side: 0, mode: 'charge' } as Command] };
  const pads = [
    { legal: true, safe: true, kind: 'home', p: 160 },
    { legal: true, safe: true, kind: 'home', p: 230 },
    { legal: true, safe: false, kind: 'home', p: 300 },
  ];
  const obs = (o: { tick?: number; gold?: number; foeAt?: number; alive?: number; ready?: number; phase?: string } = {}): Observation =>
    ({
      tick: o.tick ?? 1000,
      side: 0,
      phase: o.phase ?? 'regulation',
      me: { gold: (o.gold ?? 200) * 1000, fort: { card: 'gold_sluice', cost: 150, readyTicks: o.ready ?? 0, alive: o.alive ?? 0, campAlive: false, pads } },
      units: o.foeAt === undefined ? [] : [{ id: 9, side: 1, card: 'bonker', p: o.foeAt * 1000, hp: 10, air: false, summoned: false }],
    }) as unknown as Observation;
  const forts = (cmds: Command[]): Command[] => cmds.filter((c) => c.t === 'fort');

  it('the rush: from 0:20, only while no enemy ground unit is within 600 lu, saving for it, on the rearward safe pad', () => {
    const d = () => new MintDriver(inner, { fromTick: 400, clearLu: 600, pad: 'rear', save: true });
    expect(forts(d().onTick(obs({ tick: 399 })))).toEqual([]);
    expect(forts(d().onTick(obs({ foeAt: 500 })))).toEqual([]);
    expect(forts(d().onTick(obs({ foeAt: 700 })))).toEqual([{ t: 'fort', side: 0, pad: 0 }]);
    // short of gold: the troops wait, the stance does not
    expect(d().onTick(obs({ gold: 100 })).map((c) => c.t)).toEqual(['stance']);
    // one at a time, never in Siege, not while recharging
    expect(forts(d().onTick(obs({ alive: 1 })))).toEqual([]);
    expect(forts(d().onTick(obs({ phase: 'siege' })))).toEqual([]);
    expect(forts(d().onTick(obs({ ready: 100 })))).toEqual([]);
  });

  it('the turtle: pad 0 whenever the rules allow, and no saving', () => {
    const d = new MintDriver(inner, { fromTick: 0, clearLu: null, pad: 0, save: false });
    expect(d.onTick(obs({ tick: 10, gold: 100 })).map((c) => c.t)).toEqual(['train', 'stance']);
    expect(forts(d.onTick(obs({ tick: 20, foeAt: 100 })))).toEqual([{ t: 'fort', side: 0, pad: 0 }]);
  });
});
