/**
 * The paired mirror (signatures drop 1, F1d, 2026-12-24): each Balanced-mirror seed is played twice, the second time
 * with the two bots' random streams swapped (`BotProfile.seedSide`), so that the first-mover row reads the side and
 * not the streams' luck. With the sim's two fair id-hash tie-breaks off (the de-phase and the ranks' jitter; see
 * `src/sim/test/signatures.mirror.test.ts`) the second game is the first one's mirror image: the same bot plays the
 * same war from the other side.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import type { CompiledContent } from '../../src/contracts';
import { balanceDefaults, balanceJobs } from '../balance';
import { playJob, seatLabel } from '../lib/jobs';
import { loadBots } from '../lib/modules';
import { mergePatch } from '../lib/patch';

/** `content` with the de-phase and the ranks' jitter off. */
const untied = (c: CompiledContent): CompiledContent =>
  Object.freeze(mergePatch(c, { battle: { dephaseTicks: 0 }, ...(c.economy.formation ? { economy: { formation: { jitterBp: 0 } } } : {}) }));

describe('the paired Balanced mirror (F1d)', () => {
  const content = contentFor({ signatures: 1 });
  const o = { ...balanceDefaults('smoke'), mirrorMatches: 4, mirrorFormats: ['standard' as const], workers: 0 };
  const jobs = balanceJobs(content, o, []).filter((j) => j.tag === 'mirror.standard');

  it('plays each seed twice, the second time with the bots drawing the other side\'s streams', () => {
    expect(jobs.map((j) => j.seed)).toEqual([o.seed, o.seed, o.seed + 1, o.seed + 1]);
    expect(jobs.map((j) => j.seats.map((s) => (s.kind === 'bot' ? (s.seedSide ?? 'own') : 'proxy')))).toEqual([
      ['own', 'own'],
      [1, 0],
      ['own', 'own'],
      [1, 0],
    ]);
    const seat = jobs[1]?.seats[0];
    expect(seat && seatLabel(seat)).toContain("side 1's streams");
  });

  it('a pair is one war seen from both sides when the tie-breaks are off', async () => {
    const bots = await loadBots();
    expect(bots.source).toBe('src/ai');
    const flat = untied(content);
    const [a, b] = [jobs[0], jobs[1]].map((j) => playJob({ ...(j as NonNullable<typeof j>), maxTicks: 3600 }, bots, flat).summary);
    if (!a || !b) throw new Error('no pair');
    expect(b.ticks).toBe(a.ticks);
    expect([b.baseHpBp[1], b.baseHpBp[0]]).toEqual(a.baseHpBp);
    expect(b.sides[1]).toEqual(a.sides[0]);
    expect(b.sides[0]).toEqual(a.sides[1]);
    expect(b.winner === null ? null : 1 - b.winner).toBe(a.winner);
  }, 120000);
});
