/**
 * The announcer (P7, docs/requests/p7-announcer-hooks.md; AUDIO-ANNOUNCER), on for every player since 2027-01-01. A
 * battle's "3-2-1 Fight!" says each number as it appears, in the owner's voice B, and its result says "Victory!"
 * or "Defeat."; the very first tutorial battle is the narrator's alone; and with Settings › Voices off, neither voice is
 * fetched or heard.
 *
 * The page is instrumented before it loads: every fetched voice file (the announcer's and the narrator's) tags its
 * bytes, the decoded buffer keeps the tag, and each buffer source that starts notes its line, the time and the countdown
 * number on screen. A key press stands in for the player's first tap (it unlocks audio), and Chromium runs with the
 * autoplay policy that needs no gesture, so the context starts at once.
 */
import { expect, test, type Page } from '@playwright/test';
import { fastForward, pastOnboarding, watchPage } from './helpers';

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

/** The tests of the lines time each word against the frame that shows its number (120 ms, a 700 ms grid). */
const TIMED = "times words to the frame; CI's WebKit draws in software and has no autoplay policy flag (the voices-off test runs there)";

interface Said {
  line: string;
  at: number;
  count: string | null;
  /** The context time the source was started for (`start(when)`), and the context time then. */
  when: number;
  now: number;
}

/** Notes the voices' lines as they start (the narrator's as `narrator:<key>`), and the countdown's numbers as they appear. */
async function instrument(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __said: Said[];
      __fetched: string[];
      __counts: { count: string; at: number }[];
      __decodes: { line: string; at: number }[];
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
    w.__decodes = [];
    const tags = new WeakMap<object, string>();
    // the announcer's files by line, the narrator's by key, and the result stingers' files (`stinger:victory`), to time the line against them
    const lineOf = (url: string): string | null => {
      const m = /announce_([a-z]+)\.|stinger\.(victory|defeat)[.\w]*\.(?:ogg|m4a)|audio\/voice\/(.+)\.[0-9a-f]{8}\.(?:ogg|m4a)/.exec(url);
      return m ? (m[1] ?? (m[2] ? `stinger:${m[2]}` : `narrator:${m[3]}`)) : null;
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
      if (line) w.__decodes.push({ line, at: performance.now() });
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
/** The voice files the page has fetched: the announcer's lines by name, the narrator's as `narrator:<key>`. */
const fetched = (page: Page) => page.evaluate(() => (window as unknown as { __fetched: string[] }).__fetched);

/** The countdown that just ended said its four words, each once, in order and with its own number (the narrator aside). */
async function expectCountdownSaid(page: Page): Promise<void> {
  const lines = (await said(page)).filter((l) => !l.line.includes(':'));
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
}

test.describe('the announcer (P7)', () => {
  test('a Quick Battle says "Three!", "Two!", "One!", "Fight!" on their numbers', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', TIMED);
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 844, height: 390 });
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?dev=1&game=1&quick=short');
    // the first key press unlocks audio (B11 step 5), as a player's first tap does; Shift moves nothing in the game
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    await expect(page.getByTestId('countdown')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('countdown')).toHaveCount(0, { timeout: 10_000 });
    await expect(page.getByTestId('hud-clock')).toBeVisible();
    await expectCountdownSaid(page);
    expect(problems.errors).toEqual([]);
  });

  test('the first battle after a page load, from Home\'s Battle button, says "Three!" too', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', TIMED);
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 844, height: 390 });
    const problems = watchPage(page);
    await instrument(page);
    await pastOnboarding(page);
    await expect(page.getByTestId('play')).toBeVisible({ timeout: 30_000 });
    // the page a returning player opens. VS has the art in, so the countdown follows the battle's start at once: the
    // lines must have loaded while VS was up (`?quick=short` waits for its art first, which hides a late load)
    await page.goto('./');
    await expect(page.getByTestId('play')).toBeVisible({ timeout: 30_000 });
    await page.getByTestId('play').click();
    await expect(page.getByTestId('countdown')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('countdown')).toHaveCount(0, { timeout: 15_000 });
    await expectCountdownSaid(page);
    expect(problems.errors).toEqual([]);
  });

  test('the result says "Victory!" or "Defeat." on its stinger\'s first note, once (a first win is the narrator\'s)', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', TIMED);
    test.setTimeout(240_000);
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?dev=1&autopilot=1&quick=short');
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
    // on a slow machine the Result is up a beat before the stinger plays (the collapse's last beat), and a line that
    // should not come would come with it: look only once the stinger has had its time
    if (outcome !== 'draw') await expect.poll(async () => (await said(page)).some((l) => l.line.startsWith('stinger:')), { timeout: 30_000 }).toBe(true);
    await page.waitForTimeout(600);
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
      expect(lead).toBeGreaterThanOrEqual(-5);
      if (lead > 5) {
        // a busy machine: the file was still being decoded when the line had waited its time (RESULT_LINE_WAIT_MS, 400)
        const decode = await page.evaluate((name) => (window as unknown as { __decodes: { line: string; at: number }[] }).__decodes.filter((d) => d.line === name).at(-1)?.at ?? null, `stinger:${line.line}`);
        expect(decode, 'the stinger was decoded').not.toBeNull();
        expect(line.at - (decode ?? 0), 'the line waited for a late stinger').toBeGreaterThanOrEqual(300);
      }
      expect(line.when).toBeGreaterThanOrEqual(line.now - 0.001);
    }
    test.info().annotations.push({ type: 'outcome', description: `${outcome}${firstWinAhead ? ' (first win ahead)' : ''}` });
    expect(problems.errors).toEqual([]);
  });

  test('the very first tutorial battle is the narrator\'s: the announcer fetches and says nothing', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', TIMED);
    test.setTimeout(90_000);
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?dev=1&game=1');
    await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
    await page.keyboard.press('Shift');
    await page.evaluate(() => (window as unknown as { __agebornDev: { controller: { startOnboardingMatch(): void } } }).__agebornDev.controller.startOnboardingMatch());
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await expect.poll(async () => (await said(page)).filter((l) => l.line.startsWith('narrator:')).map((l) => l.line), { timeout: 45_000 }).toContain('narrator:tutorial.m1.sendBonker');
    const announced = (lines: string[]) => lines.filter((l) => !l.includes(':'));
    expect(announced((await said(page)).map((l) => l.line))).toEqual([]);
    expect(announced(await fetched(page))).toEqual([]);
    expect(problems.errors).toEqual([]);
  });

  test('Settings › Voices off, from Pause: no voice is fetched or said in the next battle, either', async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await instrument(page);
    await page.goto('./?quick=short');
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    await page.getByTestId('hud-pause').click();
    await page.getByTestId('pause-settings').click();
    const toggle = page.getByTestId('set-narrator');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('vol-voice')).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByTestId('vol-voice')).toHaveCount(0);
    const before = (await said(page)).length;
    await page.getByTestId('back').click();
    await page.getByTestId('pause-resume').click();
    await expect(page.getByTestId('pause')).toHaveCount(0);
    await page.waitForTimeout(1_000);
    expect((await said(page)).length).toBe(before);
    // the save keeps it: the next battle, countdown and all, is silent from its start
    await page.reload();
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Shift');
    await expect(page.getByTestId('countdown')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('countdown')).toHaveCount(0, { timeout: 10_000 });
    expect(await said(page)).toEqual([]);
    expect(await fetched(page)).toEqual([]);
    expect(problems.errors).toEqual([]);
  });
});
