import { launch, openGame } from './lib.mjs';
const size = process.argv[2] ?? '844x390';
const [w, h] = size.split('x').map(Number);
const b = await launch();
const { page } = await openGame(b, { build: 'dev', w, h, dpr: 2 });
await page.evaluate(() => {
  const c = window.__agebornDev.controller;
  const s = c.save.peek();
  const wp = s.warPath;
  const warPath = { ...wp, legacy: true, stars: { ...wp.stars, 'wp.stone.l01': 1 } };
  const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
  c.setSave({ ...s, warPath, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(3, s.matchesPlayed), flags }, { immediate: true });
  c.showTitle();
});
await page.waitForTimeout(3000);
await page.getByTestId('home-campaign').click();
await page.waitForTimeout(3000);
await page.getByTestId('wp-node-wp.stone.l02').click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `wp-sheet-${w}.png` });
const tip = page.locator('text=/run-up builds/');
console.log('tip count', await tip.count());
if (await tip.count()) { await tip.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await page.screenshot({ path: `wp-tip-${w}.png` }); console.log('tip box', JSON.stringify(await tip.first().boundingBox())); }
const ids = await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getAttribute('data-testid')));
console.log(ids.join(' '));
await b.close();
