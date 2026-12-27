/**
 * TEMPORARY probe (album-crash): a hash of every portrait the Card Album shows (each tile's img data URL, after a jump
 * to every age), so two builds can be compared picture for picture in the same engine. Removed before hand-in.
 */
import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { pastOnboarding } from './helpers';

test.describe.configure({ timeout: 600_000 });

for (const vp of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
]) {
  test(`portrait hashes ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    await page.getByTestId('tab-progress').click();
    await page.getByTestId('progress-album').click();
    await expect(page.getByTestId('dex')).toBeVisible();
    await page.waitForTimeout(4_000);
    const seen = new Map<string, string>();
    const grab = async (): Promise<void> => {
      const all = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLImageElement>('[data-testid^="dex-"] img'))
          .filter((im) => im.src.startsWith('data:') && im.naturalWidth > 0)
          .map((im) => [`${im.closest<HTMLElement>('[data-testid^="dex-"]')!.dataset['testid']}@${im.naturalWidth}`, im.src] as const),
      );
      for (const [k, v] of all) seen.set(k, createHash('sha1').update(v).digest('hex').slice(0, 12));
    };
    await grab();
    const ages = await page.locator('[data-dex-chip]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['dexChip']!));
    for (const age of ages) {
      await page.getByTestId(`dex-chip-${age}`).click({ timeout: 30_000 });
      await page.waitForTimeout(3_000);
      await grab();
    }
    const keys = [...seen.keys()].sort();
    const all = createHash('sha1').update(keys.map((k) => `${k}=${seen.get(k)}`).join('\n')).digest('hex').slice(0, 12);
    console.log(`[hash] ${test.info().project.name} ${vp.width}x${vp.height}: ${keys.length} portraits, digest ${all}`);
    for (const k of keys) console.log(`[hash] ${vp.width} ${k} ${seen.get(k)}`);
  });
}
