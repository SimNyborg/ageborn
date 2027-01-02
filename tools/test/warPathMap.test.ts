/**
 * WAR-PATH-WALLS' map tool: every level of the map (side nodes included) with its tier and readability, the jobs,
 * and the wall rule.
 */
import { describe, expect, it } from 'vitest';
import { content as liveContent } from '../../src/content';
import { BALANCED_GENERAL } from '../lib/jobs';
import { bandMiss, findWalls, mapJobs, mapLevels, type MapRow } from '../signatures/warPathMap';

describe('mapLevels', () => {
  const levels = mapLevels(liveContent);
  it('lists every level once, side nodes included, with a tier inside the ladder', () => {
    const wp = (liveContent as unknown as { warPath: { levels: Record<string, unknown> } }).warPath;
    expect(levels.map((l) => l.id).sort()).toEqual(Object.keys(wp.levels).sort());
    for (const l of levels) expect(l.tier).toBeGreaterThanOrEqual(0);
    expect(levels.some((l) => l.role === 'side')).toBe(true);
  });
  it('marks onboarding, boss and modifier levels as not readable, and only those', () => {
    for (const l of levels) {
      const raw = (liveContent as unknown as { warPath: { levels: Record<string, { onboarding: unknown; boss: unknown; modifiers: string[] }> } }).warPath.levels[l.id]!;
      expect(l.unreadable !== null, l.id).toBe(Boolean(raw.onboarding) || Boolean(raw.boss) || raw.modifiers.length > 0);
    }
  });
});

describe('mapJobs', () => {
  it('plays each readable level from both sides for both decks, and skips the unreadable ones', () => {
    const jobs = mapJobs({ arms: ['live'], seeds: 2, seed: 1, ids: ['wp.gunpowder.l03', 'wp.gunpowder.l10'], players: ['standin', 'starter'] });
    expect(jobs.length).toBe(2 * 2 * 2);
    for (const j of jobs) expect(j.tag.endsWith('wp.gunpowder.l03')).toBe(true);
    expect(new Set(jobs.map((j) => j.subject))).toEqual(new Set([0, 1]));
  });
  it('plays the tier-matched player as the Balanced General at the level\'s tier, both sides at the bot level', () => {
    const jobs = mapJobs({ arms: ['live'], seeds: 1, seed: 1, ids: ['wp.gunpowder.l03'], players: ['tiered'] });
    const l = mapLevels(liveContent).find((x) => x.id === 'wp.gunpowder.l03')!;
    expect(jobs.length).toBe(2);
    expect(jobs[0]?.seats[0]).toEqual({ kind: 'bot', generalId: BALANCED_GENERAL, tier: l.tier });
    expect(jobs[1]?.seats[1]).toEqual({ kind: 'bot', generalId: BALANCED_GENERAL, tier: l.tier });
    for (const j of jobs) {
      expect(j.level).toBe(l.botLevel);
      expect(j.levels).toBeUndefined();
    }
  });
  it('lets the bot play another General\'s plan or brain', () => {
    const [a] = mapJobs({ arms: ['live'], seeds: 1, seed: 1, ids: ['wp.gunpowder.l03'], brain: 'ledger' });
    expect(a?.seats[1]).toMatchObject({ kind: 'bot', generalId: 'ledger' });
  });
});

describe('findWalls', () => {
  const row = (id: string, index: number, tierOffset: number, pct: number, region = 'gunpowder'): MapRow =>
    ({ id, index, tierOffset, region, unreadable: null, arm: 'live', win: { standin: { pct, n: 80 }, starter: { pct, n: 80 } } }) as unknown as MapRow;
  it('flags a level more than 30 points under its two nearest peers of the same or a harder role', () => {
    const rows = [row('a', 1, -1, 90, 'stone'), row('b', 2, 0, 60), row('c', 3, 0, 10), row('d', 4, 0, 62), row('e', 5, 1, 50), row('f', 6, -1, 99)];
    const walls = findWalls(rows, 'live', 'standin');
    expect(walls.filter((w) => w.kind === 'wall').map((w) => w.id)).toEqual(['c']);
    expect(walls.find((w) => w.id === 'c')?.neighbours).toEqual(['b', 'd']);
    // the easy list skips region 1
    expect(walls.filter((w) => w.kind === 'too easy').map((w) => w.id)).toEqual(['f']);
  });
});

describe('bandMiss', () => {
  it('reads A18.7.2\'s bands with 10 points of slack, and nothing for a role without a band', () => {
    expect(bandMiss('mix', 54.9)).toBe('under');
    expect(bandMiss('mix', 55)).toBeNull();
    expect(bandMiss('mix', 90.1)).toBe('over');
    expect(bandMiss('side', 0)).toBeNull();
  });
});
