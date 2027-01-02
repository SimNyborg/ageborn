/**
 * The overlap sweep: the collector of `overlap.spec.ts` over every page of the screens gallery at nine sizes. A tool,
 * not a regression test, so it is off unless asked for (never in CI), and it fails on nothing: it prints one row per
 * finding that the accepted list ({@link ALLOW}) does not cover (size, page, finding), and writes the same rows to
 * `node_modules/.cache/overlap-sweep/<size>-<part>.tsv`. About 25 minutes on 4 workers:
 *
 *   OVERLAP_SWEEP=1 npx playwright test tests/e2e/overlap-sweep.spec.ts --project=chromium --workers=4 --trace off
 *
 * `OVERLAP_SWEEP_PAGES=<regex>` limits it to the pages whose variant matches (`OVERLAP_SWEEP_PAGES='^(army|vs-)'`).
 * Pieces that move on their own are left out (the currency that flies to the wallet, `ui-collect`; the birds that fly
 * over the War Path map, `wp-birds` and `ui-flock__bird`; the banner bearer who walks its path, `wp-bearer__strip`),
 * since the scan catches them wherever they are in the air.
 * SMALL-FIXES-4: the one-off sweep of 2027-01-02 found five faults that no page of the regression test showed.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { ALLOW, allows, describe, scanGallery, type Size } from './overlap/shared';

const SIZES: Size[] = [
  { name: '568x320', w: 568, h: 320 },
  // SMALL-FIXES-5: most of the R12 screens review's findings sat between the sizes above
  { name: '640x360', w: 640, h: 360 },
  { name: '667x375', w: 667, h: 375 },
  { name: '720x360', w: 720, h: 360 },
  { name: '740x360', w: 740, h: 360 },
  { name: '844x340', w: 844, h: 340 },
  { name: '844x390', w: 844, h: 390 },
  { name: '932x430', w: 932, h: 430 },
  { name: '1280x720', w: 1280, h: 720 },
];
/** Each size's pages in this many tests, so four workers share the 190-odd pages of one size. */
const SHARDS = 4;
const MOVING = /ui-collect|wp-birds|ui-flock__bird|wp-bearer__strip/;
/** Where each part writes its rows (`<size>-<part>.tsv`): `cat node_modules/.cache/overlap-sweep/*.tsv`. */
const OUT = path.join(import.meta.dirname, '..', '..', 'node_modules', '.cache', 'overlap-sweep');

test.describe('overlap sweep over every gallery page', () => {
  test.skip(process.env['OVERLAP_SWEEP'] !== '1', 'a tool: OVERLAP_SWEEP=1 runs it');
  test.skip(({ browserName }) => browserName !== 'chromium', 'one engine is enough for a layout sweep');
  test.describe.configure({ mode: 'parallel' });

  for (const size of SIZES) {
    for (let shard = 0; shard < SHARDS; shard += 1) {
      test(`${size.name} part ${shard + 1} of ${SHARDS}`, async ({ browser }, info) => {
        test.setTimeout(30 * 60_000);
        const filter = new RegExp(process.env['OVERLAP_SWEEP_PAGES'] ?? '');
        // the gallery's own list of pages (its toolbar's select), once it has rendered
        const lister = await browser.newPage();
        await lister.goto('./?dev=1&hold=1#screens/home/mid/fill');
        const options = lister.locator('[data-testid="variant"] option');
        await expect(options.first()).toBeAttached({ timeout: 60_000 });
        const variants = await options.evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
        await lister.close();
        expect(variants.length, 'the gallery lists its pages').toBeGreaterThan(100);
        const mine = variants.filter((v, i) => i % SHARDS === shard && filter.test(v));
        const lines: string[] = [];
        for (const variant of mine) {
          let rows: string[];
          try {
            const found = await scanGallery(browser, size, variant, 'mid');
            rows = found
              .filter((f) => !ALLOW.some((a) => allows(a, f, variant, size.name)))
              .map(describe)
              .filter((d) => !MOVING.test(d));
          } catch (e) {
            rows = [`error: ${String(e).split('\n')[0]}`];
          }
          for (const r of [...new Set(rows)]) {
            const line = `${size.name}\t${variant}\t${r}`;
            console.log(line);
            lines.push(line);
          }
        }
        // one file per part, replaced on every run (parts run in parallel, so no shared file)
        mkdirSync(OUT, { recursive: true });
        writeFileSync(path.join(OUT, `${size.name}-${shard + 1}.tsv`), lines.map((l) => `${l}\n`).join(''));
        info.annotations.push({ type: 'pages', description: `${mine.length} pages, ${lines.length} rows` });
      });
    }
  }
});
