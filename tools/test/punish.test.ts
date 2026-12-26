import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import type { JobResult } from '../lib/jobs';
import { summarizeHomeTrace, type HomeTraceSummary, type MatchSummary } from '../lib/metrics';
import { AB_SWITCHES, pairedGap, punishCells, punishDefaults, punishJobs, standLosses, traceRow } from '../punish';
import { isProxyId } from '../proxies';

function result(seed: number, subject: 0 | 1, winner: 0 | 1 | null, extra: Partial<MatchSummary> = {}): JobResult {
  const side = () => ({ kills: { unit: 0, turret: 0, power: 0, lastStand: 0, ability: 0, decay: 0, other: 0 } });
  const summary = { seed, format: 'short', winner, ticks: 6000, finalBell: false, baseHpBp: [10_000, 10_000], sides: [side(), side()], ...extra } as unknown as MatchSummary;
  return { id: 0, tag: 't', subject, summary, ms: 0 };
}

const entry = (tick: number, cause: string, gold = 50, cost = 125) => ({ tick, cause, gold, cost, roiBp: 4000, barBp: 6000 });

describe('the Home-power trace summary (item 58 change 3 step 1)', () => {
  it('is null for a bot without the trace and counts causes and eligible moments with one', () => {
    expect(summarizeHomeTrace({ homeTrace: [] })).toBeNull();
    expect(summarizeHomeTrace({})).toBeNull();
    const s = summarizeHomeTrace({
      homeTrace: [entry(0, 'gold'), entry(20, 'mistake'), entry(40, 'cast'), entry(60, 'reload'), entry(80, 'roiBar'), entry(400, 'roiBar'), entry(420, 'gold', 70)],
    }) as HomeTraceSummary;
    expect(s.causes).toEqual({ gold: 2, mistake: 1, cast: 1, reload: 1, roiBar: 2 });
    expect([s.goldHeld, s.goldCost]).toEqual([120, 250]);
    // mistake → cast is one moment, cast; then two roiBar runs split by the 5 s gap
    expect([s.episodes, s.episodesCast]).toEqual([3, 1]);
  });

  it('folds matches into a row from the bot seat', () => {
    const trace: HomeTraceSummary = { causes: { gold: 3, cast: 1, outscored: 1 }, goldHeld: 150, goldCost: 375, roiSum: 0, barSum: 0, episodes: 2, episodesCast: 1 };
    // subject 0 is the proxy, so the bot is side 1
    const row = traceRow('trace.live.new_player.0', [result(1, 0, 1, { homeTrace: [null, trace] })]);
    expect(row.decisions).toBe(5);
    expect(row.castOfEligiblePct).toBe(50);
    expect(row.castOfMomentsPct).toBe(50);
    expect(row.goldHeldAvg).toBe(50);
  });
});

describe('punish cells and reducers', () => {
  it('builds every part with valid proxies and rules on the right seats', () => {
    const o = punishDefaults('smoke');
    const cells = punishCells(o);
    for (const c of cells) for (const s of [c.a, c.b]) if (s.kind === 'proxy') expect(isProxyId(s.proxy), c.tag).toBe(true);
    const trace = cells.filter((c) => c.tag.startsWith('trace.'));
    expect(trace).toHaveLength(12);
    for (const c of trace) expect(c.b.kind === 'bot' && c.b.rules?.includes('trace')).toBe(true);
    expect(cells.filter((c) => c.tag.startsWith('ab.switch.'))).toHaveLength(AB_SWITCHES.length);
    const sw = cells.find((c) => c.tag === 'ab.switch.4');
    expect(sw?.a).toMatchObject({ kind: 'bot', tier: 4 });
    expect(sw?.a.kind === 'bot' && sw.a.rules).toBeFalsy();
    expect(sw?.b).toMatchObject({ kind: 'bot', tier: 4, rules: ['ab-no-punish'] });
    const jobs = punishJobs(content, { ...o, parts: ['stand'], guardMatches: 2 });
    expect(jobs.map((j) => j.subject)).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]);
    expect(new Set(jobs.map((j) => j.tag.split('.')[0]))).toEqual(new Set(['stand', 'stand4']));
    const ablate = punishCells({ ...o, parts: ['floor'], floorAblation: true }).map((c) => c.tag);
    expect(ablate).toContain('floor.home.bait_switch.0');
    expect(ablate).toContain('floor.turrets.cheap_spam.2');
    expect(ablate.some((t) => t.startsWith('floor.counter.bait_wave'))).toBe(false);
    const s4 = punishCells({ ...o, parts: ['step4a'] });
    expect(s4.map((c) => c.tag)).toEqual(['step4a.8', 'step4a.live.8v7', 'step4a.on.8v7']);
    expect(s4[2]?.a).toMatchObject({ kind: 'bot', tier: 8, rules: ['step-4a'] });
    expect(s4[2]?.b).toMatchObject({ kind: 'bot', tier: 7, rules: ['step-4a'] });
    expect(s4[1]?.a.kind === 'bot' && s4[1].a.rules).toBeFalsy();
  });

  it('compares two scripts on the same seeds', () => {
    const a = [result(1, 0, 0), result(1, 1, 1), result(2, 0, 0), result(2, 1, 0)];
    const b = [result(1, 0, 1), result(1, 1, 0), result(2, 0, 1), result(2, 1, 0)];
    // a scores 1 and 0.5 per seed, b 0 and 0: +75 points
    expect(pairedGap(a, b).value).toBe(75);
  });

  it('counts the troops each seat lost to the other seat\'s Last Stand', () => {
    const r = result(1, 0, 0);
    r.summary.sides[1].kills.lastStand = 3; // the live seat's horn killed 3 of the rule seat's troops
    r.summary.sides[0].kills.lastStand = 5;
    expect(standLosses([r])).toEqual({ withRule: 3, without: 5 });
  });
});
