// REVIEW job 9b, item 7: the first two War Path levels of Stone, Bronze and Medieval (and Medieval's side level 2,
// Ledger's hounds against the Bear Snares) on `?dev=1&sig=1`, with the dev autopilot playing our side. Logs each
// level's preview text, the drop-1 events and the result; screenshots the preview and a few moments.
import fs from 'node:fs';
import { launch, newPage, BASE, OUT, waitDev, tapEvents, ff, sleep } from './lib.mjs';

const LEVELS = (process.env.LEVELS ?? 'wp.stone.l01,wp.stone.l02,wp.bronze.l01,wp.bronze.l02,wp.medieval.l01,wp.medieval.l02,wp.medieval.s2').split(',');
const DIR = `${OUT}/wp`;
fs.mkdirSync(DIR, { recursive: true });
const b = await launch();
const { page } = await newPage(b);
const out = [];
const say = (s) => { out.push(s); console.log(s); };

await page.goto(BASE + '?dev=1&sig=1&game=1');
await waitDev(page);
await page.evaluate(() => {
  const c = window.__agebornDev.controller;
  const s = c.save.peek();
  const stars = { ...s.warPath.stars };
  for (const age of ['stone', 'bronze', 'medieval']) {
    for (let i = 1; i <= 10; i++) stars[`wp.${age}.l${String(i).padStart(2, '0')}`] = 1;
    stars[`wp.${age}.s1`] = 1;
    stars[`wp.${age}.s2`] = 1;
  }
  const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
  c.setSave({ ...s, warPath: { ...s.warPath, stars }, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(3, s.matchesPlayed), flags }, { immediate: true });
  c.setAutopilot(true);
  c.showTitle();
});
await sleep(2500);

for (const id of LEVELS) {
  try {
    await page.evaluate(() => window.__agebornDev.controller.home());
    await sleep(1500);
    await page.getByTestId('home-campaign').click({ force: true, timeout: 15000 });
    await sleep(2000);
    const order = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];
    const age = id.split('.')[1];
    for (let i = 0; i < 40 && !(await page.getByTestId(`wp-node-${id}`).count()); i++) {
      // pan the map toward the level's region: drag right for an earlier age, left for a later one
      const seen = await page.evaluate(() => [...document.querySelectorAll('[data-testid^=wp-node-wp]')].map((e) => e.getAttribute('data-testid').split('.')[1]));
      const here = Math.min(...seen.map((a) => order.indexOf(a)));
      const dir = order.indexOf(age) <= here ? 1 : -1;
      await page.mouse.move(422 - dir * 250, 230);
      await page.mouse.down();
      for (let k = 1; k <= 10; k++) await page.mouse.move(422 - dir * 250 + dir * 50 * k, 230);
      await page.mouse.up();
      await sleep(400);
    }
    const node = page.getByTestId(`wp-node-${id}`);
    await node.scrollIntoViewIfNeeded().catch(() => {});
    await node.click({ force: true, timeout: 15000 });
    await sleep(1500);
    await page.screenshot({ path: `${DIR}/${id}-preview.png` });
    const preview = await page.evaluate(() => {
      const el = document.querySelector('.wp-preview, [data-testid=wp-preview], [data-testid=wp-level], .wp-sheet');
      return (el ?? document.body).innerText.replace(/\s+/g, ' ').slice(0, 600);
    });
    say(`${id} preview: ${preview}`);
    await page.getByTestId('wp-play').click({ force: true, timeout: 15000 });
    await page.getByTestId('battle').waitFor({ timeout: 60000 });
    await sleep(1500);
    await tapEvents(page);
    const foe = await page.evaluate(() => {
      const r = window.__agebornDev.controller.route.peek();
      const cfg = r.battle?.session.sim.config;
      const lo = cfg?.sides?.[1]?.loadouts ?? {};
      return { label: cfg?.sides?.[1]?.label, format: cfg?.format, loadouts: Object.fromEntries(Object.entries(lo).map(([a, l]) => [a, l?.units])) };
    });
    say(`${id} foe: ${JSON.stringify(foe)}`);
    let shots = 0;
    for (let k = 0; k < 600 && !(await page.getByTestId('result').isVisible()); k++) {
      const r = await ff(page, 100);
      if (r <= 0) await sleep(200);
      if (k % 25 === 12 && shots < 4) await page.screenshot({ path: `${DIR}/${id}-t${++shots}.png` });
    }
    const ev = await page.evaluate(() => { const l = window.__sigLog ?? []; window.__sigLog = []; return l; });
    const counts = {};
    for (const e of ev) {
      const k = e.e === 'attackStarted' ? `attack.${e.shove ? 'shove' : e.charge ? 'charge' : 'long'}` : e.e === 'glanced' ? `glanced.${e.kind}` : e.e === 'formed' ? `formed.${e.kind}` : e.e === 'plundered' ? `plundered.from${e.from}` : e.e === 'abilityUsed' ? `ability.${e.ability}` : e.e;
      counts[k] = (counts[k] ?? 0) + 1;
    }
    const end = ev.find((e) => e.e === 'matchEnded');
    say(`${id} events: ${JSON.stringify(counts)}`);
    say(`${id} end: ${JSON.stringify(end?.result ?? null)}`);
    fs.writeFileSync(`${DIR}/${id}-events.json`, JSON.stringify(ev));
    await page.screenshot({ path: `${DIR}/${id}-result.png` });
    await page.evaluate(() => window.__agebornDev.controller.next()).catch(() => {});
    await sleep(1500);
    if (await page.getByTestId('capsule-screen').isVisible().catch(() => false)) {
      for (let i = 0; i < 100 && !(await page.getByTestId('capsule-summary').isVisible()); i++) {
        const skip = page.getByTestId('capsule-skip');
        if (await skip.isVisible()) await skip.click({ force: true, timeout: 5000 }).catch(() => {});
        else await page.mouse.click(20, 195);
        await sleep(300);
      }
      await page.getByTestId('capsule-done').click({ force: true }).catch(() => {});
    }
  } catch (e) {
    say(`${id} FAILED: ${String(e).slice(0, 200)}`);
    await page.screenshot({ path: `${DIR}/${id}-fail.png` });
  }
}
say(`errors: ${JSON.stringify(page.errors.slice(0, 5))}`);
fs.writeFileSync(`${DIR}/log.txt`, out.join('\n'));
await b.close();
