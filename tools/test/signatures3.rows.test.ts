/**
 * Drop 3's G4, G1-reported, WP, G6 breaker and smoke-event rows, and the shard table (PLAN-3 6.10, section 9), on the
 * drop-3-shaped fixture.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import { emptyDrop3Counts } from '../signatures/drop3Events';
import { BREAKER3_FLOOR_BP, drop3Breakers } from '../signatures/drop3Breakers';
import { airHittingCommons, drop3AgeGroups, drop3G4, G4_HARD_R, G4_WATCH, g4Fails3, smokeEventTable, wp3Pass } from '../signatures/drop3Rows';
import { campsWithChangedLevy, drop3Batches, drop3ShardTable, shardMarkdown } from '../signatures/drop3Shards';
import { drop3Fixture } from './drop3Fixture';

const fx = drop3Fixture();
// drop 2's eight ages by name (MERGE15 push 57): the fixture's Future and Cosmic are two ages
const ref = contentFor({ signatures: 2, unmerged: true });

describe('G4 on drop 3', () => {
  // the fixture's own matrix, labelled as drop 3's: these tests read the method, not the numbers
  const rows = drop3G4(fx, ref, { inputHash: 'sig3-fixture', matrixBp: fx.counters });
  it('refuses a matrix that is not drop 3\'s (the C3b review: drop 2\'s duels hide every change)', () => {
    for (const inputHash of ['sig2-0c', 'm15-sig2-0c', '0c', 'sig31-0c']) expect(() => drop3G4(fx, ref, { inputHash, matrixBp: fx.counters }), inputHash).toThrow(/drop 3's own matrix/);
    expect(() => drop3G4(fx, ref, { inputHash: 'm15-sig3-0c', matrixBp: fx.counters })).not.toThrow();
  });
  it('reads Modern and the merged Future (the fixture Future and Cosmic as one group)', () => {
    expect(drop3AgeGroups(fx)).toEqual([
      { name: 'modern', ages: ['modern'] },
      { name: 'future', ages: ['future', 'cosmic'] },
    ]);
    expect(rows.some((r) => r.group === 'future' && fx.units[r.a]?.age !== fx.units[r.b]?.age)).toBe(true);
  });
  it('finds every watch-list pair, fails pairs at 0.92 and spares only unchanged Modern pairs', () => {
    for (const [a, b] of G4_WATCH) expect(rows.some((r) => r.watched && [r.a, r.b].sort().join() === [a, b].sort().join()), `${a}/${b}`).toBe(true);
    const fails = g4Fails3(rows);
    for (const f of fails) expect(f.r).toBeGreaterThanOrEqual(G4_HARD_R);
    for (const r of rows.filter((x) => x.reportOnly)) expect(r.group).toBe('modern');
    expect(rows.filter((r) => r.r >= G4_HARD_R).length).toBeGreaterThanOrEqual(fails.length);
  });
  it('lists the unchanged air-hitting Commons of drop 3 ages', () => {
    const air = airHittingCommons(fx, ref);
    for (const id of air) {
      const u = fx.units[id];
      expect(u?.rarity).toBe('common');
      expect(u?.attacks.some((a) => a.hitsAir)).toBe(true);
    }
    expect(air.length).toBeGreaterThan(0);
  });
  it('passes a WP row within 10 points', () => {
    expect([wp3Pass(50, 60), wp3Pass(50, 60.5), wp3Pass(61, 51)]).toEqual([true, false, true]);
  });
});

describe("G6's Dive and EMP breakers on the fixture", () => {
  const rows = drop3Breakers(fx, 2);
  it('give both dive shapes and the EMP switch a row; a dive that never locks is invalid, a kind that never fires fails', () => {
    expect(rows.map((r) => r.breaker).sort()).toEqual(['dive.bomb', 'dive.strafe', 'emp']);
    expect(rows.find((r) => r.breaker === 'emp')?.wall).toBe('barrier_trooper');
    for (const r of rows) {
      expect(r.pass).toBe(r.status === 'pass');
      if (r.breaker !== 'emp' && r.locks === 0) expect(r.status).toBe('invalid');
      else if (r.fired === 0) expect(r.status).toBe('fail');
      if (r.breaker === 'emp') expect(r.locks).toBe(0);
    }
  });
  it('gates only a formation worth at least +2 points without the breaker (the lead\'s ruling, PLAN-3 14.1)', () => {
    for (const r of rows) if (r.status === 'pass') expect(r.value).toBeGreaterThanOrEqual(BREAKER3_FLOOR_BP);
    for (const r of rows) if (r.status === 'report') expect(r.value).toBeLessThan(BREAKER3_FLOOR_BP);
  });
});

describe('the smoke event table', () => {
  it('lists every kind per match and names the silent ones (lesson 14)', () => {
    const a = { ...emptyDrop3Counts(), fuseStuck: 4, charges: { tankette: 2 } };
    const t = smokeEventTable([a, emptyDrop3Counts()]);
    expect(t.matches).toBe(2);
    expect(t.rows.find((r) => r.kind === 'fuse: charges stuck')?.perMatch).toBe(2);
    expect(t.rows.find((r) => r.kind === 'charges: tankette')?.total).toBe(2);
    expect(t.silent).toContain('fuse: blasts');
    expect(t.silent).not.toContain('fuse: charges stuck');
  });
});

describe("a changed levy's camp (the lead's ruling, PLAN-3 14.1: the Conscript's camp beside the Trench Raider)", () => {
  it('gets a G1 row when its levy changes, and none while it does not', () => {
    expect(campsWithChangedLevy(fx, ref, ['modern'])).toEqual([]);
    const conscript = fx.units.conscript;
    expect(conscript?.levy).toBe(true);
    const dmg = { ...fx, units: { ...fx.units, conscript: { ...conscript!, attacks: conscript!.attacks.map((a, i) => (i === 0 ? { ...a, damage: a.damage - 1 } : a)) } } };
    expect(campsWithChangedLevy(dmg, ref, ['modern'])).toEqual(['forward_base']);
    expect(campsWithChangedLevy(dmg, ref, ['future'])).toEqual([]);
    expect(drop3Batches(dmg, ref).map((x) => x.name)).toContain('g1.modern.forward_base');
  });
});

describe('the drop-3 shard table', () => {
  const batches = drop3Batches(fx, ref);
  const table = drop3ShardTable(batches);
  const names = batches.map((b) => b.name);
  it('lists unique batches with G1 rows in both drop-3 ages', () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names.some((n) => n.startsWith('g1.modern.'))).toBe(true);
    expect(names.some((n) => n.startsWith('g1.future.'))).toBe(true);
    for (const f of ['g5.short.industrial', 'g5.full', 'g5.w2.modern', 'g2.scenarios3', 'g6.breakers3', 'kinds', 'sigrows', 'bench']) expect(names).toContain(f);
  });
  it('covers every batch exactly once with five expressions, bench last on shard 5', () => {
    expect(table.map((s) => s.shard)).toEqual([1, 2, 3, 4, 5]);
    for (const n of names.filter((x) => x !== 'bench')) {
      const hits = table.filter((s) => new RegExp(s.regex).test(n)).map((s) => s.shard);
      expect(hits, n).toHaveLength(1);
      expect(table.find((s) => s.shard === hits[0])?.batches).toContain(n);
    }
    expect(table.flatMap((s) => s.batches).sort()).toEqual([...names].sort());
    expect(table[4]?.batches.at(-1)).toBe('bench');
    for (const s of table) expect(new RegExp(s.regex).test('bench')).toBe(false);
  });
  it('splits w1.future over two shards of about the same load', () => {
    const fut = (s: number) => (table[s - 1]?.batches ?? []).filter((n) => n.startsWith('g1.future.'));
    expect(fut(3).length).toBeGreaterThan(0);
    expect(fut(4).length).toBeGreaterThan(0);
    expect(fut(3).length + fut(4).length).toBe(names.filter((n) => n.startsWith('g1.future.')).length);
    for (const s of [1, 2, 5]) expect(fut(s)).toEqual([]);
    const loads = table.slice(1).map((s) => s.load);
    expect(Math.max(...loads) / Math.min(...loads)).toBeLessThan(1.25);
  });
  it('prints as the README table', () => {
    const md = shardMarkdown(table);
    expect(md.split('\n')).toHaveLength(7);
    expect(md).toContain('then `bench`');
  });
});
