/**
 * The owner preview's strings (`src/i18n/preview.en.json`), which the live string tables leave out (`src/i18n/index.ts`
 * skips the file). The preview's own modules (`ownerPreviewTag.ts`, `ownerPreviewLinks.tsx`) add them before they draw.
 */
import { flattenStrings, stringTables } from '@/i18n';
import previewStrings from '@/i18n/preview.en.json';

/** Adds the preview's strings to the app's tables once (a key the tables already hold is kept). */
export function addPreviewStrings(): void {
  const en = (stringTables.en ??= {});
  for (const [k, v] of Object.entries(flattenStrings(previewStrings))) if (!(k in en)) en[k] = v;
}
