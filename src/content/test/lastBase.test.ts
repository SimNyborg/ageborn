/**
 * Last Base Standing content (DESIGN A2.10.1, A6.3, A15.8): the `last` and `last.bronze` windows, the
 * Siege steps, `endByMs` derived from the steps, where it is offered and what it pays, and the schema
 * checks that keep a broken schedule out.
 */
import { describe, expect, it } from 'vitest';
import { FORMAT_MODES } from '../index';
import { contentFor } from '../drops';
import { content } from '../index';
import { UNTIMED, formats } from '../raw/economy';
import { escalationEndMs, validateContent } from '../schema';
import type { Content } from '../types';
import { cloneData } from '../util';

const M = 60000;

function issues(mut: (c: Content) => void): string[] {
  const c = cloneData(content) as Content;
  mut(c);
  return validateContent(c).map((i) => `${i.path}: ${i.message}`).filter((m) => m.startsWith('formats.last'));
}

describe('Last Base Standing formats (A2.10.1)', () => {
  it('is a 7-age untimed window from Stone, and from Bronze for Skirmish, with no Final Bell', () => {
    const last = content.formats['last'];
    // Retreat is open from the start (owner decision 2026-10-07; 1:00 before).
    expect(last).toMatchObject({ kind: 'untimed', overdriveMs: 12 * M, siegeMs: 14.5 * M, finalBellMs: null, retreatAfterMs: 0 });
    expect(last?.ages).toEqual(content.order.ages.slice(0, 7));
    // The seven-age windows there are room for (push 57, ruling 3): from Stone always, from Bronze with eight ages.
    const ages = content.order.ages;
    const windows = ages.length >= 8 ? ['last', 'last.bronze'] : ['last'];
    if (ages.length >= 8) expect(content.formats['last.bronze']?.ages).toEqual(ages.slice(1, 8));
    // The same XP thresholds as the Full War window it shares.
    expect(last?.xpToNextOverride).toEqual(content.formats['full']?.xpToNextOverride);
    // Only those 7-age windows exist.
    expect(Object.values(content.formats).filter((f) => f.kind === 'untimed').map((f) => f.id).sort()).toEqual(windows);
    // Siege steps: Last Base Standing and the Siege rope of every Short, Medium and Long War (A2.10.2).
    expect(Object.values(content.formats).filter((f) => f.escalation && f.finalBellMs === null).map((f) => f.id).sort()).toEqual(windows);
  });

  it('is one seven-age war from Stone on the merged content, with the same schedule (push 57, ruling 3)', () => {
    const m = contentFor({ signatures: 0, merge15: true });
    expect(m.order.ages).toHaveLength(7);
    expect(Object.values(m.formats).filter((f) => f.kind === 'untimed').map((f) => f.id)).toEqual(['last']);
    expect(m.formats['last']?.ages).toEqual(m.order.ages);
    expect(m.formats['last']?.escalation).toEqual(content.formats['last']?.escalation);
    expect(m.formats['last']?.endByMs).toBe(content.formats['last']?.endByMs);
    expect(m.formats['last']?.xpToNextOverride).toEqual(m.formats['full']?.xpToNextOverride);
  });

  it('rises every 2:30 from Siege I at 14:30 and crumbles from 23:00 (the tuned table)', () => {
    expect(content.formats['last']?.escalation).toEqual([
      { atMs: 14.5 * M, baseDamageBp: 20000, turretDamageBp: 5000, crumbleBpPerSec: 0 },
      { atMs: 17 * M, baseDamageBp: 35000, turretDamageBp: 3000, crumbleBpPerSec: 0 },
      { atMs: 19.5 * M, baseDamageBp: 50000, turretDamageBp: 2000, crumbleBpPerSec: 0 },
      { atMs: 23 * M, baseDamageBp: 50000, turretDamageBp: 2000, crumbleBpPerSec: 100 },
      { atMs: 24.5 * M, baseDamageBp: 50000, turretDamageBp: 2000, crumbleBpPerSec: 150 },
    ]);
    // Siege I is today's Siege values (without the decay, which the sim turns off for steps).
    const first = content.formats['last']?.escalation?.[0];
    expect(first?.baseDamageBp).toBe(content.economy.siege.baseDamageBp);
    expect(first?.turretDamageBp).toBe(content.economy.siege.turretDamageBp);
    expect(content.economy.siege.ropeDeadBandLu).toBe(40);
  });

  it('derives endByMs from the steps: a base falls by 25:44', () => {
    expect(escalationEndMs(UNTIMED.steps)).toBe(1544000);
    expect(UNTIMED.endByMs).toBe(1544000);
    for (const id of ['last', 'last.bronze']) expect(formats[id]?.endByMs, id).toBe(escalationEndMs(formats[id]?.escalation ?? []));
    // The bound by hand: 90 s at ≥ 100 bp/s of combined HP (9,000), then 11,000 bp at ≥ 150 bp/s (74 s).
    expect(23 * M + 90000 + Math.ceil(11000 / 150) * 1000).toBe(1544000);
    expect(escalationEndMs([{ atMs: 1000, crumbleBpPerSec: 0 }])).toBeNull();
    expect(escalationEndMs([{ atMs: 0, crumbleBpPerSec: 100 }])).toBe(200000);
  });

  it('is offered on the Ladder from Arena 1 and in Skirmish, never the Daily, Conquest or War Path', () => {
    expect(FORMAT_MODES['last']).toEqual(['ladder', 'skirmish']);
    // Owner decision 2026-10-03: No clock is open on the Ladder in every arena.
    expect(content.arenas.list.every((a) => a.ladderFormats.includes('last'))).toBe(true);
    expect(content.dailyModifiers.challenge.format).not.toBe('last');
    expect(content.generals.conquest.format).not.toBe('last');
  });

  it('is ranked and pays more than a Full War per win (A15.8, owner decision 2026-10-03)', () => {
    const l = content.arenas.ladder.winByFormat.formats;
    expect(l.last).toEqual({ trophies: 48, amber: 47, amberWithoutCharge: 94 });
    expect(l.last!.trophies).toBeGreaterThan(l.full!.trophies);
    expect(l.last!.amber).toBeGreaterThan(l.full!.amber);
  });
});

describe('schema checks for Siege steps (A2.10.1)', () => {
  it('accepts the shipped schedule', () => {
    expect(issues(() => undefined)).toEqual([]);
  });

  it('refuses a Final Bell, a first step off siegeMs, steps out of order, a milder later step and a wrong endByMs', () => {
    expect(issues((c) => (c.formats['last']!.finalBellMs = 30 * M)).join('\n')).toMatch(/no Final Bell/);
    expect(issues((c) => (c.formats['last']!.siegeMs = 14 * M)).join('\n')).toMatch(/starts at siegeMs/);
    expect(issues((c) => (c.formats['last']!.escalation![2]!.atMs = 16 * M)).join('\n')).toMatch(/time order/);
    expect(issues((c) => (c.formats['last']!.escalation![2]!.turretDamageBp = 9000)).join('\n')).toMatch(/never milder/);
    expect(issues((c) => (c.formats['last']!.endByMs = 1700000)).join('\n')).toMatch(/derived from the steps/);
    expect(issues((c) => c.formats['last']!.escalation!.forEach((x) => (x.crumbleBpPerSec = 0))).join('\n')).toMatch(/guarantees an end/);
    expect(issues((c) => (c.formats['last']!.ages = c.formats['last']!.ages.slice(0, 5))).join('\n')).toMatch(/7 ages/);
  });
});
