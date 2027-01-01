/**
 * Item 61, package P6 (finding 10; owner rule 2026-12-27: fewer buttons, every screen as simple as possible).
 * Customize opens from the tab bar with four groups (General, Troops, Battlefield, Emotes) in place of eight tabs:
 *
 * - the chrome count (tests/e2e/controls.ts) of each group stays under its cap at 844 x 390 and 1280 x 720;
 * - no group tab and no segment tab is cut off at 844, 800 or 667 px wide, and every label shows whole;
 * - General's part tabs show whole labels (the strip scrolls; the cut side fades), Undo shows only after a change
 *   and Shuffle keeps its word;
 * - a group remembers its segment on the visit, and NEW items light the group and the segment that holds them;
 * - Bases and Backdrops pick their age with one chip that opens a sheet, and their first row of cards clears the tab bar;
 * - a keyboard change of segment keeps focus on the segment row, and the segment's panel fades in.
 *
 * Set P6_SHOTS to a folder to keep one screenshot per group and viewport (for the owner's before-and-after page).
 */
import { expect, test, type Page } from '@playwright/test';
import { countControls } from './controls';
import { pastOnboarding, watchPage } from './helpers';

const SHOTS = process.env['P6_SHOTS'];

/** The chrome caps per group (plan P6 targets; the tab bar's five tabs included). */
const CAPS: Record<'general' | 'generalChanged' | 'troops' | 'battlefield' | 'ageSegments' | 'emotes', { phone: number; desk: number }> = {
  // phone: 4 groups, the part tabs in view, Shuffle, 5 tabs (Undo only after a change); desk shows more part tabs
  general: { phone: 18, desk: 22 },
  // after a change Undo joins (review round 1: 19 at 844, 22 at 1280)
  generalChanged: { phone: 19, desk: 22 },
  troops: { phone: 9, desk: 9 },
  // Flags and Decorations: 4 groups, 4 segments, 5 tabs
  battlefield: { phone: 13, desk: 13 },
  // Bases and Backdrops add the age chip, and the live stage its damage toggle (accepted by the lead: 15)
  ageSegments: { phone: 15, desk: 15 },
  emotes: { phone: 11, desk: 11 },
};

/** Waits (softly) for the panel's preview stage to go live, so its damage toggle is counted too. */
async function stageLive(page: Page): Promise<void> {
  await page.waitForFunction(() => document.querySelector('#cust-panel .cos-stage[data-live="true"]') !== null, null, { timeout: 20_000 }).catch(() => undefined);
}

/** Cards of the panel's grids whose box reaches under the tab bar. */
async function underTabBar(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const bar = [...document.querySelectorAll('[data-testid^="tab-"]')].filter((el) => el.closest('nav'));
    const top = Math.min(...bar.map((el) => el.getBoundingClientRect().top));
    const cards = [...document.querySelectorAll('#cust-panel .cos-tile, #cust-panel [data-testid="scene-classic"], #cust-panel [data-testid="base-default"]')];
    // the first row only (later rows scroll inside the list): it must end above the bar
    const first = Math.min(...cards.map((el) => el.getBoundingClientRect().top));
    return cards
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top < first + 2 && r.bottom > top + 0.5;
      })
      .map((el) => el.getAttribute('data-testid') ?? '');
  });
}

async function openCustomize(page: Page): Promise<void> {
  await pastOnboarding(page);
  await expect(page.getByTestId('play').first()).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('tab-customize').first().click();
  await expect(page.getByTestId('cust-general')).toBeVisible({ timeout: 30_000 });
}

async function chrome(page: Page): Promise<{ chrome: number; labels: string[] }> {
  await page.waitForTimeout(400);
  const r = await page.evaluate(countControls, null);
  return { chrome: r.chrome, labels: r.chromeLabels };
}

/** Tabs of the strip that are cut by the viewport, or whose label does not fit its tab. */
async function clipped(page: Page, strip: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll(`${sel} [role=tab]`)) {
      const r = el.getBoundingClientRect();
      const label = el.querySelector('.ui-tab__label, span:last-child');
      const cut = !!label && label.scrollWidth > label.clientWidth + 1;
      if (r.left < -0.5 || r.right > innerWidth + 0.5 || cut) out.push((el.textContent ?? '').trim());
    }
    return out;
  }, strip);
}

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

for (const [vpName, vp] of [
  ['phone', { width: 844, height: 390 }],
  ['desk', { width: 1280, height: 720 }],
] as const) {
  test.describe(`Customize in four groups (${vpName})`, () => {
    test.use({ viewport: vp, hasTouch: vpName === 'phone' });

    test('each group stays under its chrome cap', async ({ page }) => {
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await openCustomize(page);
      const groups = page.locator('[data-testid="cust-groups"] [role=tab]');
      await expect(groups).toHaveCount(4);
      await expect(page.getByTestId('gen-undo')).toHaveCount(0);
      await expect(page.getByTestId('gen-shuffle')).toContainText('Shuffle');
      const general = await chrome(page);
      expect(general.chrome, general.labels.join(', ')).toBeLessThanOrEqual(CAPS.general[vpName]);
      await shot(page, `general_${vpName}`);

      await page.getByTestId('group-troops').click();
      await expect(page.getByTestId('cust-troops')).toBeVisible();
      const troops = await chrome(page);
      expect(troops.chrome, troops.labels.join(', ')).toBeLessThanOrEqual(CAPS.troops[vpName]);
      await shot(page, `troops_${vpName}`);

      await page.getByTestId('group-battlefield').click();
      await expect(page.getByTestId('tab-bases')).toHaveAttribute('aria-selected', 'true');
      await stageLive(page);
      const bases = await chrome(page);
      expect(bases.chrome, `bases: ${bases.labels.join(', ')}`).toBeLessThanOrEqual(CAPS.ageSegments[vpName]);
      expect(await underTabBar(page), 'bases').toEqual([]);
      await shot(page, `bases_${vpName}`);
      for (const seg of ['flags', 'decorations'] as const) {
        await page.getByTestId(`tab-${seg}`).click();
        const c = await chrome(page);
        expect(c.chrome, `${seg}: ${c.labels.join(', ')}`).toBeLessThanOrEqual(CAPS.battlefield[vpName]);
      }
      await shot(page, `decorations_${vpName}`);
      await page.getByTestId('tab-backdrops').click();
      await expect(page.getByTestId('cust-bd-age')).toBeVisible();
      await stageLive(page);
      const backdrops = await chrome(page);
      expect(backdrops.chrome, `backdrops: ${backdrops.labels.join(', ')}`).toBeLessThanOrEqual(CAPS.ageSegments[vpName]);
      expect(await underTabBar(page), 'backdrops').toEqual([]);
      await shot(page, `backdrops_${vpName}`);

      await page.getByTestId('group-emotes').click();
      await expect(page.getByTestId('tab-emotes')).toHaveAttribute('aria-selected', 'true');
      const emotes = await chrome(page);
      expect(emotes.chrome, emotes.labels.join(', ')).toBeLessThanOrEqual(CAPS.emotes[vpName]);
      await shot(page, `emotes_${vpName}`);
      await page.getByTestId('tab-quotes').click();
      const quotes = await chrome(page);
      expect(quotes.chrome, quotes.labels.join(', ')).toBeLessThanOrEqual(CAPS.emotes[vpName]);
      await shot(page, `quotes_${vpName}`);

      // a group opens on the segment it showed last on this visit
      await page.getByTestId('group-battlefield').click();
      await expect(page.getByTestId('tab-backdrops')).toHaveAttribute('aria-selected', 'true');
      await page.getByTestId('group-emotes').click();
      await expect(page.getByTestId('tab-quotes')).toHaveAttribute('aria-selected', 'true');
      expect(problems.errors).toEqual([]);
    });

    test('General after a change stays under its cap, with Undo in words', async ({ page }) => {
      test.setTimeout(120_000);
      await openCustomize(page);
      await page.locator('[data-testid="gen-grid"] [data-testid^="gen-part-"]:not(.is-on):not(.is-locked)').first().click();
      await expect(page.getByTestId('gen-undo')).toContainText('Undo');
      const c = await chrome(page);
      expect(c.chrome, c.labels.join(', ')).toBeLessThanOrEqual(CAPS.generalChanged[vpName]);
      await shot(page, `general-changed_${vpName}`);
    });
  });
}

test.describe('Customize: the segment row and the age chip', () => {
  test.use({ viewport: { width: 844, height: 390 } });

  test('a keyboard change of segment keeps focus on the row, and the new panel fades in', async ({ page }) => {
    test.setTimeout(120_000);
    await openCustomize(page);
    await page.getByTestId('group-battlefield').click();
    await page.getByTestId('tab-bases').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('tab-backdrops')).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => page.evaluate(() => document.activeElement?.id ?? '')).toBe('cust-seg-tab-backdrops');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('#cust-seg-panel')!).animationName)).not.toBe('none');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => page.evaluate(() => document.activeElement?.id ?? '')).toBe('cust-seg-tab-flags');
  });

  test('the age chip opens a sheet of ages; a row picks the age and closes it', async ({ page }) => {
    test.setTimeout(120_000);
    await openCustomize(page);
    await page.getByTestId('group-battlefield').click();
    const chip = page.getByTestId('cust-age');
    await expect(chip).toBeVisible();
    const box = await chip.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await chip.click();
    const sheet = page.getByTestId('cust-age-sheet');
    await expect(sheet.locator('[data-testid^="age-tab-"]').first()).toBeVisible();
    await expect(sheet.locator('[data-testid^="age-tab-"][aria-pressed="true"]')).toHaveCount(1);
    await sheet.getByTestId('age-tab-stone').click();
    await expect(sheet).toHaveCount(0);
    await expect(chip).toContainText('Stone Age');
  });
});

test.describe('Customize on narrow phones', () => {
  test.use({ hasTouch: true });

  for (const vp of [
    { width: 844, height: 390 },
    { width: 800, height: 360 },
    { width: 667, height: 375 },
  ]) {
    test(`no group or segment tab is cut off at ${vp.width} x ${vp.height}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(vp);
      await openCustomize(page);
      expect(await clipped(page, '[data-testid="cust-groups"]')).toEqual([]);
      for (const [group, strip] of [
        ['battlefield', '[data-testid="cust-seg-battlefield"]'],
        ['emotes', '[data-testid="cust-seg-emotes"]'],
      ] as const) {
        await page.getByTestId(`group-${group}`).click();
        await expect(page.locator(strip)).toBeVisible();
        expect(await clipped(page, strip), group).toEqual([]);
        expect(await clipped(page, '[data-testid="cust-groups"]'), group).toEqual([]);
      }
      // General's part tabs: every label shows whole inside its tab (the strip itself scrolls)
      await page.getByTestId('group-general').click();
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="gen-tabs"] [role=tab]')]
          .filter((el) => {
            const s = el.querySelector('span:last-child');
            return !!s && (s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().right > el.getBoundingClientRect().right + 0.5);
          })
          .map((el) => el.textContent ?? ''),
      );
      expect(cut).toEqual([]);
      // the first seven part tabs sit whole in view before any scroll (review round 1: none cut at 800 or 667)
      const outside = await page.evaluate(() => {
        const strip = document.querySelector('[data-testid="gen-tabs"]')!.getBoundingClientRect();
        return [...document.querySelectorAll('[data-testid="gen-tabs"] [role=tab]')]
          .slice(0, 7)
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.left < strip.left - 0.5 || r.right > strip.right + 0.5;
          })
          .map((el) => (el.textContent ?? '').trim());
      });
      expect(outside).toEqual([]);
      // every group, segment and part tab keeps a hit area of at least 44 px
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="cust-groups"] [role=tab], [data-testid="gen-tabs"] [role=tab], [data-testid="gen-shuffle"]')]
          .map((el) => ({ t: (el.textContent ?? '').trim(), r: el.getBoundingClientRect() }))
          .filter((x) => x.r.width < 44 || x.r.height < 44)
          .map((x) => `${x.t} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
      );
      expect(small).toEqual([]);
    });
  }
});

test.describe('Customize › General: Undo after a change', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

  test('Undo appears after a part is picked and goes once the look is back', async ({ page }) => {
    test.setTimeout(120_000);
    await openCustomize(page);
    await expect(page.getByTestId('gen-undo')).toHaveCount(0);
    const tiles = page.locator('[data-testid="gen-grid"] [data-testid^="gen-part-"]:not(.is-on):not(.is-locked)');
    await tiles.first().click();
    await expect(page.getByTestId('gen-undo')).toBeVisible();
    // Undo and Shuffle keep a hit area of at least 44 x 44 px and stay clear of the portrait's frame, here and at 667 px
    for (const width of [844, 667]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 375 });
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const frame = document.querySelector('.gen-stage__hero svg')!.getBoundingClientRect();
        return { undo: box('[data-testid="gen-undo"]'), shuffle: box('[data-testid="gen-shuffle"]'), left: frame.left, right: frame.right };
      });
      for (const b of [r.undo, r.shuffle]) {
        expect(b.width, `${width}`).toBeGreaterThanOrEqual(44);
        expect(b.height, `${width}`).toBeGreaterThanOrEqual(44);
      }
      expect(r.undo.right, `${width}`).toBeLessThanOrEqual(r.left);
      expect(r.shuffle.left, `${width}`).toBeGreaterThanOrEqual(r.right);
    }
    await page.setViewportSize({ width: 844, height: 390 });
    await page.getByTestId('gen-undo').click();
    await expect(page.getByTestId('gen-undo')).toHaveCount(0);
  });
});
