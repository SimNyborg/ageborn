/**
 * Fitting one-line HUD labels into their space (U6: no truncation inside a word; item 55, T-U8: never squeezed
 * sideways): a label wider than `avail` CSS px shrinks evenly, in half pixels, down to the 11 px floor (the type
 * budget, 1.3), so its letters keep their shape. When even 11 px does not fit, the caller decides: a button's label
 * gives way to its icon alone (Council, Evolve, Stance) and a player's name ends in an ellipsis (`.hud-name-fit`).
 */
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';

/** The smallest label size (ui-plan 1.3). */
export const FIT_FLOOR_PX = 11;

/**
 * How far a round button's rim label (Council, Evolve: a pill across the button's lower rim) may reach past the button
 * on each side. The cluster's two round buttons stand 4 px apart on phones, so two such pills still keep 2 px between
 * them.
 */
export const RIM_LABEL_OVERHANG_PX = 1;

/** The pill's outline (`box-shadow: 0 0 0 1.5px`), both sides. */
const RIM_LABEL_OUTLINE_PX = 3;

/**
 * The text room for a round button's rim label: the button's width and the overhang, less the pill's own padding and
 * outline. The Council and Evolve labels show or hide as a pair (hud.css), so the cluster never shows one bare button
 * beside a labelled one (job 11).
 */
export function rimLabelAvail(btn: HTMLElement | null, pill: HTMLElement | null): number {
  if (!btn || !pill) return 0;
  const view = pill.ownerDocument?.defaultView;
  const cs = view && typeof view.getComputedStyle === 'function' ? view.getComputedStyle(pill) : null;
  const pad = cs ? (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) : 0;
  return btn.clientWidth + 2 * RIM_LABEL_OVERHANG_PX - pad - RIM_LABEL_OUTLINE_PX;
}

/** The label's natural width: its content's, even when a cap on its box (a name's ellipsis) clips it. */
function naturalWidth(el: HTMLElement): number {
  return Math.max(el.offsetWidth, el.scrollWidth);
}

/**
 * Shrinks `el`'s text evenly to fit `avail` px, down to the 11 px floor, or resets it when it fits as it is. Returns
 * false when it does not fit even at the floor (the caller then shows the icon alone, or lets a name end in an
 * ellipsis).
 */
export function fitLabel(el: HTMLElement | null, avail: number): boolean {
  if (!el) return true;
  el.style.removeProperty('font-size');
  const natural = naturalWidth(el);
  if (!(natural > avail + 0.5) || natural <= 0 || avail <= 0) return true;
  const view = el.ownerDocument?.defaultView;
  const base = view && typeof view.getComputedStyle === 'function' ? parseFloat(view.getComputedStyle(el).fontSize) : NaN;
  if (!(base > FIT_FLOOR_PX)) return false;
  const px = Math.max(FIT_FLOOR_PX, Math.floor(((base * avail) / natural) * 2) / 2);
  el.style.fontSize = `${px}px`;
  return naturalWidth(el) <= avail + 0.5;
}

/**
 * Runs `fitLabel` after every render where `deps` change, and again whenever the label's box changes
 * size (research rings, chips or a rotation can take space after the first render, which left a
 * name cut on phones). `avail` reads the space at that moment, after the old fit is cleared.
 */
export function useFitLabel(
  ref: { current: HTMLElement | null },
  avail: () => number,
  deps: readonly unknown[],
  onFit?: (fits: boolean) => void,
): void {
  const run = (): void => {
    const el = ref.current;
    if (!el) return;
    const fits = fitLabel(el, avail());
    onFit?.(fits);
  };
  // The observer always runs the latest render's closure (its label, space and callback).
  const latest = useRef(run);
  latest.current = run;
  useLayoutEffect(() => {
    run();
    // `deps` are the label text and the size class.
  }, deps);
  useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box || typeof ResizeObserver === 'undefined') return undefined;
    let last = -1;
    const ro = new ResizeObserver(() => {
      // The box of a shrink-wrapped label follows the fit itself; refit only when the space changed.
      const w = box.parentElement?.clientWidth ?? box.clientWidth;
      if (w === last) return;
      last = w;
      latest.current();
    });
    ro.observe(box);
    if (box.parentElement) ro.observe(box.parentElement);
    return () => ro.disconnect();
  }, []);
}
