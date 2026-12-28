/**
 * Steps for the Card Album's age-jump specs, so a hang says where it happened (album-hang).
 *
 * Item 61 (P4) replaced the strip of age chips with one age picker ("Stone Age · 20/34 ▾") that opens a list of every
 * age. A jump is now two taps, the picker and the age in its list; the glide that follows (`albumJump`) is the same, so
 * the landing checks are unchanged. The picker names the age in view (`data-dex-in-view`), as the lit chip did.
 *
 * The e2e probe on 00a05d6e had one CI WebKit repeat of `album-jump-engines` (`no-scrollend`) wait out its 90 s budget
 * on a chip click. It died as "Target page, context or browser has been closed" with no call log, so nothing said
 * which age hung or what the page was doing, and it has not been reproduced since. Now each chip tap and each landing
 * wait runs as its own step named after the case and the age, a tap has its own timeout well inside the test's budget,
 * and a failure first reads what the page was doing (with its own deadline, since a stalled page may never answer)
 * and then throws an error that names the step, carries that state, and keeps Playwright's own error, call log
 * included, as its cause. The checks themselves are the specs' own, unchanged.
 *
 * Each step also has a timeout of its own, kept by the test runner rather than the browser. With tracing on (CI keeps
 * traces of failures), an action on a page whose main thread does not answer waits for the trace's snapshot, so its own
 * timeout never fires and it ends only with the test's budget, without a call log: in a scratch probe in Chromium, a
 * click on a page kept busy for 70 s did just that with tracing on, and failed at its 20 s timeout with a call log with
 * tracing off. There the step's timeout ends the test instead, and the page state reads "did not answer".
 */
import { test, type Page } from '@playwright/test';

/** An age tap (picker, then the age in its list) that has not completed by then fails with Playwright's call log (the album tests' budget is 90 s). */
export const CHIP_TAP_MS = 20_000;
/** A landing wait (a 5 s poll, a 5 s lit-chip check and a 1 s hold) fails as a step by then. */
export const LANDING_STEP_MS = 20_000;
/** The page-state read gives up after this long: a page whose main thread is stuck never answers. */
export const STATE_READ_MS = 4_000;

/** What {@link watchAlbum} records in the page. */
interface AlbumWatch {
  /** `performance.now()` of the last scroll event of the album's scroller and of the age list (-1: none yet). */
  albumScrollAt: number;
  stripScrollAt: number;
  /** The last few pointer events that reached an age in the picker's list, as `type age at ms`. */
  chipEvents: string[];
}

/**
 * Records, from before the app loads, when the album and the age list last scrolled and which pointer events reached
 * an age in the list, so a failed tap can tell a click the page never saw from one it saw and ignored. Read only by
 * {@link albumState}.
 */
export function watchAlbum(page: Page): Promise<void> {
  return page.addInitScript(() => {
    const rec: AlbumWatch = { albumScrollAt: -1, stripScrollAt: -1, chipEvents: [] };
    (window as unknown as { __albumWatch: AlbumWatch }).__albumWatch = rec;
    document.addEventListener(
      'scroll',
      (e) => {
        const t = e.target;
        if (!(t instanceof Element)) return;
        if (t.classList.contains('ui-screen__body')) rec.albumScrollAt = performance.now();
        else if (t.closest('[data-testid="dex-age-sheet"]')) rec.stripScrollAt = performance.now();
      },
      { capture: true, passive: true },
    );
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      document.addEventListener(
        type,
        (e) => {
          const chip = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-testid^="dex-age-opt-"]') : null;
          if (!chip) return;
          rec.chipEvents.push(`${type} ${(chip.dataset['testid'] ?? '?').replace('dex-age-opt-', '')} at ${Math.round(performance.now())}`);
          if (rec.chipEvents.length > 6) rec.chipEvents.shift();
        },
        { capture: true, passive: true },
      );
    }
  });
}

/**
 * One line on what the album page is doing, for a failure: visibility and focus, frames drawn in half a second, the
 * album's and the age list's scroll positions and when each last moved, the age the picker names, whether the measuring
 * pass is on, where the target age and its list entry are, what the point at the entry's centre hits, running animations,
 * and the pointer events that reached an entry (the page exposes no jump state, so these DOM facts stand in for it). Never throws.
 */
export async function albumState(page: Page, age: string): Promise<string> {
  const read = page.evaluate(async (a) => {
    const now = performance.now();
    const ago = (t: number | undefined) => (t === undefined ? 'not watched' : t < 0 ? 'never' : `${Math.round(now - t)} ms ago`);
    const w = (window as unknown as { __albumWatch?: AlbumWatch }).__albumWatch;
    const dex = document.querySelector<HTMLElement>('[data-testid="dex"]');
    const body = dex?.closest<HTMLElement>('.ui-screen__body') ?? null;
    const strip = document.querySelector<HTMLElement>('[data-testid="dex-age-sheet"] .ui-sheet__body') ?? document.querySelector<HTMLElement>('[data-testid="dex-age-sheet"]');
    const bar = document.querySelector('[data-testid="dex-bar"]')?.getBoundingClientRect().bottom;
    const sec = document.querySelector<HTMLElement>(`[data-dex-age="${a}"]`);
    const chip = document.querySelector<HTMLElement>(`[data-testid="dex-age-opt-${a}"]`) ?? document.querySelector<HTMLElement>('[data-testid="dex-agepick"]');
    const r = chip?.getBoundingClientRect();
    const hit = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
    const name = (el: Element | null) => {
      if (!el) return 'nothing';
      const owner = el.closest<HTMLElement>('[data-testid]');
      const own = owner ? `[data-testid=${owner.dataset['testid']}]` : '';
      return `${el.tagName.toLowerCase()}${el.classList.length ? `.${[...el.classList].join('.')}` : ''}${own && owner !== el ? ` in ${own}` : own}`;
    };
    const running = (list: Animation[]) => list.filter((x) => x.playState === 'running').length;
    const state = {
      visibility: document.visibilityState,
      focus: document.hasFocus(),
      album: body ? `scrollTop ${Math.round(body.scrollTop)} of ${body.scrollHeight - body.clientHeight}, last scroll ${ago(w?.albumScrollAt)}` : 'no album scroller',
      strip: strip ? `age list open, scrollTop ${Math.round(strip.scrollTop)} of ${strip.scrollHeight - strip.clientHeight}, last scroll ${ago(w?.stripScrollAt)}` : 'age list closed',
      lit: document.querySelector<HTMLElement>('[data-testid="dex-agepick-wrap"]')?.dataset['dexInView'] ?? 'none',
      measuring: document.querySelector('.dex.is-measuring') !== null,
      section: sec && bar !== undefined ? `${a} top ${Math.round(sec.getBoundingClientRect().top - bar)} px below the bar` : `no ${a} section`,
      chip: r ? `${a} tap target at x ${Math.round(r.left)}-${Math.round(r.right)}, y ${Math.round(r.top)}-${Math.round(r.bottom)}` : `no ${a} chip`,
      hit: chip && hit ? `${chip.contains(hit) ? 'the target' : 'NOT the target'}: ${name(hit)}` : name(hit),
      animations: `${chip ? running(chip.getAnimations({ subtree: true })) : 0} on the target, ${running(document.getAnimations())} in the page`,
      chipEvents: w ? (w.chipEvents.length ? w.chipEvents.map((e) => `${e} (${Math.round(now - Number(e.split(' at ')[1]))} ms ago)`).join(', ') : 'none') : 'not watched',
      frames: 0,
    };
    // frames drawn in 500 ms; a timer ends the count where frames have stopped (a hidden or stalled page)
    state.frames = await new Promise<number>((done) => {
      let n = 0;
      const t0 = performance.now();
      const tick = () => {
        n++;
        if (performance.now() - t0 < 500) requestAnimationFrame(tick);
        else done(n);
      };
      requestAnimationFrame(tick);
      setTimeout(() => done(n), 1000);
    });
    return state;
  }, age);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<string>((done) => {
    timer = setTimeout(() => done(`the page did not answer within ${STATE_READ_MS / 1000} s (main thread busy or stalled)`), STATE_READ_MS);
  });
  const line = read.then(
    (s) =>
      `visibility ${s.visibility}, focus ${s.focus}; requestAnimationFrame ${s.frames > 0 ? `alive (${s.frames} frames in 0.5 s)` : 'STOPPED (no frame in 1 s)'}; ` +
      `album ${s.album}; ${s.strip}; picker names ${s.lit}; measuring pass ${s.measuring ? 'on' : 'off'}; ${s.section}; ${s.chip}; ` +
      `the point at its centre hits ${s.hit}; running animations ${s.animations}; pointer events on the age list: ${s.chipEvents}`,
    (e: unknown) => `could not read the page: ${e instanceof Error ? (e.message.split('\n')[0] ?? '') : String(e)}`,
  );
  try {
    return await Promise.race([line, late]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Runs `body` as a step titled `title`, failed after `ms` at the latest. On any failure it logs the album's state
 * (stdout and an attachment) and throws an error naming the step, with the state and Playwright's error as its cause.
 */
async function albumStep(page: Page, title: string, age: string, ms: number, body: () => Promise<void>): Promise<void> {
  try {
    await test.step(title, body, { timeout: ms });
  } catch (e) {
    const state = await albumState(page, age);
    console.log(`[album] ${title} failed. Page state: ${state}`);
    await test
      .info()
      .attach(`album state (${title})`, { body: state, contentType: 'text/plain' })
      .catch(() => undefined);
    throw new Error(`${title} failed.\nPage state: ${state}`, { cause: e });
  }
}

/**
 * Jumps to `age` with the age picker (open it, tap the age in its list) as a step titled with `label` (the case) and
 * the age, with its own {@link CHIP_TAP_MS} timeout.
 */
export function tapChip(page: Page, label: string, age: string): Promise<void> {
  return albumStep(page, `${label}, ${age}: pick the age`, age, CHIP_TAP_MS + 5_000, async () => {
    await page.getByTestId('dex-agepick').click({ timeout: CHIP_TAP_MS });
    await page.getByTestId(`dex-age-opt-${age}`).click({ timeout: CHIP_TAP_MS });
  });
}

/** Runs a spec's own landing checks for `age` as a step titled with `label` (the case) and the age. */
export function landing(page: Page, label: string, age: string, checks: () => Promise<void>): Promise<void> {
  return albumStep(page, `${label}, ${age}: the age lands under the bar`, age, LANDING_STEP_MS, checks);
}
