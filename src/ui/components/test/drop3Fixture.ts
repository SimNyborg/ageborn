/**
 * Drop 3's content for the UI's tests (PLAN-3 section 4, "now, behind the switch"): the real overlay, and the table of
 * drop-3 signatures the UI shows differently (the new kinds, the variants and `primed`). Test-only; it never reaches a
 * bundle.
 */
import { contentFor } from '@/content/drops';
import type { CompiledContent, SignatureFamily } from '@/contracts';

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

/**
 * The real drop-3 content (`contentFor({ signatures: 3 })`, CONTENT-3 and C3b), a fresh copy per call. It was a fixture
 * written onto drop 2 until the overlay landed; {@link DROP3_UI_SIGNATURES} now checks the real cards against the table
 * the UI was built on (`keywordVariants.test.tsx`).
 */
export function drop3UiContent(): CompiledContent {
  return contentFor({ signatures: 3 });
}
