/**
 * A drop-3-shaped content for the UI's tests (PLAN-3 section 4, "now, behind the switch"): drop 2's content with the
 * drop-3 signatures of A18.17.18 written onto the real cards, until CONTENT-3's overlay (`contentFor({ signatures: 3
 * })`) exists. Only the fields the UI reads: the family, its variant and `primed`, on Modern cards and on the Future
 * cards item 15 merges in (they still sit in their live ages here). Test-only; it never reaches a bundle.
 */
import { contentFor } from '@/content/drops';
import type { CompiledContent, SignatureDef, SignatureFamily } from '@/contracts';

/** The drop-3 signatures the UI shows differently from drops 1 and 2: the new kinds, the variants and primed. */
export const DROP3_UI_SIGNATURES: Readonly<Record<string, { family: SignatureFamily; variant?: string; primed?: true }>> = {
  sticky_bomber: { family: 'fuse' },
  dive_bomber: { family: 'dive', primed: true },
  star_fighter: { family: 'dive', primed: true },
  sky_fortress: { family: 'flying', variant: 'carpet' },
  gyrocopter: { family: 'flying' },
  combat_medic: { family: 'heal' },
  repair_drone: { family: 'heal', variant: 'repair' },
  bio_weaver: { family: 'heal', variant: 'mend' },
  holo_projector: { family: 'summon', variant: 'decoys' },
  swarm_matron: { family: 'summon', variant: 'brood' },
  emp_saboteur: { family: 'emp', primed: true },
  barrier_trooper: { family: 'cover' },
  gravity_sage: { family: 'sunder', primed: true },
  chrono_titan: { family: 'daze', primed: true },
};

/** Drop 2's content with {@link DROP3_UI_SIGNATURES} on its cards (a fresh copy per call). */
export function drop3UiContent(): CompiledContent {
  const base = contentFor({ signatures: 2 });
  const units = { ...base.units };
  for (const [id, s] of Object.entries(DROP3_UI_SIGNATURES)) {
    const u = units[id];
    if (!u) throw new Error(`drop3UiContent: no card ${id}`);
    const signature: SignatureDef = {
      family: s.family,
      strongKey: `card.${id}.strong`,
      weakKey: `card.${id}.weak`,
      counters: [],
      ...(s.variant ? { variant: s.variant } : {}),
      ...(s.primed ? { primed: true as const } : {}),
    };
    units[id] = { ...u, signature };
  }
  return { ...base, units };
}
