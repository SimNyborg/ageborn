// Item 61 audit, part 2: the tutorial's first battle with a tap on Battle, then a past-onboarding profile through
// Home's sheets, War Path, Profile, Settings, Progress, Army, a ranked match (search, found, VS, HUD, emotes, pause,
// retreat confirm, result) and a capsule summary with several capsules waiting.
import { chromium, BASE, VPS, shoot, sleep } from './lib.mjs';

const vpName = process.argv[2] ?? 'phone';
const only = process.argv[3] ?? 'all';
const vp = VPS[vpName];
const browser = await chromium.launch();
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), vpName, ...a);
const tid = (page, id) => page.locator(`[data-testid="${id}"]`).first();
async function vis(page, id, t = 0) {
  try { if (t) await tid(page, id).waitFor({ state: 'visible', timeout: t }); return await tid(page, id).isVisible(); } catch { return false; }
}
async function click(page, id, t = 6000) {
  try { await tid(page, id).waitFor({ state: 'visible', timeout: t }); await tid(page, id).click({ timeout: 6000 }); return true; } catch (e) { log('no click', id); return false; }
}
async function clickSel(page, sel, t = 4000) {
  try { const l = page.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: t }); await l.click({ timeout: 6000 }); return true; } catch { log('no click', sel); return false; }
}
async function snap(page, name) {
  try { const s = await shoot(page, `q-${name}`, vpName); log('shot', name, 'controls', s.controls, 'chrome', s.chrome, 'tiles', s.tiles, 'gold/green', s.goldOrGreen); } catch (e) { log('shot fail', name, String(e).slice(0, 120)); }
}
const ff = (page, n) => page.evaluate((k) => { const d = window.__agebornDev; return d ? d.fastForward(k) : -1; }, n).catch(() => -2);
async function toResult(page, maxMs = 240000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) { if (await vis(page, 'result')) return true; await ff(page, 2000); await sleep(250); }
  return false;
}
async function toSummary(page) {
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    if (await vis(page, 'capsule-summary')) return true;
    if (await vis(page, 'capsule-skip')) await tid(page, 'capsule-skip').click({ force: true, timeout: 5000 }).catch(() => {});
    else await tid(page, 'capsule-screen').click({ force: true, timeout: 5000 }).catch(() => {});
    await sleep(400);
  }
  return false;
}
const back = async (page) => { if (!(await click(page, 'back', 1500))) await page.keyboard.press('Escape'); await sleep(900); };

// ---- T: the very first battle, after the first tap on Battle (tutorial overlays and pause)
if (only === 'all' || only === 'tut') {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}?dev=1&game=1`);
    await vis(page, 'play', 30000);
    await sleep(1500);
    await click(page, 'play');
    await vis(page, 'battle', 30000);
    await sleep(2500);
    await snap(page, 't01-vs-or-countdown');
    await sleep(4000);
    await snap(page, 't02-tutorial-start');
    await sleep(6000);
    await snap(page, 't03-tutorial-later');
    if (await vis(page, 'hud-card-0')) { await tid(page, 'hud-card-0').click({ force: true }).catch(() => {}); await sleep(1500); await snap(page, 't04-after-first-card'); }
    await sleep(6000);
    await snap(page, 't05-tutorial-more');
    if (await click(page, 'hud-pause', 3000)) { await sleep(1200); await snap(page, 't06-pause-tutorial'); }
  } catch (e) { log('T failed', String(e).slice(0, 200)); }
  await ctx.close();
}

if (only === 'all' || only === 'meta') {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => log('pageerror', e.message.slice(0, 150)));
  try {
    await p.goto(`${BASE}?dev=1&game=1`);
    await p.waitForFunction(() => window.__agebornDev !== undefined, null, { timeout: 30000 });
    await p.evaluate(() => {
      const c = window.__agebornDev.controller;
      const s = c.save.peek();
      const wp = s.warPath;
      const warPath = { ...wp, legacy: true, stars: { ...wp.stars, 'wp.stone.l01': 2, 'wp.stone.l02': 1 } };
      const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
      c.setSave({ ...s, warPath, currencies: { amber: 2400, dust: 300 }, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(6, s.matchesPlayed), flags }, { immediate: true });
      c.showTitle();
    });
    await vis(p, 'play', 20000);
    await sleep(3000);
    await snap(p, 'm01-home');
    if (await click(p, 'home-modes', 3000)) { await sleep(1200); await snap(p, 'm02-mode-switcher'); await p.keyboard.press('Escape'); await sleep(800); }
    if (await click(p, 'home-profile', 3000)) { await sleep(1500); await snap(p, 'm03-profile'); await back(p); }
    if (await click(p, 'home-road', 3000)) { await sleep(1500); await snap(p, 'm04-trophy-road'); await back(p); }
    if (await clickSel(p, '[data-testid="nav-settings"], button[aria-label="Settings"]', 3000)) {
      await sleep(1500);
      await snap(p, 'm05-settings');
      await p.mouse.wheel(0, 2000); await sleep(600);
      await snap(p, 'm05b-settings-scrolled');
      await p.mouse.wheel(0, 4000); await sleep(600);
      await snap(p, 'm05c-settings-bottom');
      if (await click(p, 'reset', 2000)) { await sleep(900); await snap(p, 'm06-reset-confirm'); await p.keyboard.press('Escape'); await sleep(600); }
      if (await click(p, 'parents', 2000)) { await sleep(900); await snap(p, 'm06b-parents'); await p.keyboard.press('Escape'); await sleep(600); }
      await back(p);
    }
    if (await click(p, 'home-campaign', 3000)) {
      await sleep(2500);
      await snap(p, 'm07-warpath');
      if (await clickSel(p, '[data-testid^="wp-node-"][data-state="next"], [data-testid^="wp-node-"][data-state="open"], [data-testid^="wp-node-"][data-state="beaten"]', 3000)) { await sleep(1500); await snap(p, 'm08-warpath-level-sheet'); await p.keyboard.press('Escape'); await sleep(700); }
      await back(p);
    }
    // Progress
    if (await click(p, 'tab-progress', 3000)) {
      await sleep(2000);
      await snap(p, 'm09-progress');
      if (await clickSel(p, '[data-testid^="quest-reroll-"]', 2000)) { await sleep(900); await snap(p, 'm10-quest-reroll'); await p.keyboard.press('Escape'); await sleep(600); }
      if (await click(p, 'quest-info', 2000)) { await sleep(900); await snap(p, 'm10b-quest-info'); await p.keyboard.press('Escape'); await sleep(600); }
    }
    // Army
    if (await click(p, 'tab-army', 3000)) {
      await sleep(2500);
      await snap(p, 'm11-army');
      if (await clickSel(p, '[data-testid^="slot-"]:not([data-testid^="slot-more"]):not([data-testid="slot-actions"]):not([data-testid="slot-info"])', 2000)) { await sleep(1200); await snap(p, 'm12-army-slot-tap'); await p.keyboard.press('Escape'); await sleep(600); }
      if (await clickSel(p, '[data-testid^="cand-"]', 2000)) { await sleep(1200); await snap(p, 'm13-army-card-tap'); }
      if (await click(p, 'card-info', 2000)) { await sleep(2500); await snap(p, 'm14-card-detail'); await back(p); }
      await p.keyboard.press('Escape'); await sleep(500);
      if (await click(p, 'army-legend', 2000)) { await sleep(900); await snap(p, 'm15-who-beats-whom'); await p.keyboard.press('Escape'); await sleep(600); }
      if (await click(p, 'army-album', 2000)) { await sleep(2000); await snap(p, 'm16-album'); await back(p); }
    }
    if (await click(p, 'tab-customize', 3000)) { await sleep(2500); await snap(p, 'm17-customize'); }
    if (await click(p, 'tab-capsules', 3000)) { await sleep(2000); await snap(p, 'm18-capsules'); if (await click(p, 'capsule-info', 2000) || await click(p, 'odds-open', 1000)) { await sleep(1200); await snap(p, 'm19-odds-sheet'); await p.keyboard.press('Escape'); await sleep(600); } }
    // ranked match
    await click(p, 'tab-battle', 3000);
    await vis(p, 'play', 10000);
    await sleep(1000);
    await click(p, 'play');
    await sleep(1800);
    await snap(p, 'm20-ranked-search');
    if (await vis(p, 'ranked-found', 25000)) { await sleep(500); await snap(p, 'm21-ranked-found'); }
    if (await vis(p, 'vs-foe', 25000)) { await sleep(1000); await snap(p, 'm22-vs-ranked'); }
    if (await vis(p, 'hud', 40000)) {
      await sleep(5000);
      await snap(p, 'm23-hud-ranked');
      if (await click(p, 'hud-emote', 2000)) { await sleep(1000); await snap(p, 'm24-emote-wheel'); await p.keyboard.press('Escape'); await sleep(600); }
      await ff(p, 1200);
      await sleep(2500);
      await snap(p, 'm25-hud-ranked-mid');
      if (await click(p, 'hud-live-menu', 2000)) { await sleep(900); await snap(p, 'm26-live-menu'); await p.keyboard.press('Escape'); await sleep(600); }
      if (await click(p, 'hud-council', 2000)) { await sleep(1000); await snap(p, 'm27-council'); await p.keyboard.press('Escape'); await sleep(600); }
      if (await click(p, 'hud-pause', 2000)) {
        await sleep(1000);
        await snap(p, 'm28-pause-ranked');
        if (await click(p, 'pause-retreat', 2000)) { await sleep(900); await snap(p, 'm29-retreat-confirm'); await p.keyboard.press('Escape'); await sleep(700); }
        if (!(await click(p, 'pause-resume', 2000))) await click(p, 'resume', 1000);
      }
      if (await toResult(p)) {
        await sleep(5000);
        await snap(p, 'm30-result-ranked');
      }
    }
    // several capsules waiting: clone the pending ones into a Silver stack and open them
    await p.evaluate(() => {
      const c = window.__agebornDev.controller;
      const s = c.save.peek();
      const src = s.capsules.pending[0];
      if (!src) return;
      const more = [0, 1, 2].map((i) => ({ ...structuredClone(src), id: `${src.id}-audit${i}` }));
      c.setSave({ ...s, capsules: { ...s.capsules, pending: [...s.capsules.pending, ...more] } }, { immediate: true });
    });
    if (await click(p, 'result-open', 2000) || await click(p, 'next', 2000)) {
      await sleep(1500);
    } else { await click(p, 'result-home', 2000); await click(p, 'tab-capsules', 4000); await sleep(1500); await click(p, 'open-one', 3000); }
    if (await vis(p, 'capsule-screen', 20000)) {
      await sleep(1500);
      await snap(p, 'm31-capsule-show');
      if (await toSummary(p)) { await sleep(2000); await snap(p, 'm32-capsule-summary-many'); }
      if (await click(p, 'capsule-upgrade', 1500)) { await sleep(1500); await snap(p, 'm33-capsule-upgrade-tap'); await p.keyboard.press('Escape'); await sleep(600); }
    }
  } catch (e) { log('meta failed', String(e).slice(0, 300)); }
  await ctx.close();
}
await browser.close();
log('done');
