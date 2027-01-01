// Item 61 audit: the real game from a fresh profile (onboarding, tutorial, HUD, pause, result, capsules, Home, ranked).
import { chromium, BASE, VPS, shoot, sleep } from './lib.mjs';

const vpName = process.argv[2] ?? 'phone';
const vp = VPS[vpName];
const browser = await chromium.launch();
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), vpName, ...a);

const tid = (page, id) => page.locator(`[data-testid="${id}"]`).first();
async function vis(page, id, t = 0) {
  try {
    if (t) await tid(page, id).waitFor({ state: 'visible', timeout: t });
    return await tid(page, id).isVisible();
  } catch { return false; }
}
async function click(page, id, t = 8000) {
  try {
    await tid(page, id).waitFor({ state: 'visible', timeout: t });
    await tid(page, id).click({ timeout: 8000 });
    return true;
  } catch (e) { log('no click', id, String(e).split('\n')[0].slice(0, 120)); return false; }
}
async function snap(page, name, extra) {
  try { const s = await shoot(page, `r-${name}`, vpName, extra); log('shot', name, 'controls', s.controls, 'chrome', s.chrome, 'tiles', s.tiles, 'gold/green', s.goldOrGreen); } catch (e) { log('shot fail', name, String(e).slice(0, 120)); }
}
const ff = (page, n) => page.evaluate((k) => { const d = window.__agebornDev; return d ? d.fastForward(k) : -1; }, n).catch(() => -2);
async function toResult(page, maxMs = 240000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if (await vis(page, 'result')) return true;
    await ff(page, 2000);
    await sleep(250);
  }
  return false;
}
async function capsuleToSummary(page, name) {
  if (!(await vis(page, 'capsule-screen', 20000))) { log('no capsule screen'); return false; }
  await sleep(1500);
  await snap(page, `${name}-show`);
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    if (await vis(page, 'capsule-summary')) break;
    if (await vis(page, 'capsule-skip')) await tid(page, 'capsule-skip').click({ force: true, timeout: 5000 }).catch(() => {});
    else await tid(page, 'capsule-screen').click({ force: true, timeout: 5000 }).catch(() => {});
    await sleep(400);
  }
  await sleep(1800);
  await snap(page, `${name}-summary`);
  return true;
}

const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('pageerror', (e) => log('pageerror', e.message.slice(0, 150)));

// --- A: fresh profile, no autopilot: first screen, the tutorial overlays and pause
try {
  await page.goto(`${BASE}?dev=1&game=1`);
  await sleep(6000);
  await snap(page, '01-first-screen');
  if (await vis(page, 'title')) {
    await sleep(2000);
    await snap(page, '01b-title');
  }
  await vis(page, 'battle', 30000);
  await sleep(4000);
  await snap(page, '02-tutorial-a');
  await sleep(6000);
  await snap(page, '03-tutorial-b');
  if (await vis(page, 'hud-card-0')) { await tid(page, 'hud-card-0').click({ force: true }).catch(() => {}); await sleep(1500); await snap(page, '04-tutorial-after-card'); }
  await sleep(5000);
  await snap(page, '04b-tutorial-later');
  if (!(await click(page, 'hud-pause', 3000))) await page.keyboard.press('Escape');
  await sleep(1200);
  await snap(page, '05-pause-tutorial');
  if (await click(page, 'pause-retreat', 2000) || await click(page, 'retreat', 1000)) { await sleep(900); await snap(page, '06-retreat-confirm'); await page.keyboard.press('Escape'); await sleep(600); }
  if (await click(page, 'pause-settings', 2000)) { await sleep(1000); await snap(page, '06b-pause-settings'); await page.keyboard.press('Escape'); await sleep(600); }
} catch (e) { log('A failed', String(e).slice(0, 200)); }
await ctx.close();

// --- B: onboarding on the autopilot: result, capsules, Make your General, the hub, Army, match 2, forced upgrade
const ctx2 = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
const p = await ctx2.newPage();
p.on('pageerror', (e) => log('pageerror', e.message.slice(0, 150)));
try {
  await p.goto(`${BASE}?dev=1&autopilot=1`);
  await vis(p, 'battle', 40000);
  await sleep(5000);
  await snap(p, '07-hud-match1');
  await ff(p, 900);
  await sleep(1500);
  await snap(p, '08-hud-match1-mid');
  if (await toResult(p)) {
    await sleep(2500);
    await snap(p, '09-result1');
    await sleep(5000);
    await snap(p, '09b-result1-settled');
    await click(p, 'next');
    if (await vis(p, 'capsule-screen', 20000)) {
      await sleep(1500);
      const pity = p.locator('[data-testid="capsule-pity"] button').first();
      if (await pity.isVisible().catch(() => false)) { await pity.click().catch(() => {}); await sleep(1200); await snap(p, '10-capsule-odds'); await click(p, 'capsule-odds-close', 3000); await sleep(600); }
    }
    await capsuleToSummary(p, '11-capsule1');
    await click(p, 'capsule-done');
    if (await vis(p, 'make-general', 20000)) { await sleep(1500); await snap(p, '12-make-general'); await click(p, 'make-general-done'); }
    await vis(p, 'play', 20000);
    await sleep(1200);
    await snap(p, '13-home-hub1');
    await sleep(4000);
    await snap(p, '13b-home-hub1-settled');
    await click(p, 'tab-army');
    await sleep(2500);
    await snap(p, '14-army-first');
    if (await click(p, 'cand-spear_hunter', 3000)) { await sleep(1500); await snap(p, '15-army-card-sheet'); }
    await p.keyboard.press('Escape').catch(() => {});
    await sleep(800);
    await click(p, 'tab-battle');
    await sleep(1000);
    await click(p, 'play');
    if (await vis(p, 'vs-foe', 15000)) { await sleep(1200); await snap(p, '16-vs-match2'); }
    if (await toResult(p)) {
      await sleep(4000);
      await snap(p, '17-result2');
      await click(p, 'next');
      await capsuleToSummary(p, '18-capsule2');
      await click(p, 'capsule-done');
      if (await vis(p, 'first-upgrade', 20000)) {
        await sleep(1500);
        await snap(p, '19-first-upgrade');
        await click(p, 'first-upgrade-go');
        await sleep(2000);
        await snap(p, '20-first-upgrade-done');
        await click(p, 'first-upgrade-continue');
      }
      await vis(p, 'play', 20000);
      await sleep(1500);
      await snap(p, '21-home-ladder');
      await sleep(4000);
      await snap(p, '21b-home-ladder-settled');
      await click(p, 'tab-capsules');
      await sleep(2500);
      await snap(p, '22-capsules-tab-real');
      const crate = p.locator('[data-testid="capsules-tab"] [data-testid^=crate-]').first();
      if (await crate.isVisible().catch(() => false)) { await crate.click({ force: true }).catch(() => {}); await capsuleToSummary(p, '23-capsule3'); await click(p, 'capsule-done'); }
      await vis(p, 'play', 20000);
      await sleep(1000);
      if (await click(p, 'home-campaign', 5000)) {
        await sleep(2500);
        await snap(p, '24-warpath-real');
        const node = p.locator('[data-testid^="wp-node-"][data-state="next"], [data-testid^="wp-node-"][data-state="open"]').first();
        if (await node.isVisible().catch(() => false)) { await node.click({ force: true }).catch(() => {}); await sleep(1500); await snap(p, '25-warpath-node'); await p.keyboard.press('Escape'); await sleep(600); }
        if (await vis(p, 'level-sheet')) { await snap(p, '25b-level-sheet'); }
        await click(p, 'back', 3000);
        await sleep(1000);
      }
      // ranked: search, found, VS, the battle with the player chip, emotes, pause, result
      await vis(p, 'play', 20000);
      await click(p, 'play');
      await sleep(1500);
      await snap(p, '26-ranked-search');
      if (await vis(p, 'ranked-found', 20000)) { await sleep(600); await snap(p, '27-ranked-found'); }
      if (await vis(p, 'vs-foe', 20000)) { await sleep(1200); await snap(p, '28-vs-ranked'); }
      if (await vis(p, 'battle', 30000)) {
        await sleep(5000);
        await snap(p, '29-hud-ranked');
        if (await click(p, 'hud-emote', 3000)) { await sleep(1000); await snap(p, '30-emote-wheel'); await p.keyboard.press('Escape'); await sleep(500); await tid(p, 'hud').click({ position: { x: 400, y: 150 }, force: true }).catch(() => {}); }
        await ff(p, 1500);
        await sleep(2000);
        await snap(p, '31-hud-ranked-mid');
        if (await click(p, 'hud-live-menu', 2000)) { await sleep(800); await snap(p, '32-live-menu'); await p.keyboard.press('Escape'); await sleep(500); }
        if (await click(p, 'hud-pause', 2000)) { await sleep(1000); await snap(p, '33-pause-ranked'); await click(p, 'pause-resume', 2000) || await click(p, 'resume', 1000); }
        if (await toResult(p)) { await sleep(4500); await snap(p, '34-result-ranked'); }
        await click(p, 'next', 4000) || await click(p, 'result-home', 2000);
        await sleep(2500);
        await snap(p, '35-after-ranked');
        if (await vis(p, 'capsule-screen')) { await capsuleToSummary(p, '36-capsule4'); await snap(p, '36b-summary-again'); await click(p, 'capsule-done'); }
      }
      // settings and profile, real
      await vis(p, 'play', 20000);
      await sleep(800);
      const gear = p.getByRole('button', { name: 'Settings' }).first();
      if (await gear.isVisible().catch(() => false)) {
        await gear.click();
        await sleep(1500);
        await snap(p, '37-settings-real');
        if (await click(p, 'reset', 3000)) { await sleep(900); await snap(p, '38-reset-confirm'); await p.keyboard.press('Escape'); await sleep(600); }
        await p.keyboard.press('Escape');
        await sleep(800);
      }
      await snap(p, '39-home-end');
    }
  }
} catch (e) { log('B failed', String(e).slice(0, 300)); }
await ctx2.close();
await browser.close();
log('done');
