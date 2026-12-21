/**
 * Test content for the Legion (DESIGN A18.17.6, queue item 45): the drop-1 row in the frozen fixture's first age, and
 * helpers for its shell. Test data only; the drop's real row lives in the content overlay (`raw/signatures/drop1.ts`).
 */
import type { Sim, SimEvent, TestudoPhase, UnitDef } from '@/contracts';
import { ofKind } from './helpers';
import { rt } from './sigHelpers';

/** The drop-1 Legion row (A18.17.6 starting values: a squad of four, the testudo), as a Stone card of the fixture. */
export const LEGION: UnitDef = {
  id: 'legion', kind: 'unit', age: 'stone', rarity: 'epic', role: 'infantry', group: 'epic',
  cost: 200, trainMs: 4000, pop: 8, hp: 195, speed: 65, size: 'small',
  tags: ['light', 'bio', 'melee', 'ground'],
  attacks: [
    {
      damage: 21, intervalMs: 1000, windupPct: 40, range: 16, hitsGround: true, hitsAir: false,
      dmgType: 'pierce', sfx: 'swing_whoosh', mods: [{ vs: 'armored', bp: 7000 }],
    },
  ],
  abilities: [
    {
      kind: 'testudo', bp: 7000, stops: ['blunt', 'pierce', 'slash'], maxSplashLu: 35, paceBp: 5000, linkLu: 40, openLu: 50,
      closeMs: 400, openMs: 300, quietMs: 1500, relockMs: 2000,
    },
  ],
  squad: { count: 4 },
  visualId: 'unit.legion', sfx: { spawn: 'spawn_heavy', die: 'die_bio' },
  nameKey: 'card.legion.name', descKey: 'card.legion.desc', strongVs: [], weakVs: [],
};

/** A row with speed 0 (it stands where it is put). */
export const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });

/** A legionary's shell phase now. */
export const phase = (sim: Sim, id: number): TestudoPhase | undefined => rt(sim, id).testudo?.phase;

/** A unit's `testudo` events as [tick, phase]. */
export function shellOf(ev: readonly SimEvent[], id: number): [number, TestudoPhase][] {
  return ofKind(ev, 'testudo')
    .filter((e) => e.id === id)
    .map((e) => [e.tick, e.phase]);
}
