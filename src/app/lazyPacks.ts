/**
 * Switched-off code that ships in chunks of its own (R4 follow-up D14): the founder screens (`founder/lazy.ts`, behind
 * `content.founder.phase`) and drop 3's showcase beats (`showcase/signature.ts`, with the content's signature drop).
 * The app loads the ones its content needs before the first screen, so with both switches off neither is downloaded,
 * and with a switch on everything behaves as it did when the code was in the boot bundle.
 */
import type { Content } from '@/content/types';
import type { CompiledContent } from '@/contracts';
import { loadDrop3Beats, needsDrop3Beats } from '@/render/showcase/signature';
import { founderUiNeeded, loadFounderUi } from '@/ui/screens/founder/lazy';

/** Loads the packs `content` needs (none for the live content while both switches are off). */
export async function loadLazyPacks(content: CompiledContent): Promise<void> {
  await Promise.all([needsDrop3Beats(content) ? loadDrop3Beats() : null, founderUiNeeded(content as Content) ? loadFounderUi() : null]);
}
