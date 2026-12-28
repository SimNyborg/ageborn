// Shared helpers for the drop-2 captures: open the game on ?dev=1&sig=2&game=1 (dev server or the owner preview
// build), stage a Quick Battle with set loadouts and seed through the game's own controller, scan its events.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

export const BUILDS = {
  dev: 'http://localhost:5173/?dev=1&sig=2&game=1',
  prod: 'http://localhost:4180/ageborn/preview/?dev=1&sig=2&game=1',
};

/** Settings tweak written into the preview save before boot: graphics and reduce motion. */
export async function openGame(browser, { build = 'dev', w = 844, h = 390, dpr = 1, lite = false, reduce = false, clock = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  if (clock) await page.clock.install();
  await page.addInitScript(() => {
    // the HUD's one-time pointing hands count as seen (they would walk over the lane)
    for (const k of ['ageborn.hud.flagHint', 'ageborn.hud.powerDragHint', 'ageborn.hud.fortHint']) {
      try { localStorage.setItem(k, '1'); } catch {}
    }
  });
  await page.goto(BUILDS[build]);
  await page.waitForFunction(() => !!window.__agebornDev?.controller, null, { timeout: 60000 });
  if (lite || reduce) await setSettings(page, { lite, reduce });
  return { ctx, page };
}

/** Graphics Lite and Reduce motion through the controller's save (the Settings screen writes the same fields). */
export async function setSettings(page, { lite, reduce }) {
  return page.evaluate(({ lite, reduce }) => {
    const c = window.__agebornDev.controller;
    const s = c.save.value;
    const settings = { ...s.settings };
    if (reduce) settings.reduceMotion = true;
    if (lite) settings.graphics = 'lite';
    c.setSave({ ...s, settings });
    return settings;
  }, { lite, reduce });
}

/**
 * Stages a battle: Quick Battle (Kettle, Normal) on `format`, then the same setup with `seed` and each side's loadout
 * in the format's age replaced by `you` / `ai`. Side 0 is the dev autopilot unless `autopilot` is false.
 */
export async function stage(page, { format, seed, you, ai, age, autopilot = true, watch, script = null, difficulty = 'normal' }) {
  return page.evaluate(({ format, seed, you, ai, age, autopilot, watch, script, difficulty }) => {
    const dev = window.__agebornDev;
    const c = dev.controller;
    const first = c.quickBattle(format, difficulty);
    const base = first.setup;
    const pad = (a) => [...a, ...Array(7 - a.length).fill(null)];
    const sides = base.config.sides.map((s, i) => {
      const lo = s.loadouts[age];
      return { ...s, loadouts: { ...s.loadouts, [age]: { ...lo, units: pad(i === 0 ? you : ai) } } };
    });
    const setup = { ...base, config: { ...base.config, seed, sides } };
    c.setAutopilot(script ? false : autopilot);
    const b = c.startSetup(setup);
    window.__d2 = { log: [], first: {} };
    if (script) {
      // a scripted player (side 0): trains its slots in `order`, one queued at a time; Hold at `hold` lu from the
      // first tick; Charge at `chargeTick`. Commands land on the next tick, as the autopilot's do.
      let i = 0, pending = null, pendingAt = 0, held = false, charged = false;
      b.session.onTick((_events, sim) => {
        const st = sim.state;
        const q = st.sides[0].queue.length;
        if (pending !== null && q > pending) { i++; pending = null; }
        if (pending !== null && st.tick - pendingAt > 10) pending = null;
        if (pending === null && q < 1) { b.session.issue({ t: 'train', side: 0, slot: script.order[i % script.order.length] }); pending = q; pendingAt = st.tick; }
        if (script.hold && !held) { b.session.issue({ t: 'stance', side: 0, mode: 'hold', holdP: script.hold }); held = true; }
        if (script.chargeTick && !charged && st.tick >= script.chargeTick) { b.session.issue({ t: 'stance', side: 0, mode: 'charge' }); charged = true; }
      });
    }
    if (watch) {
      b.session.onTick((events, sim) => {
        const st = sim.state;
        const unit = (id) => st.units.find((u) => u.id === id);
        for (const ev of events) {
          const k = classify(ev, unit);
          if (!k) continue;
          const u = unit(ev.id ?? ev.targetId ?? ev.from ?? (ev.ids ? ev.ids[0] : -1));
          const row = { k, id: ev.id ?? ev.targetId ?? null, tick: st.tick, x: u ? Math.round(u.x / 1000) : null, side: u ? u.side : ev.side, card: u ? u.card : null };
          window.__d2.log.push(row);
          if (!(k in window.__d2.first)) window.__d2.first[k] = row;
        }
      });
    }
    function classify(ev, unit) {
      switch (ev.e) {
        case 'statusApplied': return ev.kind === 'burn' ? 'burn' : null;
        case 'attackStarted': return ev.focus >= 4 ? 'focus4' : ev.charge ? 'chargeHit' : null;
        case 'backstep': return 'backstep';
        case 'tunnel': return 'tunnel.' + ev.phase;
        case 'unitSpawned': return ev.summoned ? null : 'spawn.' + ev.card;
        case 'trampled': return 'trampled';
        case 'rampage': return 'rampage' + ev.stacks;
        case 'projectileFired': return ev.spotted ? 'spotted' : null;
        case 'formed': return 'formed.' + ev.kind;
        case 'charged': return ev.on ? 'charged' : null;
        case 'glanced': return 'glanced';
        case 'abilityUsed': return 'ability.' + ev.ability;
        case 'knockback': return ev.spoiled ? 'spoiled' : null;
        case 'hit': return ev.burn ? 'burnTick' : null;
        default: return null;
      }
    }
    return { seed: b.setup.config.seed, format: b.setup.config.format };
  }, { format, seed, you, ai, age, autopilot, watch, script, difficulty });
}

export async function fastForward(page, ticks) {
  return page.evaluate((t) => window.__agebornDev.fastForward(t), ticks);
}

export async function launch() {
  return chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
}
