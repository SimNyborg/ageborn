// The ground contact sheet (item 55 audit 2, art-1, owner look V2): every age on its own ground at game scale, so the
// pairing of a scene and the ground under it is seen before it ships (`src/visuals/ageGround.ts`). Each tile is the
// dev capture page (`?dev=1#capture`) at a phone's window (844 x 390), both halves in one age on its classic scene (or
// `--scenes best`, each age's showcase scene), the camera on the lane's middle at the battle camera's phone width
// (923 lu). `--pairs` adds a second sheet: each age beside the next one, the seam in the middle of the frame, so the
// fade between two grounds shows. Tiles are labelled with the age, its scene and the arena (weather and verge strip).
//
// Needs a running dev server (`npm run dev`; `--base http://127.0.0.1:5173/`). Writes <out>/ground-sheet.jpg (and
// <out>/ground-pairs.jpg). Dev tool: not part of the build or the test suite.
//
// usage: node tools/art/groundSheet.mjs [--base URL] [--out DIR] [--arena tar_pits] [--scenes game|best] [--pairs]
//          [--ages stone,bronze,...] [--dpr 1]
/* global window, document, Image */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : dflt;
};
const base = arg('base', 'http://127.0.0.1:5173/');
const out = arg('out', 'out/ground-sheet');
const arena = arg('arena', 'tar_pits');
const scenes = arg('scenes', 'game');
const dpr = Number(arg('dpr', '1'));
const ages = arg('ages', 'stone,bronze,medieval,gunpowder,industrial,modern,future,cosmic').split(',');
const W = 844;
const H = 390;

fs.mkdirSync(out, { recursive: true });
const exe = process.env.CHROMIUM ?? process.env.PW_CHROMIUM_PATH ?? (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });

/** One frame of the capture page: `left` and `right` ages, the camera on [x0, x1]. */
async function snap(left, right, x0, x1) {
  await page.goto(`${base}?dev=1&left=${left}&right=${right}&arena=${arena}&scenes=${scenes}&bars=0&seed=7#capture`);
  await page.waitForFunction(() => window.__capture, null, { timeout: 90000 });
  await page.evaluate(() => window.__capture.whenReady());
  await page.evaluate(([a, b]) => window.__capture.camera({ kind: 'range', x0: a, x1: b, how: { move: 'cut' } }), [x0, x1]);
  // a few frames for the files to land and their 300 ms arrival fades to finish
  for (let i = 0; i < 12; i++) await page.evaluate(() => window.__capture.step());
  await page.waitForTimeout(600);
  for (let i = 0; i < 12; i++) await page.evaluate(() => window.__capture.step());
  const st = await page.evaluate(() => window.__capture.state());
  const url = await page.evaluate(() => window.__capture.snap('image/png'));
  return { url, st };
}

/** Lays the tiles out two to a row with their labels and writes a JPEG. */
async function sheet(tiles, file) {
  const sheetPage = await browser.newPage({ viewport: { width: 400, height: 300 } });
  await sheetPage.setContent('<canvas id="c"></canvas>');
  const jpg = await sheetPage.evaluate(
    async ({ tiles, W, H }) => {
      const pad = 6;
      const cols = 2;
      const rows = Math.ceil(tiles.length / cols);
      const c = document.getElementById('c');
      c.width = cols * W + (cols + 1) * pad;
      c.height = rows * H + (rows + 1) * pad;
      const x = c.getContext('2d');
      x.fillStyle = '#1c1e22';
      x.fillRect(0, 0, c.width, c.height);
      for (const [i, t] of tiles.entries()) {
        const img = new Image();
        img.src = t.url;
        await img.decode();
        const tx = pad + (i % cols) * (W + pad);
        const ty = pad + Math.floor(i / cols) * (H + pad);
        x.drawImage(img, tx, ty, W, H);
        x.font = 'bold 15px sans-serif';
        const w = x.measureText(t.label).width;
        x.fillStyle = 'rgba(20,22,26,0.72)';
        x.fillRect(tx + 8, ty + H - 30, w + 16, 22);
        x.fillStyle = '#f2efe8';
        x.fillText(t.label, tx + 16, ty + H - 14);
      }
      return c.toDataURL('image/jpeg', 0.82);
    },
    { tiles, W, H },
  );
  fs.writeFileSync(file, Buffer.from(jpg.split(',')[1], 'base64'));
  await sheetPage.close();
  console.log('wrote', file);
}

const tiles = [];
for (const age of ages) {
  const { url, st } = await snap(age, age, 540, 1460);
  const scene = st.scenes?.left ?? (scenes === 'game' ? 'classic' : scenes);
  tiles.push({ url, label: `${age} · ${scene} · arena ${arena}` });
  console.log('ok', age);
}
await sheet(tiles, path.join(out, 'ground-sheet.jpg'));

if (argv.includes('--pairs')) {
  const pairs = [];
  for (let i = 0; i + 1 < ages.length; i++) {
    // the seam sits at its home (mid-lane); the frame centres on it
    const { url } = await snap(ages[i], ages[i + 1], 540, 1460);
    pairs.push({ url, label: `${ages[i]} | ${ages[i + 1]} · arena ${arena}` });
    console.log('ok', ages[i], ages[i + 1]);
  }
  await sheet(pairs, path.join(out, 'ground-pairs.jpg'));
}
await browser.close();
