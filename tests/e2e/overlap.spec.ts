/**
 * Queue items 59 and 60: overlaps, cut text and the upright phone, as a regression test (Chromium only).
 *
 * The overlap scanner of the item 59 audit (`overlap/collect.js`) runs over key screens of the screens gallery at
 * the phone and desktop sizes that found most of its 22 findings: 844 x 390, 844 x 390 with an iPhone's notch (the
 * DevTools safe-area override feeds every `env(safe-area-inset-*)`; Chromium only), 667 x 375 and 1280 x 720. It
 * reports two atoms (text runs, icons, controls) that overlap where neither contains the other, text cut by its own
 * box or a clipping parent, an atom off the screen's edge, and text or a control in a notch's side band; its
 * filtering rules (nested, contained, badges, floating layers, the open sheet's scrim, stroke copies, faint
 * watermarks, backdrop art, icon over icon, thresholds, surfaces, pan maps, scroll affordances, pinned rows) are
 * documented in the collector. A finding that is accepted for now is listed in {@link ALLOW} with its reason and one
 * page and size where it shows; that test fails when the entry no longer matches there, so a fixed finding leaves the
 * list.
 *
 * SMALL-FIXES-4: the gallery pages also run at 568 x 320 and 844 x 340, with three more pages (the War Path loss with its
 * match story, Customize's General tab, the VS); `overlap-sweep.spec.ts` runs the same collector over every gallery page
 * as a tool (`OVERLAP_SWEEP=1`), and both take the accepted findings and the collector's call from `overlap/shared.ts`.
 *
 * The battle itself runs through the same scan (R15): a Quick Battle's HUD a moment in, paused so nothing moves, in the
 * live framing (item 38).
 * `?dev=1&frame=1`, the framing before item 38, is only for comparing: no player gets it and nothing here covers it.
 *
 * Item 60: the splash is centred and fits an upright phone, sideways it shows no turn-your-phone glyph and its lockup
 * fits (R5 review R1), and a battle turned upright shows one cover and pauses.
 */
import { expect, test, type Page } from '@playwright/test';
import { fastForward, pastOnboarding } from './helpers';
import { ALLOW, BATTLE_ALLOW, COLLECT, allows, describe, scan, scanGallery, settle, type Size } from './overlap/shared';

const SIZES: Size[] = [
  { name: '844x390', w: 844, h: 390 },
  { name: '844x390n', w: 844, h: 390, notch: { l: 47, r: 47, t: 0, b: 21 } },
  { name: '667x375', w: 667, h: 375 },
  { name: '1280x720', w: 1280, h: 720 },
];
/**
 * The gallery pages also at the smallest phone and the short wide one (SMALL-FIXES-4): the sweep of every gallery page
 * (`overlap-sweep.spec.ts`) found faults there that none of the four sizes above showed. The battle keeps its four.
 */
const GALLERY_SIZES: Size[] = [{ name: '568x320', w: 568, h: 320 }, ...SIZES.slice(0, 3), { name: '844x340', w: 844, h: 340 }, ...SIZES.slice(3)];

/** Screens gallery variants (`#screens/<variant>/<state>/fill`). */
const PAGES: { variant: string; state?: 'new' | 'mid' | 'maxed' }[] = [
  { variant: 'home' },
  { variant: 'home-campaign' },
  { variant: 'result-win' },
  { variant: 'result-warPath' },
  { variant: 'profile' },
  { variant: 'card-mammoth_matriarch' },
  { variant: 'army' },
  { variant: 'settings' },
  { variant: 'pause-late' },
  { variant: 'leaderboard-notListed' },
  { variant: 'capsules' },
  { variant: 'collection' },
  // SMALL-FIXES-4: the match story under a War Path level (unread on phones from R8 to R10, no page showed it), the
  // player's own name on Customize's General tab and the VS line beside the foe's base
  { variant: 'result-warPathLossStory' },
  { variant: 'customize-general' },
  { variant: 'vs-general' },
];

test.describe('overlaps and cut text on key screens (item 59)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'the notch is a DevTools override (Chromium only)');
  test.describe.configure({ mode: 'parallel' });

  test('every accepted finding names a page and size it is checked on', () => {
    const places = new Set(GALLERY_SIZES.flatMap((z) => PAGES.map((p) => `${p.variant} ${z.name}`)));
    const bad = ALLOW.filter((a) => {
      if (a.seen === null) return false;
      const [variant = '', size = ''] = a.seen.split(' ');
      return !places.has(a.seen) || (a.variant && !a.variant.test(variant)) || (a.size && !a.size.test(size));
    });
    expect(bad.map((a) => `${a.seen}: ${a.reason}`)).toEqual([]);
  });

  for (const size of GALLERY_SIZES) {
    for (const spec of PAGES) {
      test(`${spec.variant} ${size.name}`, async ({ browser }) => {
        test.setTimeout(90_000);
        const real = await scanGallery(browser, size, spec.variant, spec.state ?? 'mid');
        const open = real.filter((f) => !ALLOW.some((a) => allows(a, f, spec.variant, size.name)));
        // an entry seen here must still match here, or it is stale
        const stale = ALLOW.filter((a) => a.seen === `${spec.variant} ${size.name}` && !real.some((f) => allows(a, f, spec.variant, size.name)));
        expect(open.map(describe), `findings on ${spec.variant} at ${size.name}`).toEqual([]);
        expect(stale.map((a) => a.reason), `accepted findings no longer seen on ${spec.variant} at ${size.name}: remove them from ALLOW`).toEqual([]);
      });
    }
  }
});

test.describe("the card stage's still portrait (shown until the live art has loaded)", () => {
  for (const [w, h] of [
    [844, 390],
    [667, 375],
    [568, 320],
    [1280, 720],
  ] as const) {
    test(`keeps clear of the level and copies row at ${w}x${h}`, async ({ browser }) => {
      test.setTimeout(90_000);
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.goto('./?dev=1#screens/card-mammoth_matriarch/mid/fill');
      await page.waitForSelector('.cd-stage.is-live .cd-stage__figure img', { timeout: 60_000, state: 'attached' });
      // back to the still, then through its whole strike loop
      const gap = await page.evaluate(async () => {
        document.querySelector('.cd-stage')!.classList.remove('is-live');
        const label = document.querySelector('.cd-copies__label')!;
        const img = document.querySelector('.cd-stage__figure img')!;
        const figure = document.querySelector('.cd-stage__figure')!;
        let min = Infinity;
        const [loop] = figure.getAnimations();
        const ms = Number(loop?.effect?.getComputedTiming().duration ?? 0);
        loop?.pause();
        for (let i = 0; i <= 40; i++) {
          if (loop) loop.currentTime = (ms * i) / 40;
          min = Math.min(min, label.getBoundingClientRect().top - img.getBoundingClientRect().bottom);
        }
        return { min, looped: ms > 0 };
      });
      await ctx.close();
      expect(gap.looped, 'the still plays its strike loop').toBe(true);
      expect(gap.min, 'px between the still and the copies label').toBeGreaterThanOrEqual(0);
    });
  }
});

test.describe('overlaps and cut text in the battle (R15)', () => {
  for (const size of SIZES) {
    test(`the battle HUD, ${size.name}`, async ({ browser, browserName }) => {
      test.skip(size.notch !== undefined && browserName !== 'chromium', 'the notch is a DevTools override (Chromium only)');
      test.setTimeout(120_000);
      const phone = size.w < 1000;
      const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
      await ctx.addInitScript({ path: COLLECT });
      const page = await ctx.newPage();
      if (size.notch) {
        const cdp = await ctx.newCDPSession(page);
        await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: size.notch.l, right: size.notch.r, top: size.notch.t, bottom: size.notch.b } });
      }
      await pastOnboarding(page);
      await page.goto(`./?dev=1&game=1&quick=short`);
      await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('hud')).toHaveAttribute('data-phase', /.+/);
      await expect(page.getByTestId('hud')).toHaveAttribute('data-frame', '2');
      await expect(page.getByTestId('hud')).toHaveAttribute('data-frame-desktop', '2');
      expect(await fastForward(page, 400)).toBeGreaterThanOrEqual(0);
      // the match stops, so neither a passing banner nor a wait that counts down changes the picture mid-scan
      await page.evaluate(() => {
        type Dev = { controller: { route: { peek(): { battle?: { session: { pause(): void } } } } } };
        (window as unknown as { __agebornDev: Dev }).__agebornDev.controller.route.peek().battle?.session.pause();
      });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await settle(page);
      const open = (await scan(page, '[data-testid="hud"]', size.notch ?? null)).filter((f) => !BATTLE_ALLOW.some((a) => allows(a, f, 'live', size.name)));
      await ctx.close();
      expect(open.map(describe), `findings in the battle at ${size.name}`).toEqual([]);
    });
  }
});

test.describe('nothing of the battle HUD lies over the Pause panel (R6 leftovers, push 5)', () => {
  /**
   * Every point of the panel must show the panel. A HUD part that is only there some of the time (the edge badges:
   * base under attack, power incoming) is stood in for by a block over the whole HUD at the HUD's own highest z-index,
   * so the check holds whatever the HUD shows at that moment.
   */
  async function overPanel(page: Page): Promise<string[]> {
    return page.evaluate(() => {
      const hud = document.querySelector<HTMLElement>('[data-testid="hud"]')!;
      let top = 0;
      for (const el of hud.querySelectorAll<HTMLElement>('*')) top = Math.max(top, parseInt(getComputedStyle(el).zIndex, 10) || 0);
      const block = document.createElement('div');
      block.dataset['testid'] = 'hud-stand-in';
      block.style.cssText = `position:fixed;inset:0;z-index:${top};pointer-events:auto;background:transparent`;
      hud.appendChild(block);
      // the Pause screen lets taps through to the lane around its panel: for this check every part of it takes the point
      const through = document.createElement('style');
      through.textContent = '[data-testid="pause"], [data-testid="pause"] * { pointer-events: auto !important; }';
      document.head.appendChild(through);
      const panel = document.querySelector('[data-testid="pause"] .pause__panel')!.getBoundingClientRect();
      const over = new Set<string>();
      for (let x = panel.left + 2; x < panel.right - 1; x += 6) {
        for (let y = panel.top + 2; y < panel.bottom - 1; y += 6) {
          const el = document.elementFromPoint(x, y);
          if (el && hud.contains(el)) over.add(el.closest<HTMLElement>('[data-testid]')?.dataset['testid'] ?? el.className);
        }
      }
      block.remove();
      through.remove();
      return [...over];
    });
  }

  for (const size of [{ name: '568x320', w: 568, h: 320 }, ...SIZES.filter((z) => !z.notch)]) {
    test(`the app's own battle (Quick Battle) at ${size.name}`, async ({ browser }) => {
      test.setTimeout(90_000);
      const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await pastOnboarding(page);
      await page.goto('./?dev=1&game=1&quick=short');
      await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 30_000 });
      expect(await fastForward(page, 200)).toBeGreaterThanOrEqual(0);
      await page.keyboard.press('p');
      await expect(page.locator('[data-testid="pause"] .pause__panel')).toBeVisible();
      await settle(page);
      const over = await overPanel(page);
      await ctx.close();
      expect(over).toEqual([]);
    });
  }
});

test.describe('the game held upright (item 60)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'one engine is enough for the layout of the splash');

  for (const [w, h] of [
    [375, 667],
    [390, 844],
    [430, 932],
  ] as const) {
    test(`the splash is centred and fits at ${w}x${h}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      // the scripts are held back, so the static splash stays on screen
      await page.route('**/*.js', (r) => r.abort());
      await page.route('**/*.tsx', (r) => r.abort());
      await page.goto('./', { waitUntil: 'load' });
      const r = await page.evaluate(() => {
        const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const sp = box('#splash .sp');
        const word = box('#splash .sp-word');
        const turn = box('#splash .sp-turn');
        const turnDisplay = getComputedStyle(document.querySelector('#splash .sp-turn')!).display;
        return { left: sp.left, right: sp.right, centre: (word.left + word.right) / 2, wl: word.left, wr: word.right, turnW: turn.width, turnDisplay, vw: innerWidth };
      });
      await ctx.close();
      expect(Math.abs(r.centre - r.vw / 2), 'the wordmark is centred').toBeLessThanOrEqual(2);
      expect(r.wl, 'the wordmark starts on screen').toBeGreaterThanOrEqual(0);
      expect(r.wr, 'the wordmark ends on screen').toBeLessThanOrEqual(r.vw);
      expect(r.left, 'the lockup is not pushed off to one side').toBeGreaterThanOrEqual(-1);
      expect(r.right).toBeLessThanOrEqual(r.vw + 1);
      expect(r.turnDisplay, 'the turn-your-phone glyph shows upright').toBe('block');
      expect(r.turnW, 'the turn-your-phone glyph shows').toBeGreaterThan(40);
    });
  }

  // R5 review R1: `#splash svg` outranked the rule that hides the glyph, so every sideways load showed a giant upright
  // phone and pushed the emblem off the top. Sideways, the splash is the lockup and the march only.
  for (const [w, h, phone] of [
    [844, 390, true],
    [1280, 720, false],
  ] as const) {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      test(`sideways at ${w}x${h} (${reducedMotion}) the splash has no turn-your-phone glyph and fits`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, reducedMotion });
        const page = await ctx.newPage();
        await page.route('**/*.js', (r) => r.abort());
        await page.route('**/*.tsx', (r) => r.abort());
        await page.goto('./', { waitUntil: 'load' });
        const r = await page.evaluate(() => {
          const el = (sel: string) => document.querySelector(sel)!;
          const box = (sel: string) => el(sel).getBoundingClientRect();
          const sp = box('#splash .sp');
          const emblem = box('#splash .sp-emblem');
          return {
            turn: getComputedStyle(el('#splash .sp-turn')).display,
            line: getComputedStyle(el('#splash .sp-line')).display,
            spTop: sp.top,
            spBottom: sp.bottom,
            emblemTop: emblem.top,
            vh: innerHeight,
          };
        });
        await ctx.close();
        expect(r.turn, 'the turn-your-phone glyph is hidden sideways').toBe('none');
        expect(r.line, 'the turn line is hidden sideways').toBe('none');
        expect(r.emblemTop, 'the emblem starts on screen').toBeGreaterThanOrEqual(0);
        expect(r.spTop, 'the lockup starts on screen').toBeGreaterThanOrEqual(0);
        expect(r.spBottom, 'the lockup ends on screen').toBeLessThanOrEqual(r.vh);
      });
    }
  }

  test('a battle turned upright shows one cover and pauses; sideways again the pause menu waits and Resume runs it', async ({ browser }) => {
    // A busy runner (load 44-62 on 4 cores) took over 90 s to get a quick battle running, as the album specs did, so
    // the start gets 240 s of its own and the whole test 300 s (R5 review R6; release review D2's pattern).
    test.setTimeout(300_000);
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto('./?dev=1&game=1&quick=short');
    const dev = (fn: string) => page.evaluate(`(() => { const w = window.__agebornDev; const r = w.controller.route.peek(); ${fn} })()`);
    await page.waitForFunction(() => {
      const w = (window as unknown as { __agebornDev?: { controller: { route: { peek(): { id: string; battle?: { session: { status: { peek(): string } } } } } } } }).__agebornDev;
      const r = w?.controller.route.peek();
      return r?.id === 'battle' && r.battle?.session.status.peek() === 'running';
    }, null, { timeout: 240_000, polling: 500 });
    const covers = () =>
      page.evaluate(() =>
        ['#splash', '.ab-rotate', '.ui-rotate'].flatMap((sel) => [...document.querySelectorAll<HTMLElement>(sel)]).filter((e) => {
          const cs = getComputedStyle(e);
          return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.5 && e.getBoundingClientRect().width > 0;
        }).length,
      );
    expect(await covers(), 'no cover while sideways').toBe(0);
    // the cover's line is an alert (as the RotateOverlay it replaced), empty while sideways (R5 review R5)
    const line = () => page.evaluate(() => {
      const el = document.querySelector('#splash .sp-line');
      return { role: el?.getAttribute('role') ?? null, text: el?.textContent ?? '' };
    });
    expect(await line()).toEqual({ role: 'alert', text: '' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(covers, { message: 'exactly one cover upright' }).toBe(1);
    await expect.poll(line, { message: 'upright, the alert says why' }).toEqual({ role: 'alert', text: 'Turn your screen sideways' });
    await expect.poll(() => dev('return r.battle.session.status.peek();')).toBe('paused');
    const tick = await dev('return r.battle.session.sim.state.tick;');
    await page.waitForTimeout(1500);
    expect(await dev('return r.battle.session.sim.state.tick;'), 'the battle does not run under the cover').toBe(tick);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(covers).toBe(0);
    expect((await line()).text, 'sideways again, the line empties for the next turn').toBe('');
    expect(await dev('return r.battle.session.status.peek();'), 'sideways again, the battle stays paused').toBe('paused');
    await expect(page.getByTestId('pause'), 'the pause menu waits for Resume').toBeVisible({ timeout: 15_000 });
    const held = await dev('return r.battle.session.sim.state.tick;');
    await page.getByTestId('pause-resume').click();
    await expect(page.getByTestId('pause')).toHaveCount(0);
    await expect.poll(() => dev('return r.battle.session.status.peek();'), { message: 'Resume runs the battle again' }).toBe('running');
    await expect.poll(() => dev('return r.battle.session.sim.state.tick;')).toBeGreaterThan(held as number);
    await ctx.close();
  });
});
