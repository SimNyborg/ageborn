/**
 * The announcer at the countdown (P7, docs/requests/p7-announcer-hooks.md; AUDIO-ANNOUNCER). With the dev switch on
 * (`?dev=1&announcer=1`) a Quick Battle's "3-2-1 Fight!" says each number as it appears, in the owner's voice B; without
 * it (the release switch `ANNOUNCER_LIVE` is off) no line is fetched or said.
 *
 * The page is instrumented before it loads: every fetched announcer file tags its bytes, the decoded buffer keeps the
 * tag, and each buffer source that starts notes its line, the time and the countdown number on screen. A key press
 * stands in for the player's first tap (it unlocks audio), and Chromium runs with the autoplay policy that needs no
 * gesture, so the context starts at once.
 */
import { expect, test, type Page } from '@playwright/test';
import { fastForward, watchPage } from './helpers';

// the project's launch options (playwright.config.ts) plus the autoplay policy; a file-level launchOptions replaces them
const chromiumPath = process.env['PW_CHROMIUM_PATH'];
test.use({
  launchOptions: {
    args: ['--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required'],
    ...(chromiumPath !== undefined && chromiumPath !== '' ? { executablePath: chromiumPath } : {}),
  },
});

interface Said {
  line: string;
  at: number;
  count: string | null;
}

/** Notes the announcer's lines as they start, and the countdown's numbers as they appear. */
async function instrument(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __said: Said[];
      __fetched: string[];
      __counts: { count: string; at: number }[];
    };
    interface Said {
      line: string;
      at: number;
      count: string | null;
    }
    w.__said = [];
    w.__fetched = [];
    w.__counts = [];
    const tags = new WeakMap<object, string>();
    const lineOf = (url: string): string | null => /announce_([a-z]+)\./.exec(url)?.[1] ?? null;
    const fetch0 = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const res = await fetch0(input, init);
      const line = lineOf(res.url || String(input));
      if (line) {
        w.__fetched.push(line);
        const ab = res.arrayBuffer.bind(res);
        res.arrayBuffer = async () => {
          const b = await ab();
          tags.set(b, line);
          return b;
        };
      }
      return res;
    };
    const decode0 = BaseAudioContext.prototype.decodeAudioData;
    BaseAudioContext.prototype.decodeAudioData = function (this: BaseAudioContext, data: ArrayBuffer, ...rest: unknown[]) {
      const line = tags.get(data);
      const p = (decode0 as (...a: unknown[]) => Promise<AudioBuffer>).call(this, data, ...rest);
      return line ? p.then((b) => (tags.set(b, line), b)) : p;
    } as typeof decode0;
    const start0 = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...a: unknown[]) {
      const line = this.buffer ? tags.get(this.buffer) : undefined;
      if (line) w.__said.push({ line, at: performance.now(), count: document.querySelector('[data-testid="countdown"]')?.getAttribute('data-count') ?? null });
      return (start0 as (...x: unknown[]) => void).apply(this, a);
    } as typeof start0;
    new MutationObserver(() => {
      const c = document.querySelector('[data-testid="countdown"]')?.getAttribute('data-count');
      const last = w.__counts.at(-1);
      if (c && c !== last?.count) w.__counts.push({ count: c, at: performance.now() });
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-count'] });
  });
}

const said = (page: Page) => page.evaluate(() => (window as unknown as { __said: Said[] }).__said);

test.describe('the announcer at the countdown (P7)', () => {
  test('with the switch on, says "Three!", "Two!", "One!", "Fight!" on their numbers', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 844, height: 390 });
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?dev=1&game=1&announcer=1&quick=short');
    // the first key press unlocks audio (B11 step 5), as a player's first tap does; Shift moves nothing in the game
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    await expect(page.getByTestId('countdown')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('countdown')).toHaveCount(0, { timeout: 10_000 });
    await expect(page.getByTestId('hud-clock')).toBeVisible();
    const lines = await said(page);
    const counts = await page.evaluate(() => (window as unknown as { __counts: { count: string; at: number }[] }).__counts);
    // every word once, in order
    expect(lines.map((l) => l.line)).toEqual(['three', 'two', 'one', 'fight']);
    // each word starts with its own number: the call is in the step that sets the number, and the screen shows it on
    // the next render, a frame or two later (the number's DOM is behind the call, never ahead of it by a step)
    const numberOf: Record<string, string> = { three: '3', two: '2', one: '1', fight: '0' };
    const gaps: number[] = [];
    for (const l of lines) {
      const shown = counts.find((c) => c.count === numberOf[l.line]);
      expect(shown, l.line).toBeDefined();
      const gap = (shown?.at ?? 0) - l.at;
      gaps.push(Math.round(gap));
      expect(gap, l.line).toBeGreaterThanOrEqual(-5);
      expect(gap, l.line).toBeLessThan(120);
    }
    // the words land on the countdown's 700 ms grid (COUNTDOWN_STEP_MS): no word waits for a load
    for (let i = 1; i < lines.length; i++) {
      const step = (lines[i]?.at ?? 0) - (lines[i - 1]?.at ?? 0);
      expect(step, `${lines[i - 1]?.line} to ${lines[i]?.line}`).toBeGreaterThan(550);
      expect(step, `${lines[i - 1]?.line} to ${lines[i]?.line}`).toBeLessThan(900);
    }
    test.info().annotations.push({ type: 'gaps (ms, number shown after the word started)', description: gaps.join(', ') });
    expect(problems.errors).toEqual([]);
  });

  test('with the switch on, the result says "Victory!" or "Defeat." with its stinger, once', async ({ page }) => {
    test.setTimeout(240_000);
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?dev=1&autopilot=1&announcer=1&quick=short');
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    // the dev fast-forward runs the autopilot's battle to its end (flows.spec.ts 6a)
    await expect
      .poll(
        async () => {
          await fastForward(page, 2_000);
          return page.getByTestId('result').isVisible();
        },
        { timeout: 180_000, intervals: [250] },
      )
      .toBe(true);
    const outcome = await page.getByTestId('result-title').getAttribute('data-outcome');
    const result = (await said(page)).map((l) => l.line).filter((l) => l === 'victory' || l === 'defeat');
    expect(result).toEqual(outcome === 'win' ? ['victory'] : outcome === 'loss' ? ['defeat'] : []);
    expect(problems.errors).toEqual([]);
  });

  test('with the switch off (the default), no line is fetched or said', async ({ page }) => {
    test.setTimeout(90_000);
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?quick=short');
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    await expect(page.getByTestId('countdown')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('countdown')).toHaveCount(0, { timeout: 10_000 });
    expect(await said(page)).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { __fetched: string[] }).__fetched)).toEqual([]);
    expect(problems.errors).toEqual([]);
  });
});
