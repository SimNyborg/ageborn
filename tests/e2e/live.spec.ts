/**
 * Live (online) matches (owner request 2026-10-13, queue item 34; DESIGN A2.12, A6.3, A7.1): the Ranked
 * battle has no pause and no speed cycle (a menu that never pauses, a tempo proposal the opponent accepts
 * or declines, their proposals as a card with Y / N), a hidden tab does not pause it and missed time is
 * caught up, both players' quick chat and the mute work, and the offline HUD keeps pause and speed. The
 * simulated opponent's answers are forced through the dev hook (`battle.live.dev`), since its own come
 * after a random human delay. The profile is moved past onboarding into Arena 3 (as modes.spec.ts).
 * Review O fixes (2026-10-18): Reduce motion keeps the countdowns, tags and the away notice (B1); their card
 * closes an open menu or wheel (S2); Settings over a live match shows the running match, rests the HUD keys
 * and holds Import and Reset (decision 4). Built for CI's slow software-GL machines, where one Playwright click can
 * take seconds (release, 2026-10-18): transient tags and bubbles (1.8-2.4 s) are caught in the page as they render
 * (`watchFor`, started before the action), their card's buttons get one mouse input once the card is awake
 * (`clickCard`), and no check races their proposal's 8 s window (a card that ran out makes way for a fresh one).
 * Your own proposals go through `proposeFromMenu` (2026-11-02): one mouse input per tap, and a proposal refused while
 * the match catches up (a slow frame starts one; the refusal has no tag) is tried again once the catch-up is over.
 * CI-FIX (2026-12-23), after a red run a day on CI's software-GL machines, where a single frame can take 6-10 s:
 * `watchFor` is a MutationObserver in the page (a frame-by-frame poll could miss a tag added and taken off between two
 * frames); every tap waits for a steady battle (`steady`: no catch-up, no "Catching up" cue, which takes taps meant for
 * the HUD under it) and is made again when it showed nothing (`tapUntilSeen`, `clickCard`); a proposal that went out is
 * never made twice; the cases whose checks would race the 8 s window or the 15 s cooldown lengthen them for their
 * match (`dev.tempoRules`), while the default 8 s ring and bar are still checked under Reduce motion; and the hidden-tab
 * case waits for the frame that owes the time before it waits for the catch-up to end. The game side of the same runs
 * (`session.ts`): a slow frame's own excess is now caught up within that frame, so a slow device is no longer left
 * catching up between frames (input held, the opponent frozen, the cue over the HUD).
 */
import { expect, test, type Page } from '@playwright/test';
import { watchPage } from './helpers';

type Dev = {
  controller: {
    save: { value: Record<string, unknown> & { tutorial: object; trophies: object; flags: object; warPath: object } };
    setSave(s: unknown, o?: unknown): void;
    showTitle(): void;
    route: { peek(): { id: string; battle?: Battle } };
  };
};
type Battle = {
  session: { status: { peek(): string }; currentSpeed: number; catchingUp: boolean; sim: { state: { tick: number } } };
  live: null | { dev: { answers(f: unknown): void; propose(s: number): void; say(m: unknown): void; away(ms: number): void } };
};

async function veteranHome(page: Page, o: { reduceMotion?: boolean } = {}): Promise<void> {
  await page.goto('./?dev=1&game=1');
  await page.waitForFunction(() => !!(window as unknown as { __agebornDev?: unknown }).__agebornDev, null, { timeout: 60_000 });
  await page.evaluate((reduce) => {
    const c = (window as unknown as { __agebornDev: Dev }).__agebornDev.controller;
    const s = c.save.value;
    c.setSave(
      {
        ...s,
        ...(reduce ? { settings: { ...(s['settings'] as object), reduceMotion: true } } : {}),
        warPath: { ...s.warPath, legacy: true },
        matchesPlayed: 30,
        arenaIndex: 2,
        tutorial: { ...s.tutorial, step: 4 },
        trophies: { ...s.trophies, current: 450, best: 450 },
        flags: { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true, 'ui-seen.decks': true },
      },
      { immediate: true },
    );
    c.showTitle();
  }, o.reduceMotion === true);
  await expect(page.getByTestId('play')).toBeVisible({ timeout: 20_000 });
}

type Caught = { animationName: string; animationDuration: string };
/** A watch armed in the page; `seen` waits up to `timeout` from its call (default 20 s) for what it caught. */
type Watch = { seen(timeout?: number): Promise<Caught> };

let watches = 0;

/**
 * Arms a watch in the page for the first moment every selector matches at once and keeps the first one's animation
 * then. A MutationObserver sees each change of the page as it is made, so a transient tag, bubble or card (1.8-2.4 s)
 * is caught whatever the frames and round trips around it cost (CI-FIX, 2026-12-23: the watch polled once a frame
 * before, and on CI's software-GL WebKit, with frames of up to 6-10 s, the frame that added "2x agreed" and the one
 * that took it off could both run before the poll). Arm it before the action that shows the element; it checks at
 * once too.
 */
async function watchFor(page: Page, sels: string[]): Promise<Watch> {
  const key = `w${(watches += 1)}`;
  await page.evaluate(
    ([k, list]) => {
      const w = window as unknown as { __caught?: Record<string, { animationName: string; animationDuration: string } | null> };
      const store = (w.__caught ??= {});
      store[k] = null;
      const check = (): boolean => {
        const els = list.map((s) => document.querySelector(s));
        if (els.some((e) => e === null)) return false;
        const cs = getComputedStyle(els[0]!);
        store[k] = { animationName: cs.animationName, animationDuration: cs.animationDuration };
        return true;
      };
      if (check()) return;
      const mo = new MutationObserver(() => {
        if (check()) mo.disconnect();
      });
      mo.observe(document, { subtree: true, childList: true, attributes: true });
    },
    [key, sels] as const,
  );
  // the page keeps what it caught, so the wait starts only when asked: a slow action between never eats into it
  const seen = (timeout = 20_000): Promise<Caught> =>
    page
      .waitForFunction((k) => (window as unknown as { __caught?: Record<string, Caught | null> }).__caught?.[k] ?? false, key, { timeout, polling: 100 })
      .then((h) => h.jsonValue() as Promise<Caught>);
  return { seen };
}

/** Runs `action` with a watch for `sels` already armed, and returns what it caught. */
async function caught(page: Page, sels: string[], action: () => Promise<unknown>, timeout?: number): Promise<Caught> {
  const w = await watchFor(page, sels);
  await action();
  return w.seen(timeout);
}

/**
 * Waits until the battle is not catching up and no "Catching up" cue covers the HUD: the cue takes every tap meant for
 * the HUD under it (input is held while the battle catches up), and a tempo tap or pick during a catch-up is refused
 * without a tag (review O nit 2).
 */
async function steady(page: Page): Promise<void> {
  await expect
    .poll(() => onBattle<boolean>(page, 'return !b.session.catchingUp && document.querySelector(\'[data-testid="hud-catchup"]:not(.is-leaving)\') === null'), { timeout: 60_000 })
    .toBe(true);
}

/**
 * One mouse input at the middle of `testid`'s box. Playwright's click and its actionability waits can take seconds
 * over a running software-GL battle (CI), past a tag's life or the cooldown a check needs to land in.
 */
async function tapAt(page: Page, testid: string): Promise<void> {
  const box = await page.getByTestId(testid).boundingBox();
  if (box === null) throw new Error(`${testid} has no box to tap`);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/**
 * Taps `testid` once the battle is steady and returns what `sels` caught; a tap that showed nothing within 8 s (a cue
 * that came up between the check and the tap took it) is made again, up to four times.
 */
async function tapUntilSeen(page: Page, testid: string | (() => Promise<void>), sels: string[]): Promise<Caught> {
  const tap = typeof testid === 'string' ? () => tapAt(page, testid) : testid;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await steady(page);
    const w = await watchFor(page, sels);
    await tap();
    const got = await w.seen(8000).then(
      (c) => c,
      () => null,
    );
    if (got) return got;
  }
  throw new Error(`four taps on ${typeof testid === 'string' ? testid : 'the speed row'} showed no ${sels.join(' + ')}`);
}

/**
 * Opens the three speeds as a player does since item 61: the live menu, then its "Ask for speed" row (the top band
 * has no speed button any more; F opens them too).
 */
async function openSpeeds(page: Page): Promise<void> {
  if ((await page.getByTestId('hud-live-menu-drop').count()) === 0) await tapAt(page, 'hud-live-menu');
  const shown = await page
    .getByTestId('hud-live-speed')
    .waitFor({ state: 'visible', timeout: 10_000 })
    .then(() => true, () => false);
  if (shown) await tapAt(page, 'hud-live-speed');
}

/**
 * Proposes `speed` from the tempo menu as a player does (a tap opens the menu, a tap picks), with `sels` watched from
 * before the pick, and returns what they caught. While a live match catches up, the tempo button and a pick are
 * refused without a tag (review O nit 2) and the cue takes taps: so each try waits for a steady battle, and a proposal
 * that did not go out (none of yours open or newly ended since the first try) is tried again. A proposal that went out
 * although its check timed out (a slow page) is never made twice: the next try finds it first.
 */
async function proposeFromMenu(page: Page, speed: number, sels: string[]): Promise<Caught> {
  const lastKey = 'const t = b.live.tempo.peek(); return t.last ? t.last.by + t.last.id : "";';
  const wentOut = 'const t = b.live.tempo.peek(); return (t.pending !== null && t.pending.by === "me") || (t.last !== null && t.last.by === "me" && t.last.by + t.last.id !== a);';
  const before = await onBattle<string>(page, lastKey);
  let picked: Watch | null = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    if (picked && (await onBattle<boolean>(page, wentOut, before))) return picked.seen();
    await steady(page);
    if ((await page.getByTestId('hud-tempo-menu').count()) === 0) await openSpeeds(page);
    const open = await page
      .getByTestId('hud-tempo-menu')
      .waitFor({ state: 'visible', timeout: 10_000 })
      .then(() => true, () => false);
    if (!open) continue;
    picked = await watchFor(page, sels);
    await tapAt(page, `hud-tempo-${speed}`);
    const went = await expect
      .poll(() => onBattle<boolean>(page, wentOut, before), { timeout: 10_000 })
      .toBe(true)
      .then(() => true, () => false);
    if (went) return picked.seen();
  }
  if (picked && (await onBattle<boolean>(page, wentOut, before))) return picked.seen();
  throw new Error(`a ${speed}x proposal did not go out in five tries`);
}

/** The open or last proposal of theirs: 'open', or how it ended ('accepted', 'declined', 'timeout'), or 'none'. */
function theirs(page: Page): Promise<string> {
  return onBattle<string>(page, 'const t = b.live.tempo.peek(); if (t.pending) return t.pending.by === "foe" ? "open" : "mine"; return t.last && t.last.by === "foe" ? t.last.result : "none";');
}

/**
 * Clicks their card's Accept or Decline where it stands, once its buttons are awake (400 ms after it lands, when
 * its entrance is over and its box final) and the battle is steady (a cue would take the click), with one mouse
 * input: Playwright's click and its actionability waits can take seconds over a running software-GL battle (CI) and
 * outlast the card's window, after which a waiting click retries on every later card. A click that did not answer it
 * is made again; a card that runs out first makes way for a fresh one (four tries in all); the caller checks how it
 * ended.
 */
async function clickCard(page: Page, which: 'accept' | 'decline', speed: number): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    if ((await theirs(page)) !== 'open') await caught(page, [`[data-testid="hud-tempo-prompt"][data-speed="${speed}"]`], () => onBattle(page, `b.live.dev.propose(${speed})`));
    await steady(page);
    const awake = await page
      .locator('[data-testid="hud-tempo-prompt"]:not(.is-arming)')
      .waitFor({ state: 'visible', timeout: 8000 })
      .then(() => true, () => false);
    const box = awake ? await page.getByTestId(`hud-tempo-${which}`).boundingBox() : null;
    if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const answered = await expect
      .poll(() => theirs(page), { timeout: 12_000 })
      .not.toBe('open')
      .then(() => true, () => false);
    if (answered && (await theirs(page)) !== 'timeout') return;
  }
}

/** Runs `fn(battle, arg)` on the battle on screen in the page. */
function onBattle<T>(page: Page, fn: string, arg?: unknown): Promise<T> {
  return page.evaluate(
    ([f, a]) => {
      const b = (window as unknown as { __agebornDev: Dev }).__agebornDev.controller.route.peek().battle;
      return new Function('b', 'a', f as string)(b, a) as T;
    },
    [fn, arg] as const,
  );
}

/**
 * Home's Battle (Ranked): the search finds a player, VS, then the battle runs. The specs make every proposal of
 * the opponent's themselves (`dev.propose`): one of its own (from 0:25 of game time, which a slow machine reaches
 * mid-test) would close an open menu or block a proposal of yours in the middle of a check.
 */
async function rankedBattle(page: Page): Promise<void> {
  await page.getByTestId('play').click();
  await expect(page.getByTestId('battle')).toBeVisible({ timeout: 60_000 });
  await expect.poll(() => onBattle<string>(page, 'return b ? b.session.status.peek() : "none"'), { timeout: 60_000 }).toBe('running');
  await onBattle(page, 'b.live && b.live.dev.ownProposals(false)');
  await startPace(page);
}

/**
 * Pace record (2026-11-01; kept 2026-11-02): CI's software-GL machines run these battles at a few frames a second. A
 * page sampler records every frame's interval and the sim's tick; `pace` logs the frames and the tick rate since the
 * last call, so a missed wait's log shows how fast the battle ran in that browser.
 */
async function startPace(page: Page): Promise<void> {
  await page.evaluate(() => {
    type W = { __pace?: { t: number[]; ticks: number[] }; __agebornDev: Dev };
    const w = window as unknown as W;
    if (w.__pace) return;
    const pace = { t: [] as number[], ticks: [] as number[] };
    w.__pace = pace;
    const loop = (t: number): void => {
      pace.t.push(t);
      let tick = -1;
      try {
        tick = w.__agebornDev.controller.route.peek().battle?.session.sim.state.tick ?? -1;
      } catch {
        // no battle on screen
      }
      pace.ticks.push(tick);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
}

async function pace(page: Page, label: string): Promise<void> {
  const p = await page
    .evaluate(() => {
      const w = window as unknown as { __pace?: { t: number[]; ticks: number[] } };
      if (!w.__pace) return null;
      const { t, ticks } = w.__pace;
      const out = { t: t.slice(), ticks: ticks.slice() };
      w.__pace.t = t.slice(-1);
      w.__pace.ticks = ticks.slice(-1);
      return out;
    })
    .catch(() => null);
  if (!p || p.t.length < 2) {
    console.log(`[pace] ${test.info().project.name} ${label}: no frames`);
    return;
  }
  const dt = p.t.slice(1).map((v, i) => v - (p.t[i] as number)).sort((a, b) => a - b);
  const q = (f: number): number => Math.round(dt[Math.min(dt.length - 1, Math.floor(dt.length * f))] as number);
  const secs = ((p.t.at(-1) as number) - (p.t[0] as number)) / 1000;
  const ticks = (p.ticks.at(-1) as number) - (p.ticks[0] as number);
  console.log(`[pace] ${test.info().project.name} ${label}: ${dt.length} frames in ${secs.toFixed(1)} s, frame ms p50 ${q(0.5)} p95 ${q(0.95)} max ${q(1)}; ${(ticks / Math.max(secs, 0.001)).toFixed(1)} ticks/s (tick ${p.ticks.at(-1)})`);
}

test.afterEach(async ({ page }, info) => {
  await pace(page, `${info.title.slice(0, 48)} (end, ${info.status})`);
});

/**
 * Each case's budget. Its set-up alone may wait 60 s for the page's dev hook, 20 s for Home, 60 s for the battle and
 * 60 s for its clock, on a CI machine whose other worker plays DPR-2 wars meanwhile; 180 s ran out once while the
 * battle had still not shown (Chromium, 2026-12-22; its retry took 39 s in all).
 */
const LIVE_TEST_MS = 300_000;

/** Two frames and a task in the page: what a screen just drawn set up after paint (its effects) has run. */
function afterPaint(page: Page): Promise<unknown> {
  return page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 0)))));
}

test.describe('live matches (queue item 34)', () => {
  test('Ranked: no pause, a menu that never pauses, and a speed proposal the opponent accepts', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await rankedBattle(page);
    expect(await onBattle<boolean>(page, 'return b.live !== null')).toBe(true);
    await expect(page.getByTestId('hud-pause')).toHaveCount(0);
    await expect(page.getByTestId('hud-live-menu')).toBeVisible();
    // item 61: no speed button in a live match; the speed tag by the clock shows only when it is not 1x
    await expect(page.getByTestId('hud-tempo')).toHaveCount(0);
    await expect(page.getByTestId('hud-speed')).toHaveCount(0);
    await expect(page.getByTestId('hud-speed-tag')).toHaveCount(0);

    // P opens the menu; nothing pauses
    await page.keyboard.press('p');
    await expect(page.getByTestId('hud-live-menu-drop')).toBeVisible();
    await expect(page.getByTestId('pause')).toHaveCount(0);
    expect(await onBattle<string>(page, 'return b.session.status.peek()')).toBe('running');
    // three rows: Ask for speed (with the speed now), Settings, Retreat; the mute lives in the emote wheel
    await expect(page.locator('[data-testid="hud-live-menu-drop"] [role="menuitem"]')).toHaveCount(3);
    await expect(page.getByTestId('hud-live-speed-now')).toHaveText('1x');
    await expect(page.getByTestId('hud-live-mute')).toHaveCount(0);
    // Escape closes it (its dismiss listens from the frame after it shows)
    await afterPaint(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('hud-live-menu-drop')).toHaveCount(0);

    // propose 2x: it waits for the opponent (the "2x?" ring and "Waiting for <name>"), who says yes after 6 s, inside
    // the window; then "2x agreed" shows for 2.4 s. Both are caught in the page as they render. On CI's slow machines a
    // single frame can take 6-10 s, which ran past the 8 s window between the answer falling due and the frame that
    // delivers it, and a round trip as long, so the steps before the tap below outlasted the 15 s cooldown: this match
    // gets a 5-minute window and a 10-minute cooldown, longer than the case itself (a dev hook; the default 8 s ring and
    // bar are checked under Reduce motion below).
    await pace(page, 'accept test, before the proposal');
    await onBattle(page, 'b.live.dev.tempoRules({ windowMs: 300000, cooldownMs: 600000 })');
    await onBattle(page, 'b.live.dev.answers({ answer: "accept", delayMs: 6000 })');
    const agreed = await watchFor(page, ['[data-testid="hud-tempo-tag"][data-tone="good"]']);
    await proposeFromMenu(page, 2, ['[data-testid="hud-tempo-tag"][data-tone="wait"]']);
    await agreed.seen(90_000);

    // the next proposal waits its cooldown: a tap says so (its tag shows 1.8 s) and changes nothing
    expect(await onBattle<number>(page, 'return b.live.tempo.peek().readyAt - b.live.now()')).toBeGreaterThan(LIVE_TEST_MS);
    await tapUntilSeen(page, () => openSpeeds(page), ['[data-testid="hud-tempo-tag"][data-tone="deny"]']);
    await expect(page.getByTestId('hud-tempo-menu')).toHaveCount(0);
    // the agreed speed shows as a tag by the clock, not a button
    await expect(page.getByTestId('hud-speed-tag')).toHaveAttribute('data-speed', '2');
    expect(await page.getByTestId('hud-speed-tag').evaluate((el) => el.tagName)).toBe('SPAN');
    expect(await onBattle<number>(page, 'return b.session.currentSpeed')).toBe(2);
    expect(problems.errors).toEqual([]);
  });

  test('Ranked: a declined proposal keeps the speed; the opponent proposes and you answer (button, Y)', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await rankedBattle(page);
    await pace(page, 'decline test, before the proposal');
    // a 5-minute window for both sides' proposals in this match (a dev hook): no check below races it on a slow machine
    // (their card's 8 s window is checked under Reduce motion)
    await onBattle(page, 'b.live.dev.tempoRules({ windowMs: 300000 })');
    await onBattle(page, 'b.live.dev.answers({ answer: "decline", delayMs: 3000 })');
    // "<name> said no" shows for 2.4 s: caught in the page as it renders
    const said = await watchFor(page, ['[data-testid="hud-tempo-tag"][data-tone="bad"]']);
    await proposeFromMenu(page, 1.5, ['[data-testid="hud-tempo-tag"][data-tone="wait"]']);
    await said.seen(90_000);
    await pace(page, 'decline test, after "said no"');
    await expect(page.getByTestId('hud-speed-tag')).toHaveCount(0);

    // their proposal: a card with Accept and Decline (its buttons wake 400 ms after it lands); Decline keeps the speed
    const card = page.getByTestId('hud-tempo-prompt');
    await caught(page, ['[data-testid="hud-tempo-prompt"][data-speed="2"]'], () => onBattle(page, 'b.live.dev.propose(2)'));
    await clickCard(page, 'decline', 2);
    await expect(card).toHaveCount(0);
    expect(await theirs(page)).toBe('declined');
    await expect(page.getByTestId('hud-speed-tag')).toHaveCount(0);

    // again, answered with Y (keys answer at once)
    await caught(page, ['[data-testid="hud-tempo-prompt"][data-speed="1.5"]'], () => onBattle(page, 'b.live.dev.propose(1.5)'));
    await page.keyboard.press('y');
    await expect(page.getByTestId('hud-speed-tag')).toHaveAttribute('data-speed', '1.5');
    expect(problems.errors).toEqual([]);
  });

  test('Ranked: a hidden tab does not pause it, and missed time is caught up', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await rankedBattle(page);
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(300);
    expect(await onBattle<string>(page, 'return b.session.status.peek()')).toBe('running');
    await expect(page.getByTestId('pause')).toHaveCount(0);
    // back after 8 s on the wall clock (the real visibility path; a headless page keeps its frames, so the jump is
    // made on Date.now): the battle runs those 160 ticks in a few frames, without drawing each one
    const before = await onBattle<number>(page, 'return b.session.sim.state.tick');
    await page.evaluate(() => {
      const real = Date.now;
      Date.now = () => real() + 8000;
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
      document.dispatchEvent(new Event('visibilitychange'));
      Date.now = real;
    });
    // the return is owed in the battle's next frame: until that has run, "not catching up" holds at once and would
    // pass the wait below before the catch-up began (CI-FIX, 2026-12-23: Chromium read tick 166 of the 303 due)
    await afterPaint(page);
    await expect.poll(() => onBattle<boolean>(page, 'return b.session.catchingUp'), { timeout: 60_000 }).toBe(false);
    expect(await onBattle<number>(page, 'return b.session.sim.state.tick')).toBeGreaterThanOrEqual(before + 160);
    // the dev hook owes time the same way
    const mid = await onBattle<number>(page, 'return b.session.sim.state.tick');
    await onBattle(page, 'b.live.dev.away(8000)');
    await expect.poll(() => onBattle<boolean>(page, 'return b.session.catchingUp'), { timeout: 60_000 }).toBe(false);
    expect(await onBattle<number>(page, 'return b.session.sim.state.tick')).toBeGreaterThanOrEqual(mid + 160);
    expect(await onBattle<string>(page, 'return b.session.status.peek()')).toBe('running');
    expect(problems.errors).toEqual([]);
  });

  test('Ranked: quick chat in the wheel, the opponent\'s chat, and the mute', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await rankedBattle(page);
    await page.getByTestId('hud-emote').click();
    await expect(page.getByTestId('hud-wheel-chat')).toBeVisible();
    // a line an equipped quote already says is left out ("Good luck!" next to "Good luck. May your walls stand.")
    await expect(page.getByTestId('hud-pick-quote.glhf')).toBeVisible();
    await expect(page.getByTestId('hud-chat-glhf')).toHaveCount(0);
    // the bubbles show for 2.2 s: caught in the page as they render
    // the wheel keeps at most 4 lines (item 61: equipped quotes first, then quick chat), so send the first chat line it has
    const chat = page.locator('[data-testid^="hud-chat-"]:not([data-testid="hud-chat-glhf"])').first();
    const line = ((await chat.getAttribute('data-testid')) ?? '').replace('hud-chat-', '');
    expect(line).not.toBe('');
    await caught(page, [`[data-testid="hud-bubble-me"][data-chat="${line}"]`], () => chat.click());
    await caught(page, ['[data-testid="hud-bubble-foe"][data-chat="wow"]'], () => onBattle(page, 'b.live.dev.say({ k: "chat", line: "wow" })'));
    // mute from the wheel (item 61: the only place; the live menu has none): their next line shows nothing
    await page.getByTestId('hud-live-menu').click();
    await expect(page.getByTestId('hud-live-mute')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.getByTestId('hud-emote').click();
    await page.getByTestId('hud-mute').click();
    await expect(page.getByTestId('hud-mute')).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(3200);
    await onBattle(page, 'b.live.dev.say({ k: "chat", line: "gg" })');
    await page.waitForTimeout(800);
    await expect(page.locator('[data-testid="hud-bubble-foe"][data-chat="gg"]')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });

  test('Reduce motion keeps the countdowns, the outcome tags and the away notice (review O B1)', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page, { reduceMotion: true });
    await rankedBattle(page);
    // my proposal, left unanswered: the waiting tag (with its seconds) stays readable over the whole 8 s
    await onBattle(page, 'b.live.dev.answers({ answer: "ignore" })');
    // no answer: the outcome tag fades in, holds and fades out over its 2.4 s (it used to end at opacity 0 at once);
    // caught in the page as it renders, 8 s on
    const noAnswer = await watchFor(page, ['[data-testid="hud-tempo-tag"][data-tone="dim"]']);
    await proposeFromMenu(page, 2, ['[data-testid="hud-tempo-tag"][data-tone="wait"]']);
    await page.waitForTimeout(1000);
    // read in one turn of the page with the proposal still open (a slow machine may spend the rest of its 8 s
    // between two round trips): the waiting tag is fully opaque
    const waiting = await onBattle<string>(
      page,
      'const t = b.live.tempo.peek(); if (!t.pending || t.pending.by !== "me") return "ended"; const el = document.querySelector(\'[data-testid="hud-tempo-tag"][data-tone="wait"]\'); return el ? getComputedStyle(el).opacity : "no tag";',
    );
    expect(['1', 'ended']).toContain(waiting);
    const dim = await noAnswer.seen(90_000);
    expect(dim.animationName).toBe('hud-moment-calm');
    expect(dim.animationDuration).toBe('2.4s');
    // their proposal: the card's bar drains over 8 s
    const bar = await caught(page, ['[data-testid="hud-tempo-prompt"] .hud-tp-bar'], () => onBattle(page, 'b.live.dev.propose(1.5)'));
    expect(bar.animationDuration).toBe('8s');
    await page.keyboard.press('n');
    await expect(page.getByTestId('hud-tempo-prompt')).toHaveCount(0);
    // away too long: the notice fades in and holds until the Result
    const away = await caught(page, ['[data-testid="hud-away"]'], () => onBattle(page, 'b.live.dev.away(130000)'));
    expect(away.animationName).toBe('hud-moment-calm');
    expect(away.animationDuration).toBe('2.4s');
    expect(problems.errors).toEqual([]);
  });

  test('their proposal closes an open menu or wheel instead of covering it (review O S2)', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await rankedBattle(page);
    await page.getByTestId('hud-live-menu').click();
    await expect(page.getByTestId('hud-live-menu-drop')).toBeVisible();
    await caught(page, ['[data-testid="hud-tempo-prompt"]'], () => onBattle(page, 'b.live.dev.propose(2)'));
    await expect(page.getByTestId('hud-live-menu-drop')).toHaveCount(0);
    // N declines it at once (the menu stays closed)
    await page.keyboard.press('n');
    await expect(page.getByTestId('hud-tempo-prompt')).toHaveCount(0);
    await expect(page.getByTestId('hud-live-menu-drop')).toHaveCount(0);
    await expect(page.getByTestId('hud-speed-tag')).toHaveCount(0);
    // the emote wheel too
    await page.getByTestId('hud-emote').click();
    await expect(page.getByTestId('hud-emote-picker')).toBeVisible();
    await caught(page, ['[data-testid="hud-tempo-prompt"]'], () => onBattle(page, 'b.live.dev.propose(1.5)'));
    await expect(page.getByTestId('hud-emote-picker')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });

  test('Settings over a live match: the battle runs on, a bar takes you back, HUD keys rest, Import waits (decision 4)', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await rankedBattle(page);
    // their card's window is 5 minutes in this match (a dev hook): the steps below, Settings open and closed again,
    // took longer than its 8 s on slow machines and raced it (the default window is checked under Reduce motion)
    await onBattle(page, 'b.live.dev.tempoRules({ windowMs: 300000 })');
    await page.getByTestId('hud-live-menu').click();
    await page.getByTestId('hud-live-settings').click();
    await expect(page.getByTestId('set-live-bar')).toBeVisible();
    await expect(page.getByTestId('import')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByTestId('reset')).toHaveAttribute('aria-disabled', 'true');
    const t1 = await onBattle<number>(page, 'return b.session.sim.state.tick');
    await expect.poll(() => onBattle<number>(page, 'return b.session.sim.state.tick')).toBeGreaterThan(t1 + 10);
    // their proposal meanwhile (its card waits under Settings): Y must not answer a card the player cannot see
    await onBattle(page, 'b.live.dev.propose(2)');
    await expect.poll(() => theirs(page)).toBe('open');
    await page.keyboard.press('y');
    await page.waitForTimeout(300);
    // never answered: still open, or (on a machine slow enough to spend its window here) run out unanswered
    expect(['open', 'timeout']).toContain(await theirs(page));
    expect(await onBattle<number>(page, 'return b.session.currentSpeed')).toBe(1);
    await page.getByTestId('set-live-back').click();
    await expect(page.getByTestId('set-live-bar')).toHaveCount(0);
    // back on the battle: their card shows while its window lasts, and the keys answer it again (a proposal that ran out
    // while Settings was open, or is about to, makes way for a fresh one, so the check never races the window)
    const left = await onBattle<number>(page, 'const t = b.live.tempo.peek(); return t.pending && t.pending.by === "foe" ? t.pending.until - b.live.now() : 0');
    if (left < 4000) {
      await expect.poll(() => theirs(page), { timeout: 15_000 }).toBe('timeout');
      await onBattle(page, 'b.live.dev.propose(2)');
    }
    await expect(page.getByTestId('hud-tempo-prompt')).toBeVisible();
    // the HUD's keys come back with the battle once Settings has closed; on CI's slow WebKit a first N could land
    // before they do (2026-11-03: the card stayed for its whole window), so N repeats while their card is still open
    // (N means nothing else to the HUD, and an answered card ignores it)
    await expect
      .poll(
        async () => {
          const t = await theirs(page);
          if (t === 'open') await page.keyboard.press('n');
          return t;
        },
        { timeout: 15_000, intervals: [400, 800, 800] },
      )
      .toBe('declined');
    await expect(page.getByTestId('hud-tempo-prompt')).toHaveCount(0);
    expect(await onBattle<number>(page, 'return b.session.currentSpeed')).toBe(1);
    expect(problems.errors).toEqual([]);
  });

  test('offline (Quick Battle, labelled AI): pause and the speed button as before', async ({ page }) => {
    test.setTimeout(LIVE_TEST_MS);
    const problems = watchPage(page);
    await veteranHome(page);
    await page.getByTestId('home-modes').click();
    await page.getByTestId('mode-quick').click();
    await page.getByTestId('play').click();
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 60_000 });
    await expect.poll(() => onBattle<string>(page, 'return b ? b.session.status.peek() : "none"'), { timeout: 60_000 }).toBe('running');
    expect(await onBattle<boolean>(page, 'return b.live === null')).toBe(true);
    await expect(page.getByTestId('hud-live-menu')).toHaveCount(0);
    await page.getByTestId('hud-speed').click();
    await expect(page.getByTestId('hud-speed')).toHaveAttribute('data-speed', '1.5');
    await page.getByTestId('hud-pause').click();
    await expect.poll(() => onBattle<string>(page, 'return b.session.status.peek()')).toBe('paused');
    expect(problems.errors).toEqual([]);
  });
});
