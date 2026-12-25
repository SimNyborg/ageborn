/**
 * How many lines a hint takes in the tutorial bubble (`.ab-bubble` in `src/app/ui/app.css`), with the shipped text
 * face's real widths (`fixtures/ageborn-text-700.metrics.json`, the tray names' metrics: within 0.3 px of Chrome's
 * canvas, erring wide; the bubble's weight 900 is drawn by the face's 700 file). A character cap cannot say this:
 * REVIEW-D3V measured a 92-character line taking three lines at 844 x 390 while 96-character lines take two.
 *
 * The bubble: `max-width: min(440px, 70vw)`, 18 px padding and a 3 px border on each side, so 398 px of text at both
 * 844 x 390 and 1280 x 720 (a notch's safe-area inset does not change vw); `font-size: clamp(16px, 2.2vw, 22px)`. Lines
 * break only at plain spaces (a no-break space keeps "2 s" together), as the browser does; `text-wrap: balance` evens
 * the lines out but never changes their count. Checked against REVIEW-D3V's live measurements: the four lines it
 * found taking three lines at 844 x 390 (and the strafe's four at 1280 x 720) take as many here, and every drop-1 and
 * drop-2 line takes two.
 */
import metrics from '../../ui/hud/test/fixtures/ageborn-text-700.metrics.json';

const advance: Record<string, number> = { ...metrics.advance, '\u00a0': metrics.advance[' ' as keyof typeof metrics.advance] as number };
const kern: Record<string, number> = metrics.kern;

/**
 * The bubble's text box in px: 398, less 2 px so a pixel of layout or rendering cannot add a line. Drop 2's Square line
 * fills two lines to within 5 px (the live bubble shows it on two), so a wider margin would fail a line that fits.
 */
export const BUBBLE_TEXT_PX = 396;
/** A stricter box for new lines: 8 px of room, so a later reword or a rounding never pushes them to a third line. */
export const BUBBLE_TEXT_NEW_PX = 390;

/** The bubble's font size at a viewport width. */
export function bubbleFontPx(vw: number): number {
  return Math.min(22, Math.max(16, vw * 0.022));
}

/** The width of `text` in px at `px`. */
export function textWidth(text: string, px: number): number {
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const a = advance[text[i]!];
    if (a === undefined) throw new Error(`no width for ${JSON.stringify(text[i])} in "${text}"`);
    units += a + (kern[text.slice(i, i + 2)] ?? 0);
  }
  return (units * px) / metrics.unitsPerEm;
}

/** The lines `text` takes in the bubble at viewport width `vw`. */
export function bubbleLines(text: string, vw: number, box = BUBBLE_TEXT_PX): number {
  const px = bubbleFontPx(vw);
  let lines = 1;
  let cur = '';
  for (const word of text.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textWidth(next, px) > box) {
      lines += 1;
      cur = word;
    } else cur = next;
  }
  return lines;
}
