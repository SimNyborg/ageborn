/**
 * The nine service frames of the ranks (queue item 9, design 6.3): one per army and one for the top
 * rank. Each is the Codex frames' 11-unit ring of the 120-unit avatar box, so every avatar layout keeps
 * its size, with three parts the Codex rings lack:
 *
 * - a material and edge pattern of its army: rawhide wound with sinew; bronze with a running key;
 *   oak with iron straps; dark wood with brass edging and braid; riveted steel; olive canvas with a
 *   stitched edge and rib tapes; white ceramic with mint light strips; violet-black with star rivets;
 *   gold rope with stars;
 * - a crest on the top band: two tusks, a horsehair crest, a great helm, a bicorne, a steel helmet, a
 *   propeller, a visor, a ringed planet, a fouled anchor;
 * - a seat on the bottom band, wider than the badge, so the badge sits on it and the seat shows at its
 *   sides: a flat stone, a bronze boss, a shield, a gorget, a collar tab, a pair of wings, a broad
 *   pennant, a comet, a gem.
 *
 * The crest and the seat make the family read apart from the plain Codex rings. Light from above, one
 * shadow band and one highlight per part, outlines in the fill's dark (A11). No team blue or orange;
 * the Great War tab is dark wine, violet only on the Star fleet's frame and the top frame (its army).
 */
import { corners, cw, FRAME_RING, hex, pair, ringFront, sides, sparkle, tiltedEll, type FrameArt } from './frameKit';
import { ell, mapPath, movePath, rr, scalePath, star } from './path';
import type { Shape } from './types';

/** Every service frame id, lowest rank first (design 6.8; ids are stable forever). */
export const SERVICE_FRAME_IDS = ['tusk', 'crest', 'helm', 'gorget', 'red_tab', 'wings', 'pennant', 'planet', 'admiralty'] as const;
export type ServiceFrameId = (typeof SERVICE_FRAME_IDS)[number];

/** Crest parts drawn at the size they were sketched, scaled up about the top band's middle and moved down. */
const big = (shapes: Shape[], k: number, oy: number, dy = 0): Shape[] =>
  shapes.map((x) => ({ ...x, d: movePath(scalePath(x.d, k, 60, oy), 0, dy), ...(x.ln !== undefined ? { ln: Math.round(x.ln * (1 + (k - 1) * 0.6) * 100) / 100 } : {}) }));

const range = (from: number, to: number, step: number): number[] => {
  const out: number[] = [];
  for (let x = from; x <= to + 1e-6; x += step) out.push(Math.round(x * 100) / 100);
  return out;
};

// ---- Stone Age war band: the Tusk Frame ---------------------------------------------------------

/** Sinew wound round the hide at one place on the top band (three turns, slightly slanted). */
const wrap = (x: number): string => `M${x - 2.6} 0.4L${x + 1.6} 0.4L${x + 2.8} 11.4L${x - 1.4} 11.4Z`;
const TUSK_LEFT = 'M55.6 13.2C47.6 20.6 34.4 21 26.6 14.2C23.4 11.4 21.8 7.6 21.8 3.2C24.8 7.4 28 9.8 32.2 10.8C39.6 12.6 47.4 10.4 54 5.2Z';

const tusk: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#c39a68', sh: 3.2, hl: 2, ln: 2.6 },
    // the hide's hair side, in short strokes
    { d: sides('M30 3.4l2.2 1.2M45 7.6l2.4-1M72 3.6l2.2 1.2M88 7.6l2.4-1'), c: '#94703f', st: true, ln: 0.9, op: 0.75, lo: true },
    // sinew wound round the hide: three bindings a side, clear of the crest and the seat
    { d: sides([22, 98].map(wrap).join(''), [0, 2]) + sides([30, 60, 90].map(wrap).join(''), [1, 3]), c: '#efe3c2', sh: 0.8, hl: 0, ln: 1.1 },
    { d: sides([22, 98].map((x) => `M${x - 0.8} 3.8L${x + 2.2} 3.8M${x - 0.4} 7.4L${x + 2.6} 7.4`).join(''), [0, 2]) + sides([30, 60, 90].map((x) => `M${x - 0.8} 3.8L${x + 2.2} 3.8M${x - 0.4} 7.4L${x + 2.6} 7.4`).join(''), [1, 3]), c: '#a8916a', st: true, ln: 0.7, lo: true },
    // knuckle bones where the staves meet
    { d: corners(ell(8.6, 8.6, 5.2)), c: '#ede3c6', sh: 1.4, hl: 1, ln: 1.4 },
    { d: corners(ell(7.2, 7.4, 1.2)), c: '#b49c72', ln: 0, lo: true },
    // the crest: two tusks lashed to the top band at their roots, sweeping out and up like a mammoth's;
    // a rawhide knot binds them, a thong with ochre beads hangs below
    { d: pair(TUSK_LEFT), c: '#f2e8cc', sh: 2.2, hl: 1.2, ln: 2.2 },
    { d: pair('M48.4 6.8L50.6 13.6M44.6 8.6L46 14.6'), c: '#a78f64', st: true, ln: 1.2 },
    { d: 'M57.4 13.6C56.6 17 58.2 19.4 57.2 22.4M62.6 13.4C63.6 16 62.4 18.2 63.2 20.8', c: '#6e4a2c', st: true, ln: 1.5, lo: true },
    { d: ell(57.2, 23, 2.1) + ell(63.2, 21.4, 1.9), c: '#c98a3d', sh: 0.6, hl: 0, ln: 1, lo: true },
    { d: ell(60, 9.4, 7.4, 5.8), c: '#7c5434', sh: 1.6, hl: 1, ln: 1.6 },
    { d: 'M55 6.6L65 12.2M55 12.2L65 6.6', c: '#4e321c', st: true, ln: 1, lo: true },
    { d: ell(60, 9.4, 2.4), c: '#ede3c6', sh: 0.6, hl: 0, ln: 1 },
    // the seat: a flat stone, with moss in its lee
    { d: 'M37.6 102.4C44 99.6 54 99.2 62 99.4C70 99.6 78 100.4 83.6 102.8C86 104 86.6 107.4 85.2 110.4C83.8 113.2 79 114.6 70 115C60 115.4 48 115.2 41 114C36.6 113.2 34.2 110.8 34.6 107.4C34.8 105.2 35.8 103.4 37.6 102.4Z', c: '#8c7b68', sh: 2.8, hl: 1.4, ln: 2 },
    { d: 'M39 110.6C42.4 112.6 47 113 51 112.6C48 111.4 44.4 110.6 39 110.6ZM74.6 112.4C78 112.2 81 111.2 82.8 109.4C80 109.8 77.6 110.8 74.6 112.4Z', c: '#6e8b3d', ln: 0.8, lo: true },
  ],
};

// ---- Hellas army: the Crest Frame ---------------------------------------------------------------

/** A running key (the meander) along the top band: hooks rising from a base line. */
const KEY = `M21 8.6H99${range(22, 92, 7.8).map((x) => `M${x} 8.6V3H${x + 5.4}V6.6H${x + 2.6}V4.8`).join('')}`;

const crest: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#a8793a', m: 'gold', sh: 3, hl: 2.2, ln: 2.4 },
    { d: sides(KEY), c: '#5a3c12', st: true, ln: 1.15 },
    { d: sides('M21 9.6H99'), c: '#e6b672', st: true, ln: 0.6, op: 0.7, lo: true },
    // bronze rosettes at the corners
    { d: corners(star(6.6, 6.6, 8, 4.6, 2.9, -90)), c: '#d9a55a', m: 'gold', sh: 0.9, hl: 0.6, ln: 1.1 },
    { d: corners(ell(6.6, 6.6, 1.4)), c: '#7a5420', ln: 0 },
    // the crest: a fan of horsehair on a bronze holder, a red-ochre stripe down its middle
    ...big([
      { d: 'M36.4 14.2C35.8 7 45.6 1.2 60 1C74.4 1.2 84.2 7 83.6 14.2C78.4 11.8 70.2 10.8 60 10.8C49.8 10.8 41.6 11.8 36.4 14.2Z', c: '#3d2b25', sh: 2, hl: 1.2, ln: 1.8 },
      { d: pair('M42 11.6C43.6 7.6 47.4 4.6 52.4 3.2M48.6 10.8C49.6 7.4 52.4 4.6 56.2 3') , c: '#7a5f52', st: true, ln: 0.8, op: 0.9, lo: true },
      { d: 'M57.6 1.4C59.2 1.2 60.8 1.2 62.4 1.4V10.8H57.6Z', c: '#b5532f', sh: 0.8, hl: 0, ln: 1 },
      { d: 'M54.6 10.2H65.4L63.4 15.4H56.6Z', c: '#c99a4e', m: 'gold', sh: 1, hl: 0.6, ln: 1.3 },
      { d: ell(60, 16.4, 3.8, 2.6), c: '#c99a4e', m: 'gold', sh: 0.8, hl: 0.6, ln: 1.2 },
    ], 1.35, 1, 0.6),
    // the seat: a broad bronze boss with an incised ring
    { d: ell(60, 110.4, 22, 9.4), c: '#c38f45', m: 'gold', sh: 2.6, hl: 1.6, ln: 2 },
    { d: ell(60, 110.4, 17.6, 6.6), c: '#7a5420', st: true, ln: 0.9, op: 0.8, lo: true },
    { d: ell(40.6, 110.4, 1.5) + ell(79.4, 110.4, 1.5), c: '#ecc07a', m: 'gold', ln: 0.8 },
  ],
};

// ---- Medieval army: the Helm Frame ----------------------------------------------------------------

/** The mantling's left half: cloth slashed into two scrolls, flowing from the helm's crown. */
const MANTLING = 'M50 4.6C43.6 3.4 36.6 5.6 33.2 10.6C31.4 13.4 32.4 17 35.4 17.6C35 15.2 36.4 13.6 38.8 13.8C41.2 14 41.6 16.8 40 19.2C44.6 19.6 48.4 17.4 50.4 13.4Z';
const strap = (x: number): string => `M${x - 3.2} -1H${x + 3.2}V12.4H${x - 3.2}Z`;
const nails = (x: number): string => ell(x, 3, 1.25) + ell(x, 8.4, 1.25);

const helm: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#a87c4c', sh: 3, hl: 2, ln: 2.4 },
    // the oak's grain and the mitred joints
    { d: sides('M20 4.2C36 3.2 54 5.6 72 4.4S92 4.8 100 4.2M22 8C40 9 58 6.8 76 8.2S94 8.4 98 7.8'), c: '#74502c', st: true, ln: 0.85, op: 0.75, lo: true },
    { d: corners('M1.4 1.4L11 11'), c: '#6e4a2a', st: true, ln: 1.2 },
    // iron straps across the planks, nailed through
    { d: sides(strap(32) + strap(88)), c: '#5d646c', m: 'metal', sh: 1, hl: 0.6, ln: 1.2 },
    { d: sides(nails(32) + nails(88)), c: '#c3c9cf', m: 'metal', ln: 0.7 },
    // corner irons
    { d: corners('M2 23V6.6Q2 2 6.6 2H23V7.2H9.4Q7.2 7.2 7.2 9.4V23Z'), c: '#4f565e', m: 'metal', sh: 0.9, hl: 0.6, ln: 1.2 },
    { d: corners(ell(4.6, 18.4, 1.1) + ell(18.4, 4.6, 1.1)), c: '#b9c0c7', ln: 0.6 },
    // the crest: a great helm in its mantling (azure lined with gold, as heraldry draws a crest), with the eye
    // slits, the gilt cross that stiffens it, and breaths on one side
    { d: pair(MANTLING), c: '#28508f', m: 'cloth', sh: 1.6, hl: 1, ln: 1.7 },
    { d: pair('M47 8.6C42 7.8 37.4 9.6 35 13.2M46.4 14.4C44 16.6 41.8 17.8 39.6 18'), c: '#e8c35a', st: true, ln: 1, lo: true },
    ...big([
      { d: 'M50.4 1.8H69.6Q71.2 1.8 71.2 3.4V16.8Q71.2 21.4 66.8 22.4H53.2Q48.8 21.4 48.8 16.8V3.4Q48.8 1.8 50.4 1.8Z', c: '#b8c0c8', m: 'metal', sh: 2.4, hl: 1.4, ln: 1.8 },
      { d: 'M59 2.4H61V21.8H59ZM50 9.6H70V10.2H50Z', c: '#d4a437', m: 'gold', ln: 0.7 },
      { d: 'M50.8 8.8H58.4V11.4H50.8ZM61.6 8.8H69.2V11.4H61.6Z', c: '#1f242a', ln: 0 },
      { d: ell(65, 15.6, 0.75) + ell(67.4, 15.6, 0.75) + ell(65, 17.8, 0.75) + ell(67.4, 17.8, 0.75), c: '#2a2f35', ln: 0, lo: true },
    ], 1.12, 1.8, 0.8),
    // the seat: a heater shield in azure with a gold border, wider than the badge
    { d: 'M38.6 97.6H81.4V103.6C81.4 110.8 72.8 115.8 60 119.2C47.2 115.8 38.6 110.8 38.6 103.6Z', c: '#d4a437', m: 'gold', sh: 1.8, hl: 1, ln: 2 },
    { d: 'M41.8 100.4H78.2V103.8C78.2 109.4 70.8 113.4 60 116.2C49.2 113.4 41.8 109.4 41.8 103.8Z', c: '#28508f', m: 'cloth', sh: 1.8, hl: 0, ln: 1.2 },
  ],
};

// ---- Musket army: the Gorget Frame --------------------------------------------------------------

const BRAID = range(21.4, 95.4, 3.7)
  .map((x) => `M${x} 9.4L${x + 2.6} 5.6H${x + 4.2}L${x + 1.6} 9.4Z`)
  .join('');

const gorget: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#4a3b2e', sh: 3, hl: 2, ln: 2.4 },
    // brass edging at the opening and round the outer edge
    { d: 'M20 12.6Q12.6 12.6 12.6 20V100Q12.6 107.4 20 107.4H100Q107.4 107.4 107.4 100V20Q107.4 12.6 100 12.6Z', c: '#c9a227', st: true, ln: 1.5 },
    { d: 'M4.2 4.2H115.8V115.8H4.2Z', c: '#c9a227', st: true, ln: 1.1, op: 0.85 },
    // the gold braid along each side
    { d: sides(BRAID), c: '#d9b44a', m: 'gold', sh: 0.5, hl: 0, ln: 0.6 },
    // brass corner caps
    { d: corners('M3.8 3.8H17.6Q10.8 6.2 7.2 9.8Q4.6 13 3.8 17.6Z'), c: '#c9a227', m: 'gold', sh: 0.8, hl: 0.6, ln: 1.1 },
    // the crest: a bicorne worn athwart, gold lace on its edge, a cockade in cream and bottle green
    ...big([
      { d: 'M37 16.4C39 9.2 47.6 4.2 60 3.8C72.4 4.2 81 9.2 83 16.4C77 14.2 68.6 13.2 60 13.2C51.4 13.2 43 14.2 37 16.4Z', c: '#2f2b2e', sh: 1.6, hl: 1.2, ln: 1.8 },
      { d: 'M37.4 15.8C39.6 9 48 4.4 60 4C72 4.4 80.4 9 82.6 15.8', c: '#e6c25a', st: true, ln: 1.6 },
      { d: ell(37.4, 16.6, 1.9) + ell(82.6, 16.6, 1.9), c: '#e6c25a', m: 'gold', ln: 0.9 },
      { d: ell(60, 9.4, 4.4), c: '#efe6cf', sh: 0.8, hl: 0, ln: 1.1 },
      { d: ell(60, 9.4, 2.4), c: '#2e5e4e', ln: 0.8 },
      { d: 'M60 4.2V13.4', c: '#d9b44a', st: true, ln: 0.9 },
    ], 1.4, 2, 0.4),
    // the seat: a brass gorget on green ribbon rosettes
    { d: ell(37.6, 102.6, 3.6) + ell(82.4, 102.6, 3.6), c: '#2e5e4e', m: 'cloth', sh: 1, hl: 0, ln: 1.2 },
    { d: 'M37.4 101.4C45.6 107 74.4 107 82.6 101.4C83 111.4 74.4 118.4 60 119.4C45.6 118.4 37 111.4 37.4 101.4Z', c: '#c9a227', m: 'gold', sh: 2, hl: 1.2, ln: 2 },
  ],
};

// ---- Great War army: the Red Tab Frame ------------------------------------------------------------

const RIVETS_OUT = [22, 29, 43, 50, 70, 77, 91, 98];

const red_tab: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#666d62', m: 'metal', sh: 3, hl: 2, ln: 2.4 },
    // plate seams and a row of dome rivets
    { d: sides('M36 0.6V10.8M84 0.6V10.8'), c: '#363b33', st: true, ln: 1 },
    { d: sides('M37 0.6V10.8M85 0.6V10.8'), c: '#9aa294', st: true, ln: 0.5, op: 0.8, lo: true },
    { d: sides(RIVETS_OUT.map((x) => ell(x, 5.8, 1.55)).join('')), c: '#a2a99c', m: 'metal', sh: 0.6, hl: 0, ln: 0.8 },
    { d: sides(RIVETS_OUT.map((x) => ell(x - 0.5, 5.2, 0.5)).join('')), c: '#e4e9df', ln: 0, lo: true },
    // corner gussets
    { d: corners('M2.4 2.4H15.6L2.4 15.6Z'), c: '#555c52', m: 'metal', sh: 0.6, hl: 0.5, ln: 1 },
    // the crest: a steel helmet with its broad brim, in khaki drab
    ...big([
      { d: 'M38.2 14C44 12.2 76 12.2 81.8 14C82.8 14.4 82.8 16.6 81.8 17C76 18.8 44 18.8 38.2 17C37.2 16.6 37.2 14.4 38.2 14Z', c: '#6e6b48', sh: 1, hl: 0.8, ln: 1.6 },
      { d: 'M46.4 14.6C46.4 7.2 52.4 2 60 2C67.6 2 73.6 7.2 73.6 14.6Z', c: '#77744f', sh: 2, hl: 1.2, ln: 1.8 },
      { d: 'M50.6 9.6l.6.4M55.4 5.6l.6.3M64.8 6.4l.6.4M68.6 10.6l.6.3M58.6 11.6l.6.3', c: '#4a4830', st: true, ln: 0.8, lo: true },
    ], 1.32, 2, 0.8),
    // the seat: a collar tab in dark wine with its gimp line and two brass buttons
    { d: 'M40 103.4H80L86.6 110L80 116.6H40L33.4 110Z', c: '#5e1c2a', m: 'cloth', sh: 2, hl: 1, ln: 2 },
    { d: 'M41.6 106.8H78.4L81.6 110L78.4 113.2H41.6L38.4 110Z', c: '#b75a6c', st: true, ln: 0.7, op: 0.85, lo: true },
    { d: ell(39.6, 110, 2.3) + ell(80.4, 110, 2.3), c: '#c9a227', m: 'gold', sh: 0.6, hl: 0.5, ln: 0.9 },
  ],
};

// ---- Air force: the Wings Frame -------------------------------------------------------------------

const STITCH = range(19, 99, 4).map((x) => `M${x} 9.4h2.2M${x + 2} 2.8h2.2`).join('');
const BLADE_LEFT = 'M56.8 6.6C50 4.4 40.6 4.6 33.6 6.2C31.8 6.8 31.8 9.4 33.6 10C40.6 11.6 50 11.8 56.8 9.6Z';
const TIP_LEFT = 'M33.6 6.2C31.8 6.8 31.8 9.4 33.6 10L36.6 10.4V5.8Z';
/** The propeller, turned a little so it reads as caught mid-swing rather than as a bar. */
const prop = (d: string): string => {
  const a = (-11 * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return mapPath(d, (x, y) => [60 + (x - 60) * c - (y - 8.2) * s, 8.2 + (x - 60) * s + (y - 8.2) * c]);
};
const WING_LEFT =
  'M56 106.4C48 101.4 38.6 100.2 29.4 102.4C33 104.6 36 106.2 39 107.2C36 107.8 33.6 108.8 31.8 110.2C36.8 111.6 42.6 111.8 47.6 111.2C45.4 112.6 44 113.8 43 115.4C48.2 115.8 52.8 114.6 56.2 112.4Z';

const wings: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#6f7148', m: 'cloth', sh: 3, hl: 1.8, ln: 2.4 },
    // rib tapes across the doped canvas, and the stitched edge
    { d: sides('M27 1V10.8M43 1V10.8M77 1V10.8M93 1V10.8'), c: '#878a5e', st: true, ln: 1.8, op: 0.85 },
    { d: sides(STITCH), c: '#ddd5ac', st: true, ln: 0.75 },
    // brass grommets at the corners
    { d: corners(ell(7.2, 7.2, 3.1) + cw(7.2, 7.2, 1.3)), c: '#c9a227', m: 'gold', sh: 0.7, hl: 0.6, ln: 1 },
    // the crest: a laminated wooden propeller with brass tips on a gunmetal hub
    ...big([
      { d: prop(pair(BLADE_LEFT)), c: '#a8743e', sh: 1.2, hl: 0.8, ln: 1.6 },
      { d: prop(pair('M38.4 8.2H54.6')), c: '#7a5228', st: true, ln: 0.7, op: 0.8, lo: true },
      { d: prop(pair(TIP_LEFT)), c: '#c9a227', m: 'gold', ln: 1 },
      { d: ell(60, 8.2, 4.4), c: '#3a3f45', m: 'metal', sh: 0.9, hl: 0.8, ln: 1.3 },
      { d: ell(60, 8.2, 1.6), c: '#a9afb6', m: 'metal', ln: 0.7 },
    ], 1.3, 8.2, 0.6),
    // the seat: a pilot's wings in silver
    { d: pair(WING_LEFT), c: '#d7dbd2', m: 'metal', sh: 1.6, hl: 0.9, ln: 1.8 },
    { d: ell(60, 108.4, 5.6, 5), c: '#4a5048', m: 'metal', sh: 1, hl: 0.8, ln: 1.4 },
  ],
};

// ---- Sky navy: the Pennant Frame ------------------------------------------------------------------

/** The light strips: long on the left and right sides, short beside the crest and the seat. */
const STRIPS = sides(rr(34, 4.4, 52, 3, 1.5), [1, 3]) + sides(rr(19, 4.4, 14, 3, 1.5) + rr(87, 4.4, 14, 3, 1.5), [0, 2]);

const pennant: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#e4eaec', m: 'gloss', sh: 3, hl: 2, ln: 2.4 },
    // panel seams and the recessed channels the light runs in
    { d: sides('M33 0.6V10.8M87 0.6V10.8', [1, 3]) + sides('M35.4 0.6V10.8M84.6 0.6V10.8', [0, 2]), c: '#a3afb4', st: true, ln: 0.9 },
    { d: STRIPS, c: '#3af0b4', ln: 1, lc: '#0d5a44' },
    { d: corners(hex(7.4, 7.4, 3.1)), c: '#aab5ba', m: 'metal', sh: 0.6, hl: 0.5, ln: 0.9 },
    // the crest: a flight helmet with a visor that throws back a mint light
    ...big([
      { d: 'M43.6 16.6C43.6 7.8 50.8 2 60 2C69.2 2 76.4 7.8 76.4 16.6Z', c: '#eef3f4', m: 'gloss', sh: 1.8, hl: 1.2, ln: 1.8 },
      { d: 'M45.4 11.8C50.4 9.2 69.6 9.2 74.6 11.8V16.6H45.4Z', c: '#262a33', m: 'gloss', sh: 0, hl: 1, ln: 1.4 },
      { d: 'M49.4 13.2C54 11.8 59.6 11.6 63.6 12', c: '#3af0b4', st: true, ln: 1.1 },
      { d: 'M60 2.6V7.4', c: '#3af0b4', st: true, ln: 1.4 },
    ], 1.28, 2, 1.4),
    // the seat: a commodore's broad pennant (swallow-tailed) on a ceramic staff
    { d: 'M35 103H89.4L82.8 109.8L89.4 116.6H35Z', c: '#3ad9a4', m: 'cloth', sh: 2, hl: 1, ln: 2 },
    { d: 'M35 108.4H84.6V111.2H35Z', c: '#262a33', ln: 0 },
    { d: rr(31.2, 99.6, 3.4, 20, 1.6), c: '#e4eaec', m: 'gloss', sh: 0.8, hl: 0.6, ln: 1.2 },
  ],
  fx: 'pulse',
  live: `<path d="${STRIPS}" fill="#eafff8" opacity="0"><animate attributeName="opacity" values="0;.85;0;0" keyTimes="0;.18;.5;1" dur="2.6s" repeatCount="indefinite"/></path>`,
};

// ---- Star fleet: the Planet Frame -----------------------------------------------------------------

const RIVET_XS = [24, 42, 78, 96];
const STAR_RIVETS = sides(RIVET_XS.map((x) => sparkle(x, 5.8, 2.8)).join(''));
const TWINKLE = [0, 1, 2, 3]
  .map((side) =>
    RIVET_XS.map((x, i) => {
      const d = sides(sparkle(x, 5.8, 3.4), [side]);
      const begin = ((side * 4 + i) * 0.37) % 3;
      return `<path d="${d}" fill="#ffffff" opacity="0"><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.08;.2;1" dur="3s" begin="${begin.toFixed(2)}s" repeatCount="indefinite"/></path>`;
    }).join(''),
  )
  .join('');

const planet: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#2c2242', m: 'gloss', sh: 3, hl: 2, ln: 2.4 },
    { d: 'M20 12.8Q12.8 12.8 12.8 20V100Q12.8 107.2 20 107.2H100Q107.2 107.2 107.2 100V20Q107.2 12.8 100 12.8Z', c: '#8e44c8', st: true, ln: 0.9 },
    { d: STAR_RIVETS, c: '#ffe9a0', ln: 0.7, lc: '#5a4410' },
    { d: sides(range(30, 90, 12).map((x) => ell(x + 3, 5.8, 0.6)).join('')), c: '#b9a8d8', ln: 0, lo: true },
    // moons at the corners
    { d: corners(ell(7.6, 7.6, 3.6)), c: '#3fe0b0', m: 'gloss', sh: 1, hl: 0.7, ln: 1 },
    // the crest: a violet ringed planet
    ...big([
      { d: tiltedEll(60, 9.4, 16.4, 4.4, -12) + tiltedEll(60, 9.4, 13.2, 2.6, -12, true), c: '#b8913e', m: 'gold', ln: 1.2 },
      { d: ell(60, 9.4, 7.8), c: '#7d4bc4', m: 'gloss', sh: 1.8, hl: 1.1, ln: 1.6 },
      { d: 'M53.6 7.4C56.4 6.6 59 8 62.6 7.2C64.2 6.8 65.6 7 66.8 7.6', c: '#5a3196', st: true, ln: 0.9, lo: true },
      { d: ringFront(60, 9.4, 16.4, 4.4, 3.2, -12), c: '#e3bd5c', m: 'gold', sh: 0.6, hl: 0.4, ln: 1.2 },
    ], 1.35, 2.6, 1),
    // the seat: a comet streaking in from the left, its tail in two tones
    { d: 'M66 104.4C55 103.2 42 105.4 30.4 110.2C42 114.4 55 116.6 66 115.6Z', c: '#3fe0b0', sh: 1.6, hl: 0, ln: 1.6, op: 0.95 },
    { d: 'M66 106.6C58 106 49 107.6 41 110.2C49 112.8 58 114 66 113.4Z', c: '#c9fff0', ln: 0 },
    { d: ell(66, 110, 6.2), c: '#f4fffb', m: 'gloss', sh: 1.4, hl: 0, ln: 1.6, lc: '#18695a' },
  ],
  fx: 'twinkle',
  live: TWINKLE,
};

// ---- The top rank: the Admiralty Frame ------------------------------------------------------------

/** A fouled anchor: shank, arms in a wide crescent and broad flukes (a cable hangs from its ring, never across it). */
const ANCHOR = 'M58.5 7.4H61.5V23Q67.8 22.4 70.6 18L68.4 17.4L73.2 14.2L74.4 19.6L72.4 19Q69.2 26 60 27Q50.8 26 47.6 19L45.6 19.6L46.8 14.2L51.6 17.4L49.4 18Q52.2 22.4 58.5 23Z';
/** The cable drapes from the ring to both ends of the stock (a cable wound round the shank reads as a letter). */
const ANCHOR_CABLE = 'M60 5.4C54.2 5.6 50.2 7.6 49.2 10.4M60 5.4C65.8 5.6 69.8 7.6 70.8 10.4';
const ROPE = range(14.6, 101, 4.4).map((x) => `M${x} 10.6L${x + 4.6} 0.8`).join('');
const ROPE_LIGHT = range(14.6, 101, 4.4).map((x) => `M${x + 1.6} 10.6L${x + 6.2} 0.8`).join('');

const admiralty: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: '#d8a93c', m: 'gold', sh: 3, hl: 2.2, ln: 2.4 },
    // the rope's lay: dark grooves and a lit strand on every turn
    { d: sides(ROPE), c: '#8e6016', st: true, ln: 1.1 },
    { d: sides(ROPE_LIGHT), c: '#ffe7a6', st: true, ln: 0.6, op: 0.85, lo: true },
    // stars at the corners and in the middle of the left and right sides
    { d: corners(star(8.2, 8.2, 5, 5.4, 2.3)) + sides(star(60, 5.8, 5, 4.4, 1.9), [1, 3]), c: '#fff3d0', sh: 0.8, hl: 0, ln: 1, lc: '#6a4a0c' },
    // the crest: a fouled anchor on a violet-black cartouche; its cable hangs in a loose loop to one side
    { d: ell(60, 14.4, 14.8, 13), c: '#2b2140', m: 'gloss', sh: 1.8, hl: 0, ln: 2, lc: '#6a4a0c' },
    { d: ANCHOR_CABLE, c: '#8e6016', st: true, ln: 2.6 },
    { d: ANCHOR_CABLE, c: '#fff0c8', st: true, ln: 1.3 },
    { d: rr(48.4, 8.6, 23.2, 3.2, 1.5), c: '#f0c04a', m: 'gold', sh: 0.8, hl: 0.5, ln: 1.3 },
    { d: ANCHOR, c: '#f0c04a', m: 'gold', sh: 1.3, hl: 0.7, ln: 1.5 },
    { d: ell(60, 5.4, 2.8) + cw(60, 5.4, 1.3), c: '#f0c04a', m: 'gold', ln: 1.2 },
    // the seat: an amethyst in a gold setting, rope flourishes to each side
    { d: pair('M34.6 112.2C38.6 106.6 45.4 105.4 50.6 108.8M36.4 113.6C40.4 115.6 45.8 115.2 49.6 112.6'), c: '#a8781e', st: true, ln: 2.6 },
    { d: pair('M34.6 112.2C38.6 106.6 45.4 105.4 50.6 108.8M36.4 113.6C40.4 115.6 45.8 115.2 49.6 112.6'), c: '#f0c04a', st: true, ln: 1.3 },
    { d: ell(60, 110.4, 11.6, 9.2), c: '#e0ae3e', m: 'gold', sh: 1.6, hl: 1, ln: 1.8 },
    { d: 'M54.6 103.6H65.4L68.6 107.6V113.2L65.4 117.2H54.6L51.4 113.2V107.6Z', c: '#9b5de5', m: 'gloss', sh: 1.8, hl: 1.1, ln: 1.3 },
    { d: 'M54.6 103.6L57.4 108.4H62.6L65.4 103.6M51.4 113.2L57.4 112.4L54.6 117.2M68.6 113.2L62.6 112.4L65.4 117.2M57.4 108.4V112.4M62.6 108.4V112.4', c: '#5f2f9e', st: true, ln: 0.7, lo: true },
  ],
  fx: 'shimmer',
};

export const SERVICE_FRAMES: Record<ServiceFrameId, FrameArt> = { tusk, crest, helm, gorget, red_tab, wings, pennant, planet, admiralty };

/** Each service frame's ring colour (the bevel behind the art and the plate's edge). */
export const SERVICE_FRAME_COLORS: Record<ServiceFrameId, string> = {
  tusk: '#c39a68',
  crest: '#a8793a',
  helm: '#a87c4c',
  gorget: '#4a3b2e',
  red_tab: '#666d62',
  wings: '#6f7148',
  pennant: '#e4eaec',
  planet: '#2c2242',
  admiralty: '#d8a93c',
};
