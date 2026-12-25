// Item 56 (art/blender/world/SCENE_GUIDE.md): a backdrop scene in a real battle on the Lite graphics setting (the
// setting that keeps only the first few ambient sprites of a scene: check that nothing structural goes missing, such
// as a mill's sails or a bridge's deck), on a phone 844 x 390 at DPR 2, the player's side on the autopilot, shot six
// seconds after the units meet. File: <out>/<tag>_lite_<age>_<scene>_shot.png ("classic" is the age's own scene).
// usage: node tools/art/scene/lite.mjs --base http://127.0.0.1:8211/ --scene <age.scene> --out <dir> [--tag after]
//        [--graphics lite|high]
/* global window */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const arg = (n, d) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 ? argv[i + 1] : d;
};
const base = arg('base', 'http://127.0.0.1:8211/');
const tag = arg('tag', 'after');
const [age, scene] = arg('scene', 'gunpowder.windmill_polder').split('.');
const graphics = arg('graphics', 'lite');
const out = arg('out', 'proof');
const exe = process.env.PW_CHROMIUM_PATH || undefined;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true });
const page = await ctx.newPage();
let ok = false;
try {
  await page.goto(`${base}?dev=1&game=1`, { timeout: 180_000 });
  await page.waitForFunction(() => !!window.__agebornDev, null, { timeout: 180_000 });
  // a returning player's save (past the tutorial), on the forced graphics setting
  await page.evaluate((g) => {
    const c = window.__agebornDev.controller;
    const s = c.save.value;
    c.setSave(
      {
        ...s,
        settings: { ...s.settings, graphics: g },
        warPath: { ...s.warPath, legacy: true },
        matchesPlayed: 30,
        arenaIndex: 2,
        tutorial: { ...s.tutorial, step: 4 },
        trophies: { ...s.trophies, current: 450, best: 450 },
        flags: { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true, 'ui-seen.decks': true },
      },
      { immediate: true },
    );
    c.showTitle();
  }, graphics);
  await page.getByTestId('play').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
  // a one-age war in this age with the scene on both halves, the player on the autopilot
  await page.evaluate(
    ([a, k]) => {
      const c = window.__agebornDev.controller;
      const setup = c.quickBattle('short').setup;
      const sides = setup.config.sides.map((s) => ({ ...s, look: { ...s.look, backdrop: null, scenes: k ? { [a]: k } : {} } }));
      c.startSetup({ ...setup, config: { ...setup.config, format: `w1.${a}`, sides } });
      c.setAutopilot(true);
    },
    [age, scene === 'classic' ? null : `scene.${scene}`],
  );
  await page.getByTestId('battle').waitFor({ timeout: 120_000 });
  await page.waitForFunction(() => window.__agebornDev.controller.route.peek().battle?.session.status.peek() === 'running', null, { timeout: 120_000 });
  await page.waitForFunction(() => (window.__agebornDev.controller.route.peek().battle?.session.sim.state.units.length ?? 0) >= 4, null, { timeout: 120_000 });
  await page.waitForTimeout(6000);
  const file = path.join(out, `${tag}_${graphics}_${age}_${scene}_shot.png`);
  await page.screenshot({ path: file });
  console.log(new Date().toISOString().slice(11, 19), tag, graphics, `${age}.${scene}`, file);
  ok = true;
} catch (e) {
  console.log('failed', tag, graphics, `${age}.${scene}`, String(e).slice(0, 300));
}
await ctx.close();
await browser.close();
process.exit(ok ? 0 : 1);
