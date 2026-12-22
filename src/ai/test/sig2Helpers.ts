/**
 * Test helpers for the bots' drop-2 rules (docs/signatures/PLAN-2.md 6.6): a FAKE drop-2 content, built by patching
 * a copy of the drop-1 content with the drop-2 fields of A18.17.17 (Tunnel on the Sapper, the Firing Line and the
 * Square on the Fusilier and the Carbineer, Momentum on the Cuirassier and the Steam Golem, Spotting, Focus on the Steam Driller, Burn on the Lindworm, Backstep,
 * Overrun and Rampage), so the rules can be built before CONTENT-2's overlay lands. Numbers are A18.17.17's starting
 * values. Once `contentFor({ signatures: 2 })` exists the match tests run on it instead (`sig2Content`).
 * Test files may import content (they are exempt from the layer rules).
 */
import type { AbilityDef, CompiledContent, UnitDef } from '@/contracts';
import type { Content } from '@/content';
import { LATEST_SIGNATURE_DROP, contentFor } from '@/content/drops';
import { cardBook, type CardBook } from '../book';
import { sig1 } from './sigHelpers';

function patchUnit(c: CompiledContent, id: string, f: (u: UnitDef) => UnitDef): void {
  const u = c.units[id];
  if (!u) throw new Error(`fake drop 2: no card ${id}`);
  c.units[id] = f(u);
}

const add = (u: UnitDef, ab: AbilityDef): UnitDef => ({ ...u, abilities: [...u.abilities, ab] });

/** The drop-1 content with drop 2's fields patched in (A18.17.17's starting numbers). */
export function fakeDrop2(): Content {
  const c = structuredClone(sig1) as Content;
  patchUnit(c, 'sapper', (u) => add(u, { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 }));
  patchUnit(c, 'fusilier', (u) => ({ ...u, formation: 'line' }));
  patchUnit(c, 'carbineer', (u) => ({ ...u, formation: 'line' }));
  patchUnit(c, 'iron_mantlet', (u) => ({ ...u, formation: 'cover' }));
  patchUnit(c, 'steam_driller', (u) => ({ ...u, formation: 'reach', attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, focus: { stepBp: 3000, maxBp: 25000, resetMs: 2000 } } : a)) }));
  patchUnit(c, 'lindworm', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, onHit: [...(a.onHit ?? []), { kind: 'burn', magnitudeBp: 1500, durationMs: 3000 }] } : a)) }));
  patchUnit(c, 'voltigeurs', (u) => add(u, { kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }));
  patchUnit(c, 'mammoth_matriarch', (u) => add(u, { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }));
  const momentum: AbilityDef = { kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 };
  patchUnit(c, 'cuirassier', (u) => ({ ...add(u, momentum), formation: 'charger' }));
  patchUnit(c, 'steam_golem', (u) => ({ ...add(u, momentum), formation: 'charger' }));
  patchUnit(c, 'hydra', (u) => add(u, { kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 }));
  const e = c.economy;
  const links = e.formation?.links;
  if (!e.formation || !links) throw new Error('fake drop 2: drop 1 has no formation links');
  e.formation = {
    ...e.formation,
    links: {
      ...links,
      firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
      square: { min: 2, triggerLu: 160, holdMs: 2000, vsChargeBp: 5000, fireRateBp: 5000, speedBp: 5000 },
    },
  };
  e.burn = { healBp: 5000 };
  e.spotting = { extraLu: 100, marks: ['mark'] };
  return c;
}

export const fake2: Content = fakeDrop2();
export const fake2Book: CardBook = cardBook(fake2);

/** The real drop-2 content once CONTENT-2's overlay is merged (`contentFor({ signatures: 2 })`), else null. */
export const sig2Content: Content | null = LATEST_SIGNATURE_DROP >= 2 ? contentFor({ signatures: 2 }) : null;
