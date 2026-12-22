// REVIEW job 9b, item 11: the preview (`?dev=1&sig=1`) must never write the live save. A live profile plays match 1
// and opens its capsule; then the preview (same browser) plays a match, opens its capsule and changes a setting; the
// live keys are compared before and after, and the live game is opened again.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { launch, newPage, BASE, OUT, waitDev, ff, sleep } from './lib.mjs';

const b = await launch();
const { ctx, page } = await newPage(b);
const h = (s) => (s === null ? null : crypto.createHash('sha1').update(s).digest('hex').slice(0, 10));
const snap = async () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
const summary = async () =>
  page.evaluate(() => {
    const s = window.__agebornDev.controller.save.peek();
    return { matchesPlayed: s.matchesPlayed, step: s.tutorial?.step, cards: Object.keys(s.collection ?? {}).length, legion: !!s.collection?.legion, gold: s.wallet ?? s.currencies ?? null, hints: s.tutorial?.hintsShown, settings: s.settings };
  });

async function playToResult() {
  await page.getByTestId('battle').waitFor({ timeout: 60_000 });
  for (let i = 0; i < 400 && !(await page.getByTestId('result').isVisible()); i++) {
    const r = await ff(page, 2000);
    if (r <= 0) await sleep(300);
  }
}
async function capsule() {
  await page.getByTestId('capsule-screen').waitFor({ timeout: 30_000 });
  for (let i = 0; i < 200 && !(await page.getByTestId('capsule-summary').isVisible()); i++) {
    const skip = page.getByTestId('capsule-skip');
    if (await skip.isVisible()) await skip.click({ force: true, timeout: 5000 }).catch(() => {});
    else await page.mouse.click(20, 195);
    await sleep(300);
  }
  await page.getByTestId('capsule-done').click({ force: true });
}

// 1. the live profile
await page.goto(BASE + '?dev=1&autopilot=1');
await waitDev(page);
await playToResult();
await page.getByTestId('next').click({ force: true });
await capsule();
await sleep(2000);
const live1 = await snap();
const liveSum1 = await summary();
console.log('live after match 1:', JSON.stringify(liveSum1).slice(0, 400));

// 2. the preview, same browser: a match, its capsule, a settings change
await page.goto(BASE + '?dev=1&sig=1');
await waitDev(page);
await sleep(3000);
const prevSum0 = await summary();
console.log('preview at open (seeded copy):', JSON.stringify(prevSum0).slice(0, 400));
if (await page.getByTestId('make-general').isVisible().catch(() => false)) await page.getByTestId('make-general-done').click({ force: true });
await sleep(1000);
await page.getByTestId('play').click({ force: true });
await playToResult();
await page.getByTestId('next').click({ force: true });
await capsule().catch((e) => console.log('preview capsule:', String(e).slice(0, 120)));
await sleep(1500);
// grant the Legion in the preview (as a capsule could) and toggle a setting through the controller
const grant = await page.evaluate(() => {
  const c = window.__agebornDev.controller;
  const s = c.save.peek();
  const settings = s.settings ? { ...s.settings, graphics: 'lite', reduceMotion: true } : undefined;
  c.setSave({ ...s, collection: { ...s.collection, legion: { level: 1, count: 1 } }, ...(settings ? { settings } : {}) }, { immediate: true });
  return Object.keys(s.settings ?? {});
});
console.log('preview settings keys:', grant.join(','));
await sleep(1500);
const prevSum1 = await summary();
console.log('preview after its match:', JSON.stringify(prevSum1).slice(0, 400));
const after = await snap();

// 3. the diff on live keys
const keys = new Set([...Object.keys(live1), ...Object.keys(after)]);
const rows = [];
for (const k of [...keys].sort()) {
  if (k.startsWith('ageborn.sig1/')) continue;
  const a = live1[k] ?? null, c = after[k] ?? null;
  rows.push(`${a === c ? 'same   ' : 'CHANGED'} ${k} ${h(a)} -> ${h(c)}`);
}
console.log(rows.join('\n'));
console.log('preview keys:', Object.keys(after).filter((k) => k.startsWith('ageborn.sig1/')).join(', '));

// 4. the live game again
await page.goto(BASE + '?dev=1&game=1');
await waitDev(page);
await sleep(3000);
const liveSum2 = await summary();
console.log('live reopened:', JSON.stringify(liveSum2).slice(0, 400));
console.log('live unchanged:', JSON.stringify(liveSum1) === JSON.stringify(liveSum2));
await page.screenshot({ path: `${OUT}/livesave-reopen.png` });
fs.writeFileSync(`${OUT}/livesave.json`, JSON.stringify({ liveSum1, prevSum0, prevSum1, liveSum2, rows }, null, 1));
console.log('errors:', page.errors.slice(0, 5));
await b.close();
