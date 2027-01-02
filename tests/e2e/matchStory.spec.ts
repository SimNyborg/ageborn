/**
 * Queue item 58 change 6, part b: the war ledger on the Result, on for every player (`MATCH_STORY_RELEASED`). A real
 * Ranked match from Home with the dev autopilot on your side, fast-forwarded about two minutes, then ended as a win, a
 * loss or a draw by setting the bases' HP (a dev-only poke of the sim, like `sim/debug.ts devSetBaseBp`). Checks that
 * the card stands in for the stats rows, fits its box at every phone size with nothing overlapping, opens the whole
 * ledger, keeps ruling (b) (no blame line), and that `?dev=1&story=0` brings the stats rows back. Screenshots go to
 * the test's output folder for the review.
 */
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { watchPage } from './helpers';

type Outcome = 'win' | 'loss' | 'draw' | 'comeback';
/** The outcome each case ends in (a comeback is a win from far behind on the base). */
const KIND: Record<Outcome, string> = { win: 'win', loss: 'loss', draw: 'draw', comeback: 'win' };

interface DevHooks {
  controller: {
    save: { peek(): Record<string, unknown> & { warPath: { stars: Record<string, number> }; tutorial: object; matchesPlayed: number; flags: Record<string, boolean> } };
    setSave(s: object, o?: object): void;
    setAutopilot(on: boolean): void;
    showTitle(): void;
    route: { peek(): { id: string; battle?: { session: { sim: { devTouched: boolean; ctx: { s: { sides: { baseHp: number; baseMaxHp: number }[] } } } } } } };
  };
  fastForward(ticks: number): Promise<number>;
}

/** Plays a Ranked match from Home to its Result, ended as `outcome`. */
async function playTo(page: Page, outcome: Outcome, story = true): Promise<void> {
  test.setTimeout(120_000);
  await page.goto(`./?dev=1${story ? '' : '&story=0'}&stakes=1&game=1`);
  await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
  await page.evaluate(() => {
    const c = (window as unknown as { __agebornDev: DevHooks }).__agebornDev.controller;
    const s = c.save.peek();
    const warPath = { ...s.warPath, legacy: true, stars: { ...s.warPath.stars, 'wp.stone.l01': 1, 'wp.stone.l02': 1 } };
    const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
    c.setSave({ ...s, warPath, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(3, s.matchesPlayed), flags }, { immediate: true });
    c.setAutopilot(true);
    c.showTitle();
  });
  await page.getByTestId('play').click({ timeout: 30_000 });
  await page.waitForFunction(() => (window as unknown as { __agebornDev: DevHooks }).__agebornDev.controller.route.peek().id === 'battle', null, { timeout: 60_000 });
  // about two minutes of war, so both sides have trained, fought and evolved; a comeback first cuts your base to 20%
  // at 1:20, so you end the war from far behind
  if (outcome === 'comeback') {
    await page.evaluate(() => (window as unknown as { __agebornDev: DevHooks }).__agebornDev.fastForward(1_600));
    await page.evaluate(() => {
      const sim = (window as unknown as { __agebornDev: DevHooks }).__agebornDev.controller.route.peek().battle?.session.sim;
      if (!sim) return;
      sim.devTouched = true;
      const me = sim.ctx.s.sides[0]!;
      me.baseHp = Math.trunc(me.baseMaxHp / 5);
    });
    await page.evaluate(() => (window as unknown as { __agebornDev: DevHooks }).__agebornDev.fastForward(800));
  } else await page.evaluate(() => (window as unknown as { __agebornDev: DevHooks }).__agebornDev.fastForward(2_400));
  await page.evaluate((o) => {
    const dev = (window as unknown as { __agebornDev: DevHooks }).__agebornDev;
    const sim = dev.controller.route.peek().battle?.session.sim;
    if (!sim) return;
    sim.devTouched = true;
    const sides = sim.ctx.s.sides;
    if (o !== 'loss') sides[1]!.baseHp = 0;
    if (o === 'loss' || o === 'draw') sides[0]!.baseHp = 0;
  }, outcome);
  await page.evaluate(() => (window as unknown as { __agebornDev: DevHooks }).__agebornDev.fastForward(5));
  await expect(page.getByTestId('result-title')).toHaveAttribute('data-outcome', KIND[outcome], { timeout: 30_000 });
  // the victory moment plays in the recap's place first (a tap skips it); the ledger draws in after it
  await expect(page.getByTestId('result-moment')).toHaveCount(0, { timeout: 10_000 });
  await page.waitForTimeout(1_200);
}

type Box = { x: number; y: number; width: number; height: number };
const inside = (a: Box, b: Box, slack = 1) => a.x >= b.x - slack && a.y >= b.y - slack && a.x + a.width <= b.x + b.width + slack && a.y + a.height <= b.y + b.height + slack;
const apart = (a: Box, b: Box) => a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5;

/** The card fits its recap box and its parts (headline, chart, the one short line) never overlap. */
async function expectCardFits(page: Page): Promise<void> {
  const card = page.getByTestId('story-card');
  await expect(card).toBeVisible();
  const recap = (await page.getByTestId('result-recap').boundingBox())!;
  const c = (await card.boundingBox())!;
  expect(inside(c, recap), 'the card stays inside the recap box').toBe(true);
  // and the recap ends above the action bar: under 340 px tall the left column scrolls, without a bar to say so (R9
  // screens review, finding 1)
  const column = (await page.locator('.result__left').boundingBox())!;
  expect(recap.y + recap.height, 'the whole recap shows in its column, above the action bar').toBeLessThanOrEqual(column.y + column.height + 1);
  const head = (await card.locator('.story-card__head').boundingBox())!;
  const plot = (await card.locator('.ledger-chart__field').boundingBox())!;
  const note = await card.getByTestId('ledger-note').boundingBox();
  for (const [name, b] of [['headline', head], ['chart', plot], ['note', note]] as const) if (b) expect(inside(b, c), `${name} inside the card`).toBe(true);
  expect(apart(head, plot) && (!note || apart(plot, note)), 'headline, chart and the short line do not overlap').toBe(true);
  // every pennant on show hangs inside the card (the bottom rail steps aside on the smallest phones)
  for (const b of await card.locator('.ledger-pennant:visible').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number }))) {
    expect(inside(b, c), 'a pennant inside the card').toBe(true);
  }
  // at least 40 px; on the smallest phones (under 340 px tall, where a long name can wrap the banner) at least 28
  expect(plot.height).toBeGreaterThanOrEqual((page.viewportSize()?.height ?? 390) < 340 ? 28 : 40);
  expect(c.height).toBeGreaterThanOrEqual(48);
  // text at least 12 px, tags (the sides' names, the numbers' labels on short phones) at least 11 px bold
  const small = await card.evaluate((el) =>
    [...el.querySelectorAll('*')]
      .filter((n) => n.childNodes.length > 0 && [...n.childNodes].some((x) => x.nodeType === 3 && x.textContent!.trim() !== ''))
      .map((n) => ({ t: n.textContent!.trim(), s: parseFloat(getComputedStyle(n).fontSize), w: Number(getComputedStyle(n).fontWeight), vis: (n as HTMLElement).offsetParent !== null && getComputedStyle(n).clipPath === 'none' }))
      .filter((x) => x.vis && (x.s < 11 || (x.s < 12 && x.w < 700)))
      .map((x) => `${x.t} ${x.s}px`),
  );
  expect(small).toEqual([]);
  // nothing in the card is cut: each text fits its own box
  const clipped = await card.evaluate((el) => [...el.querySelectorAll<HTMLElement>('.story-card__title, .story-card__note')].filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent));
  expect(clipped).toEqual([]);
}

/** The CSS animations the card played (finished ones with a fill stay listed). */
function cardAnimations(page: Page): Promise<string[]> {
  return page.getByTestId('story-card').evaluate((el) => [...new Set(el.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName))].sort());
}

async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  await page.screenshot({ path: info.outputPath(`${name}.png`) });
}

for (const outcome of ['win', 'loss', 'draw'] as const) {
  test(`${outcome}: the ledger stands in for the stats rows and opens the whole ledger (844x390)`, async ({ page }, info) => {
    const problems = watchPage(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await playTo(page, outcome);
    // rows replaced, no step added: the stats rows are gone, the card is in the recap
    await expect(page.getByTestId('result-recap').getByTestId('story-card')).toBeVisible();
    await expect(page.getByTestId('recap-time')).toHaveCount(0);
    await shot(page, info, `${outcome}-844x390`);
    await expectCardFits(page);
    await expect(page.getByTestId('ledger-army')).toHaveAttribute('d', /^M0 50 L/);
    // the ink drew in, the pennants popped up and the coin was stamped (a draw has no coin)
    const played = await cardAnimations(page);
    expect(played).toEqual(expect.arrayContaining(['ledger-ink', 'ledger-ink-in', ...(outcome === 'draw' ? [] : ['ledger-coin-stamp'])]));
    // the page says little: no legend, no tiles, no second line on the card; the bases cap the lane
    await expect(page.getByTestId('story-card').locator('.ledger-legend')).toHaveCount(0);
    await expect(page.getByTestId('story-card').getByTestId('ledger-base-line')).toHaveCount(0);
    await expect(page.getByTestId('ledger-base-me')).toBeVisible();
    await expect(page.getByTestId('ledger-base-foe')).toBeVisible();
    // the card's text is read by a screen reader, with the verb as its description
    await expect(page.getByTestId('story-card')).not.toHaveAttribute('aria-label', /./);
    await expect(page.getByTestId('story-card')).toHaveAccessibleDescription("Opens the war's ledger");
    if (outcome === 'draw') {
      await expect(page.getByTestId('ledger-coin')).toHaveCount(0);
      await expect(page.getByTestId('ledger-turn-head')).toHaveText(/^Neither side pulled clear$|^(Your|Their) army led; both bases fell$/);
    } else {
      await expect(page.getByTestId('ledger-coin')).toHaveCount(1);
      await expect(page.getByTestId('ledger-turn-head')).toHaveText(/^(You|They) took the lead at \d+:\d\d$|^(You|They) led for good from \d+:\d\d$|^(You|They) came back from \d+:\d\d$|^(You|They) turned the war at \d+:\d\d$|^(Your|Their) base pulled clear at \d+:\d\d$|^(Your|Their) army led all match$/);
    }

    await page.getByTestId('story-card').click();
    const sheet = page.getByTestId('story-ledger');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByTestId('ledger-chart-sheet')).toBeVisible();
    // never "0:00 of ...": the army line names the side that led, or says neither did
    await expect(sheet.getByTestId('ledger-line-army')).toHaveText(/^(Your army led for \d+:\d\d of \d+:\d\d\.|Their army led for \d+:\d\d of \d+:\d\d\. Yours never did\.|Neither army ever led by much\.)$/);
    await expect(sheet.getByTestId('ledger-line-army')).not.toHaveText(/ 0:00 of/);
    await expect(sheet.getByTestId('ledger-base-line')).toHaveCount(1);
    await expect(sheet.getByTestId('ledger-idle')).toContainText('Idle gold');
    await expect(sheet.getByTestId('ledger-economy')).toContainText('What the economy returned');
    // ruling (b): facts and the leader, never a cause or a blame line
    await expect(sheet).not.toContainText(/because|your fault|you lost/i);
    await page.waitForTimeout(900);
    await shot(page, info, `${outcome}-844x390-ledger`);
    // the ledger fits the screen's width and closes with Escape, back on the Result
    const panel = (await sheet.locator('.ui-sheet__panel').boundingBox())!;
    expect(panel.x + panel.width).toBeLessThanOrEqual(845);
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(page.getByTestId('result-actions')).toBeVisible();
    expect(problems.errors).toEqual([]);
  });
}

const SIZES: [Outcome, number, number, string][] = [
  ['win', 844, 340, ''],
  ['loss', 667, 375, ''],
  ['draw', 1280, 720, ''],
  ['win', 844, 390, 'reduce'],
  // the smallest phone (R8 screens review, finding 1): no short line and no bottom rail, the chart takes the height
  ['win', 568, 320, ''],
  ['loss', 568, 320, ''],
  ['comeback', 568, 320, ''],
];

for (const [outcome, width, height, mode] of SIZES) {
  test(`${outcome} at ${width}x${height}${mode ? ' with Reduce motion' : ''}: the card fits and the ledger opens`, async ({ page }, info) => {
    if (mode === 'reduce') await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await playTo(page, outcome);
    await shot(page, info, `${outcome}-${width}x${height}${mode ? `-${mode}` : ''}`);
    await expectCardFits(page);
    // the longest headlines fit one line on the card from 667 px wide (review round 2's bar); on the 568 px phone they
    // may take two lines, which the chart gives way to
    for (const text of width >= 667 ? ['They led for good from 10:59', 'They turned the war at 10:59', 'Their army led to the Final Bell', 'Their army led; both bases fell', 'Their base pulled clear at 10:59'] : []) {
      const lines = await page.getByTestId('ledger-turn-head').evaluate((el, t) => {
        el.textContent = t;
        return Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
      }, text);
      expect(lines, text).toBe(1);
    }
    // Reduce motion replaces the travel, scale and stamp with fades (ui-plan 5.6)
    if (mode === 'reduce') {
      const played = await cardAnimations(page);
      expect(played).toContain('ledger-fade');
      expect(played.filter((n) => ['ledger-ink-in', 'ledger-coin-stamp', 'ledger-coin-ring', 'ledger-pennant', 'ledger-rise'].includes(n))).toEqual([]);
    }
    await page.getByTestId('story-card').click();
    await expect(page.getByTestId('story-ledger')).toBeVisible();
    await page.waitForTimeout(900);
    await shot(page, info, `${outcome}-${width}x${height}${mode ? `-${mode}` : ''}-ledger`);
    // the sheet's body scrolls inside the sheet; the ledger's own rows never stick out sideways
    const over = await page.getByTestId('story-ledger').evaluate((el) => {
      const body = el.querySelector<HTMLElement>('.ui-sheet__body')!;
      return body.scrollWidth - body.clientWidth;
    });
    expect(over).toBeLessThanOrEqual(1);
  });
}

test('with the switch off the Result keeps its stats rows and shows no ledger', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await playTo(page, 'win', false);
  await expect(page.getByTestId('story-card')).toHaveCount(0);
  await expect(page.getByTestId('recap-time')).toBeVisible();
  await expect(page.getByTestId('recap-trained')).toBeVisible();
});

// R7 review finding 10 (live, not behind the switch): the wallet chip that drops in while the Amber lands rides the
// Rewards panel's top edge whole, with nothing cutting its box, and clear of the first reward row.
for (const [width, height] of [
  [844, 390],
  [844, 340],
  [667, 375],
  [1280, 720],
] as const) {
  test(`the wallet chip is whole and clear of the first reward at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./?dev=1&hold=1#screens/result-win/mid/fill');
    await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
    await page.getByTestId('result-actions').waitFor({ state: 'visible', timeout: 30_000 });
    const skip = page.getByTestId('result-skip');
    if (await skip.isVisible()) await skip.click({ timeout: 5_000 }).catch(() => undefined);
    const wallet = page.locator('.ui-collect__wallet');
    await wallet.waitFor({ state: 'attached', timeout: 10_000 });
    // probe the moment the chip has landed (R8 screens review, finding 4): wait for the chip to be in the wallet, bring its
    // own entrance animations to their end and measure at once, in the same task
    const r = await wallet.evaluate(async (we) => {
      const frame = () => new Promise<void>((res) => requestAnimationFrame(() => res()));
      let chip: Element | null = null;
      for (let i = 0; i < 600 && !chip; i++) {
        chip = we.querySelector('.ui-collect__chip');
        if (!chip) await frame();
      }
      // jumped to their end, not waited for: on a busy machine the chip had left again before the wait was over
      for (const a of chip?.getAnimations() ?? []) {
        try {
          a.finish();
        } catch {
          a.cancel();
        }
      }
      const w = we.getBoundingClientRect();
      const cut: string[] = [];
      for (let a = we.parentElement; a; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const b = a.getBoundingClientRect();
        if (w.top < b.top - 0.5 || w.bottom > b.bottom + 0.5 || w.left < b.left - 0.5 || w.right > b.right + 0.5) cut.push(a.className || a.tagName);
      }
      const row = document.querySelector('.result__list > *')?.getBoundingClientRect();
      return { chip: chip !== null, cut, air: row ? row.top - w.bottom : null, top: w.top };
    });
    expect(r.chip, 'the chip was there to measure').toBe(true);
    expect(r.cut).toEqual([]);
    expect(r.top).toBeGreaterThanOrEqual(0);
    expect(r.air).toBeGreaterThanOrEqual(4);
  });
}

// A War Path battle puts the level's badge above the recap, the shortest card there is: the short line lay over the ink
// and the chart ran out of the card at every phone size but the smallest (R10 screens review, finding 2), and under 340 px
// of height the action bar cut the card (R11 delta review). The four pages are a loss, a win, a win without a reason line
// and one with a long reason line and a long level name.
const NOTCH = { left: 47, right: 47, top: 0, bottom: 21 };
const UNDER_LEVEL = ['result-warPathLossStory', 'result-warPathStory', 'result-warPathShortStory', 'result-warPathCrumbleStory'];
for (const [width, height, notch] of [[568, 320], [667, 331], [740, 330], [640, 360], [667, 375], [844, 340], [844, 340, true], [800, 360], [844, 390], [932, 430], [1280, 720]] as const) {
  for (const variant of UNDER_LEVEL) {
    test(`${variant} at ${width}x${height}${notch ? ' with a notch' : ''}: the card's parts fit under the level and do not overlap`, async ({ page, browserName }) => {
      test.skip(notch === true && browserName !== 'chromium', 'the safe-area override is a DevTools command');
      await page.setViewportSize({ width, height });
      if (notch) await (await page.context().newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: NOTCH });
      await page.goto(`./?dev=1&hold=1#screens/${variant}/mid/fill`);
      await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
      const card = page.getByTestId('story-card');
      await expect(card).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('result-moment')).toHaveCount(0, { timeout: 10_000 });
      await page.waitForTimeout(1_200);
      const c = (await card.boundingBox())!;
      const recap = (await page.getByTestId('result-recap').boundingBox())!;
      expect(inside(c, recap), 'the card stays inside the recap box').toBe(true);
      // a box scrolled out of its column still has its size, so the column's edge is measured too
      const column = (await page.locator('.result__left').boundingBox())!;
      expect(recap.y + recap.height, 'the whole recap shows in its column, above the action bar').toBeLessThanOrEqual(column.y + column.height + 1);
      const box = async (sel: string): Promise<Box | null> => {
        const el = card.locator(sel);
        return (await el.count()) > 0 && (await el.first().isVisible()) ? el.first().boundingBox() : null;
      };
      const parts: [string, Box | null][] = [
        ['headline', await box('.story-card__title')],
        ['chart', await box('.ledger-chart__field')],
        ['short line', await box('.story-card__note')],
        ['open mark', await box('.story-card__more')],
      ];
      const shown = parts.filter((x): x is [string, Box] => x[1] !== null);
      expect(shown.map(([n]) => n)).toEqual(expect.arrayContaining(['headline', 'chart', 'open mark']));
      for (const [name, b] of shown) expect(inside(b, c), `${name} inside the card`).toBe(true);
      for (const [i, [an, a]] of shown.entries()) {
        for (const [bn, b] of shown.slice(i + 1)) {
          const clear = apart(a, b) || a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5;
          expect(clear, `${an} and ${bn} do not overlap`).toBe(true);
        }
      }
      expect(shown.find(([n]) => n === 'chart')![1].height).toBeGreaterThanOrEqual(26);
      // the coin and every pennant lie inside the card, and no pennant on their base's cap
      const cap = (await card.locator('.ledger-base--foe').boundingBox())!;
      for (const sel of ['.ledger-coin', '.ledger-pennant']) {
        for (const b of await card.locator(`${sel}:visible`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as Box))) {
          expect(inside(b, c), `${sel} inside the card`).toBe(true);
          if (sel === '.ledger-pennant') expect(b.x + b.width, 'the pennant ends before their base').toBeLessThanOrEqual(cap.x + 4);
        }
      }
    });
  }
}
