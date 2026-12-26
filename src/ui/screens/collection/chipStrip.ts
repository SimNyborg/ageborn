/**
 * The Card Album's age-chip strip keeps the lit chip in view (album-hang). It used to centre the lit chip on every
 * change of the lit age, so any scroll of the album that crossed a section (a jump's instant pre-jump, its glide, a
 * fling) slid every chip sideways, including the one under the player's finger: a long jump moved the strip three times
 * (to the target, back towards the age the pre-jump landed in, to the target again), and on a slow engine a tap that came
 * as the strip moved met the neighbouring chip. Now the strip moves only when the lit chip is not in view, and then it
 * centres it (a snap position of the strip's `scroll-snap-align: center`).
 * DOM-free, so the rule runs in unit tests.
 */

/** A chip this close to the strip's edge (CSS px) counts as out of view: the phone strip fades its edges out. */
export const CHIP_EDGE_INSET = 14;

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

/** Whether the chip lies inside the strip's view, at least {@link CHIP_EDGE_INSET} from either edge. */
export function chipInView(strip: Pick<StripBox, 'left' | 'right'>, chip: ChipBox, inset = CHIP_EDGE_INSET): boolean {
  return chip.left >= strip.left + inset && chip.right <= strip.right - inset;
}

/**
 * Where the strip scrolls to show the lit chip: null while the chip is in view (the strip stays where it is) or the
 * strip is already as close as it can get (the first chip always sits in the left fade), else the `scrollLeft` that
 * centres it, held inside what the strip can reach.
 */
export function stripScrollFor(strip: StripBox, chip: ChipBox, inset = CHIP_EDGE_INSET): number | null {
  if (chipInView(strip, chip, inset)) return null;
  const width = chip.right - chip.left;
  const x = chip.left - strip.left + strip.scrollLeft;
  const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
  const left = Math.min(max, Math.max(0, x - (strip.clientWidth - width) / 2));
  return Math.abs(left - strip.scrollLeft) < 1 ? null : left;
}
