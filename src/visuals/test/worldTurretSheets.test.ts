/**
 * `WORLD_TURRET_SHEETS` lists exactly the installed turret sheets of each age. A turret missing from the table draws
 * its procedural puppet in battle although its rendered sheet ships: found 2026-12-15, when the Net Caster and the
 * Polybolos (installed by world wave A, Bronze 2 and 3) had been left out of Bronze's list.
 */
import type { AgeId } from '@/contracts/ids';
import { describe, expect, it } from 'vitest';
import { WORLD_TURRET_SHEETS } from '../manifest.world';

const PATHS = Object.keys(import.meta.glob('/public/art/turrets/*/*.json'));

describe('WORLD_TURRET_SHEETS', () => {
  it('lists every installed turret sheet of each age, and nothing else', () => {
    const installed: Record<string, string[]> = {};
    for (const path of PATHS) {
      // `<age>/<slug>.json`; the HD pairs (`<slug>.hd.json`) do not match
      const m = /^\/public\/art\/turrets\/([a-z]+)\/([a-z0-9_]+)\.json$/.exec(path);
      if (!m) continue;
      (installed[m[1]!] ??= []).push(m[2]!);
    }
    expect(Object.keys(installed).sort()).toEqual(Object.keys(WORLD_TURRET_SHEETS).sort());
    for (const age of Object.keys(WORLD_TURRET_SHEETS) as AgeId[]) {
      expect([...(WORLD_TURRET_SHEETS[age] ?? [])].sort(), age).toEqual([...(installed[age] ?? [])].sort());
    }
  });
});
