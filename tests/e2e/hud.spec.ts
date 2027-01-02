/**
 * The battle HUD in a live Quick Battle (docs/ui-plan.md 4.7; UI-3 acceptance in 6.5):
 *
 * - the 1.3 budget on the HUD at 844 x 390, 844 x 340, 800 x 360 and 1280 x 720: no text under 11 px
 *   (12 px outside `[data-tag]`), no target under 44 x 44, the tray and the top band inside the
 *   screen without overlaps, no sideways scroll;
 * - one attention pulse at most, sampled every 250 ms (U11);
 * - world framing: the ground line sits above the tray and the tallest unit fits under the top band
 *   (a render probe on the camera);
 * - train on release: a click trains within a second (the card is stable for Playwright), a press held
 *   past 450 ms never trains and opens the card's tip instead (U10);
 * - a denied press says why next to the card (MR-03, MR-67);
 * - the stance buttons: one tap chooses a stance;
 * - the left cluster: the Council and Evolve labels show or hide as a pair, the gold counter starts clear of a
 *   notched iPhone's housing, and the army counter sits on the stance (POLISH job 11);
 * - the new framing (item 38, live below 1,280 px; the desktop part by `?dev=1&frame=2`): seven cards of 44 px at every size, a base's top
 *   under the corner panels, "Research complete" out of the lane on phones;
 * - the keyboard hints: no two key caps touch, none comes within 2 px of a card's wait (R5-FIX review K1 and K1b) or
 *   of any other tag, such as the underdog's sale tag on Council (R5 delta review), and each sits inside the screen
 *   (R5-FIX review F1).
 */
import { expect as baseExpect, test, type Page } from '@playwright/test';
import { fastForward, requireFlow, watchPage } from './helpers';

/** Software WebGL renders a few frames per second, so every check gets more time. */
const expect = baseExpect.configure({ timeout: 20_000 });

const VIEWPORTS = [
  [844, 390],
  [844, 340],
  [800, 360],
  [1280, 720],
] as const;

interface HudDev {
  controller: {
    save: { peek(): { tutorial: { step: number; hintsShown?: Record<string, number> }; matchesPlayed: number; flags: Record<string, boolean> } };
    setSave(s: unknown, o?: object): void;
    route: {
      peek(): {
        id: string;
        battle?: {
          session: {
            hud: { peek(): { me: { gold: number; goldPerSec: number; cards: { slot: number; card: string | null; cost: number; queued: number; state: string }[] } } };
            mySide: number;
            sim: { state: { sides: { baseHp: number; baseMaxHp: number }[] } };
          };
        };
      };
    };
  };
  view(): { camera: { layout: { groundY: number; scale: number; baseScale: number }; scale: number; homeX(): number; scrubTo(x: number): void } } | null;
}

/**
 * A Quick Battle for a returning player (stance and army counter taught, hints seen). `full`: the
 * tightest tray (A18.9): seven Stone troops, the Field power and the Fort button.
 */
/** The box every tray name is fitted to (`src/ui/hud/test/trayNames.test.ts`), a pixel under the smallest tray's. */
const TRAY_NAME_FLOOR = 39;

/** Each tray card's name box, whether its name is hidden, and the troops that hid the names, if any (`data-name-misses`). */
async function trayNames(page: Page): Promise<{ box: number; hidden: boolean; misses: string }[]> {
  return page.evaluate(() => {
    // When a name is hidden, also say which face this browser measures with (R2's CI runs hid the names that fit with
    // the text face; only CI reproduced it, so the failure message carries the evidence).
    const diag = (name: HTMLElement | null): string => {
      if (!name) return '';
      const cs = getComputedStyle(name);
      const font = `${cs.fontWeight} 11px ${cs.fontFamily}`;
      const ctx = document.createElement('canvas').getContext('2d');
      let canvasW = -1;
      if (ctx) {
        ctx.font = font;
        canvasW = Math.round(ctx.measureText('Wooden').width * 10) / 10;
      }
      const probe = document.createElement('span');
      probe.textContent = 'Wooden';
      probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${font}`;
      document.body.appendChild(probe);
      const domW = Math.round(probe.getBoundingClientRect().width * 10) / 10;
      probe.remove();
      const faces: string[] = [];
      document.fonts.forEach((f) => faces.push(`${f.family}/${f.weight}/${f.status}`));
      let check: string;
      try {
        check = String(document.fonts.check(font));
      } catch (e) {
        check = `throws ${String(e)}`;
      }
      return ` | diag: font=${font} status=${document.fonts.status} check=${check} canvas(Wooden)=${canvasW} dom(Wooden)=${domW} faces=[${faces.join('; ')}]`;
    };
    return [...document.querySelectorAll<HTMLElement>('.hud-cards .hud-card')].map((el) => {
      const name = el.querySelector<HTMLElement>('.hud-card-name');
      const hidden = name?.classList.contains('is-hidden') ?? true;
      return { box: el.clientWidth - 4, hidden, misses: `misses: ${name?.dataset['nameMisses'] || 'none'}${hidden ? diag(name ?? null) : ''}` };
    });
  });
}

/**
 * The left cluster and the army counter (POLISH job 11): whether the Council and Evolve labels show (one rule for the
 * pair), where the gold counter's coin starts, and whether the army counter sits on the stance, inside the tray.
 */
async function cluster(page: Page): Promise<{ council: boolean | null; evolve: boolean | null; coinLeft: number | null; armyOnStance: boolean | null }> {
  return page.evaluate(() => {
    const shown = (sel: string): boolean | null => {
      const el = document.querySelector<HTMLElement>(sel);
      return el ? getComputedStyle(el).visibility === 'visible' : null;
    };
    const box = (sel: string): DOMRect | null => document.querySelector(sel)?.getBoundingClientRect() ?? null;
    const coin = box('[data-testid="hud-gold"] .hud-gold-main > svg');
    const army = box('[data-testid="hud-army"]');
    const stance = box('[data-testid="hud-stance"]');
    const tray = box('[data-testid="hud-tray"]');
    return {
      council: shown('.hud-cbtn-label'),
      evolve: shown('.hud-evolve-label'),
      coinLeft: coin ? coin.left : null,
      armyOnStance: army && stance && tray ? army.left >= stance.left - 0.5 && army.right <= stance.right + 0.5 && army.top >= tray.top - 0.5 && army.bottom <= stance.top + 4 : null,
    };
  });
}

async function battle(page: Page, full = false, beforeBattleLoad?: () => void, query = ''): Promise<void> {
  await page.goto('./?dev=1&game=1');
  await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
  await page.evaluate((full) => {
    type Lo = { units: (string | null)[]; fort?: string | null };
    type Save = { collection: Record<string, unknown>; warPlans: { loadouts: Record<string, Lo> }[]; activePlan: number; fortsOwned?: string[] };
    const c = (window as unknown as { __agebornDev: HudDev }).__agebornDev.controller;
    const s = c.save.peek() as ReturnType<HudDev['controller']['save']['peek']> & Save;
    let extra: Partial<Save> = {};
    let flags: Record<string, boolean> = {};
    if (full) {
      const seven = ['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'drum_shaman', 'sabertooth', 'hunting_wolves'];
      const collection = { ...s.collection };
      for (const id of seven) collection[id] ??= { level: 3, copies: 0, isNew: false, foil: 'none' };
      const warPlans = s.warPlans.map((p, i) => (i === s.activePlan ? { ...p, loadouts: { ...p.loadouts, stone: { ...p.loadouts['stone']!, units: seven, fort: 'palisade' } } } : p));
      extra = { collection, warPlans, fortsOwned: ['palisade', 'cyclopean_wall', 'shield_barricade'] };
      flags = { 'power.field': true, 'fort.slot': true };
    }
    c.setSave(
      {
        ...s,
        ...extra,
        matchesPlayed: Math.max(30, s.matchesPlayed),
        tutorial: { ...s.tutorial, step: 4, hintsShown: { ...(s.tutorial.hintsShown ?? {}), powerReady: 3 } },
        flags: { ...s.flags, ...flags, 'tutorial.warPlanPrompt': true },
      },
      { immediate: true },
    );
    localStorage.setItem('ageborn.hud.powerDragHint', '1');
    if (full) localStorage.setItem('ageborn.hud.fortHint', '1');
  }, full);
  beforeBattleLoad?.();
  await page.goto(`./?dev=1&game=1&quick=short${query}`);
  await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 30_000 });
  expect(await fastForward(page, 1)).toBeGreaterThanOrEqual(0);
}

function hudModel(page: Page) {
  return page.evaluate(() => (window as unknown as { __agebornDev: HudDev }).__agebornDev.controller.route.peek().battle?.session.hud.peek() ?? null);
}

/** The keyboard hints on from the first paint, as for a player who used the keys before (`Hud.tsx`). */
async function keysOn(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('ageborn.hud.keys', '1');
    } catch {
      // the badges need the flag; a blocked store fails the key count
    }
  });
}

/**
 * The HUD's visible key caps (the plates, not the glyphs), the cards' visible wait pills and every other visible tag
 * (`[data-tag]` but the cards' names: Council's sale tag and research time, the rim labels, the stance's label, the
 * Fort button's tags): `out` lists every cap off the screen, every two caps under 1 px apart and every cap under 2 px
 * from a wait or a tag (at 1-2 px a dark cap and a dark pill read as one: "3 18s" as "318s"; on Council's underdog tag
 * the G read "−G%", R5 delta review). `tags` names the tags it measured.
 */
function keyCaps(page: Page): Promise<{ keys: string[]; waits: string[]; tags: string[]; out: string[] }> {
  return page.evaluate(() => {
    const shown = (el: HTMLElement): boolean => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      for (let x: Element | null = el; x; x = x.parentElement) {
        const cs = getComputedStyle(x);
        if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return false;
      }
      return true;
    };
    const boxes = (sel: string) =>
      [...document.querySelectorAll<HTMLElement>(`[data-testid="hud"] ${sel}`)].filter(shown).map((el) => ({ el, t: el.textContent?.trim() ?? '', r: el.getBoundingClientRect() }));
    const plates = boxes('.hud-key');
    const waits = boxes('.hud-card-wait');
    // Not the cards' names: a name is the card's own text block, its box the card's full width down to its border, and
    // the card's key sits on that border below the letters by design (K1, K1b); the names have their own checks above.
    const tags = boxes('[data-tag]').filter((x) => !x.el.classList.contains('hud-card-name'));
    const out: string[] = [];
    const at = (r: DOMRect) => `[${[r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10).join(',')}]`;
    const apart = (a: DOMRect, b: DOMRect) => Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom);
    for (let i = 0; i < plates.length; i++) {
      const a = plates[i]!;
      if (a.r.left < -0.5 || a.r.top < -0.5 || a.r.right > innerWidth + 0.5 || a.r.bottom > innerHeight + 0.5) out.push(`off-screen ${a.t} ${at(a.r)}`);
      for (let j = i + 1; j < plates.length; j++) {
        const b = plates[j]!;
        const gap = apart(a.r, b.r);
        if (gap < 1) out.push(`${a.t} ${at(a.r)} / ${b.t} ${at(b.r)}: ${Math.round(gap * 10) / 10} px apart`);
      }
      for (const wt of waits) {
        const gap = apart(a.r, wt.r);
        if (gap < 2) out.push(`${a.t} ${at(a.r)} / wait ${wt.t} ${at(wt.r)}: ${Math.round(gap * 10) / 10} px apart`);
      }
      for (const tg of tags) {
        if (tg.el.contains(a.el) || a.el.contains(tg.el)) continue;
        const gap = apart(a.r, tg.r);
        if (gap < 2) out.push(`${a.t} ${at(a.r)} / tag ${tg.el.classList[0] ?? ''} "${tg.t}" ${at(tg.r)}: ${Math.round(gap * 10) / 10} px apart`);
      }
    }
    return { keys: plates.map((p) => p.t), waits: waits.map((x) => x.t), tags: tags.map((x) => `${x.el.classList[0] ?? ''} "${x.t}"`), out };
  });
}

/** The wait the spending aims for: whole seconds, so a two-digit pill stays on screen for 2 s or more after it. */
const LONG_WAIT_S = 12;

/**
 * The key caps measured (`keyCaps`) on a frame that shows a two-digit wait, the widest pill. A card's wait is the
 * seconds until its cost is in (`secondsUntilAffordable`), so it depends on the gold, and on a slow runner the gold
 * piled up while the sizes changed and every wait fell under 10 s (R5 CI). So this reads the HUD model and queues the
 * cheapest affordable card, one press at a time while the queue has room (5, `economy.queueMax`; one short of it, so
 * no press is denied), until the dearest card waits `LONG_WAIT_S` or more; then it measures, once a press's pop has
 * settled (400 ms, as after a resize), until the measure shows a two-digit wait. After 20 s it gives up and returns the
 * last measure; `economy` (the gold, the income, the queue and the cards) goes into the failure message.
 */
async function capsWithLongWait(page: Page): Promise<{ got: Awaited<ReturnType<typeof keyCaps>>; economy: string }> {
  const deadline = Date.now() + 20_000;
  let settled = Date.now() + 400;
  let economy = 'no HUD model';
  while (Date.now() < deadline) {
    const m = await hudModel(page);
    if (m) {
      const cards = m.me.cards.filter((c) => c.card !== null);
      const queued = cards.reduce((n, c) => n + c.queued, 0);
      // Only these two states show a wait (`Tray.tsx`): an "ARMY FULL" or "IN FIELD" card shows its tag instead.
      const dearest = Math.max(0, ...cards.filter((c) => c.state === 'ready' || c.state === 'unaffordable').map((c) => c.cost));
      const wait = m.me.gold >= dearest ? 0 : m.me.goldPerSec > 0 ? Math.ceil((dearest - m.me.gold) / m.me.goldPerSec) : Infinity;
      economy = `gold ${m.me.gold} at ${m.me.goldPerSec}/s, ${queued} queued, cards ${cards.map((c) => `${c.slot + 1}: ${c.cost} ${c.state}`).join(', ')}`;
      const buy = cards.filter((c) => c.state === 'ready' && c.cost <= m.me.gold).sort((a, b) => a.cost - b.cost || a.slot - b.slot)[0];
      if (wait < LONG_WAIT_S && buy && queued < 4) {
        await page.keyboard.press(String(buy.slot + 1));
        // The model shows the spend within a tick or two (15 Hz); waiting for it keeps one decision to one press.
        const by = Date.now() + 2_000;
        while (Date.now() < by && ((await hudModel(page))?.me.gold ?? 0) >= m.me.gold) await page.waitForTimeout(50);
        settled = Date.now() + 400;
        continue;
      }
      if (wait >= 10 && Date.now() >= settled) {
        const got = await keyCaps(page);
        if (got.waits.some((t) => /\d\d/.test(t))) return { got, economy };
      }
    }
    await page.waitForTimeout(100);
  }
  return { got: await keyCaps(page), economy };
}

/**
 * The Fort button and both powers (BATTLE-FRAME early notes, 1): a tap area of 44 px each that no other button shares,
 * at least half of each picture free of its own badges, and a price nothing else touches.
 */
async function corner(page: Page, ids = ['hud-fort', 'hud-power', 'hud-power-field']): Promise<string[]> {
  return page.evaluate((ids) => {
    const out: string[] = [];
    const q = (root: Element | Document, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)].filter((el) => el.getBoundingClientRect().width > 0);
    const hit = (a: DOMRect, b: DOMRect, slack = 1) => a.left < b.right - slack && b.left < a.right - slack && a.top < b.bottom - slack && b.top < a.bottom - slack;
    // a badge's own box: the arrow is a disc turned by 45 degrees, whose client rect is 1.4 times its size
    const boxOf = (el: HTMLElement): DOMRect => {
      const r = el.getBoundingClientRect();
      if (!el.matches('.hud-power-grab')) return r;
      return new DOMRect((r.left + r.right - el.offsetWidth) / 2, (r.top + r.bottom - el.offsetHeight) / 2, el.offsetWidth, el.offsetHeight);
    };
    const BADGES = '.hud-fort-cost, .hud-fort-kind, .hud-fort-pop, .hud-pw-cost, .hud-pw-reach, .hud-power-grab, .hud-key';
    const btns = ids.map((id) => ({ id, el: document.querySelector<HTMLElement>(`[data-testid="${id}"]`)! }));
    // the tap area as the browser resolves it, 2 px apart
    const taps = new Map(btns.map((b) => [b.el, { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity, n: 0 }]));
    for (let y = innerHeight / 2; y < innerHeight; y += 2)
      for (let x = innerWidth / 2; x < innerWidth; x += 2) {
        const a = taps.get(document.elementFromPoint(x, y)?.closest('button') as HTMLElement);
        if (a) Object.assign(a, { l: Math.min(a.l, x), t: Math.min(a.t, y), r: Math.max(a.r, x + 2), b: Math.max(a.b, y + 2), n: a.n + 1 });
      }
    for (const { id, el } of btns) {
      const box = el.getBoundingClientRect();
      const a = taps.get(el)!;
      // a 44 px disc is 380 samples
      if (a.r - a.l < 43 || a.b - a.t < 43 || a.n < 370) out.push(`${id}: tap area ${a.r - a.l}x${a.b - a.t}, ${a.n * 4} px2`);
      if (box.left < 0 || box.right > innerWidth || box.bottom > innerHeight) out.push(`${id}: cut by the screen`);
      for (const o of btns) if (o.el !== el && hit(box, o.el.getBoundingClientRect())) out.push(`${id}: overlaps ${o.id}`);
      const art = q(el, '.hud-fort-art, .hud-pw-core')[0]!.getBoundingClientRect();
      const own = q(el, BADGES).map(boxOf);
      let free = 0;
      for (let i = 0; i < 400; i++) {
        const x = art.left + (((i % 20) + 0.5) / 20) * art.width;
        const y = art.top + ((Math.floor(i / 20) + 0.5) / 20) * art.height;
        if (!own.some((b) => x > b.left && x < b.right && y > b.top && y < b.bottom)) free++;
      }
      if (free < 200) out.push(`${id}: only ${free / 4}% of its picture is free`);
      const cost = q(el, '.hud-fort-cost, .hud-pw-cost')[0]!;
      const c = cost.getBoundingClientRect();
      if (cost.scrollWidth > cost.clientWidth + 1) out.push(`${id}: price cut`);
      if (c.left < 0 || c.right > innerWidth) out.push(`${id}: price off the screen`);
      const others = [...btns.filter((o) => o.el !== el).flatMap((o) => [o.el, ...q(o.el, BADGES)]), ...q(el, BADGES).filter((b) => b !== cost), ...q(document, '[data-testid="hud-army"], .hud-stance-btn, .hud-card')];
      for (const o of others) if (hit(c, boxOf(o))) out.push(`${id}: price meets ${o.className} of ${o.closest('button')?.dataset['testid'] ?? 'the tray'} (${[c, boxOf(o)].map((b) => [b.left, b.top, b.right, b.bottom].map((v) => v.toFixed(1)).join(' ')).join(' / ')})`);
      for (const o of q(document, '[data-testid="hud-army"]')) {
        const army = o.getBoundingClientRect();
        const met = [...own, art].find((b) => hit(b, army));
        const at = (b: DOMRect): string => [b.left, b.top, b.right, b.bottom].map((v) => v.toFixed(1)).join(' ');
        if (met) out.push(`${id}: the army counter covers it (${at(army)} over ${at(met)})`);
      }
    }
    return out;
  }, ids);
}

/** `corner` with every "drag me" arrow at each step of its nudge; the powers must be charged. */
async function cornerThroughNudge(page: Page, ids?: string[]): Promise<void> {
  // an arrow nudges up, now on one power, now on the other: both are measured at every step of the nudge,
  // not wherever it happens to be
  const steps = await page.evaluate(() => {
    for (const el of document.querySelectorAll('.hud-power-grab'))
      for (const a of el.getAnimations())
        if (a instanceof CSSAnimation && a.animationName === 'hud-power-nudge') return [...new Set((a.effect as KeyframeEffect).getKeyframes().map((k) => String(k['translate'])))];
    return [];
  });
  expect(steps.length, 'an arrow nudges').toBeGreaterThan(1);
  for (const step of steps) {
    await page.evaluate((translate) => {
      for (const el of document.querySelectorAll<HTMLElement>('.hud-power-grab')) Object.assign(el.style, { animation: 'none', translate });
    }, step);
    expect(await corner(page, ids), `every arrow at ${step}`).toEqual([]);
  }
}

/** The 1.3 DOM checks inside the HUD root. */
async function budget(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-testid="hud"]')!;
    const box = root.getBoundingClientRect();
    const out: string[] = [];
    const visible = (el: Element): boolean => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      for (let x: Element | null = el; x && x !== root.parentElement; x = x.parentElement) {
        const cs = getComputedStyle(x);
        if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return false;
      }
      return true;
    };
    const name = (el: Element): string => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 2).join('.')}[${el.getAttribute('data-testid') ?? ''}]`;
    const seen = new Set<Element>();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || !n.textContent?.trim() || seen.has(el)) continue;
      seen.add(el);
      if (!visible(el) || el.closest('svg')) continue;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < 11 || (px < 12 && !el.closest('[data-tag]'))) out.push(`text ${px}px "${n.textContent.trim().slice(0, 20)}" ${name(el)}`);
    }
    for (const el of root.querySelectorAll('button, [role=button], a, input, [data-hit]')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.push(`target ${Math.round(r.width)}x${Math.round(r.height)} ${name(el)}`);
      if (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1) out.push(`off-screen ${name(el)}`);
    }
    // The tray's groups never overlap, and the top band's blocks neither.
    const groups = (sel: string) => [...root.querySelectorAll(sel)].filter(visible).map((el) => ({ el, r: el.getBoundingClientRect() }));
    for (const set of [groups('.hud-tray > *'), groups('.hud-top > .hud-panel, .hud-top > .hud-center > *, .hud-top > .hud-controls > *')]) {
      for (let i = 0; i < set.length; i++)
        for (let j = i + 1; j < set.length; j++) {
          const a = set[i]!.r;
          const b = set[j]!.r;
          if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`overlap ${name(set[i]!.el)} / ${name(set[j]!.el)}`);
        }
    }
    const clips = [...root.querySelectorAll<HTMLElement>('[data-clip-check]')].filter(visible).filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    for (const el of clips) out.push(`clip "${el.textContent?.trim()}" ${name(el)}`);
    if (document.scrollingElement && document.scrollingElement.scrollWidth > innerWidth + 1) out.push('page scrolls sideways');
    return out;
  });
}

test.describe('Battle HUD (ui-plan 4.7)', () => {
  test.beforeEach(() => requireFlow('quickBattle'));

  for (const [w, h] of VIEWPORTS) {
    test(`fits and passes the budget at ${w} x ${h}`, async ({ page }) => {
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await page.setViewportSize({ width: w, height: h });
      await battle(page);
      await fastForward(page, 400);
      await page.waitForTimeout(600);
      expect(await budget(page)).toEqual([]);
      // Seven loadout slots, always (empty ones are quiet sockets, A18.9).
      await expect(page.locator('.hud-cards .hud-card-slot')).toHaveCount(7);
      // One pulse at most (U11), sampled every 250 ms.
      for (let i = 0; i < 8; i++) {
        const n = await page.locator('[data-testid="hud"] [data-pulse]').count();
        expect(n).toBeLessThanOrEqual(1);
        await page.waitForTimeout(250);
      }
      // World framing: the ground above the tray, the tallest unit under the top band (render probe).
      const frame = await page.evaluate(() => {
        const v = (window as unknown as { __agebornDev: HudDev }).__agebornDev.view();
        const tray = document.querySelector('[data-testid="hud-tray"]')!.getBoundingClientRect();
        const strip = document.querySelector('.hud-mm-strip')?.getBoundingClientRect();
        const top = Math.max(document.querySelector('.hud-top')!.getBoundingClientRect().bottom, strip?.bottom ?? 0);
        return v ? { ground: v.camera.layout.groundY, scale: v.camera.layout.scale, trayTop: tray.top, top } : null;
      });
      expect(frame).not.toBeNull();
      if (frame) {
        expect(frame.ground).toBeLessThanOrEqual(frame.trayTop - 11);
        expect(frame.ground - 240 * frame.scale).toBeGreaterThanOrEqual(frame.top - 2);
      }
      expect(problems.errors).toEqual([]);
    });
  }

  // A18.9: the tightest tray (seven troops, the Field power and the Fort button) passes the same
  // budget: every card and control fits, no target under 44 px, no text under the floor.
  for (const [w, h] of VIEWPORTS) {
    test(`seven troops with the Fort button and both powers fit at ${w} x ${h}`, async ({ page }) => {
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await page.setViewportSize({ width: w, height: h });
      await battle(page, true);
      await fastForward(page, 400);
      await page.waitForTimeout(600);
      await expect(page.locator('.hud-cards .hud-card-slot')).toHaveCount(7);
      await expect(page.locator('.hud-cards [data-testid="hud-card-6"]')).toBeVisible();
      await expect(page.getByTestId('hud-fort')).toBeVisible();
      expect(await budget(page)).toEqual([]);
      // Every card shows its whole cost (12 px) and the cards sit in one row inside the tray.
      const cards = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.hud-cards .hud-card')].map((el) => {
          const r = el.getBoundingClientRect();
          const cost = el.querySelector<HTMLElement>('.hud-card-cost');
          const cls = el.querySelector<HTMLElement>('.hud-card-class');
          const cr = cost?.getBoundingClientRect();
          const kr = cls?.getBoundingClientRect();
          const overlap = cr && kr ? cr.right > kr.left + 0.5 && kr.bottom > cr.top + 0.5 && cr.bottom > kr.top + 0.5 : false;
          return { w: r.width, h: r.height, top: r.top, costPx: cost ? parseFloat(getComputedStyle(cost).fontSize) : 0, overlap };
        }),
      );
      expect(cards).toHaveLength(7);
      for (const c of cards) {
        expect(c.w).toBeGreaterThanOrEqual(44);
        expect(c.h).toBeGreaterThanOrEqual(44);
        expect(c.costPx).toBeGreaterThanOrEqual(12);
        expect(c.overlap).toBe(false);
        expect(c.top).toBe(cards[0]!.top);
      }
      // REVIEW job 10: the tightest tray shows every card's name (all or none, and "all" for every deck:
      // src/ui/hud/test/trayNames.test.ts fits every troop's tray name in a 39 px box, a pixel under the smallest
      // tray's, POLISH job 10), so 800 x 360's 40 px box shows them too (the lead, 2026-12-24: it was nameless only
      // because the names did not fit, and recognition beats recall); 667 x 375's box is too small and shows none (the
      // test below). The tray measures the fit itself, with this browser's font; a hidden name says which troops
      // switched the names off, at what box (`data-name-misses`).
      const names = await trayNames(page);
      for (const n of names) {
        expect(n.box, n.misses).toBeGreaterThanOrEqual(TRAY_NAME_FLOOR);
        expect(n.hidden, n.misses).toBe(false);
      }
      // POLISH job 11: the Council and Evolve labels follow one rule (both show, or both give way to their icons; at
      // every size here both show), and the army counter is a badge on the stance, inside the tray.
      expect(await cluster(page)).toMatchObject({ council: true, evolve: true, armyOnStance: true });
      expect(problems.errors).toEqual([]);
    });
  }

  // Item 38, as players get it below 1,280 px and by the dev page on a desktop: the tightest tray at every size the framing was drawn for, with the budget above.
  for (const [w, h] of [[844, 390], [844, 340], [750, 340], [736, 360], [667, 375], [568, 320], [720, 600], [800, 600], [900, 600], [1024, 600], [1280, 720]] as const) {
    test(`the new framing at ${w} x ${h}: cards of 44 px and room over the base`, async ({ page }) => {
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await page.setViewportSize({ width: w, height: h });
      await battle(page, true, undefined, w < 1280 ? '' : '&frame=2');
      await fastForward(page, 400);
      await page.waitForTimeout(600);
      await expect(page.getByTestId('hud')).toHaveAttribute('data-frame', '2');
      await expect(page.getByTestId('hud-fort')).toBeVisible();
      expect(await budget(page)).toEqual([]);
      const widths = await page.evaluate(() => [...document.querySelectorAll('.hud-cards .hud-card')].map((el) => el.getBoundingClientRect().width));
      expect(widths).toHaveLength(7);
      for (const x of widths) expect(x).toBeGreaterThanOrEqual(44);
      expect(await corner(page)).toEqual([]);
      const f = await page.evaluate(() => {
        const cam = (window as unknown as { __agebornDev: HudDev }).__agebornDev.view()!.camera;
        cam.scrubTo(cam.homeX());
        const home = cam.scale;
        cam.scrubTo(1000);
        const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        return { home, mid: cam.scale, L: cam.layout, corner: Math.max(box('.hud-me').bottom, box('.hud-foe').bottom), tray: box('[data-testid="hud-tray"]').top };
      });
      // at home the tallest signature (335 lu) shows under the panels; mid-lane the view is back at full size
      expect(f.L.groundY - 335 * f.home).toBeGreaterThanOrEqual(f.corner);
      expect(f.mid).toBeCloseTo(f.L.scale, 6);
      expect(f.L.groundY).toBeLessThanOrEqual(f.tray - 11);
      // and with everything charged, each power wears its "drag me" arrow too
      await fastForward(page, 260);
      await page.waitForTimeout(600);
      expect(await page.locator('.hud-power-grab').count()).toBe(2);
      await cornerThroughNudge(page);
      expect(problems.errors).toEqual([]);
    });
  }

  // A new player's tray: four cards, three empty slots and one power. At 568 x 320 the power stands over the stance as
  // in the full tray, or its cards stay 36 px wide (review round 3, finding 2).
  for (const [w, h] of [[568, 320], [667, 375], [740, 360], [844, 340], [844, 390], [800, 600]] as const) {
    test(`the new framing at ${w} x ${h}: the starter tray's cards are 44 px too`, async ({ page }) => {
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await page.setViewportSize({ width: w, height: h });
      await battle(page);
      await fastForward(page, 400);
      await page.waitForTimeout(600);
      await expect(page.getByTestId('hud-power')).toBeVisible();
      await expect(page.getByTestId('hud-fort')).toHaveCount(0);
      expect(await budget(page)).toEqual([]);
      const widths = await page.evaluate(() => [...document.querySelectorAll('.hud-cards .hud-card:not(.is-empty)')].map((el) => el.getBoundingClientRect().width));
      expect(widths).toHaveLength(4);
      for (const x of widths) expect(x).toBeGreaterThanOrEqual(44);
      expect(await corner(page, ['hud-power'])).toEqual([]);
      await fastForward(page, 260);
      await page.waitForTimeout(600);
      await expect(page.locator('.hud-power-grab')).toHaveCount(1);
      await cornerThroughNudge(page, ['hud-power']);
      expect(problems.errors).toEqual([]);
    });
  }

  for (const [w, h] of [[844, 390], [667, 375]] as const) {
    test(`the new framing at ${w} x ${h}: "Research complete" stays out of the lane`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: w, height: h });
      await battle(page, false);
      // paid and finished through the sim's own command, then measured at rest the moment it mounts
      const box = await page.evaluate(async () => {
        type S = { issue(c: unknown): void; sim: { state: { sides: { gold: number }[] } } };
        type Dev = { fastForward(n: number): Promise<number>; controller: { route: { peek(): { battle: { session: S } } } } };
        const dev = (window as unknown as { __agebornDev: Dev }).__agebornDev;
        const s = dev.controller.route.peek().battle.session;
        s.sim.state.sides[0]!.gold = 900_000;
        s.issue({ t: 'research', side: 0, track: 'economy', rank: 1, pick: 0 });
        for (let i = 0; i < 60; i++) {
          await dev.fastForward(40);
          await new Promise((r) => setTimeout(r, 120));
          const el = document.querySelector<HTMLElement>('[data-testid="hud-council-done"]');
          if (!el) continue;
          el.style.animation = 'none';
          const r = el.getBoundingClientRect();
          const mm = document.querySelector('.hud-minimap')?.getBoundingClientRect() ?? null;
          const me = document.querySelector('.hud-me')!.getBoundingClientRect();
          return { l: r.left, t: r.top, r: r.right, b: r.bottom, h: r.height, me: me.bottom, mm: mm?.left ?? 9999 };
        }
        return null;
      });
      expect(box, 'the research finished and its chip showed').not.toBeNull();
      expect(box!.t).toBeGreaterThanOrEqual(box!.me);
      expect(box!.b).toBeLessThanOrEqual(h * 0.35);
      expect(box!.r).toBeLessThanOrEqual(w * 0.32);
      expect(box!.h).toBeGreaterThanOrEqual(44);
    });
  }

  // R2's CI run (Chromium): the tray measured its names before the text face was in, the face landed before the cards
  // listened for it, and the names stayed off for good. Here the faces wait until the first measure, and no
  // 'loadingdone' reaches the page: the tray asks for its face itself and fits again once it is in.
  // And again with document.fonts.check() saying "in" before the face is: the fit keys on the widths it measures.
  for (const lies of [false, true]) {
    test(`the tightest tray shows its names when the text face lands after the first measure, unannounced${lies ? ', and check() says it is in' : ''}`, async ({ page }) => {
      test.setTimeout(120_000);
      let release: () => void = () => undefined;
      const measured = new Promise<void>((r) => (release = r));
      let hold = false;
      await page.exposeBinding('__trayMeasured', () => release());
      if (lies) await page.addInitScript(() => (document.fonts.check = () => true));
      await page.addInitScript(() => {
        document.fonts.addEventListener('loadingdone', (e) => e.stopImmediatePropagation());
        let sent = false;
        new MutationObserver(() => {
          if (sent || !document.querySelector('.hud-card-name[data-name-misses]')) return;
          sent = true;
          (window as unknown as { __trayMeasured(): void }).__trayMeasured();
        }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-name-misses'] });
      });
      await page.route('**/fonts/*.woff2', async (r) => {
        if (hold) await measured;
        await r.continue().catch(() => undefined);
      });
      await page.setViewportSize({ width: 844, height: 390 });
      await battle(page, true, () => {
        hold = true;
      });
      await fastForward(page, 400);
      await page.waitForTimeout(600);
      const names = await trayNames(page);
      expect(names).toHaveLength(7);
      for (const n of names) expect(n.hidden, n.misses).toBe(false);
    });
  }

  // POLISH job 10: a notched iPhone in landscape reports 44-62 px of safe area a side (and 21 px at the foot); the
  // tray's sides keep 14 px there (its controls sit below the sensor housing, clear of the rounded corners), so the
  // tightest tray keeps a name box of 40-42 px and shows every card's name (Chromium sets the insets).
  for (const [w, h, inset] of [
    [812, 375, 44],
    [844, 390, 47],
    [852, 393, 59],
  ] as const) {
    test(`a notched iPhone at ${w} x ${h} (safe area ${inset} px a side) shows the tightest tray's names`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'the safe-area insets are set through Chromium');
      test.setTimeout(120_000);
      const cdp = await page.context().newCDPSession(page);
      try {
        await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: inset, right: inset, top: 0, bottom: 21 } });
      } catch {
        test.skip(true, 'this Chromium cannot set safe-area insets');
      }
      const problems = watchPage(page);
      await page.setViewportSize({ width: w, height: h });
      await battle(page, true);
      await fastForward(page, 400);
      await page.waitForTimeout(600);
      await expect(page.locator('.hud-cards [data-testid="hud-card-6"]')).toBeVisible();
      const pad = await page.evaluate(() => {
        const cs = getComputedStyle(document.querySelector<HTMLElement>('[data-testid="hud-tray"]')!);
        return [cs.paddingLeft, cs.paddingRight, cs.paddingBottom];
      });
      expect(pad).toEqual(['14px', '14px', '21px']);
      const names = await trayNames(page);
      expect(names).toHaveLength(7);
      for (const n of names) {
        expect(n.box, n.misses).toBeGreaterThanOrEqual(TRAY_NAME_FLOOR);
        expect(n.hidden, n.misses).toBe(false);
      }
      // POLISH job 11: the iPhone X-to-12 housing (about `inset - 14` px deep) reaches down into the tray's top corners,
      // so the gold counter's coin starts past it; the Dynamic Island (59) ends above the tray. Both round labels show.
      const cl = await cluster(page);
      const housing = inset < 56 ? inset - 14 : 0;
      expect(cl.coinLeft).toBeGreaterThanOrEqual(Math.max(14, housing + 1));
      expect(cl).toMatchObject({ council: true, evolve: true, armyOnStance: true });
      expect(problems.errors).toEqual([]);
    });
  }

  // RUNTIME job 4 (review job 5): at 667 x 375 (iPhone 6-8 and SE in landscape) the seven slots get 272 px, a card is
  // 35 x 47 (29 x 39 in the tightest tray), and each card's class icon covered its name. On every card, at every size,
  // the icon's disc stays off the cost pill and off every word of the name, inside the screen and clear of the next card.
  // (Names clipped at the four budget sizes are the budget test's; at 667 x 375 a long word such as "Tuskback" cannot
  // reach the card's width even condensed to the 62 % floor, as before.)
  for (const [w, h] of [[568, 320], [667, 375], [800, 600], ...VIEWPORTS] as const) {
    for (const full of [false, true]) {
      test(`the cards' names and class icons both read at ${w} x ${h}${full ? ' (the tightest tray)' : ''}`, async ({ page }) => {
        test.setTimeout(120_000);
        const problems = watchPage(page);
        await page.setViewportSize({ width: w, height: h });
        await battle(page, full);
        await page.waitForTimeout(600);
        const cards = await page.evaluate(() => {
          type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
          const cut = (a: Box, b: Box): boolean => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
          const els = [...document.querySelectorAll<HTMLElement>('.hud-cards .hud-card:not(.is-empty):not(.is-locked)')];
          const all = [...document.querySelectorAll<HTMLElement>('.hud-cards .hud-card')].map((el) => el.getBoundingClientRect());
          return els.map((el) => {
            const card = el.getBoundingClientRect();
            const icon = el.querySelector('.hud-card-class .ui-class-icon')!.getBoundingClientRect();
            const cost = el.querySelector('.hud-card-cost')!.getBoundingClientRect();
            const nameEl = el.querySelector<HTMLElement>('.hud-card-name')!;
            const words = [...nameEl.querySelectorAll(':scope > span')].map((s) => s.getBoundingClientRect());
            // the icon is a disc and the cost a pill (a stadium: its radius is half its height)
            const r = Math.min(icon.width, icon.height) / 2;
            const cx = icon.left + icon.width / 2;
            const cy = icon.top + icon.height / 2;
            const rad = cost.height / 2;
            const dx = Math.max(cost.left + rad - cx, 0, cx - (cost.right - rad));
            const dy = Math.max(cost.top + rad - cy, 0, cy - (cost.bottom - rad));
            const others = all.filter((b) => b.left !== card.left);
            return {
              name: nameEl.textContent,
              size: `${Math.round(card.width)} x ${Math.round(card.height)}`,
              overCost: Math.hypot(dx, dy) - rad < r - 0.5,
              overName: words.some((b) => cut(icon, b)),
              overCard: others.some((b) => cut(icon, b)),
              offScreen: icon.left < 0 || icon.top < 0 || icon.right > innerWidth || icon.bottom > innerHeight,
            };
          });
        });
        expect(cards.length).toBeGreaterThanOrEqual(4);
        for (const c of cards) expect(c).toEqual({ ...c, overCost: false, overName: false, overCard: false, offScreen: false });
        if (w === 667) {
          // all names or none: a box under the 39 px every tray name is fitted to (trayNames.test.ts) shows none
          // and since item 38 the starter tray's four cards at 667 x 375 are wide enough to show theirs
          // (an empty or locked slot has no name: hidden, with nothing measured)
          const names = (await trayNames(page)).filter((n) => !(n.hidden && n.misses === 'misses: none'));
          expect(names.length).toBeGreaterThanOrEqual(4);
          for (const n of names) expect(n.hidden, n.misses).toBe(n.box < TRAY_NAME_FLOOR);
          expect(new Set(names.map((n) => n.hidden)).size).toBe(1);
          if (!full) expect(names[0]!.hidden).toBe(false);
        }
        // POLISH job 11: one rule for the cluster's two round labels, at every size: both or neither.
        const cl = await cluster(page);
        if (cl.council !== null && cl.evolve !== null) expect(cl.council).toBe(cl.evolve);
        expect(problems.errors).toEqual([]);
      });
    }
  }

  // R5-FIX review F1: with the keyboard hints on, card 1's key hung into the tray's gap after the cluster and over
  // Evolve's E key (5 px at 844 x 390, nearly its whole height at 667 x 375: the two caps read "E1"). In the tightest
  // tray (every control's key shows: G, E, 1-7, the powers, the Fort, the stance) no two key caps touch, at every size,
  // and each sits inside the screen. The plates are compared, not the glyphs.
  // R5-FIX review K1: and no key cap touches a card's wait pill (the seconds until the card is affordable): on the
  // narrow rows a card's key sat on its own card's pill, up to 12 px at 667 x 375, where "14s" read "4s". At every size
  // gold is spent until a card waits 12 s or more, and the caps are measured on a frame with a two-digit wait, the widest
  // pill (`capsWithLongWait`: on CI's slower runners the gold piled up and every wait fell under 10 s).
  // R5-FIX review K1b: the rows just past each narrow-row threshold, where the key stays on the card's edge: 880 x 390
  // (a phone row of 54-56 px cards, where the cap kept only 1-2 px from a two-digit wait) and 1080 x 720 (desktop
  // heights' 52 px cards, where the cap sat on the wait: "310s" at 1076 x 720).
  test('the keyboard hints: no two key caps touch, nor a cap and a wait, at every size', async ({ page, browserName }) => {
    test.setTimeout(180_000);
    const problems = watchPage(page);
    await keysOn(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await battle(page, true);
    await page.keyboard.press('1');
    for (const [w, h] of [[568, 320], [667, 375], [740, 360], [800, 360], [844, 340], [844, 390], [880, 390], [932, 430], [720, 600], [800, 600], [1024, 600], [1080, 720], [1280, 720]] as const) {
      await page.setViewportSize({ width: w, height: h });
      const { got, economy } = await capsWithLongWait(page);
      expect(got.keys, `${w} x ${h}`).toEqual(expect.arrayContaining(['G', 'E', '1', '2', '3', '4', '5', '6', '7']));
      expect(got.waits.some((t) => /\d\d/.test(t)), `${w} x ${h}: a two-digit wait shows (${got.waits.join(', ')}; ${economy})`).toBe(true);
      expect(got.out, `${w} x ${h}`).toEqual([]);
    }
    // And a notched iPhone (Chromium sets the insets): the tray's sides move in by 14 px.
    if (browserName === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      const set = await cdp
        .send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 47, right: 47, top: 0, bottom: 21 } })
        .then(() => true)
        .catch(() => false);
      if (set) {
        await page.setViewportSize({ width: 844, height: 390 });
        const { got, economy } = await capsWithLongWait(page);
        expect(got.waits.some((t) => /\d\d/.test(t)), `844 x 390, safe area: a two-digit wait shows (${got.waits.join(', ')}; ${economy})`).toBe(true);
        expect(got.out, '844 x 390, safe area 47 px a side').toEqual([]);
      }
    }
    expect(problems.errors).toEqual([]);
  });

  // K1 in the starter tray (four cards): at 667 x 375 card 2's key covered its "15s" by 8 px; K1b at 980 x 600, where
  // desktop heights' 53 px cards kept the key on the edge, on the wait.
  test('the keyboard hints in a starter tray: no cap touches a wait or another cap', async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await keysOn(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await battle(page);
    await page.keyboard.press('1');
    for (const [w, h] of [[568, 320], [667, 375], [740, 360], [800, 360], [844, 390], [800, 600], [980, 600]] as const) {
      await page.setViewportSize({ width: w, height: h });
      const { got, economy } = await capsWithLongWait(page);
      expect(got.keys, `${w} x ${h}`).toEqual(expect.arrayContaining(['G', 'E', '1', '2', '3', '4']));
      expect(got.waits.some((t) => /\d\d/.test(t)), `${w} x ${h}: a two-digit wait shows (${got.waits.join(', ')}; ${economy})`).toBe(true);
      expect(got.out, `${w} x ${h}`).toEqual([]);
    }
    expect(problems.errors).toEqual([]);
  });

  // R5 delta review: the underdog's sale tag ("−20%") sits on Council's top-left shoulder, at desktop heights only (a HUD
  // under 500 px hides it), and the G moved onto that shoulder sat inside it ("−G%"). Our base 40 points below the
  // foe's makes us the underdog (A18.5.1: 20 points or more), so the tag shows; every cap keeps 2 px from it.
  test('the keyboard hints on the underdog: no cap touches the sale tag or another tag', async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await keysOn(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await battle(page, true);
    await page.evaluate(() => {
      const session = (window as unknown as { __agebornDev: HudDev }).__agebornDev.controller.route.peek().battle!.session;
      const sides = session.sim.state.sides;
      const me = sides[session.mySide]!;
      const foe = sides[1 - session.mySide]!;
      foe.baseHp = foe.baseMaxHp;
      me.baseHp = Math.trunc((me.baseMaxHp * 60) / 100);
    });
    expect(await fastForward(page, 5)).toBeGreaterThanOrEqual(0);
    const sale = page.locator('[data-testid="hud-council"] .hud-cbtn-sale');
    for (const [w, h] of [[1280, 720], [1024, 600], [800, 600]] as const) {
      await page.setViewportSize({ width: w, height: h });
      await expect(sale, `${w} x ${h}: the underdog's sale tag shows`).toBeVisible();
      await page.waitForTimeout(400);
      const got = await keyCaps(page);
      expect(got.keys, `${w} x ${h}`).toEqual(expect.arrayContaining(['G', 'E', '1', '2', '3', '4', '5', '6', '7']));
      expect(got.tags.some((t) => t.startsWith('hud-cbtn-sale')), `${w} x ${h}: the sale tag is measured (${got.tags.join(', ')})`).toBe(true);
      expect(got.out, `${w} x ${h}`).toEqual([]);
    }
    expect(problems.errors).toEqual([]);
  });

  test('a tap trains on release; a held press opens the tip and never trains (U10)', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 844, height: 390 });
    await battle(page);
    const card = page.getByTestId('hud-card-0');
    // Once the tray has dealt in, Playwright sees the card as stable and clicks it within a second
    // (affordable cards glow and rest; nothing on them keeps moving, UA-14).
    await page.waitForTimeout(1_000);
    // Stable: the box does not move over half a second (software WebGL renders a few frames a second
    // here, so the click itself is timed against the frame rate, not a wall-clock second).
    const boxes: string[] = [];
    for (let i = 0; i < 5; i++) {
      const b = await card.boundingBox();
      boxes.push(JSON.stringify(b));
      await page.waitForTimeout(100);
    }
    expect(new Set(boxes).size).toBe(1);
    const frameMs = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          const t = performance.now();
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done((performance.now() - t) / 3))));
        }),
    );
    const t0 = Date.now();
    await card.click({ timeout: 5_000 });
    test.info().annotations.push({ type: 'click', description: `clicked in ${Date.now() - t0} ms (frame ${Math.round(frameMs)} ms)` });
    await expect.poll(async () => (await hudModel(page))?.me.cards[0]?.queued ?? 0).toBeGreaterThan(0);
    const before = await hudModel(page);
    const b = (await card.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    await expect(page.locator('.hud-card-info-wrap.is-open [data-testid="hud-card-info"]')).toBeVisible();
    const after = await hudModel(page);
    // No train: the queue did not grow (it may only shrink as units walk out).
    expect(after!.me.cards[0]!.queued).toBeLessThanOrEqual(before!.me.cards[0]!.queued);
    // A tap elsewhere closes the tip.
    await page.mouse.click(422, 180);
    await expect(page.locator('.hud-card-info-wrap.is-open')).toHaveCount(0);
  });

  test('a denied press says why next to the card (MR-67)', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 844, height: 390 });
    await battle(page);
    const m = (await hudModel(page))!;
    const costly = m.me.cards.filter((c) => c.card).sort((a, b) => b.cost - a.cost)[0]!;
    // Keep pressing the dearest card: it trains until the gold (or the queue) runs out, then the press
    // is denied and says why next to the card.
    const reason = page.getByTestId(`hud-reason-card${costly.slot}`);
    let text: string | null = null;
    for (let i = 0; i < 14 && text === null; i++) {
      await page.getByTestId(`hud-card-${costly.slot}`).click();
      // Read it at once: the label holds 1.5 s, and a loaded machine is slow to poll.
      text = await reason.textContent({ timeout: 300 }).catch(() => null);
    }
    expect(text).toMatch(/Need \d+ gold|Queue full/);
  });

  test('the stance buttons: one tap on Hold chooses it (owner 2026-09-30)', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 844, height: 390 });
    await battle(page);
    const stance = page.getByTestId('hud-stance');
    await expect(stance).toHaveAttribute('data-stance', 'charge');
    const order = await stance.locator('.hud-stance-btn').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
    expect(order).toEqual(['hud-stance-fallback', 'hud-stance-hold', 'hud-stance-charge']);
    await page.getByTestId('hud-stance-hold').click();
    await expect(stance).toHaveAttribute('data-stance', 'hold');
  });

  test('the gold is a readout, not a button; the foe block opens the enemy cards seen (item 61)', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 844, height: 390 });
    await battle(page);
    const gold = page.getByTestId('hud-gold');
    await expect(gold).toBeVisible();
    expect(await gold.evaluate((el) => el.tagName)).toBe('DIV');
    await expect(page.locator('button[data-testid="hud-gold"], [role="button"][data-testid="hud-gold"]')).toHaveCount(0);
    // a tap on it opens nothing (the War Council button is the way into research)
    await gold.click();
    await expect(page.getByTestId('hud-council-sheet')).toHaveCount(0);
    const block = page.getByTestId('hud-foe-seen');
    await expect(block).toHaveAttribute('aria-label', /^Enemy cards seen \(\d+\)$/);
    const box = await block.boundingBox();
    expect(box && box.height >= 44 && box.width >= 44, 'the foe block is a 44 px target').toBe(true);
    await block.click();
    await expect(page.getByTestId('hud-scouted-list')).toBeVisible();
    await expect(block).toHaveAttribute('aria-expanded', 'true');
    // and no separate Scouted chip
    await expect(page.locator('.hud-scouted-chip')).toHaveCount(0);
  });
});
