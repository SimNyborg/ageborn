/**
 * The "turn your screen" cover's line for screen readers (item 60; R5 review R5). The cover is the splash scene that
 * `main.tsx` keeps after boot (index.html `#splash`, shown by `UPRIGHT_QUERY`); the old RotateOverlay it replaced was
 * an alert, so a player who turned the phone upright mid-battle heard why the battle paused. The cover's line is that
 * alert again:
 *
 * - it is a live region (`role="alert"`, which reads at once);
 * - it is filled a moment after the cover shows and emptied while the screen is sideways, so every turn upright is a
 *   change a screen reader announces (a region that only goes from hidden to shown is not announced by every reader);
 * - it follows the language: a locale change rewrites it while it shows (and the next turn upright uses the new one).
 */

/** The part of a `MediaQueryList` this needs. */
export interface CoverQuery {
  readonly matches: boolean;
  addEventListener(type: 'change', cb: () => void): void;
  removeEventListener(type: 'change', cb: () => void): void;
}

/** The part of an element this needs. */
export interface CoverLineEl {
  textContent: string | null;
  setAttribute(name: string, value: string): void;
}

export interface CoverLineOptions {
  line: CoverLineEl;
  /** The upright query (`matchMedia(UPRIGHT_QUERY)`). */
  query: CoverQuery;
  /** The line in the current locale (`t('app.rotate')`). */
  text: () => string;
  /** Subscribes to locale changes (`i18n.onChange`); returns the unsubscribe. */
  onLocale: (cb: () => void) => () => void;
  /** Runs `fn` after `ms` (the page's `setTimeout`); returns a cancel. */
  later?: (fn: () => void, ms: number) => () => void;
}

/** How long after the cover shows its line is written: long enough for the region to be in the accessibility tree. */
export const COVER_LINE_DELAY_MS = 180;

/** Keeps the cover's line as described above. Returns a function that stops it. */
export function keepCoverLine(o: CoverLineOptions): () => void {
  const later =
    o.later ??
    ((fn: () => void, ms: number) => {
      const id = setTimeout(fn, ms);
      return () => clearTimeout(id);
    });
  o.line.setAttribute('role', 'alert');
  let cancel: (() => void) | null = null;
  const write = (): void => {
    o.line.textContent = o.query.matches ? o.text() : '';
  };
  const sync = (): void => {
    cancel?.();
    cancel = null;
    if (!o.query.matches) {
      o.line.textContent = '';
      return;
    }
    // the same query shows the cover in this frame: write the line once the (empty) region is there
    cancel = later(() => {
      cancel = null;
      write();
    }, COVER_LINE_DELAY_MS);
  };
  o.line.textContent = '';
  sync();
  o.query.addEventListener('change', sync);
  const offLocale = o.onLocale(() => {
    if (cancel === null) write();
  });
  return () => {
    cancel?.();
    o.query.removeEventListener('change', sync);
    offLocale();
  };
}
