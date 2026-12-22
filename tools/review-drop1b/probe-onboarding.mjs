// REVIEW job 9b, item 6: onboarding matches 1-3 on a fresh `?sig=1` profile (dev autopilot plays our side).
// Logs every prompt/caption bubble with its tick, the drop-1 events per match, and screenshots each new bubble.
import fs from 'node:fs';
import { launch, newPage, BASE, OUT, waitDev, tapEvents, route, bubble, tick, ff, sleep } from './lib.mjs';

const VIEW = process.env.VIEW === 'desktop' ? { width: 1280, height: 720 } : { width: 844, height: 390 };
const b = await launch();
const { page } = await newPage(b, VIEW);
const log = [];
const say = (...a) => { const s = a.join(' '); log.push(s); console.log(s); };

async function click(id, timeout = 30_000) {
  const el = page.getByTestId(id);
  await el.waitFor({ state: 'visible', timeout });
  await el.click({ force: true });
}

async function capsule() {
  await page.getByTestId('capsule-screen').waitFor({ timeout: 30_000 });
  for (let i = 0; i < 200; i++) {
    if (await page.getByTestId('capsule-summary').isVisible()) break;
    const skip = page.getByTestId('capsule-skip');
    if (await skip.isVisible()) await skip.click({ force: true, timeout: 5000 }).catch(() => {});
    else await page.mouse.click(20, VIEW.height / 2);
    await sleep(300);
  }
  const txt = await page.getByTestId('capsule-summary').textContent().catch(() => '');
  say('capsule summary:', (txt ?? '').replace(/\s+/g, ' ').slice(0, 300));
  await click('capsule-done');
}

async function playMatch(n) {
  await page.getByTestId('battle').waitFor({ timeout: 60_000 });
  await sleep(1500);
  await tapEvents(page);
  let last = null;
  let shots = 0;
  for (let k = 0; k < 2000; k++) {
    if (await page.getByTestId('result').isVisible()) break;
    const ran = await ff(page, 10);
    await sleep(30);
    const bt = await bubble(page);
    if (bt !== last) {
      const t = await tick(page);
      say(`m${n} t=${t} (${(t / 20).toFixed(1)} s) bubble:`, bt === null ? '(none)' : JSON.stringify(bt));
      if (bt && shots < 30) await page.screenshot({ path: `${OUT}/onb-m${n}-${String(++shots).padStart(2, '0')}.png` });
      last = bt;
    }
    if (ran <= 0) await sleep(200);
  }
  const events = await page.evaluate(() => { const l = window.__sigLog ?? []; window.__sigLog = []; return l; });
  const sim = await page.evaluate(() => {
    const s = window.__agebornDev.controller.route.peek();
    return null;
  });
  fs.writeFileSync(`${OUT}/onb-m${n}-events.json`, JSON.stringify(events));
  const counts = {};
  for (const e of events) {
    const k = e.e === 'attackStarted' ? `attackStarted.${e.shove ? 'shove' : e.charge ? 'charge' : 'aim'}` : e.e === 'glanced' ? `glanced.${e.kind}` : e.e === 'formed' ? `formed.${e.kind}` : e.e;
    counts[k] = (counts[k] ?? 0) + 1;
  }
  say(`m${n} events:`, JSON.stringify(counts));
  await page.screenshot({ path: `${OUT}/onb-m${n}-result.png` });
  const outcome = await page.getByTestId('result-title').getAttribute('data-outcome').catch(() => '?');
  say(`m${n} outcome:`, outcome);
}

await page.goto(BASE + '?dev=1&sig=1&autopilot=1');
await waitDev(page);
await playMatch(1);
await click('next');
await capsule();
if (await page.getByTestId('make-general').isVisible({ timeout: 20_000 }).catch(() => false)) await click('make-general-done');
await sleep(1500);
await click('play');
await playMatch(2);
await click('next');
await capsule();
if (await page.getByTestId('first-upgrade').isVisible().catch(() => false)) {
  await click('first-upgrade-go');
  await sleep(1500);
  await click('first-upgrade-continue');
}
await sleep(2000);
await page.screenshot({ path: `${OUT}/onb-home-after2.png` });
say('route before match 3:', await route(page));
await click('play');
await sleep(3000);
await page.screenshot({ path: `${OUT}/onb-m3-pre.png` });
await playMatch(3);
say('errors:', JSON.stringify(page.errors.slice(0, 10)));
fs.writeFileSync(`${OUT}/onb-log-${process.env.VIEW ?? 'phone'}.txt`, log.join('\n'));
await b.close();
