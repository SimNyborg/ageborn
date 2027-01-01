/**
 * Item 15 4.8's bait train firing rows (ruling 4 on push 37's review) and the strength command's AI rules (ruling 7):
 * the jobs, the cell sums and the bar's reading.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import { playJob, type JobResult } from '../lib/jobs';
import { loadBots } from '../lib/modules';
import { summarizeCutBait, type MatchSummary } from '../lib/metrics';
import type { AgeId } from '../../src/contracts';
import { setMerge15, setShogun, setSignatureDrop } from '../lib/signatures';
import { refFormatOf, rowsDefaults, rowsJobs } from '../signatures/rows';
import { strengthDefaults, strengthJobs } from '../strength';
import { cutBaitBar, CUT_BAIT_ROW_DECK, CUT_BAIT_ROW_FORMAT, CUT_BAIT_ROW_PROXIES, CUT_BAIT_ROW_TIERS, cutBaitCell, cutBaitChecks, cutBaitJobs, cutBaitTag, type CutBaitCell } from '../signatures/cutBaitRows';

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
      result(0, 0, [null, { episodes: 4, drawn: 2, none: 0, wait: 1, cut: 1, open: 0 }]),
      result(1, 0, [{ episodes: 3, drawn: 1, none: 1, wait: 0, cut: 0, open: 1 }, null]),
      result(0, null, undefined),
      result(1, 1, [null, { episodes: 9, drawn: 9, none: 0, wait: 0, cut: 0, open: 0 }]),
    ]);
    // proxy: win, loss, draw, win; the last match's tally sits on the proxy's own side and is not the bot's
    expect(c.proxyPct).toBe(62.5);
    expect([c.episodes, c.drawn, c.none, c.wait, c.cut, c.open]).toEqual([7, 3, 1, 1, 1, 1]);
    expect(c.n).toBe(4);
  });

  const cell = (tier: number, proxy: CutBaitCell['proxy'], rule: boolean, pct: number, episodes = rule ? 100 : 0, n = 200): CutBaitCell => ({ tier, proxy, rule, n, proxyPct: pct, lo: 0, hi: 100, episodes, drawn: episodes, none: 0, wait: 0, cut: 0, open: 0 });

  it('reads the bar: on ≤ off + 2 points, and on ≤ off against mono_draw at tier V', () => {
    const checks = cutBaitChecks([cell(5, 'mono_draw', false, 40), cell(5, 'mono_draw', true, 41), cell(7, 'mono_draw', false, 40), cell(7, 'mono_draw', true, 42), cell(5, 'balanced', false, 10), cell(5, 'balanced', true, 12.5)]);
    const by = (id: string): string => checks.find((c) => c.id === id)?.value ?? '';
    expect(by('cutbait.5.mono_draw')).toContain('bar not met');
    expect(by('cutbait.7.mono_draw')).toContain('bar met');
    expect(by('cutbait.5.balanced')).toContain('bar not met');
    const note = (id: string): string => checks.find((c) => c.id === id)?.note ?? '';
    expect(note('cutbait.5.mono_draw')).toContain('on ≤ off,');
    expect(note('cutbait.7.mono_draw')).toContain('on ≤ off + 2 points,');
    expect(checks.every((c) => c.verdict === 'info')).toBe(true);
    expect(cutBaitTag(7, 'balanced', false)).toBe('cutbait.7.balanced.off');
  });

  it('reads "not fired" when the rule never fired, never "met" (push 38\'s review, fix (a))', () => {
    // on equals off at 0 episodes (deck 5, or the rule not wired): "met" would test nothing
    expect(cutBaitBar(cell(5, 'mono_draw', false, 40), cell(5, 'mono_draw', true, 40, 0))).toBe('not fired');
    expect(cutBaitBar(cell(7, 'balanced', false, 4), cell(7, 'balanced', true, 3, 0))).toBe('not fired');
    // an off cell with episodes, and cells of unequal size, are flagged before any reading
    expect(cutBaitBar(cell(7, 'balanced', false, 4, 3), cell(7, 'balanced', true, 4))).toBe('off cell fired');
    expect(cutBaitBar(cell(7, 'balanced', false, 4), cell(7, 'balanced', true, 4, 100, 198))).toBe('unequal n');
    expect(cutBaitBar(cell(7, 'balanced', false, 4), cell(7, 'balanced', true, 6))).toBe('met');
    expect(cutBaitBar(cell(7, 'balanced', false, 4), cell(7, 'balanced', true, 6.5))).toBe('not met');
    const checks = cutBaitChecks([cell(5, 'draw_hold', false, 5), cell(5, 'draw_hold', true, 5, 0)]);
    expect(checks[0]?.value).toContain('bar not fired');
  });

  it('carries the bot\'s real tally out of a played match, its endings adding up to its episodes (mutations: U-a to U-d)', async () => {
    const bots = await loadBots();
    const job = cutBaitJobs(sh, { matchesPerCell: 2, seed: 1, level: 7 }).find((j) => j.tag === 'cutbait.5.mono_draw.on' && j.subject === 0);
    if (!job) throw new Error('the job');
    const r = playJob(job, bots, sh);
    const t = r.summary.cutBait?.[1];
    if (!t) throw new Error('no bait tally on the bot\'s side');
    expect(r.summary.cutBait?.[0]).toBeNull();
    expect(t.episodes).toBeGreaterThan(0);
    expect(t.drawn).toBeGreaterThan(0);
    expect(t.open === 0 || t.open === 1).toBe(true);
    expect(t.drawn + t.none + t.wait + t.cut + t.open).toBe(t.episodes);
    // the same job with the rule off carries no tally
    const off = playJob({ ...job, seats: [job.seats[0]!, { kind: 'bot', generalId: 'echo', tier: 5 }] }, bots, sh);
    expect(off.summary.cutBait).toBeUndefined();
  }, 120_000);

  it('carries no tally for a bot that opened no episode', () => {
    expect(summarizeCutBait({ cutTally: { episodes: 0, drawn: 0, none: 0, wait: 0, cut: 0 } })).toBeNull();
    expect(summarizeCutBait({})).toBeNull();
    expect(summarizeCutBait({ cutTally: { episodes: 3, drawn: 1, none: 0, wait: 0, cut: 1 } })).toEqual({ episodes: 3, drawn: 1, none: 0, wait: 0, cut: 1, open: 1 });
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
  it('plays the reference arm in the reference\'s own window, and none where the reference has no such level', () => {
    const merged2 = contentFor({ signatures: 2, merge15: true });
    expect(sh.warPath.levels['wp.industrial.l05']?.format).toBe('short.shogun');
    expect(refFormatOf(merged2, 'wp.industrial.l05')).toBe('short.medieval');
    expect(refFormatOf(merged2, 'wp.industrial.l10')).toBe('w4.bronze');
    expect(refFormatOf(merged2, 'wp.modern.l10')).toBe('w4.medieval');
    // an unmoved level keeps its window
    expect(refFormatOf(merged2, 'wp.stone.l01')).toBe(sh.warPath.levels['wp.stone.l01']!.format);
    // a Samurai level the reference lacks has no live arm (push 38's review, fix (e)): L1 plays w1.shogun
    expect(sh.warPath.levels['wp.shogun.l01']?.format).toBe('w1.shogun');
    expect(refFormatOf(merged2, 'wp.shogun.l01')).toBeNull();
    expect(refFormatOf(merged2, 'wp.shogun.l10')).toBeNull();
  });

  it('builds no live arm for a w1.shogun level, and the moved level\'s live arm in the reference\'s window', () => {
    setSignatureDrop(2);
    setShogun(true);
    try {
      const o = { ...rowsDefaults('smoke'), shortSeeds: 0, levelSeeds: 0, mirrorMatches: 0, wpSeeds: 1, wpRegions: ['shogun', 'industrial'] as AgeId[], wpLevels: 10, wpIds: ['wp.shogun.l01', 'wp.industrial.l05'], workers: 0 };
      const jobs = rowsJobs(sh, o);
      const of = (prefix: string) => jobs.filter((j) => j.tag.startsWith(prefix));
      expect(of('warpath.wp.shogun.l01').length).toBeGreaterThan(0);
      expect(jobs.filter((j) => j.tag.startsWith('live.') && j.tag.includes('wp.shogun.l01'))).toHaveLength(0);
      expect(jobs.filter((j) => !j.tag.startsWith('live.') && j.tag.includes('wp.shogun.l01')).every((j) => j.format === 'w1.shogun')).toBe(true);
      const moved = jobs.filter((j) => j.tag.startsWith('live.') && j.tag.includes('wp.industrial.l05'));
      expect(moved.length).toBeGreaterThan(0);
      expect(moved.every((j) => j.format === 'short.medieval')).toBe(true);
    } finally {
      setShogun(false);
      setMerge15(false);
      setSignatureDrop(1);
    }
  });
});
