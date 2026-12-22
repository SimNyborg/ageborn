// REVIEW job 9b probe helpers (Playwright, the dev server at http://localhost:5173/). Not game code.
import { chromium } from 'playwright';

export const BASE = process.env.BASE ?? 'http://localhost:5173/';
export const OUT = process.env.OUT ?? '/tmp/claude-0/s/412221771644/scratchpad/shots';
export const PHONE = { width: 844, height: 390 };
export const DESKTOP = { width: 1280, height: 720 };

export async function launch() {
  return chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
}

/** A fresh context (empty storage) or one with `storageState`. */
export async function newPage(browser, viewport = PHONE, o = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, ...(o.storageState ? { storageState: o.storageState } : {}) });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  return { ctx, page };
}

export async function waitDev(page) {
  await page.waitForFunction(() => window.__agebornDev !== undefined, null, { timeout: 60_000 });
}

/** Wraps the sim's step on the battle on screen to keep the drop-1 events (and a few others) with their ticks. */
export async function tapEvents(page) {
  return page.evaluate(() => {
    const r = window.__agebornDev.controller.route.peek();
    const b = r.battle;
    if (!b) return false;
    const sim = b.session.sim;
    if (sim.__tapped) return true;
    const keep = new Set(['charged', 'glanced', 'raidPast', 'plundered', 'formed', 'unformed', 'testudo', 'abilityUsed', 'statusApplied', 'knockback', 'matchEnded', 'ageUp', 'spawned', 'died', 'baseHit']);
    window.__sigLog = window.__sigLog ?? [];
    const step = sim.step.bind(sim);
    sim.step = (cmds) => {
      const evs = step(cmds);
      const t = sim.state.tick;
      for (const e of evs) {
        if (keep.has(e.e) || (e.e === 'attackStarted' && (e.shove || e.charge || e.windupTicks > 20))) window.__sigLog.push({ t, ...e });
      }
      return evs;
    };
    sim.__tapped = true;
    return true;
  });
}

export async function route(page) {
  return page.evaluate(() => window.__agebornDev.controller.route.peek().id);
}

export async function bubble(page) {
  return page.evaluate(() => {
    const el = document.querySelector('[data-testid="tutorial-bubble"]');
    return el && el.offsetParent !== null ? el.textContent.trim() : null;
  });
}

export async function tick(page) {
  return page.evaluate(() => window.__agebornDev.controller.route.peek().battle?.session.sim.state.tick ?? -1);
}

export async function ff(page, n) {
  return page.evaluate((k) => window.__agebornDev.fastForward(k), n);
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
