/**
 * A drop-2-shaped test content for GATES-2's tools (docs/signatures/PLAN-2.md 6.7), built on drop 1's content until
 * CONTENT-2's overlay (`raw/signatures/drop2.ts`, milestone C2) lands: the drop-2 fields of A18.17.17 on the cards the
 * roster names, every Gunpowder and Industrial card with a signature and a named counter, and the Firing Line and the
 * Square switched on. It checks the tools' plumbing only: the sim reads these fields once K1 and K2 land, and the
 * numbers come from the real overlay.
 */
import type { AbilityDef, CardId, CompiledContent, SignatureFamily, UnitDef } from '../../src/contracts';
import { contentFor } from '../../src/content/drops';
import { LINE_LINKS } from '../signatures/variants';

/** The drop-2 fields per card (A18.17.17 starting values). */
const ABILITIES: Readonly<Record<string, AbilityDef>> = {
  powder_monkey: { kind: 'raider' },
  dispatch_rider: { kind: 'raider' },
  voltigeurs: { kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 },
  sapper: { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 },
  mammoth_matriarch: { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 },
  hydra: { kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 },
};

/** The family each drop-2 age card shows (distinct within its age; the roster's where it names one). */
const FAMILIES: readonly SignatureFamily[] = ['hook', 'firingLine', 'momentum', 'lob', 'heal', 'siegeRange', 'flying', 'frenzy', 'raider', 'backstep', 'cone', 'hardened', 'longRange', 'aimedShot', 'aura', 'dread', 'volley', 'leap', 'daze', 'warCry', 'shatter', 'focus', 'tunnel', 'riders', 'squad', 'cover', 'snag', 'sunder', 'summon', 'callIn', 'deathBlast', 'cleave', 'pierce'];

let cached: CompiledContent | null = null;

/** Drop 1's content with drop 2's fields (see the module doc); hash `<drop 1 hash>~drop2fixture`. */
export function drop2Fixture(): CompiledContent {
  if (cached) return cached;
  const base = contentFor({ signatures: 1 });
  const units: Record<CardId, UnitDef> = { ...base.units };
  for (const age of ['gunpowder', 'industrial'] as const) {
    const cards = Object.values(base.units).filter((u) => u.age === age && u.hidden !== true);
    cards.forEach((u, i) => {
      const other = cards[(i + 1) % cards.length] as UnitDef;
      units[u.id] = { ...u, signature: { family: FAMILIES[i] as SignatureFamily, strongKey: `card.${u.id}.strong`, weakKey: `card.${u.id}.weak`, counters: [other.id] } };
    });
  }
  const set = (id: CardId, f: (u: UnitDef) => UnitDef): void => {
    const u = units[id];
    if (!u) throw new Error(`drop2Fixture: no unit ${id}`);
    units[id] = f(u);
  };
  for (const [id, ab] of Object.entries(ABILITIES)) set(id, (u) => ({ ...u, abilities: [...u.abilities, ab] }));
  set('steam_driller', (u) => ({ ...u, formation: 'reach', attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, focus: { stepBp: 3000, maxBp: 25000, resetMs: 2000 } } : a)) }));
  set('lindworm', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, onHit: [...(a.onHit ?? []), { kind: 'burn', magnitudeBp: 1500, durationMs: 3000 }] } : a)) }));
  for (const id of ['fusilier', 'carbineer']) set(id, (u) => ({ ...u, formation: 'line' }));
  set('iron_mantlet', (u) => ({ ...u, formation: 'cover', abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] }] }));
  set('steam_tractor', (u) => ({ ...u, formation: 'shove' }));
  // Momentum (A18.17.3): the chargers' first-hit bonus gets drop 1's run-up
  for (const id of ['cuirassier', 'steam_golem']) set(id, (u) => ({ ...u, formation: 'charger', abilities: u.abilities.map((a) => (a.kind === 'firstHitBonus' ? { ...a, runUpLu: 120 } : a)) }));
  // the counters the drop-2 scenarios read (the roster's names, A18.17.17)
  set('steam_driller', (u) => ({ ...u, signature: { ...(u.signature as NonNullable<UnitDef['signature']>), family: 'focus', counters: ['coal_miners', 'clockwork_tinker'] } }));
  set('voltigeurs', (u) => ({ ...u, signature: { ...(u.signature as NonNullable<UnitDef['signature']>), family: 'backstep', counters: ['hussar', 'blunderbuss'] } }));
  set('sapper', (u) => ({ ...u, signature: { ...(u.signature as NonNullable<UnitDef['signature']>), family: 'tunnel', counters: ['steam_tractor'] } }));
  set('fusilier', (u) => ({ ...u, signature: { ...(u.signature as NonNullable<UnitDef['signature']>), family: 'firingLine', counters: ['coehorn_crew', 'grenadier'] } }));
  set('cuirassier', (u) => ({ ...u, signature: { ...(u.signature as NonNullable<UnitDef['signature']>), family: 'momentum', counters: ['fusilier'] } }));
  const formation = base.economy.formation;
  const economy = {
    ...base.economy,
    burn: { healBp: 5000 },
    spotting: { extraLu: 100, marks: ['mark' as const] },
    ...(formation ? { formation: { ...formation, links: { ...(formation.links ?? { linkLu: 48 }), ...LINE_LINKS } } } : {}),
  };
  cached = Object.freeze({ ...base, units, economy, hash: `${base.hash}~drop2fixture` }) as CompiledContent;
  return cached;
}
