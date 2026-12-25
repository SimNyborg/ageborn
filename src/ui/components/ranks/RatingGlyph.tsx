/**
 * The rating's glyph (queue item 1, design 6.10): a balance with two pans, level, because the rating
 * weighs both sides at equal card levels. Never a cup, star, crown or shield, which mean trophies, War
 * Path stars, titles and the Heavy class. Drawn like the other meta icons (`icons.tsx`): flat fills, one
 * shadow band, one highlight, outlines in the fill's own dark. Decorative: the number beside it carries
 * the meaning.
 */
import type { IconProps } from '../icons';
import { circ, Part, rrect } from '../icons';
import { ink } from '../tone';

const STEEL = '#c3ccd5';
const BRASS = '#e0b453';

export function RatingGlyph(p: IconProps) {
  const s = p.size ?? 24;
  const cord = ink(BRASS);
  return (
    <svg class={p.class ? `ui-icon ${p.class}` : 'ui-icon'} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {/* the cords, behind the pans */}
      <path d="M4.6 6.6L2.2 13.4M4.6 6.6L7 13.4M19.4 6.6L17 13.4M19.4 6.6L21.8 13.4" fill="none" stroke={cord} stroke-width="1.3" stroke-linecap="round" />
      {/* the post and its foot */}
      <Part d={rrect(10.9, 5.4, 2.2, 13.8, 1)} fill={STEEL} mat="metal" band="M12 5H14V20H12Z" sw={1.3} />
      <Part d="M7.6 21.4Q7.6 18.6 12 18.6Q16.4 18.6 16.4 21.4Z" fill={STEEL} mat="metal" band={20.4} sw={1.4} />
      {/* the beam, level, with its pivot */}
      <Part d={rrect(3, 5, 18, 2.4, 1.2)} fill={STEEL} mat="metal" band={6.6} hi="M4.4 5.6H19.6V6H4.4Z" sw={1.4} />
      <Part d={circ(12, 4.6, 1.9)} fill={BRASS} mat="gold" sw={1.2} />
      {/* the two pans */}
      <Part d="M1.2 13.2H8Q7.8 17 4.6 17Q1.4 17 1.2 13.2Z" fill={BRASS} mat="gold" band={15.4} hi="M2.4 13.8H4.4V14.4H2.4Z" sw={1.4} />
      <Part d="M16 13.2H22.8Q22.6 17 19.4 17Q16.2 17 16 13.2Z" fill={BRASS} mat="gold" band={15.4} hi="M17.2 13.8H19.2V14.4H17.2Z" sw={1.4} />
    </svg>
  );
}
