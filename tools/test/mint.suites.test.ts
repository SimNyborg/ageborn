/**
 * The Mint option of the balance and exploit suites (ECON-MEASURE): with the Mint content every bot plan carries its
 * age's Mint in the Fort slot and the exploit suite adds its two Mint proxies; without it the jobs are the ones of
 * before. The Mint proxies place by the forts tool's own rule (`MintPlacer`, shared with `MintDriver`).
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CompiledContent, SimEvent } from '../../src/contracts';
import { unmergedContent } from '../../src/content/drops';
import { mintContentFor, MINT_IDS } from '../../src/content/mint';
import { createSim } from '../../src/sim';
import { balanceDefaults, balanceJobs, balanceMint, selectTests } from '../balance';
import { exploitDefaults, exploitJobs, exploitMax, exploitMint, proxyChecks, type ExploitOptions, type ProxyResult } from '../exploits';
import { HeadlessMatch } from '../lib/driver';
import { BALANCED_GENERAL, playJob, type MatchJob } from '../lib/jobs';
import { hasMintContent, mintCardOf, withMintPlan } from '../lib/mint';
import { loadBots } from '../lib/modules';
import { agesOf, baselinePlan, sideConfig } from '../lib/plans';
import { createProxy, MINT_EXPLOIT_PROXIES, MINT_SEAT_PAD0, MINT_SEAT_RUSH, MintDriver, ScriptedPlayer, STRATEGIES, type Strategy } from '../proxies';
import { MINT_SEATS } from '../lib/fortMatch';
import { proportion } from '../lib/stats';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

const minted = mintContentFor({ unmerged: true }) as unknown as CompiledContent;

const fortsOf = (j: MatchJob): (string | null | undefined)[] => j.plans.flatMap((p) => Object.values(p).map((l) => l?.fort));

describe('withMintPlan', () => {
  it('puts each age’s Mint in the Fort slot on the Mint content, and leaves the input alone', () => {
    const base = baselinePlan(minted);
    const plan = withMintPlan(minted, base);
    expect(hasMintContent(minted)).toBe(true);
    for (const age of agesOf(minted)) {
      const m = mintCardOf(minted, age);
      if (m === null) continue;
      expect(MINT_IDS).toContain(m);
      expect(plan[age]?.fort).toBe(m);
      expect(base[age]?.fort).toBeUndefined();
      expect(plan[age]?.units).toEqual(base[age]?.units);
    }
    expect(MINT_IDS.length).toBe(Object.keys(plan).filter((a) => plan[a as AgeId]?.fort).length);
  });

  it('is an equal copy on the live content (no Mint)', () => {
    const base = baselinePlan(content);
    expect(hasMintContent(content)).toBe(false);
    expect(withMintPlan(content, base)).toEqual(base);
  });
});

describe('the balance suite’s Mint option', () => {
  const o = { ...balanceDefaults('smoke'), mirrorMatches: 4, pairsPerCard: 2, workers: 1 };

  it('changes nothing without the Mint content', () => {
    expect(balanceMint({}, content)).toBe(false);
    const tests = selectTests(content, null).slice(0, 2);
    const jobs = balanceJobs(content, o, tests);
    expect(jobs.every((j) => fortsOf(j).every((f) => f === undefined))).toBe(true);
    expect(() => balanceMint({ mint: true }, content)).toThrow(/Mint content/);
  });

  it('fields the Mint in every plan with the Mint content, and not with mint: false', () => {
    const tests = selectTests(minted, null).slice(0, 2);
    const on = balanceJobs(minted, o, tests);
    const off = balanceJobs(minted, { ...o, mint: false }, tests);
    expect(on.length).toBe(off.length);
    expect(on.length).toBeGreaterThan(0);
    for (const j of on) for (const f of fortsOf(j)) expect(MINT_IDS).toContain(f);
    for (const j of off) for (const f of fortsOf(j)) expect(f).toBeUndefined();
    // the same seeds, seats and tags either way: only the Fort slot differs
    expect(on.map((j) => [j.tag, j.seed, j.subject])).toEqual(off.map((j) => [j.tag, j.seed, j.subject]));
  });
});

describe('the exploit suite’s Mint option', () => {
  const small = (mint: boolean): ExploitOptions => ({
    ...exploitDefaults('smoke', 0, false, mint),
    matchesPerProxy: 2,
    formats: ['short'],
    laneRows: false,
    powerRows: false,
    workers: 1,
  });

  it('adds the Mint proxies to the default list only with the Mint', () => {
    expect(exploitDefaults('smoke', 0, false, false).proxies.some((p) => MINT_EXPLOIT_PROXIES.includes(p))).toBe(false);
    expect(exploitDefaults('smoke', 0, false, true).proxies).toEqual(expect.arrayContaining([...MINT_EXPLOIT_PROXIES]));
  });

  it('changes nothing without the Mint content and refuses a Mint proxy there', () => {
    expect(exploitMint({}, content)).toBe(false);
    const jobs = exploitJobs(content, small(false));
    expect(jobs.every((j) => fortsOf(j).every((f) => f === undefined))).toBe(true);
    expect(() => exploitJobs(content, { ...small(false), proxies: ['greed_mint'] })).toThrow(/--mint/);
  });

  it('gives every bot and the Mint proxies their Mint, and every other proxy its own plan', () => {
    const jobs = exploitJobs(minted, small(true));
    let bots = 0;
    for (const j of jobs) {
      for (const s of [0, 1] as const) {
        const seat = j.seats[s];
        const forts = Object.values(j.plans[s]).map((l) => l?.fort);
        const wantMint = seat.kind === 'bot' || MINT_EXPLOIT_PROXIES.includes(seat.proxy);
        if (seat.kind === 'bot') bots += 1;
        for (const f of forts) {
          if (wantMint) expect(MINT_IDS).toContain(f);
          else expect(f).toBeUndefined();
        }
      }
    }
    expect(bots).toBeGreaterThan(0);
    expect(jobs.some((j) => j.tag === 'greed_mint.short')).toBe(true);
    expect(jobs.some((j) => j.tag === 'steady_turtle_mint.short')).toBe(true);
  });

  it('gates the Mint proxies as the forts tool gates their twins', () => {
    expect(exploitMax('greed_mint')).toBe(45);
    expect(exploitMax('steady_turtle_mint')).toBe(45);
    const row = (proxy: 'greed_mint' | 'steady_turtle_mint'): ProxyResult => ({ proxy, format: 'short', title: STRATEGIES[proxy].title, matches: 100, winRate: proportion(30, 100), draws: 0, bellPct: 60, futureMedianSec: 300, futureReachedPct: 100 }) as unknown as ProxyResult;
    const turtle = proxyChecks(row('steady_turtle_mint'));
    expect(turtle.find((c) => c.id.endsWith('.bell'))?.verdict).toBe('fail');
    expect(turtle.find((c) => c.id.endsWith('.winRate'))?.verdict).toBe('pass');
    expect(proxyChecks(row('greed_mint')).some((c) => c.id.endsWith('.bell'))).toBe(false);
  });
});

describe('the Mint proxies', () => {
  it('carry the forts tool’s Mint seats and are their twins otherwise', () => {
    expect(MINT_SEAT_RUSH).toEqual(MINT_SEATS.rush);
    expect(MINT_SEAT_PAD0).toEqual(MINT_SEATS.pad0);
    const strip = (s: object): object => {
      const { id: _i, title: _t, mintSeat: _m, ...rest } = s as { id: string; title: string; mintSeat?: unknown };
      return rest;
    };
    expect(strip(STRATEGIES.greed_mint)).toEqual(strip(STRATEGIES.mint_rush));
    expect(strip(STRATEGIES.steady_turtle_mint)).toEqual(strip(STRATEGIES.mint_steady_turtle));
  });

  it('play exactly as the same script wrapped in MintDriver (same hash), and place Mints', async () => {
    const bots = await loadBots();
    for (const [mine, twin, seat] of [
      ['greed_mint', 'mint_rush', MINT_SEAT_RUSH],
      ['steady_turtle_mint', 'mint_steady_turtle', MINT_SEAT_PAD0],
    ] as const) {
      const play = (wrap: boolean): { hash: number; mints: number } => {
        const plan = withMintPlan(minted, STRATEGIES[mine].plan(minted));
        const botPlan = withMintPlan(minted, baselinePlan(minted));
        const sim = createSim({ seed: 3, format: 'short', content: minted, sides: [sideConfig(minted, plan, { level: 7, label: 'Proxy', isBot: false }), sideConfig(minted, botPlan, { level: 7, label: 'AI', isBot: true })] });
        // the twin's rules under the Mint proxy's id (the proxy's random stream is keyed by its id), without the seat
        const bare = { ...STRATEGIES[twin], id: mine } as Strategy;
        const p0 = wrap ? new MintDriver(new ScriptedPlayer(bare, minted, 0, 3, 'short'), seat) : createProxy(mine, minted, 0, 3, 'short');
        const m = new HeadlessMatch(sim, [
          { side: 0, controller: p0 },
          { side: 1, controller: bots.create(minted, { generalId: BALANCED_GENERAL, tier: 7, side: 1, seed: 3, format: 'short' }) },
        ]);
        let mints = 0;
        m.run({ maxTicks: 6000, onEvents: (ev: readonly SimEvent[]) => { for (const e of ev) if (e.e === 'fortPlaced' && e.side === 0 && MINT_IDS.includes(e.card)) mints += 1; } });
        return { hash: sim.hash(), mints };
      };
      const a = play(false);
      const b = play(true);
      expect(a.hash, mine).toBe(b.hash);
      expect(a.mints, mine).toBeGreaterThan(0);
    }
  }, 60_000);

  it('lets a tier V bot with the Mint plan build a Mint in a balance mirror job', async () => {
    const bots = await loadBots();
    const plan = withMintPlan(minted, baselinePlan(minted));
    const job: MatchJob = { id: 0, tag: 'mirror.standard', seed: 2, format: 'standard', level: 7, plans: [plan, plan], seats: [{ kind: 'bot', generalId: BALANCED_GENERAL, tier: 5 }, { kind: 'bot', generalId: BALANCED_GENERAL, tier: 5 }], subject: null };
    let mints = 0;
    const sim = createSim({ seed: 2, format: 'standard', content: minted, sides: [sideConfig(minted, plan, { level: 7, label: 'AI', isBot: true }), sideConfig(minted, plan, { level: 7, label: 'AI', isBot: true })] });
    const m = new HeadlessMatch(sim, [0, 1].map((side) => ({ side: side as 0 | 1, controller: bots.create(minted, { generalId: BALANCED_GENERAL, tier: 5, side: side as 0 | 1, seed: 2, format: 'standard' }) })));
    m.run({ maxTicks: 30_000, onEvents: (ev) => { for (const e of ev) if (e.e === 'fortPlaced' && MINT_IDS.includes(e.card)) mints += 1; } });
    expect(mints).toBeGreaterThan(0);
    // the job executor plays the same match (the suites go through playJob)
    expect(playJob(job, bots, minted).summary.hash).toBe(sim.hash());
  }, 60_000);
});
