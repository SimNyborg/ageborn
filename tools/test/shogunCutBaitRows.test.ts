/**
 * Item 15 4.8's bait train firing rows (ruling 4 on push 37's review) and the strength command's AI rules (ruling 7):
 * the jobs, the cell sums and the bar's reading.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import type { JobResult } from '../lib/jobs';
import { summarizeCutBait, type MatchSummary } from '../lib/metrics';
import { refFormatOf } from '../signatures/rows';
import { strengthDefaults, strengthJobs } from '../strength';
import { CUT_BAIT_ROW_DECK, CUT_BAIT_ROW_FORMAT, CUT_BAIT_ROW_PROXIES, CUT_BAIT_ROW_TIERS, cutBaitCell, cutBaitChecks, cutBaitJobs, cutBaitTag, type CutBaitCell } from '../signatures/cutBaitRows';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });

function result(subject: 0 | 1, winner: 0 | 1 | null, bait: MatchSummary['cutBait']): Pick<JobResult, 'subject' | 'summary'> {
  return { subject, summary: { winner, ...(bait ? { cutBait: bait } : {}) } as unknown as MatchSummary };
}

describe('the bait train firing rows', () => {
  it('plays the deck-7 baseline (a bait and a big hitter in the Samurai tray), tiers V and VII, rule off and on, both sides of each seed', () => {
    const jobs = cutBaitJobs(sh, { matchesPerCell: 4, seed: 1, level: 7 });
    expect(jobs).toHaveLength(CUT_BAIT_ROW_TIERS.length * 2 * CUT_BAIT_ROW_PROXIES.length * 4);
    expect(CUT_BAIT_ROW_TIERS).toEqual([5, 7]);
    expect(CUT_BAIT_ROW_PROXIES).toEqual(['mono_draw', 'random_spam', 'draw_hold', 'balanced']);
    for (const j of jobs) {
      expect(j.format).toBe(CUT_BAIT_ROW_FORMAT);
      const bot = j.seats[j.subject === 0 ? 1 : 0];
      const proxy = j.seats[j.subject ?? 0];
      expect(proxy?.kind).toBe('proxy');
      if (bot?.kind !== 'bot') throw new Error('the bot seat');
      expect(bot.rules ?? []).toEqual(j.tag.endsWith('.on') ? ['first-cut-bait'] : []);
      const tray = j.plans[j.subject === 0 ? 1 : 0]?.['shogun' as never] as { units: string[] };
      expect(tray.units).toContain('taketaba_bearer');
      expect(tray.units).toContain('stirrup_spear');
    }
    expect(CUT_BAIT_ROW_DECK).toBe(7);
    expect(new Set(jobs.map((j) => j.tag)).size).toBe(16);
  });

  it('sums the proxy\'s score and the bot\'s episodes from the other side', () => {
    const c = cutBaitCell(5, 'mono_draw', true, [
      result(0, 0, [null, { episodes: 3, drawn: 2, none: 0, wait: 1 }]),
      result(1, 0, [{ episodes: 2, drawn: 1, none: 1, wait: 0 }, null]),
      result(0, null, undefined),
      result(1, 1, [null, { episodes: 9, drawn: 9, none: 0, wait: 0 }]),
    ]);
    // proxy: win, loss, draw, win; the last match's tally sits on the proxy's own side and is not the bot's
    expect(c.proxyPct).toBe(62.5);
    expect([c.episodes, c.drawn, c.none, c.wait]).toEqual([5, 3, 1, 1]);
    expect(c.n).toBe(4);
  });

  it('reads the bar: on ≤ off + 2 points, and on ≤ off against mono_draw at tier V', () => {
    const cell = (tier: number, proxy: CutBaitCell['proxy'], rule: boolean, pct: number): CutBaitCell => ({ tier, proxy, rule, n: 200, proxyPct: pct, lo: 0, hi: 100, episodes: 0, drawn: 0, none: 0, wait: 0 });
    const checks = cutBaitChecks([cell(5, 'mono_draw', false, 40), cell(5, 'mono_draw', true, 41), cell(7, 'mono_draw', false, 40), cell(7, 'mono_draw', true, 42), cell(5, 'balanced', false, 10), cell(5, 'balanced', true, 12.5)]);
    const by = (id: string): string => checks.find((c) => c.id === id)?.value ?? '';
    expect(by('cutbait.5.mono_draw')).toContain('bar not met');
    expect(by('cutbait.7.mono_draw')).toContain('bar met');
    expect(by('cutbait.5.balanced')).toContain('bar not met');
    expect(checks.every((c) => c.verdict === 'info')).toBe(true);
    expect(cutBaitTag(7, 'balanced', false)).toBe('cutbait.7.balanced.off');
  });

  it('carries no tally for a bot that opened no episode', () => {
    expect(summarizeCutBait({ cutTally: { episodes: 0, drawn: 0, none: 0, wait: 0 } })).toBeNull();
    expect(summarizeCutBait({})).toBeNull();
    expect(summarizeCutBait({ cutTally: { episodes: 2, drawn: 1, none: 0, wait: 1 } })).toEqual({ episodes: 2, drawn: 1, none: 0, wait: 1 });
  });
});

describe('strength with AI rules (4d\'s rows with and without the First Cut hints)', () => {
  it('gives every bot seat the rules, and none without them', () => {
    const o = { ...strengthDefaults('smoke'), matchesPerCell: 2, matchesPerPair: 2, tiers: [2, 4], proxies: ['balanced' as const], formats: ['standard' as const], workers: 1 };
    const bots = (jobs: ReturnType<typeof strengthJobs>) => jobs.flatMap((j) => j.seats).filter((s) => s.kind === 'bot');
    const plain = bots(strengthJobs(sh, o));
    expect(plain.length).toBeGreaterThan(0);
    expect(plain.every((s) => s.kind === 'bot' && s.rules === undefined)).toBe(true);
    const off = bots(strengthJobs(sh, { ...o, botRules: ['first-cut-off'] }));
    expect(off).toHaveLength(plain.length);
    expect(off.every((s) => s.kind === 'bot' && s.rules?.join() === 'first-cut-off')).toBe(true);
  });
});

describe('the War Path rows on a level the age moves (item 15 1.3, ruling 6 on push 37\'s review)', () => {
  it('plays the reference arm in the reference\'s own window, and the drop\'s where the reference has no such level', () => {
    const merged2 = contentFor({ signatures: 2, merge15: true });
    expect(sh.warPath.levels['wp.industrial.l05']?.format).toBe('short.shogun');
    expect(refFormatOf(merged2, 'wp.industrial.l05', 'short.shogun')).toBe('short.medieval');
    expect(refFormatOf(merged2, 'wp.industrial.l10', 'w4.medieval')).toBe('w4.bronze');
    expect(refFormatOf(merged2, 'wp.modern.l10', 'w4.shogun')).toBe('w4.medieval');
    // an unmoved level keeps its window; a level the reference lacks keeps the drop's
    expect(refFormatOf(merged2, 'wp.stone.l01', sh.warPath.levels['wp.stone.l01']!.format)).toBe(sh.warPath.levels['wp.stone.l01']!.format);
    expect(refFormatOf(merged2, 'wp.shogun.l10', 'w4.stone')).toBe('w4.stone');
  });
});
