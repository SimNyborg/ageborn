/**
 * Item 59: the keyboard focus frame shows only while the player moves focus with the keyboard. Screens focus their
 * primary on every change (for screen readers and Enter), and Chrome counts a script focus as "focus-visible" after a
 * key or before any input, so the frame used to ring Battle on the game's first screen and after every shortcut key.
 * Tab, Shift+Tab and the arrow keys set `data-kbd` on the document element; a pointer press clears it. Shortcut keys
 * (1-5, Space, Enter, Escape) leave it as it is, so a tap or a shortcut never leaves a ring, and a Tab user still sees
 * the frame on every control (WCAG 2.4.7). The frame itself is in theme.css (`:root[data-kbd] :focus-visible`).
 */
import { useEffect } from 'preact/hooks';

const NAV_KEYS: ReadonlySet<string> = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

let users = 0;
let stop: (() => void) | null = null;

/** Starts tracking (once per document, however many roots ask); returns the release. */
export function trackKeyboardFocus(doc: Document | undefined = typeof document !== 'undefined' ? document : undefined): () => void {
  if (!doc?.documentElement || typeof doc.addEventListener !== 'function') return () => {};
  users += 1;
  if (users === 1) {
    const root = doc.documentElement;
    const onKey = (e: KeyboardEvent): void => {
      if (NAV_KEYS.has(e.key)) root.setAttribute('data-kbd', '');
    };
    const onPointer = (): void => root.removeAttribute('data-kbd');
    doc.addEventListener('keydown', onKey, true);
    doc.addEventListener('pointerdown', onPointer, true);
    stop = () => {
      doc.removeEventListener('keydown', onKey, true);
      doc.removeEventListener('pointerdown', onPointer, true);
      root.removeAttribute('data-kbd');
    };
  }
  return () => {
    users -= 1;
    if (users === 0) {
      stop?.();
      stop = null;
    }
  };
}

/** A root that shows focus frames (ScreenHost, the app root) tracks the keyboard while it is mounted. */
export function useKeyboardFocus(): void {
  useEffect(() => trackKeyboardFocus(), []);
}
