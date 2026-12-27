// Item 61 audit: every gallery screen (dev screens route) at phone landscape and desktop.
import { chromium, BASE, VPS, shoot, sleep } from './lib.mjs';

const V = (process.argv[2] ?? '').split(',').filter(Boolean);
const LIST = V.length ? V.map((s) => s.split(':')) : [
  ['home', 'mid'], ['home', 'new'], ['home-first', 'mid'], ['home-campaign', 'mid'], ['home-unlock', 'mid'],
  ['home-search', 'mid'], ['home-found', 'mid'], ['home-quick', 'mid'], ['home-daily', 'mid'], ['home-skirmish', 'mid'], ['home-last', 'mid'],
  ['modeSelect', 'mid'], ['warPath', 'mid'], ['home-cleared', 'mid'],
  ['capsules', 'mid'], ['capsules', 'new'], ['capsules-tab', 'mid'], ['capsules-ladder', 'mid'], ['capsules-sundial', 'mid'], ['capsules-sundial-full', 'mid'],
  ['progress', 'mid'], ['progress-board', 'mid'], ['leaderboard-joined', 'mid'], ['trophyRoad', 'mid'], ['profile', 'mid'], ['settings', 'mid'], ['conquest', 'mid'],
  ['collection', 'mid'], ['collection', 'new'], ['collection-skins', 'mid'], ['card-bonker', 'mid'], ['card-bonker-l3', 'mid'], ['card-spear_hunter', 'mid'], ['card-meteor_shower', 'mid'], ['card-archer_tower', 'mid'],
  ['warPlan', 'mid'], ['army', 'mid'], ['army', 'new'], ['army-first', 'mid'], ['army-warn', 'mid'], ['army-fort', 'mid'],
  ['customize-general', 'mid'], ['customize-troops', 'mid'], ['customize-look', 'mid'], ['customize-emotes', 'mid'],
  ['result-win', 'mid'], ['result-loss', 'mid'], ['result-player', 'mid'], ['result-warPath', 'mid'], ['result-draw', 'mid'], ['result-retreat', 'mid'], ['result-heavyGap', 'mid'],
  ['vs-general', 'mid'], ['vs-player', 'mid'], ['vs-warden', 'mid'], ['vs-daily', 'mid'],
  ['pause-early', 'mid'], ['pause-skirmish', 'mid'], ['pause-tutorial', 'mid'],
];

const browser = await chromium.launch();
let n = 0;
for (const [vpName, vp] of Object.entries(VPS)) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const [variant, state] of LIST) {
    n++;
    const url = `${BASE}?dev=1&hold=1&n=${n}#screens/${variant}/${state}/fill`;
    try {
      await page.goto(url, { waitUntil: 'load' });
      await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
      await page.waitForTimeout(2200);
      const s = await shoot(page, `g-${variant}-${state}`, vpName, { variant, state });
      console.log(vpName, variant, state, 'controls', s.controls, 'chrome', s.chrome, 'tiles', s.tiles, 'gold/green', s.goldOrGreen, 'primary', s.primaries);
    } catch (e) {
      console.log('FAIL', vpName, variant, state, String(e).slice(0, 200));
    }
  }
  await ctx.close();
}
await browser.close();
