/**
 * The owner preview's strings stay out of the live string tables (`src/i18n/index.ts` skips `preview.en.json`, so the
 * live build carries none of them) until the preview adds them (`ownerPreviewStrings.ts`). A file of its own: the
 * other preview test loads the links module, which adds them.
 */
import { describe, expect, it } from 'vitest';
import { i18n, stringTables } from '@/i18n';

describe('the owner preview strings', () => {
  it('are not in the live tables, and join them when the preview adds them', async () => {
    expect(i18n.has('preview.tag')).toBe(false);
    expect(Object.keys(stringTables.en ?? {}).some((k) => k.startsWith('preview.'))).toBe(false);
    const { addPreviewStrings } = await import('../ownerPreviewStrings');
    addPreviewStrings();
    expect(i18n.t('preview.tag')).toBe('Preview');
    expect(i18n.t('preview.links.mint')).toBe('The Mint');
  });
});
