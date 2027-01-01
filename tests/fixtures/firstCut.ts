/**
 * The First Cut on the frozen fixture (item 15 4.2, SIM-C3; the kind's golden, `src/sim/test/golden/sig3c-first-cut.json`):
 * the fixture plus, in its Stone Age, the Foot Samurai's First Cut on the Bonker and a 1.5 s freeze pulse on the
 * Footman, so the recorded match also plays stuns that land on ready troops (4.9's list).
 *
 * The numbers are frozen here: Samurai tuning in `src/content/raw` never touches this file. It has its own content
 * hash, so goldens 01-18 keep theirs. Shared by the draw test (`src/sim/test/signatures3c.draw.test.ts`) and the
 * cross-engine determinism spec (`tests/e2e/determinism/entry.ts`). Test data only.
 */
import type { AbilityDef, UnitDef } from '@/contracts/content';
import { raw } from './content';
import type { RawContent } from './content/types';

/** 4.2's First Cut as the Foot Samurai has it (a frozen copy). */
export const FIRST_CUT: AbilityDef = { kind: 'draw', readyMs: 6000, sheatheMs: 400, multBp: 20000, drawMs: 100, clearLu: 60 };
/** The stun source: a 1.5 s freeze every 8 s within 150 lu. */
export const FIRST_CUT_STUN: AbilityDef = { kind: 'timeStop', everyMs: 8000, radius: 150, freezeMs: 1500, legendaryFreezeMs: 750 };

/** The fixture with the given unit patches (Stone Age rows by id). */
export function patchFixture(patch: Readonly<Record<string, (u: UnitDef) => UnitDef>>): RawContent {
  const ages = raw.ages.map((a) => ({ ...a, units: a.units.map((u) => (patch[u.id] ? (patch[u.id] as (u: UnitDef) => UnitDef)(structuredClone(u)) : u)) }));
  return { ...raw, ages };
}

const withAbility = (a: AbilityDef) => (u: UnitDef): UnitDef => ({ ...u, abilities: [...u.abilities, a] });

/** The fixture with the freeze on the Footman only (the golden's match without the cut). */
export const rawFirstCutStunOnly: RawContent = patchFixture({ footman: withAbility(FIRST_CUT_STUN) });
/** The golden's content: the freeze on the Footman and the First Cut on the Bonker. */
export const rawFirstCut: RawContent = patchFixture({ footman: withAbility(FIRST_CUT_STUN), bonker: withAbility(FIRST_CUT) });
