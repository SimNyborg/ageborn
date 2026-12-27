/**
 * Switched-off code that ships in chunks of its own: the founder screens (`founder/lazy.ts`, behind
 * `content.founder.phase`; R4 follow-up D14) and drop 3's view, with the content's signature drop: its showcase beats
 * (`showcase/signatureDrop3.ts`, loaded by `showcase/signature.ts`; D14), its tells on the lane (`signatureFeel3.ts`,
 * loaded by `signatureFeel.ts`) and its effect players (`signatureRecipes3.ts`, loaded by `signatureRecipes.ts`; the
 * R5 review's follow-up). The app loads the ones its content needs before the first
 * screen, so with both switches off none is downloaded, and with a switch on everything behaves as it did when the
 * code was in the boot bundle.
 */
import type { Content } from '@/content/types';
import type { CompiledContent } from '@/contracts';
import { loadDrop3Beats, needsDrop3Beats } from '@/render/showcase/signature';
import { loadDrop3Feel, SIGNATURE_DEFAULTS } from '@/render/signatureFeel';
import { founderUiNeeded, loadFounderUi } from '@/ui/screens/founder/lazy';
import { loadDrop3Fx } from '@/visuals/effects/signatureRecipes';

/**
 * Whether `content` carries drop 3 (A18.17.18): a card of a drop-3 family or one with a drop-3 field (`needsDrop3Beats`),
 * or a Cover troop that glances as a sandbag (`drop3.sandCovers`: the Sandbag Carrier, which has a Cover only in drop 3).
 */
export function needsDrop3View(content: Pick<CompiledContent, 'units'>): boolean {
  if (needsDrop3Beats(content)) return true;
  return Object.values(content.units).some((u) => SIGNATURE_DEFAULTS.drop3.sandCovers.includes(u.id) && u.abilities.some((a) => a.kind === 'cover'));
}

/** Loads drop 3's view: its showcase beats, its tells on the lane and its effect players. */
export async function loadDrop3View(): Promise<void> {
  await Promise.all([loadDrop3Beats(), loadDrop3Feel(), loadDrop3Fx()]);
}

/** Loads the packs `content` needs (none for the live content while both switches are off). */
export async function loadLazyPacks(content: CompiledContent): Promise<void> {
  await Promise.all([needsDrop3View(content) ? loadDrop3View() : null, founderUiNeeded(content as Content) ? loadFounderUi() : null]);
}
