/**
 * The game's two typefaces (queue item 55, T-U1; docs/ui-plan.md 3.3): one table for the CSS tokens and the canvas.
 *
 * - **Ageborn Display** (Lilita One by Juan Montoreano, OFL): chunky and rounded, for titles, buttons, numbers and
 *   banners (the evolve banner, Victory), the battle's floating numbers and the capsule show's words.
 * - **Ageborn Text** (Signika by Anna Giedryś, OFL; static 400, 600 and 700): body text, labels, captions and long card
 *   text. Its figures are tabular by default, so counters never jiggle. Static instances with their overlapping
 *   outlines merged, not the variable font: `-webkit-text-stroke` strokes every outline, so a variable font's
 *   overlaps showed as lines inside stroked letters.
 *
 * Both ship as subset WOFF2 files in `public/fonts/` (Latin-1 with æ ø å; `tools/fonts/make_fonts.py`), renamed inside
 * because a modified OFL font may not keep a Reserved Font Name. `src/ui/theme.css` declares the same faces with
 * `@font-face` and names them in `--ui-font-display` and `--ui-font-text`; `tests/integrity/fonts.test.ts` proves the
 * tokens, the declarations, this table and the shipped files agree. Canvas text (Pixi) names the same families and is
 * drawn only once a face is in (`src/render/canvasFonts.ts`, the capsule stage's `fx.ts`).
 */

/** The display face's family name (CSS and canvas). */
export const DISPLAY_FACE = 'Ageborn Display';
/** The text face's family name (CSS and canvas). */
export const TEXT_FACE = 'Ageborn Text';

/** What draws while a face is still loading (CSS `font-display: swap`) or if it never loads. */
export const FONT_FALLBACK = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** Font-family stacks for canvas text, the same as the CSS tokens. */
export const FONT_DISPLAY = `'${DISPLAY_FACE}', ${FONT_FALLBACK}`;
export const FONT_TEXT = `'${TEXT_FACE}', ${FONT_FALLBACK}`;

export interface FontFile {
  family: string;
  /** Path under the site's base (`public/` in the repository). */
  file: string;
  /** The CSS weight range the file answers (it covers the whole range, so no weight is ever faked). */
  weight: string;
  /**
   * True when index.html preloads it. Neither is: Chrome holds the first paint while a preloaded font is in flight
   * (measured: the splash's first paint 180 ms without, 252 ms with either preload, at CPU 4x), and the splash is art,
   * not text. Both load with the boot code (`src/render/canvasFonts.ts`), before the first screen draws.
   */
  preload: boolean;
  /**
   * True when the boot code fetches it (`src/render/canvasFonts.ts`): the faces the first screen sets. The others load
   * when a text first asks for them (CSS `@font-face`).
   */
  boot: boolean;
}

export const FONT_FILES: readonly FontFile[] = [
  { family: DISPLAY_FACE, file: 'fonts/ageborn-display.woff2', weight: '100 900', preload: false, boot: true },
  { family: TEXT_FACE, file: 'fonts/ageborn-text-400.woff2', weight: '100 500', preload: false, boot: true },
  { family: TEXT_FACE, file: 'fonts/ageborn-text-600.woff2', weight: '600 650', preload: false, boot: false },
  { family: TEXT_FACE, file: 'fonts/ageborn-text-700.woff2', weight: '700 900', preload: false, boot: true },
];
