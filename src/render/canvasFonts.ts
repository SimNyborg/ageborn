/**
 * The game's faces for canvas text (queue item 55, T-U1): the battle's floating numbers, the mount label and the
 * power targeting words use "Ageborn Display" like the menus (`src/core/fonts.ts`).
 *
 * Pixi draws a text into a texture once, so a text drawn before its face is in would keep the device's font until it
 * changes (and the numbers' bitmap font would keep it for the whole page). This module loads the faces through the CSS
 * Font Loading API (the same files `theme.css` declares, so the menus share the download), starts at once when the
 * boot code loads, and redraws any text made before the faces were in. It is in the boot chunk, so it is also what
 * fetches the faces for the first screen: `index.html` does not preload them, because a font preload holds Chrome's
 * first paint and the splash needs no font. The numbers' bitmap font waits for `canvasFontsReady()` before it draws
 * its glyphs. A face that fails to load leaves the stand-in, as `font-display: swap` does in the menus.
 */
import { FONT_FILES } from '@/core/fonts';

/** A Pixi Text (or anything with a style that can be redrawn). */
export interface Redrawable {
  destroyed: boolean;
  style: { update(): void };
}

let done = false;
let loading: Promise<void> | null = null;
const waiting = new Set<Redrawable>();

function baseUrl(): string {
  return (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
}

/** Starts loading both faces (idempotent). Resolves once both are in or have failed; never rejects. */
export function loadCanvasFonts(): Promise<void> {
  if (loading) return loading;
  const set = typeof document === 'undefined' ? undefined : document.fonts;
  if (!set || typeof FontFace === 'undefined') {
    done = true;
    loading = Promise.resolve();
    return loading;
  }
  const faces = FONT_FILES.filter((f) => f.boot).map((f) => new FontFace(f.family, `url(${baseUrl()}${f.file}) format('woff2')`, { weight: f.weight, style: 'normal', display: 'swap' }));
  loading = Promise.allSettled(
    faces.map((face) => {
      set.add(face);
      return face.load();
    }),
  ).then(() => {
    done = true;
    for (const t of waiting) if (!t.destroyed) t.style.update();
    waiting.clear();
  });
  return loading;
}

/** True once the faces are in (or have failed for good): canvas text drawn now keeps the face it gets. */
export function canvasFontsReady(): boolean {
  return done;
}

/** Redraws `text` once the faces are in, when it was made before they were (a no-op afterwards). */
export function redrawWhenFontsReady(text: Redrawable): void {
  if (done) return;
  waiting.add(text);
  void loadCanvasFonts();
}

// The battle code loads at boot, long before a battle draws its first number: start the faces now.
if (typeof document !== 'undefined') void loadCanvasFonts();
