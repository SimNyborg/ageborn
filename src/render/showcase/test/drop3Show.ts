/**
 * A drop-3-shaped content for the showcase's tests (PLAN-3 section 4, "now, behind the switch"): the UI's drop-3
 * signatures (`drop3UiContent`) plus the fields of A18.17.18 the beats read, written onto the real cards until
 * CONTENT-3's overlay (`contentFor({ signatures: 3 })`) exists: the Sticky Bomber's fuse, the divers' dives, the
 * hardlight wall and the EMP's switch, the Heal variants' tags and the Sky Hermit's pulse. Test-only.
 */
import type { AbilityDef, CompiledContent, UnitDef } from '@/contracts';
import { drop3UiContent } from '@/ui/components/test/drop3Fixture';

const dive = (shape: 'bomb' | 'strafe', halfLu: number): AbilityDef => ({
  kind: 'dive',
  everyMs: 12000,
  searchLu: 220,
  minTargets: 3,
  telegraphMs: 2000,
  shape,
  halfLu,
  damage: 120,
  dmgType: 'blast',
  maxTargets: 6,
  sideLockoutMs: 4000,
});

export function drop3ShowContent(): CompiledContent {
  const c = drop3UiContent();
  const units = { ...c.units };
  const edit = (id: string, f: (u: UnitDef) => UnitDef): void => {
    const u = units[id];
    if (!u) throw new Error(`drop3ShowContent: no card ${id}`);
    units[id] = f(u);
  };
  edit('sticky_bomber', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, fuse: { delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true } } : a)) }));
  edit('dive_bomber', (u) => ({ ...u, abilities: [...u.abilities.filter((a) => a.kind !== 'bomber'), dive('bomb', 30)] }));
  edit('star_fighter', (u) => ({ ...u, abilities: [...u.abilities, dive('strafe', 40)] }));
  edit('barrier_trooper', (u) => ({ ...u, abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }] }));
  edit('emp_saboteur', (u) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'emp' ? { ...a, radius: 120, hardlightOffMs: 3000 } : a)) }));
  edit('repair_drone', (u) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, tags: ['mech'] } : a)) }));
  edit('bio_weaver', (u) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, tags: ['bio'] } : a)) }));
  edit('gravity_sage', (u) => ({
    ...u,
    abilities: u.abilities.map((a) => (a.kind === 'timeStop' ? { ...a, everyMs: 14000, radius: 120, freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] } : a)),
  }));
  return { ...c, units };
}
