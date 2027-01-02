// Item 56 (art/blender/world/SCENE_GUIDE.md): one backdrop scene at each device's real battle framing, with no units:
// what a player sees behind the HUD. Phone 844 x 390 with the HUD's safe-area insets, camera at the battle's view width
// and ground line at zoom 1, panned to the left base, the middle and the right base (L/M/R); desktop 1280 x 720 at the
// middle. DPR 2. Files: <out>/<tag>_p844{L,M,R}_<age>_<scene>.png and <out>/<tag>_deskM_<age>_<scene>.png.
// usage: node tools/art/scene/real.mjs --base http://127.0.0.1:8211/ --scene <age.scene> --out <dir> [--tag after] [--frame 2]
// (PW_CHROMIUM_PATH points Playwright at a chromium when its own download is not installed.)
/* global window */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const base = arg('base', 'http://127.0.0.1:8211/');
const tag = arg('tag', 'after');
const out = arg('out', 'proof');
const [age, sid] = arg('scene', 'gunpowder.windmill_polder').split('.');
// the battle camera's view (lu) and ground line (share of the screen height) at zoom 1, measured in the live game
// (docs/requests/polish-proof-framing.md: top band, tray and the war bar's drawn bottom). L and R show the world's ends;
// --frame 2 takes the new framing's numbers (item 38: wider where a base stands, 1,200 lu on desktops).
const frame2 = arg('frame', '1') === '2';
const DEVICES = {
  p844: { w: 844, h: 390, view: 942, endView: frame2 ? 1178 : 942, ground: 0.728, insets: '69,94,75', at: ['L', 'M', 'R'] },
  desk: { w: 1280, h: 720, view: frame2 ? 1200 : 1400, endView: frame2 ? 1200 : 1400, ground: 0.632, insets: '96,128,102', at: ['M'] },
};
/** The world's ends (lu): src/render/layout.ts. */
const WORLD = { left: -180, right: 2180 };
const rangeAt = (D, pos) => {
  if (pos === 'L') return [WORLD.left, WORLD.left + D.endView];
  if (pos === 'R') return [WORLD.right - D.endView, WORLD.right];
  return [1000 - D.view / 2, 1000 + D.view / 2];
};
fs.mkdirSync(out, { recursive: true });
const exe = process.env.PW_CHROMIUM_PATH || undefined;
const browser = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let failed = 0;
for (const [dv, D] of Object.entries(DEVICES)) {
  const ctx = await browser.newContext({ viewport: { width: D.w, height: D.h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  try {
    const q = `left=${age}&right=${age}&seed=512&scene=${sid}&foeScene=${sid}&scenes=game${D.insets ? `&insets=${D.insets}` : ''}`;
    await page.goto(`${base}?dev=1&${q}&bars=0&numbers=off&hud=none&shake=0#capture`, { timeout: 180_000 });
    await page.waitForFunction(() => window.__capture && typeof window.__capture.whenReady === 'function', null, { timeout: 180_000 });
    await page.evaluate(() => window.__capture.whenReady());
    for (const pos of D.at) {
      const [x0, x1] = rangeAt(D, pos);
      await page.evaluate(([x0, x1, g]) => window.__capture.camera({ kind: 'range', x0, x1, ground: g, how: { move: 'cut' } }), [
        x0,
        x1,
        D.ground,
      ]);
      await page.evaluate(() => window.__capture.step(3));
      const url = await page.evaluate(() => window.__capture.snap('image/png'));
      const file = path.join(out, `${tag}_${dv}${pos}_${age}_${sid}.png`);
      fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
      console.log(new Date().toISOString().slice(11, 19), tag, dv, pos, `${age}.${sid}`, file);
    }
  } catch (e) {
    failed += 1;
    console.log('failed', tag, dv, String(e).slice(0, 300));
  }
  await ctx.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
