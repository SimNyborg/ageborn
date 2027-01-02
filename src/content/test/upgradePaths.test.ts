/**
 * The `upgradePaths` overlay (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum A.2):
 * it validates like any content, every string it names exists, it never changes the live content or its hash, and it
 * composes with a signature drop.
 */
import { describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import { SIGNATURE_DROP_IDS, contentFor } from '../drops';
import { content } from '../index';
import { councilThree, turretPaths } from '../raw/upgradePaths';
import { validateContent } from '../schema';
import { DEFAULT_UPGRADE_PACE, LIVE_UPGRADE_PATHS, UPGRADE_BOT_OPTION_IDS, UPGRADE_PACE_IDS, UPGRADE_PACE_STEPS, hasUpgradePaths, withUpgradePaths } from '../upgradePaths';

describe('upgradePaths overlay', () => {
  it('is off in the live game; the live content stays without it and still validates', () => {
    expect(LIVE_UPGRADE_PATHS).toBe(false);
    expect(hasUpgradePaths(content)).toBe(false);
    expect(validateContent(content)).toEqual([]);
  });

  it('validates: schema and semantic checks pass on the overlaid content', () => {
    const c = withUpgradePaths(content);
    expect(validateContent(c)).toEqual([]);
    expect(c.research).toEqual(councilThree);
    expect(c.turretPaths).toEqual(turretPaths);
  });

  it('a broken turret path is caught', () => {
    const c = withUpgradePaths(content);
    const bad = { ...c, turretPaths: { ...turretPaths, cost: [200, 175, 250] } };
    expect(validateContent(bad).map((i) => i.path)).toContain('turretPaths.cost');
    const both = { ...c, turretPaths: { ...turretPaths, branches: [{ ...turretPaths.branches[0], snare: { bp: 2500, durationMs: 1500, legendaryBp: 5000 } }, turretPaths.branches[1]] } };
    expect(validateContent(both as never).map((i) => i.path)).toContain('turretPaths.branches.0');
  });

  it('every string key it names exists in English', () => {
    const keys = new Set(i18n.keys());
    const named = [
      ...councilThree.picks.flatMap((p) => [p.nameKey, p.descKey]),
      ...turretPaths.rankNameKeys,
      ...turretPaths.rankDescKeys,
      ...turretPaths.branches.flatMap((b) => [b.nameKey, b.descKey]),
    ];
    expect(named.filter((k) => !keys.has(k))).toEqual([]);
  });

  it('gets its own hash, is cached and frozen, and composes with every signature drop', () => {
    const c = withUpgradePaths(content);
    expect(c.hash).toMatch(/^[0-9a-f]{8}$/);
    expect(c.hash).not.toBe(content.hash);
    expect(withUpgradePaths(content)).toBe(c);
    expect(Object.isFrozen(c.research)).toBe(true);
    for (const id of SIGNATURE_DROP_IDS) {
      const d = contentFor({ signatures: id });
      const o = withUpgradePaths(d);
      expect(o.hash).not.toBe(d.hash);
      if (d !== content) expect(o.hash).not.toBe(c.hash);
      expect(o.units).toBe(d.units);
      expect(validateContent(o)).toEqual([]);
    }
  });

  it('the gate 2 bot options (A.7): each validates and has its own hash; the default overlay carries none', () => {
    const c = withUpgradePaths(content);
    expect(c.turretPaths?.bot).toBeUndefined();
    expect(withUpgradePaths(content, null)).toBe(c);
    const hashes = new Set([content.hash, c.hash]);
    for (const id of UPGRADE_BOT_OPTION_IDS) {
      const o = withUpgradePaths(content, id);
      expect(o.turretPaths?.bot).toBeDefined();
      expect(o.research).toEqual(c.research);
      expect(validateContent(o)).toEqual([]);
      expect(withUpgradePaths(content, id)).toBe(o);
      hashes.add(o.hash);
    }
    expect(hashes.size).toBe(2 + UPGRADE_BOT_OPTION_IDS.length);
    const bad = { ...c, turretPaths: { ...c.turretPaths!, bot: { researchGapBp: 20000 } } };
    expect(validateContent(bad as never).map((i) => i.path).join(' ')).toContain('turretPaths');
  });

  it('the pace steps: the default overlay plays fullWar (PATHS-PACE ruling 1), own hash, only Full War clocks move', () => {
    // no step: the overlay before the ruling (`ede96c0d` before A2.7, whose reach retarget moved the live content
    // 7261ed9b -> ae96420f; then `8410ad4a`)
    const c = withUpgradePaths(content, null, null);
    expect(c.hash).toBe('8410ad4a');
    expect(c.formats).toBe(content.formats);
    expect(UPGRADE_PACE_IDS).toEqual(['fullWar']);
    expect(DEFAULT_UPGRADE_PACE).toBe('fullWar');
    const p = withUpgradePaths(content, null, 'fullWar');
    expect(withUpgradePaths(content)).toBe(p);
    expect(p.hash).toBe('59f260e1');
    expect(withUpgradePaths(content, null, 'fullWar')).toBe(p);
    expect(p.hash).not.toBe(c.hash);
    expect(withUpgradePaths(content, 'gap', 'fullWar').hash).not.toBe(p.hash);
    expect(p.research).toEqual(c.research);
    expect(validateContent(p)).toEqual([]);
    const shift = UPGRADE_PACE_STEPS.fullWar.kinds.full.shiftMs;
    expect(shift).toBe(-30_000);
    let moved = 0;
    for (const [id, f] of Object.entries(content.formats)) {
      const g = p.formats[id as keyof typeof p.formats]!;
      if (f.kind !== 'full') {
        expect(g).toBe(f);
        continue;
      }
      moved++;
      expect(g.finalBellMs).toBe(f.finalBellMs);
      expect(g.overdriveMs).toBe(f.overdriveMs! + shift);
      expect(g.siegeMs).toBe(f.siegeMs! + shift);
      expect(g.escalation?.map((e) => e.atMs)).toEqual(f.escalation?.map((e) => e.atMs + shift));
      expect(g.escalation?.map((e) => e.crumbleBpPerSec)).toEqual(f.escalation?.map((e) => e.crumbleBpPerSec));
    }
    expect(moved).toBeGreaterThanOrEqual(1);
    const full = p.formats.full;
    expect(full?.overdriveMs).toBe(690_000);
    expect(full?.siegeMs).toBe(840_000);
    expect(content.formats.full?.siegeMs).toBe(870_000);
    expect(Object.isFrozen(full)).toBe(true);
  });
});
