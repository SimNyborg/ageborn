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
 * documented in the collector. A finding that is accepted for now is listed in {@link ALLOW} with its reason.
 *
 * Item 60: the splash is centred and fits an upright phone, and a battle turned upright shows one cover and pauses.
 */
import { expect, test, type Page } from '@playwright/test';
import path from 'node:path';

const COLLECT = path.join(import.meta.dirname, 'overlap', 'collect.js');

interface Size {
  name: string;
  w: number;
  h: number;
  /** An iPhone in landscape: the safe-area insets Safari reports (left and right, the home indicator below). */
  notch?: { l: number; r: number; t: number; b: number };
}
const SIZES: Size[] = [
  { name: '844x390', w: 844, h: 390 },
  { name: '844x390n', w: 844, h: 390, notch: { l: 47, r: 47, t: 0, b: 21 } },
  { name: '667x375', w: 667, h: 375 },
  { name: '1280x720', w: 1280, h: 720 },
];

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
];

interface Atom {
  kind: string;
  path: string;
  sig: string;
  text?: string;
}
interface Finding {
  check: string;
  sev?: string;
  a?: Atom;
  b?: Atom;
  detail?: string;
}

/**
 * Accepted findings: the page (variant), the sizes, the check and a pattern over the finding's parts, with the reason.
 * Keep it short: every entry is a known overlap that a named package or a later round owns.
 */
const ALLOW: { variant?: RegExp; size?: RegExp; check: string; match: RegExp; reason: string }[] = [
  {
    variant: /^home/,
    size: /n$/,
    check: 'overlap',
    match: /home-modes|hub-switch.*ui-tabbar__tab--customize|ui-tabbar__tab--customize.*home-modes/,
    reason: "the RANKED/ONLINE chip under the Customize tab on a notched phone: the item 55 UI package's (docs/feedback/fix55-ui.md)",
  },
  { variant: /^army$/, check: 'overlap', match: /army-slot__tag.*ui-card__gem/, reason: "a power card's Home/Field tag sits on its rarity gem on purpose (overlap audit: not a finding)" },
  { variant: /^army$/, check: 'overlap', match: /ui-card__level.*ui-card__gem/, reason: "the card's Lv line box reaches its gem; the glyphs are clear (overlap audit: not a finding)" },
  { check: 'overlap', match: /ui-tabbar__lv.*ui-tabbar__glyph/, reason: "a locked tab's opening level is a badge on its glyph" },
  { variant: /^home/, check: 'overlap', match: /wp-unlock__.*hd__|hd__.*wp-unlock__/, reason: "the unlock moment's line floats over Home's island art for its six seconds" },
  {
    variant: /^pause/,
    check: 'overlap',
    match: /battle \(WP5\/WP11\)/,
    reason: "the screens gallery's battle placeholder under the Pause overlay (the game draws the battle canvas there)",
  },
  {
    variant: /^profile$/,
    size: /^667/,
    check: 'ellipsis',
    match: /prof-match__name/,
    reason: "at 667 px a last match's long opponent name takes an ellipsis so its AI chip stays (overlap finding 8)",
  },
];

const describe = (f: Finding): string => `${f.check}: ${[f.a, f.b].filter(Boolean).map((x) => `${x!.path}${x!.text ? ` "${x!.text.slice(0, 24)}"` : ''}`).join(' x ')}${f.detail ? ` (${f.detail})` : ''}`;

/** Finite animations run to their end, then three quiet checks in a row (the audit's settle). */
async function settle(page: Page): Promise<void> {
  let quiet = 0;
  const t0 = Date.now();
  await page.waitForTimeout(250);
  while (quiet < 3 && Date.now() - t0 < 12_000) {
    const busy = await page.evaluate(() => {
      let n = 0;
      for (const a of document.getAnimations()) {
        const t = a.effect?.getComputedTiming();
        if ((a.playState === 'running' || a.pending) && t && t.iterations !== Infinity) {
          try {
            a.finish();
          } catch {
            /* an endless one cannot finish */
          }
          n += 1;
        }
      }
      return n;
    });
    quiet = busy === 0 ? quiet + 1 : 0;
    await page.waitForTimeout(120);
  }
}

test.describe('overlaps and cut text on key screens (item 59)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'the notch is a DevTools override (Chromium only)');
  test.describe.configure({ mode: 'parallel' });

  for (const size of SIZES) {
    for (const spec of PAGES) {
      test(`${spec.variant} ${size.name}`, async ({ browser }) => {
        test.setTimeout(90_000);
        const phone = size.w < 1000;
        const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
        await ctx.addInitScript({ path: COLLECT });
        await ctx.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            const s = document.createElement('style');
            s.textContent = '[data-testid="screens-toolbar"]{display:none!important}';
            document.head.appendChild(s);
          });
        });
        const page = await ctx.newPage();
        if (size.notch) {
          const cdp = await ctx.newCDPSession(page);
          await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: size.notch.l, right: size.notch.r, top: size.notch.t, bottom: size.notch.b } });
        }
        await page.goto(`./?dev=1#screens/${spec.variant}/${spec.state ?? 'mid'}/fill`);
        await page.waitForSelector('[data-testid="ui-root"]', { timeout: 60_000 });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await settle(page);
        const res = await page.evaluate((inset) => (window as unknown as { __a59collect(o: object): { findings: Finding[] } }).__a59collect({ inset, root: '[data-testid="ui-root"]' }), size.notch ?? null);
        const real = res.findings.filter((f) => f.sev !== 'low');
        const open = real.filter(
          (f) => !ALLOW.some((a) => a.check === f.check && (!a.variant || a.variant.test(spec.variant)) && (!a.size || a.size.test(size.name)) && a.match.test(describe(f))),
        );
        await ctx.close();
        expect(open.map(describe), `findings on ${spec.variant} at ${size.name}`).toEqual([]);
      });
    }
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
        return { left: sp.left, right: sp.right, centre: (word.left + word.right) / 2, wl: word.left, wr: word.right, turnW: turn.width, vw: innerWidth };
      });
      await ctx.close();
      expect(Math.abs(r.centre - r.vw / 2), 'the wordmark is centred').toBeLessThanOrEqual(2);
      expect(r.wl, 'the wordmark starts on screen').toBeGreaterThanOrEqual(0);
      expect(r.wr, 'the wordmark ends on screen').toBeLessThanOrEqual(r.vw);
      expect(r.left, 'the lockup is not pushed off to one side').toBeGreaterThanOrEqual(-1);
      expect(r.right).toBeLessThanOrEqual(r.vw + 1);
      expect(r.turnW, 'the turn-your-phone glyph shows').toBeGreaterThan(40);
    });
  }

  test('a battle turned upright shows one cover and pauses; sideways again it waits on the pause menu', async ({ browser }) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto('./?dev=1&game=1&quick=short');
    const dev = (fn: string) => page.evaluate(`(() => { const w = window.__agebornDev; const r = w.controller.route.peek(); ${fn} })()`);
    await page.waitForFunction(() => {
      const w = (window as unknown as { __agebornDev?: { controller: { route: { peek(): { id: string; battle?: { session: { status: { peek(): string } } } } } } } }).__agebornDev;
      const r = w?.controller.route.peek();
      return r?.id === 'battle' && r.battle?.session.status.peek() === 'running';
    }, null, { timeout: 90_000 });
    const covers = () =>
      page.evaluate(() =>
        ['#splash', '.ab-rotate', '.ui-rotate'].flatMap((sel) => [...document.querySelectorAll<HTMLElement>(sel)]).filter((e) => {
          const cs = getComputedStyle(e);
          return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.5 && e.getBoundingClientRect().width > 0;
        }).length,
      );
    expect(await covers(), 'no cover while sideways').toBe(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(covers, { message: 'exactly one cover upright' }).toBe(1);
    await expect.poll(() => dev('return r.battle.session.status.peek();')).toBe('paused');
    const tick = await dev('return r.battle.session.sim.state.tick;');
    await page.waitForTimeout(1500);
    expect(await dev('return r.battle.session.sim.state.tick;'), 'the battle does not run under the cover').toBe(tick);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(covers).toBe(0);
    expect(await dev('return r.battle.session.status.peek();'), 'sideways again, the pause menu waits for Resume').toBe('paused');
    await ctx.close();
  });
});
