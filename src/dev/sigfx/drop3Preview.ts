/**
 * Drop-3 preview content for the sigfx page's scripted scenes and VIEW-3's tests (DESIGN A18.17.18; PLAN-3 6.6): the
 * content with the drop-3 fields put on the cards whose tells VIEW-3 draws, at A18.17.18's starting numbers, until
 * CONTENT's drop-3 overlay (C3a, C3b) lands and `contentFor({ signatures: 3 })` carries them. A dev and test patch
 * only: the game never reads it, and nothing here is a balance number of record (CONTENT owns those).
 */
import type { AbilityDef, CompiledContent, UnitDef } from '@/contracts';

/** The content with the drop-3 fields on the Fuse, Dive, hardlight, Sandbag, EMP and primed cards. */
export function withDrop3Preview(c: CompiledContent): CompiledContent {
  const units: Record<string, UnitDef> = { ...c.units };
  const put = (id: string, f: (u: UnitDef) => UnitDef): void => {
    const u = units[id];
    if (u) units[id] = f(u);
  };
  const sig = (u: UnitDef, family: NonNullable<UnitDef['signature']>['family'], primed = false): UnitDef['signature'] => ({
    ...(u.signature ?? { strongKey: 's', weakKey: 'w', counters: [] }),
    family,
    ...(primed ? { primed: true as const } : {}),
  });
  const without = (u: UnitDef, kind: AbilityDef['kind']): AbilityDef[] => u.abilities.filter((a) => a.kind !== kind);
  // Fuse: the Sticky Bomber's charge blows 2 s after it sticks, 40 lu around (fizzles if the planter is stopped)
  put('sticky_bomber', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, fuse: { delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true } } : a)), signature: sig(u, 'fuse') }));
  // Dive: the Dive Bomber's bomb, the Strafer's strip
  put('dive_bomber', (u) => ({
    ...u,
    abilities: [...without(u, 'dive'), { kind: 'dive', everyMs: 6000, searchLu: 300, minTargets: 2, telegraphMs: 2000, shape: 'bomb', halfLu: 50, damage: 170, dmgType: 'blast', maxTargets: 6, sideLockoutMs: 2000, escortLu: 60 }],
    signature: sig(u, 'dive', true),
  }));
  put('star_fighter', (u) => ({
    ...u,
    abilities: [...without(u, 'dive'), { kind: 'dive', everyMs: 8000, searchLu: 200, minTargets: 2, telegraphMs: 2000, shape: 'strafe', halfLu: 60, damage: 70, dmgType: 'laser', maxTargets: 4, sideLockoutMs: 2000 }],
    signature: sig(u, 'dive', true),
  }));
  // the hardlight Cover and the Sandbag's (steel and sandbags stop bullets and pierce; hardlight also lasers)
  put('barrier_trooper', (u) => ({ ...u, abilities: [...without(u, 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }], formation: 'cover', signature: sig(u, 'cover') }));
  put('sandbag_carrier', (u) => ({ ...u, abilities: [...without(u, 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] }], formation: 'cover', signature: sig(u, 'cover') }));
  // the EMP switch and the primed cycles
  put('emp_saboteur', (u) => ({
    ...u,
    abilities: [...without(u, 'emp'), { kind: 'emp', everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500, hardlightOffMs: 3000 }],
    signature: sig(u, 'emp', true),
  }));
  put('chrono_titan', (u) => ({ ...u, signature: sig(u, u.signature?.family ?? 'daze', true) }));
  put('gravity_sage', (u) => ({ ...u, signature: sig(u, u.signature?.family ?? 'sunder', true) }));
  return { ...c, units };
}
