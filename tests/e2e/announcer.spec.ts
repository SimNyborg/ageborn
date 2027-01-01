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

// Chromium gets the project's launch options (playwright.config.ts) plus the autoplay policy; a file-level launchOptions
// replaces them. Every other engine keeps its own: WebKit refuses to start on a Chromium flag (R7's CI run).
const chromiumPath = process.env['PW_CHROMIUM_PATH'];
test.use({
  launchOptions: [
    async ({ browserName }, use) => {
      await use(
        browserName === 'chromium'
          ? {
              args: ['--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required'],
              ...(chromiumPath !== undefined && chromiumPath !== '' ? { executablePath: chromiumPath } : {}),
            }
          : {},
      );
    },
    { scope: 'worker' },
  ],
});

/** The two switch-on tests time each word against the frame that shows its number (120 ms, a 700 ms grid). */
const TIMED = "times words to the frame; CI's WebKit draws in software and has no autoplay policy flag (the switch-off test runs there)";

interface Said {
  line: string;
  at: number;
  count: string | null;
  /** The context time the source was started for (`start(when)`), and the context time then. */
  when: number;
  now: number;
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
      when: number;
      now: number;
    }
    w.__said = [];
    w.__fetched = [];
    w.__counts = [];
    const tags = new WeakMap<object, string>();
    // the announcer's files by line, and the result stingers' files (`stinger:victory`), to time the line against them
    const lineOf = (url: string): string | null => {
      const m = /announce_([a-z]+)\.|stinger\.(victory|defeat)[.\w]*\.(?:ogg|m4a)/.exec(url);
      return m ? (m[1] ?? `stinger:${m[2]}`) : null;
    };
    const fetch0 = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const res = await fetch0(input, init);
      const line = lineOf(res.url || String(input));
      if (line) {
        if (!line.startsWith('stinger:')) w.__fetched.push(line);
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
      if (line) w.__said.push({ line, at: performance.now(), count: document.querySelector('[data-testid="countdown"]')?.getAttribute('data-count') ?? null, when: typeof a[0] === 'number' ? a[0] : 0, now: this.context.currentTime });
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
  test('with the switch on, says "Three!", "Two!", "One!", "Fight!" on their numbers', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', TIMED);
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
    const lines = (await said(page)).filter((l) => !l.line.startsWith('stinger:'));
    const counts = await page.evaluate(() => (window as unknown as { __counts: { count: string; at: number }[] }).__counts);
    // every word once, in order
    expect(lines.map((l) => l.line).filter((l) => !l.startsWith('stinger:'))).toEqual(['three', 'two', 'one', 'fight']);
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

  test('with the switch on, the result says "Victory!" or "Defeat." on its stinger\'s first note, once (a first win is the narrator\'s)', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', TIMED);
    test.setTimeout(240_000);
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?dev=1&autopilot=1&announcer=1&quick=short');
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    // a first win is the narrator's moment: the announcer stands down for it (review r1 ruling 8)
    const firstWinAhead = await page.evaluate(() => {
      const s = (window as unknown as { __agebornDev: { controller: { save: { peek(): { stats: { wins: number }; flags: Record<string, unknown>; settings: { narrator?: boolean } } | null } } } }).__agebornDev.controller.save.peek();
      return !!s && s.stats.wins === 0 && s.flags['narrator.firstVictory'] !== true && s.settings.narrator !== false;
    });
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
    const all = await said(page);
    const result = all.filter((l) => l.line === 'victory' || l.line === 'defeat');
    const expected = outcome === 'win' ? (firstWinAhead ? [] : ['victory']) : outcome === 'loss' ? ['defeat'] : [];
    expect(result.map((l) => l.line)).toEqual(expected);
    const line = result[0];
    if (line) {
      // scheduled for the stinger's own start (its file begins a beat after its cue), not ahead of it
      const stinger = all.find((l) => l.line === `stinger:${line.line}`);
      expect(stinger, 'the stinger played').toBeDefined();
      const lead = Math.round(((stinger?.when ?? 0) - line.when) * 1000);
      test.info().annotations.push({ type: 'line vs stinger start (ms, positive: line first)', description: String(lead) });
      expect(Math.abs(lead)).toBeLessThanOrEqual(5);
      expect(line.when).toBeGreaterThanOrEqual(line.now - 0.001);
    }
    test.info().annotations.push({ type: 'outcome', description: `${outcome}${firstWinAhead ? ' (first win ahead)' : ''}` });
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
