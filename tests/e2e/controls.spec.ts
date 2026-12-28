/**
 * The item 61 control counter (`controls.ts`): its rules on a fixed page (no build needed), then on the game's own
 * screens, where content tiles carry `data-tile` and the tab roots show no Back button (finding 8).
 */
import { expect, test } from '@playwright/test';
import { controlsOf, countControls } from './controls';

const FIXTURE = `<!doctype html><html><head><style>
  body { margin: 0; font: 14px sans-serif; }
  header, section { display: flex; flex-wrap: wrap; align-items: center; }
  h1, p { font-size: 14px; margin: 4px; }
  button, a, [role], input, summary, [data-hit] { display: inline-block; min-width: 60px; min-height: 30px; margin: 4px; }
  .scrim { position: fixed; left: 0; top: 300px; width: 100%; height: 200px; background: rgba(0,0,0,.5); }
</style></head><body>
  <header id="head">
    <button>Back</button>
    <a href="#x">Link</a>
    <a>No href, not a control</a>
    <div role="tab">Tab</div>
    <input value="name">
    <details><summary>More</summary></details>
    <span data-hit>Hit</span>
    <h1>Title</h1>
    <p>Line one</p>
  </header>
  <section id="grid">
    <button data-tile>Card A</button>
    <div data-tile><button>Inside a tile</button><span>Tile caption</span></div>
    <div data-tile role="img" aria-label="Plain card"><b>Card C</b></div>
  </section>
  <section id="hidden">
    <button style="display:none">None</button>
    <button style="visibility:hidden">Hidden</button>
    <button style="opacity:0">Clear</button>
    <div aria-hidden="true"><button>Aria hidden</button><span>Decor</span></div>
    <div inert><button>Inert</button></div>
    <button style="position:fixed;left:-400px;top:0">Off screen</button>
    <button style="min-width:0;min-height:0;width:1px;height:1px;padding:0;border:0">Dot</button>
  </section>
  <section id="covered" style="position:fixed;left:0;top:320px">
    <button>Under the scrim</button>
    <span>Text under the scrim</span>
  </section>
  <div class="scrim"></div>
</body></html>`;

test.describe('the control counter (item 61)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.setContent(FIXTURE);
  });

  test('splits chrome, tiles and text, and skips hidden, tiny, off-screen and covered elements', async ({ page }) => {
    const r = await controlsOf(page);
    expect(r.found).toBe(true);
    // Back, Link, Tab, the input, More, Hit
    expect(r.chromeLabels).toEqual(['Back', 'Link', 'Tab', 'name', 'More', 'Hit']);
    expect(r.chrome).toBe(6);
    // the tile button and the button inside a tile; a role=img card is not a control
    expect(r.tileLabels).toEqual(['Card A', 'Inside a tile']);
    expect(r.tiles).toBe(2);
    // "No href, not a control", Title, Line one, Tile caption, Card C (the scrim covers the last two lines)
    expect(r.text).toBe(5);
  });

  test('counts one component root on its own, and says when the root is missing', async ({ page }) => {
    expect(await controlsOf(page, '#head')).toMatchObject({ found: true, chrome: 6, tiles: 0, text: 3 });
    expect(await controlsOf(page, '#grid')).toMatchObject({ found: true, chrome: 0, tiles: 2, text: 2 });
    expect(await controlsOf(page, '#hidden')).toMatchObject({ found: true, chrome: 0, tiles: 0, text: 0 });
    expect(await controlsOf(page, '#nothing')).toMatchObject({ found: false, chrome: 0, tiles: 0, text: 0 });
  });

  test('is self-contained, so page.evaluate can take the function itself', async ({ page }) => {
    const r = await page.evaluate(countControls, { root: '#grid' });
    expect(r.tiles).toBe(2);
  });
});

test.describe('on the game screens', () => {
  async function open(page: import('@playwright/test').Page, hash: string): Promise<void> {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(`./?dev=1&hold=1#screens/${hash}/fill`);
    await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
    await page.locator('[data-screen]').first().waitFor({ state: 'visible', timeout: 30_000 });
    await page.waitForTimeout(1500);
  }

  test('the Army tab root: board slots and cards are tiles, and there is no Back button (finding 8)', async ({ page }) => {
    await open(page, 'army/mid');
    await expect(page.getByTestId('back')).toHaveCount(0);
    const r = await controlsOf(page);
    expect(r.tiles).toBeGreaterThanOrEqual(8);
    expect(r.chromeLabels).not.toContain('Back');
    // the five tabs are chrome
    for (const tab of ['Army', 'Capsules', 'Battle', 'Progress', 'Customize']) expect(r.chromeLabels.join('|')).toContain(tab);
  });

  test('the Capsules tab root has no Back; its shelf tiles count as tiles', async ({ page }) => {
    await open(page, 'capsules-tab/mid');
    await expect(page.getByTestId('back')).toHaveCount(0);
    const r = await controlsOf(page);
    expect(r.chromeLabels).not.toContain('Back');
    // the shelf's capsules in view (one past the right edge does not count): tiles, never chrome
    expect(r.tiles).toBeGreaterThan(0);
    // item 61 P5: the shelf's last tile may be the "+N" ("Show 3 more")
    for (const l of r.tileLabels) expect(l).toMatch(/^Open |^Show \d+ more$/);
    expect(r.chromeLabels.filter((l) => r.tileLabels.includes(l))).toEqual([]);
  });

  test('a screen below a tab keeps its Back (Customize opened from Home)', async ({ page }) => {
    await open(page, 'customize-general/mid');
    await expect(page.getByTestId('back')).toBeVisible();
    const r = await controlsOf(page);
    expect(r.chromeLabels).toContain('Back');
    // shapes and swatches are tiles
    expect(r.tiles).toBeGreaterThan(5);
  });
});
