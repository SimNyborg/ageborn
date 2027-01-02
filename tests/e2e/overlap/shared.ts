/**
 * What the overlap regression test (`../overlap.spec.ts`) and the gallery sweep (`../overlap-sweep.spec.ts`) share:
 * the accepted findings, how a finding is written and matched, the collector's call, and the settle before a scan.
 */
import path from 'node:path';
import type { Browser, Page } from '@playwright/test';

export const COLLECT = path.join(import.meta.dirname, 'collect.js');

export interface Size {
  name: string;
  w: number;
  h: number;
  /** An iPhone in landscape: the safe-area insets Safari reports (left and right, the home indicator below). */
  notch?: { l: number; r: number; t: number; b: number };
}
export interface Atom {
  kind: string;
  path: string;
  sig: string;
  text?: string;
}
export interface Finding {
  check: string;
  sev?: string;
  a?: Atom;
  b?: Atom;
  detail?: string;
}

/**
 * Accepted findings: the page (variant), the sizes, the check and a pattern over the finding's parts, with the reason.
 * Keep it short: every entry is a known overlap that a named package or a later round owns. `seen` is one page and size
 * (`<variant> <size>`, both in the lists above) where the entry matches today: the test there fails once it does not,
 * so a stale entry is found and removed. It is null only for a finding that a timer shows and hides (the War Path unlock
 * line's six seconds), which a page may or may not still show when it is checked.
 */
export interface Allow {
  variant?: RegExp;
  size?: RegExp;
  check: string;
  match: RegExp;
  reason: string;
  seen: string | null;
}
export const ALLOW: Allow[] = [
  { variant: /^army$/, check: 'overlap', match: /army-slot__tag.*ui-card__gem/, reason: "a power card's Home/Field tag sits on its rarity gem on purpose (overlap audit: not a finding)", seen: 'army 844x390' },
  { variant: /^army$/, check: 'overlap', match: /ui-card__level.*ui-card__gem/, reason: "the card's Lv line box reaches its gem; the glyphs are clear (overlap audit: not a finding)", seen: 'army 667x375' },
  { variant: /^home/, check: 'overlap', match: /wp-unlock__.*hd__|hd__.*wp-unlock__/, reason: "the unlock moment's line floats over Home's island art for its six seconds", seen: null },
  { variant: /^home/, size: /^568/, check: 'overlap', match: /hd__unknown>b "\?" x .*cos-base__body/, reason: "the unknown foe's question mark stands on his base's dark shape on purpose; the unlock line may cover both for its six seconds", seen: null },
  {
    variant: /^pause/,
    check: 'overlap',
    match: /battle \(WP5\/WP11\)/,
    reason: "the screens gallery's battle placeholder under the Pause overlay (the game draws the battle canvas there)",
    seen: 'pause-late 844x390',
  },
  {
    variant: /^profile$/,
    size: /^(667|568)/,
    check: 'ellipsis',
    match: /prof-match__name/,
    reason: "at 667 px and under a last match's long opponent name takes an ellipsis so its AI chip stays (overlap finding 8)",
    seen: 'profile 667x375',
  },
  // SMALL-FIXES-4: what the gallery's two added sizes and three added pages show that is so on purpose, or left for later
  {
    variant: /^vs-/,
    check: 'overlap',
    match: /vs__card--me>span\.(vs__name|vs__row\.vs__row--stat).* x .*vs__card--me>span\.vs__bust>svg\.av-banner/,
    reason: "your name and trophies stand on your own banner's cloth, which hangs behind your card on purpose",
    seen: 'vs-general 844x390',
  },
  {
    variant: /^customize-general$/,
    check: 'overlap',
    match: /gen-stage__name.* x .*gen-stage__hero>svg\.av-banner/,
    reason: "the name plate stands on the player's banner, as on VS (the plate's own ground keeps it readable)",
    seen: 'customize-general 844x340',
  },
  {
    variant: /^(army|warPlan|leaderboard)/,
    size: /^(568x320|844x340)$/,
    check: 'offscreen',
    match: /army-head.*(deck-switch__opt|army-more|auto-fill)|board-tabs.*ui-tab/,
    reason: 'under 341 px the header row is 40 px tall and its controls keep 44 px targets: their boxes reach 2 px past the top, the pills show whole',
    seen: 'army 568x320',
  },
  {
    variant: /^leaderboard-notListed$/,
    size: /^568/,
    check: 'ellipsis',
    match: /board-notlisted.*lb-row__res/,
    reason: 'at 568 px the pinned "not listed" row ends its one-line note ("worked out on this device") in an ellipsis; left for a later round',
    seen: 'leaderboard-notListed 568x320',
  },
];

/** Accepted in the battle HUD, by the same rules as {@link ALLOW}; the power tab shows only while a power is ready, so neither has a `seen`. */
export const BATTLE_ALLOW: Allow[] = [
  { check: 'overlap', match: /hud-pw-cost.*hud-power-grab/, reason: "a ready power's small grab arrow is tucked behind its cost chip's corner", seen: null },
  { size: /n$/, check: 'notch', match: /hud-cbtn/, reason: "the tray's sides clear the display's corners, not the housing, which ends above Council (hud.css, `.hud-tray`; Track POLISH job 10)", seen: null },
];

export const describe = (f: Finding): string => `${f.check}: ${[f.a, f.b].filter(Boolean).map((x) => `${x!.path}${x!.text ? ` "${x!.text.slice(0, 24)}"` : ''}`).join(' x ')}${f.detail ? ` (${f.detail})` : ''}`;

/** Whether an accepted entry covers a finding on this page at this size. */
export const allows = (a: Allow, f: Finding, variant: string, size: string): boolean =>
  a.check === f.check && (!a.variant || a.variant.test(variant)) && (!a.size || a.size.test(size)) && a.match.test(describe(f));

/** The collector's findings under `root`, without the low ones. */
export async function scan(page: Page, root: string, inset: Size['notch'] | null): Promise<Finding[]> {
  const res = await page.evaluate(
    (o) => (window as unknown as { __a59collect(o: object): { findings: Finding[] } }).__a59collect(o),
    { inset, root },
  );
  return res.findings.filter((f) => f.sev !== 'low');
}

/** Finite animations run to their end, then three quiet checks in a row (the audit's settle). */
export async function settle(page: Page): Promise<void> {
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


/**
 * One screens gallery page (`#screens/<variant>/<state>/fill`) at one size, its toolbar hidden, settled and scanned.
 * `hold=1`: no battle begins, so a VS page stays the VS (an AI's VS starts the match after 2 s).
 */
export async function scanGallery(browser: Browser, size: Size, variant: string, state: string): Promise<Finding[]> {
  const phone = size.w < 1000;
  const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
  try {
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
    await page.goto(`./?dev=1&hold=1#screens/${variant}/${state}/fill`);
    await page.waitForSelector('[data-testid="ui-root"]', { timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await settle(page);
    return await scan(page, '[data-testid="ui-root"]', size.notch ?? null);
  } finally {
    await ctx.close();
  }
}
