/**
 * The save steps that are built but not live yet, in the order the releases are expected to bring them (MERGE15 push
 * 57, ruling 1: the founder keepsake, the Future and Cosmic merge, the Samurai Age; the Conquest fold is not in that
 * list and goes last until it is placed). A step's number is its place in the chain, never a constant:
 *
 * - a registered step is the chain's own entry (found by its summary), at the version before it plus one;
 * - an unregistered one gets the live chain's length plus one, plus the unregistered steps before it in this order.
 *
 * Registering one is a single line in `index.ts` (append `xStep(n)` with n the chain's length plus one); if the
 * releases change the order, only {@link PLANNED_ORDER} moves. No test or step spells a number.
 */
import { founderVersion, FOUNDER_SUMMARY } from './founder';
import { SAVE_VERSIONS } from './index';
import type { SaveVersion } from './types';
import { conquestFoldStep, CONQUEST_FOLD_SUMMARY } from '../conquestFold/step';
import { merge15Step, MERGE15_SUMMARY } from '../merge15/step';
import { shogunStep, SHOGUN_SUMMARY } from '../shogun/step';

export type PlannedStep = 'founder' | 'merge15' | 'shogun' | 'conquestFold';

const STEPS: Readonly<Record<PlannedStep, { summary: string; make: (v: number) => SaveVersion }>> = {
  founder: { summary: FOUNDER_SUMMARY, make: founderVersion },
  merge15: { summary: MERGE15_SUMMARY, make: merge15Step },
  shogun: { summary: SHOGUN_SUMMARY, make: shogunStep },
  conquestFold: { summary: CONQUEST_FOLD_SUMMARY, make: conquestFoldStep },
};

/** The expected release order of the planned steps. */
export const PLANNED_ORDER: readonly PlannedStep[] = ['founder', 'merge15', 'shogun', 'conquestFold'];

/** The live chain's entry for a planned step, or null while it is not registered. */
export function registeredStep(name: PlannedStep, chain: readonly SaveVersion[] = SAVE_VERSIONS): SaveVersion | null {
  return chain.find((x) => x.summary === STEPS[name].summary) ?? null;
}

/** A planned step at its number: the registered entry, else built after the live chain and the steps before it. */
export function plannedStep(name: PlannedStep, chain: readonly SaveVersion[] = SAVE_VERSIONS): SaveVersion {
  const live = registeredStep(name, chain);
  if (live) return live;
  const before = PLANNED_ORDER.slice(0, PLANNED_ORDER.indexOf(name)).filter((n) => registeredStep(n, chain) === null).length;
  return STEPS[name].make(chain.length + 1 + before);
}

/**
 * A planned step at the next place of `chain`: the registered entry, else built at the chain's length plus one. The
 * migration tests use it, so they read the number from the step's place and hold whatever is registered before it.
 */
export function nextStep(name: PlannedStep, chain: readonly SaveVersion[] = SAVE_VERSIONS): SaveVersion {
  return registeredStep(name, chain) ?? STEPS[name].make(chain.length + 1);
}

/**
 * The chain a planned step applies on: the live chain up to the step where it is registered, else the whole live
 * chain. Tests migrate their frozen fixtures through it, so they read the step's input the same way before and after
 * the step goes live (MERGE15 push 57).
 */
export function chainBefore(name: PlannedStep, chain: readonly SaveVersion[] = SAVE_VERSIONS): readonly SaveVersion[] {
  const live = registeredStep(name, chain);
  return live ? chain.slice(0, live.v - 1) : chain;
}

/** A planned step's number (see {@link plannedStep}). */
export function plannedVersion(name: PlannedStep, chain: readonly SaveVersion[] = SAVE_VERSIONS): number {
  return plannedStep(name, chain).v;
}

/**
 * The live chain followed by every planned step that is not registered, in order and numbered on: the chain a build
 * with all of them on would have.
 */
export function chainWithPlanned(upTo: PlannedStep, chain: readonly SaveVersion[] = SAVE_VERSIONS): readonly SaveVersion[] {
  const out = [...chain];
  for (const n of PLANNED_ORDER.slice(0, PLANNED_ORDER.indexOf(upTo) + 1)) if (registeredStep(n, chain) === null) out.push(plannedStep(n, chain));
  return out;
}
