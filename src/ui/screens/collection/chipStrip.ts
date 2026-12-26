/**
 * The Card Album's age-chip strip keeps the lit chip in view without sliding under the player's finger (album-hang,
 * a strip-stability fix). It used to centre the lit chip on every change of the lit age, so any scroll of the album
 * that crossed a section (a jump's instant pre-jump, its glide, a fling) slid every chip sideways, the one about to be
 * tapped included: a long jump moved the strip three times (to the target, back towards the age the pre-jump landed in,
 * to the target again), and a tap that came while the strip moved could land on the neighbouring chip. Now the strip
 * moves only when the lit chip is not in view, and then it centres it (a snap position of the strip's
 * `scroll-snap-align: center`).
 * DOM-free, so the rule runs in unit tests.
 */

/** Edge insets per side: the phone strip fades its edges out (`collection.css`), so a chip this close counts as out of view. */
export interface EdgeInsets {
  readonly left: number;
  readonly right: number;
}

/**
 * The phone strip's edge fades in CSS px: 10 on the left and 14 on the right (the `.dex-chips` mask in `collection.css`).
 * Taller layouts have no fade; there the insets only make the rule a little cautious near an edge.
 */
export const CHIP_EDGE_FADE: EdgeInsets = { left: 10, right: 14 };

/** The strip's box on screen and its scroll state. */
export interface StripBox {
  readonly left: number;
  readonly right: number;
  readonly scrollLeft: number;
  readonly clientWidth: number;
  readonly scrollWidth: number;
}

/** The lit chip's box on screen. */
export interface ChipBox {
  readonly left: number;
  readonly right: number;
}

/** Whether the chip lies inside the strip's view, clear of the edge fades. */
export function chipInView(strip: Pick<StripBox, 'left' | 'right'>, chip: ChipBox, inset: EdgeInsets = CHIP_EDGE_FADE): boolean {
  return chip.left >= strip.left + inset.left && chip.right <= strip.right - inset.right;
}

/**
 * Where the strip scrolls to show the lit chip: null while the chip is in view (the strip stays where it is) or the
 * strip is already as close as it can get (the first chip always sits in the left fade), else the `scrollLeft` that
 * centres it, held inside what the strip can reach.
 */
export function stripScrollFor(strip: StripBox, chip: ChipBox, inset: EdgeInsets = CHIP_EDGE_FADE): number | null {
  if (chipInView(strip, chip, inset)) return null;
  const width = chip.right - chip.left;
  const x = chip.left - strip.left + strip.scrollLeft;
  const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
  const left = Math.min(max, Math.max(0, x - (strip.clientWidth - width) / 2));
  return Math.abs(left - strip.scrollLeft) < 1 ? null : left;
}
