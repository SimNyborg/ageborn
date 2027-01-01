/**
 * The free starter parts of the avatar (AUDIT §6.3): every player owns these. Drawn in a 120 × 120 box
 * to the art sheet (§3.1, §3.2): chunky rounded shapes, a cel shadow band on the lower edge of each
 * part, one highlight sliver, colour-matched outlines (3.5 units outside, half that inside). Part ids
 * match `src/content/raw/avatar.ts`.
 */
import { mix, shade } from './color';
import { both, ell, mirrorPath, rr } from './path';
import type { PartArt, PartLibrary, Shape, Tone } from './types';

const S = (d: string, c: Tone, o: Partial<Shape> = {}): Shape => ({ d, c, ...o });
/** A stroke line. */
const L = (d: string, c: Tone, ln: number, o: Partial<Shape> = {}): Shape => ({ d, c, st: true, ln, ...o });

const pt = (cx: number, cy: number, rx: number, ry: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [Math.round((cx + Math.cos(a) * rx) * 100) / 100, Math.round((cy + Math.sin(a) * ry) * 100) / 100];
};

/** Scalloped curve segments along an ellipse from angle a0 to a1 (degrees, 0 = right, -90 = top). */
export function bumps(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, out: number): string {
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const m = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const e = a0 + ((a1 - a0) * (i + 1)) / n;
    const [qx, qy] = pt(cx, cy, rx * (1 + out), ry * (1 + out), m);
    const [ex, ey] = pt(cx, cy, rx, ry, e);
    d += `Q${qx} ${qy} ${ex} ${ey}`;
  }
  return d;
}

// ---------------------------------------------------------------------------------------------
// Face shapes (with ears and cheeks)
// ---------------------------------------------------------------------------------------------

function face(d: string, halfW: number, earY = 55): PartArt {
  const ex = 60 - halfW + 0.8;
  const ear = ell(ex, earY, 5.6, 7.6);
  return {
    layers: {
      ears: [
        S(ear + mirrorPath(ear), 'skin', { sh: 3, ln: 3 }),
        L(`M${ex + 1.6} ${earY - 4}Q${ex - 1.8} ${earY} ${ex + 1.6} ${earY + 4}` + mirrorPath(`M${ex + 1.6} ${earY - 4}Q${ex - 1.8} ${earY} ${ex + 1.6} ${earY + 4}`), 'skin', 1.8, { lc: 'inner', lo: true }),
      ],
      face: [S(d, 'skin', { sh: 7, hl: 2.2 }), S(both(ell(43.8, 65.4, 4.6, 2.7)), '#d88a7a', { ln: 0, op: 0.34, lo: true })],
    },
  };
}

const FACES: PartLibrary = {
  face_round: face(ell(60, 52, 29, 30.5), 29),
  face_oval: face(ell(60, 51.5, 26.5, 31.5), 26.5),
  face_square: face('M31 46C31 27 43 20 60 20C77 20 89 27 89 46V61C89 76 78 84.5 60 84.5C42 84.5 31 76 31 61Z', 29),
  face_long: face('M34.5 47C34.5 26 45 18 60 18C75 18 85.5 26 85.5 47V64C85.5 79 75 87 60 87C45 87 34.5 79 34.5 64Z', 25.5, 56),
  face_heart: face('M30 47C30 27 43 20 60 20C77 20 90 27 90 47C90 64 78 79 60 85C42 79 30 64 30 47Z', 30),
};

// ---------------------------------------------------------------------------------------------
// Eyes (left eye at 48.4, 53.4; mirrored to 71.6), the troops' head kit (queue item 55, T-R4)
// ---------------------------------------------------------------------------------------------
//
// The kit's eye (`art/blender/ageborn_art/heads.py`): a big white with a big near-black pupil, outlined in its own
// grey, and skin-coloured lids over it for a sleepy, sly, narrowed or angry eye; a shut eye is a happy closed arc.
// The eye tint only warms the pupil (`pupil`), as the troops show no iris.

const EX = 48.4;
const EY = 53.4;

/** The eye white (`eye`), outlined in its own grey with a soft lower band. */
const white = (d: string): Shape => S(both(d), 'eye', { ln: 1.6, sh: 1.6 });
/** The pupil, with a sheen on its upper left. */
const pupil = (r: number, cx = EX + 0.9, cy = EY + 0.8, ry = r * 1.1): Shape => S(both(ell(cx, cy, r, ry)), 'pupil', { ln: 0, hl: r * 0.32 });
/** The catch light. */
const glint = (r: number, cx = EX - 0.4, cy = EY - 1.4): Shape => S(both(ell(cx, cy, r)), 'white', { ln: 0, op: 0.92 });

/**
 * A lid over an elliptical eye white: skin from the white's top down to the lid line, `lid` 0..1 of the eye's height,
 * the line dropping `tilt` units toward the nose (angry, +) or toward the ear (sad, -). A polygon along the white's
 * own top arc, so the lid's outline follows the eye.
 */
function lidPath(cx: number, cy: number, rx: number, ry: number, lid: number, tilt: number): string {
  const yl = cy - ry + 2 * ry * lid;
  const line = (x: number): number => yl + (tilt * (x - cx)) / rx;
  const top = (x: number): number => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  const n = 40;
  const xs: number[] = [];
  for (let i = 0; i <= n; i += 1) xs.push(cx - rx + (2 * rx * i) / n);
  const inside = xs.filter((x) => top(x) < line(x));
  if (inside.length < 2) return '';
  const r1 = (v: number): number => Math.round(v * 100) / 100;
  const pts = inside.map((x) => `${r1(x)} ${r1(top(x))}`);
  const a = inside[0]!;
  const b = inside[inside.length - 1]!;
  return `M${r1(a)} ${r1(line(a))}L${pts.join('L')}L${r1(b)} ${r1(line(b))}Z`;
}

/** A lid in skin with its edge in the skin's own dark and a shadow under the edge. */
const lid = (cx: number, cy: number, rx: number, ry: number, k: number, tilt = 0): Shape => S(both(lidPath(cx, cy, rx, ry, k, tilt)), 'skin', { ln: 1.6, lc: 'ink', sh: 1.2 });
/** A shut eye: the happy closed arc (the kit's lid 1), in the skin's own dark. */
const shut = (d: string, w = 2.6): Shape => L(both(d), 'ink', w);
/** A lower lid or bag: a light crease. */
const crease = (d: string): Shape => L(both(d), 'skin', 1.4, { lc: 'inner', lo: true });

const EYES: PartLibrary = {
  eyes_bright: { layers: { eyes: [white(ell(EX, EY, 7, 7.8)), pupil(3.6), glint(1.25)] } },
  eyes_wide: { layers: { eyes: [white(ell(EX, EY - 0.4, 7.4, 8.8)), pupil(2.9, EX + 0.5, EY + 0.2), glint(1.1, EX - 0.4, EY - 1.6)] } },
  eyes_happy: { layers: { eyes: [shut('M41.4 55.4Q48.4 47.2 55.4 55.4', 2.8)] } },
  eyes_sleepy: { layers: { eyes: [white(ell(EX, EY, 7, 7.2)), pupil(3.3, EX + 0.8, EY + 2), lid(EX, EY, 7, 7.2, 0.5)] } },
  eyes_sharp: { layers: { eyes: [white(ell(EX, EY, 7, 7.4)), pupil(3.2, EX + 1.2, EY + 1.2), glint(1, EX + 0.2, EY + 0.2), lid(EX, EY, 7, 7.4, 0.42, 1.8)] } },
  eyes_round: { layers: { eyes: [white(ell(EX, EY, 5.6, 6.2)), pupil(3.7, EX + 0.5, EY + 0.6, 4.1), glint(1.15, EX - 0.8, EY - 1.2)] } },
  eyes_almond: {
    layers: {
      eyes: [white('M40.8 54Q48.4 45 56 53.4Q48.4 61 40.8 54Z'), pupil(3.3, EX + 0.9, EY + 0.6), glint(1.05, EX - 0.2, EY - 0.8), lid(EX + 0.2, EY + 0.2, 7.6, 6.6, 0.16, 0.6)],
    },
  },
  eyes_wink: {
    layers: {
      eyes: [
        S(ell(EX, EY, 7, 7.8), 'eye', { ln: 1.6, sh: 1.6 }),
        S(ell(EX + 0.9, EY + 0.8, 3.6, 3.96), 'pupil', { ln: 0, hl: 1.15 }),
        S(ell(EX - 0.4, EY - 1.4, 1.25), 'white', { ln: 0, op: 0.92 }),
        L('M64.6 55.4Q71.6 47.2 78.6 55.4', 'ink', 2.8),
      ],
    },
  },
  eyes_tired: { layers: { eyes: [white(ell(EX, EY, 7, 7.4)), pupil(3.2, EX + 0.8, EY + 1.4), lid(EX, EY, 7, 7.4, 0.36, -1.2), crease('M42.6 62.6Q48.4 64.8 54.2 62.6')] } },
  eyes_starry: {
    layers: {
      eyes: [white(ell(EX, EY - 0.2, 7.4, 8.4)), pupil(4.2, EX + 0.6, EY + 0.6), glint(1.6, EX - 0.8, EY - 1.8), S(both(ell(EX + 2.4, EY + 2.6, 0.9)), 'white', { ln: 0, op: 0.9 })],
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Brows: the kit's dark shapes (the hair a step darker), a rounded bar with its own outline
// ---------------------------------------------------------------------------------------------

/** A brow: the outline drawn as a wider stroke under the brow's own (round caps make the ends). */
const brow = (d: string, w = 4.2): Shape[] => [L(both(d), 'brow', w + 1.8, { lc: 'line' }), L(both(d), 'brow', w)];

const BROWS: PartLibrary = {
  brows_determined: { layers: { brows: brow('M40.8 42.2L54.4 46.2', 4.4) } },
  brows_raised: { layers: { brows: brow('M41.4 43.2Q47.6 38 54.2 40.8') } },
  brows_arched: { layers: { brows: brow('M40.8 44.8Q45.6 38.6 54.4 41.6', 4) } },
  brows_bushy: { layers: { brows: brow('M40.6 44.4Q47 38.8 54.8 42', 6) } },
  brows_thin: { layers: { brows: brow('M41.6 43Q47.8 40.2 54 42', 2.4) } },
  brows_scarred: {
    layers: {
      brows: [...brow('M40.8 42.2L54.4 46.2', 4.4), L('M69.4 41L72.6 49.6', 'skin', 2), L('M69.4 41L72.6 49.6', 'skin', 0.9, { lc: 'inner', lo: true })],
    },
  },
  brows_uni: { layers: { brows: [L('M40.6 43.6Q50 39.4 60 42.4Q70 39.4 79.4 43.6', 'brow', 6.2, { lc: 'line' }), L('M40.6 43.6Q50 39.4 60 42.4Q70 39.4 79.4 43.6', 'brow', 4.4)] } },
  brows_worried: { layers: { brows: brow('M41.2 45.2L54.2 40.8') } },
};

// ---------------------------------------------------------------------------------------------
// Noses: the kit's (a ball, a button, a long one, a hook, a broad one, a small one), skin with the rim and band
// ---------------------------------------------------------------------------------------------

const nose = (d: string, o: Partial<Shape> = {}): Shape => S(d, 'skin', { ln: 1.7, lc: 'ink', sh: 2.2, hl: 1.2, ...o });
const nostrils = (y: number, dx: number): Shape => S(both(ell(60 - dx, y, 1.1, 0.8)), 'skinDark', { ln: 0, op: 0.75, lo: true });

const NOSES: PartLibrary = {
  nose_button: { layers: { nose: [nose(ell(60, 62.6, 5, 4.2), { sh: 1.9 })] } },
  nose_round: { layers: { nose: [nose(ell(60, 62.8, 6.8, 5.5), { sh: 2.4, hl: 1.4 }), nostrils(65.2, 2.9)] } },
  nose_long: { layers: { nose: [nose('M60 52.6Q65 60 65.2 63.6Q65.2 67.8 60 67.8Q54.8 67.8 54.8 63.6Q55 60 60 52.6Z', { sh: 2.2 })] } },
  nose_hook: { layers: { nose: [nose('M58.4 53Q68.8 58 66.2 64.8Q64.2 68.4 59.4 67.4Q55.4 66.6 56 63.4Q57.8 61.8 59.4 59Q60.4 56.2 58.4 53Z')] } },
  nose_wide: { layers: { nose: [nose(ell(60, 63.6, 8.2, 5), { sh: 2.2 }), nostrils(65.6, 3.8)] } },
  nose_small: { layers: { nose: [nose(ell(60, 63, 3.8, 3.2), { sh: 1.5, hl: 0.9 })] } },
};

// ---------------------------------------------------------------------------------------------
// Mouths: the kit's dark mouth (`mouth`), its teeth (`tooth`) and a rose tongue, edged in the skin's own dark
// ---------------------------------------------------------------------------------------------

const mouth = (d: string, o: Partial<Shape> = {}): Shape => S(d, 'mouth', { ln: 1.6, lc: 'ink', ...o });
const TONGUE = '#d88a7a';

const MOUTHS: PartLibrary = {
  mouth_smile: { layers: { mouth: [mouth('M52.6 69.2Q60 72.6 67.4 69.2Q65.6 75.8 60 76Q54.4 75.8 52.6 69.2Z'), S('M55.8 73.4Q60 72 64.2 73.4Q62.4 75.4 60 75.4Q57.6 75.4 55.8 73.4Z', TONGUE, { ln: 0, op: 0.9, lo: true })] } },
  mouth_grin: {
    layers: {
      mouth: [
        mouth('M51 68.6Q60 71.4 69 68.6Q67 79.4 60 79.6Q53 79.4 51 68.6Z'),
        S('M53 69.6Q60 72 67 69.6L66.4 72Q60 74 53.6 72Z', 'tooth', { ln: 0 }),
        S('M55.8 76.4Q60 74.6 64.2 76.4Q62.2 78.6 60 78.6Q57.8 78.6 55.8 76.4Z', TONGUE, { ln: 0, lo: true }),
      ],
    },
  },
  mouth_flat: { layers: { mouth: [mouth(rr(53.4, 69.8, 13.2, 3.2, 1.6))] } },
  mouth_shout: {
    layers: {
      mouth: [mouth(ell(60, 72.4, 5.6, 6.2)), S('M55.4 68.8Q60 67.4 64.6 68.8L64.2 70.6Q60 69.4 55.8 70.6Z', 'tooth', { ln: 0 }), S(ell(60, 76, 3.4, 2.1), TONGUE, { ln: 0 })],
    },
  },
  mouth_smirk: { layers: { mouth: [mouth('M53.4 71.6Q61 73.6 67 68.4Q66.6 73.8 61.4 75.2Q56.6 75.8 53.4 71.6Z')] } },
  mouth_whistle: { layers: { mouth: [mouth(ell(61, 71.6, 2.7, 3.1))] } },
  mouth_toothy: {
    layers: {
      mouth: [
        mouth('M50.4 68.6Q60 79 69.6 68.6Q60 72 50.4 68.6Z', { c: 'tooth' }),
        L('M55.6 70.6V74.2M60 71.2V75.6M64.4 70.6V74.2', 'ink', 0.9, { op: 0.5, lo: true }),
      ],
    },
  },
  mouth_gap: {
    layers: {
      mouth: [mouth('M51.6 68.8Q60 78.8 68.4 68.8Q60 71.6 51.6 68.8Z'), S('M53.4 70H58.8V73Q55.6 72.8 53.6 71.2ZM61.2 70H66.6L66.4 71.2Q64.4 72.8 61.2 73Z', 'tooth', { ln: 0 })],
    },
  },
  mouth_laugh: {
    layers: {
      mouth: [
        mouth('M49.6 67.6Q60 85.4 70.4 67.6Q60 70.6 49.6 67.6Z'),
        S('M51.6 68.6Q60 71.2 68.4 68.6L67.4 70.8Q60 73 52.6 70.8Z', 'tooth', { ln: 0 }),
        S('M54.4 77.4Q60 73.8 65.6 77.4Q60 81.8 54.4 77.4Z', TONGUE, { ln: 0 }),
      ],
    },
  },
  mouth_frown: { layers: { mouth: [mouth('M52.6 74.6Q60 67.4 67.4 74.6Q60 71.6 52.6 74.6Z')] } },
};

// ---------------------------------------------------------------------------------------------
// Facial hair (hair tone; drawn under the mouth)
// ---------------------------------------------------------------------------------------------

const MOUSTACHE = 'M60 65.6Q53 64 48.2 67.8Q46.4 70.8 49 71.4Q54 68.8 60 69Q66 68.8 71 71.4Q73.6 70.8 71.8 67.8Q67 64 60 65.6Z';

const FACIAL: PartLibrary = {
  beard_none: { layers: {} },
  beard_stubble: {
    layers: {
      beard: [S('M35.6 63Q37.6 80.6 60 84.4Q82.4 80.6 84.4 63Q78.6 72.4 68.4 74.6Q60 70.4 51.6 74.6Q41.4 72.4 35.6 63ZM52 66.4Q60 63.6 68 66.4Q60 67.6 52 66.4Z', 'hair', { ln: 0, op: 0.32 })],
    },
  },
  beard_full: {
    layers: {
      beard: [
        S('M32.4 57Q32.6 87.6 60 93Q87.4 87.6 87.6 57Q84 72 72.6 74.6Q66.4 68.6 60 69.4Q53.6 68.6 47.4 74.6Q36 72 32.4 57Z', 'hair', { sh: 5, hl: 1.6, ln: 3 }),
        L('M50 80Q52 84 51 87M60 82V89M70 80Q68 84 69 87', 'hair', 1.4, { lc: 'inner', lo: true }),
        S(MOUSTACHE, 'hair', { sh: 1.6, ln: 2.2 }),
      ],
    },
  },
  beard_moustache: { layers: { beard: [S(MOUSTACHE, 'hair', { sh: 1.6, hl: 0.8, ln: 2.4 })] } },
  beard_goatee: {
    layers: {
      beard: [S('M54 76.2Q60 74.4 66 76.2Q66.6 85 60 87.8Q53.4 85 54 76.2Z', 'hair', { sh: 2.4, hl: 0.9, ln: 2.4 }), S('M60 66.2Q55 65 52 67.6Q51.4 69.4 53 69.4Q56 68 60 68.2Q64 68 67 69.4Q68.6 69.4 68 67.6Q65 65 60 66.2Z', 'hair', { ln: 2 })],
    },
  },
  beard_chops: { layers: { beard: [S(both('M30.6 49L36.4 49.4Q37.6 64 47 72.4Q40.4 76.6 34 70.2Q29.6 62 30.6 49Z'), 'hair', { sh: 3, hl: 1, ln: 2.6 })] } },
  beard_braided: {
    layers: {
      beard: [
        S('M33.4 58Q34 82 50 87.6L60 88.6L70 87.6Q86 82 86.6 58Q83 71.6 72.4 74.2Q66.4 68.6 60 69.4Q53.6 68.6 47.6 74.2Q37 71.6 33.4 58Z', 'hair', { sh: 4.4, hl: 1.4, ln: 3 }),
        S(ell(60, 92.4, 4.4, 3.8), 'hair', { sh: 1.6, ln: 2.4 }),
        S(ell(60, 99, 3.8, 3.4), 'hair', { sh: 1.4, ln: 2.4 }),
        S(rr(56.2, 102, 7.6, 3.2, 1.4), '#c9a227', { m: 'gold', ln: 1.8, hl: 0.8 }),
        S(MOUSTACHE, 'hair', { sh: 1.6, ln: 2.2 }),
      ],
    },
  },
  beard_handlebar: {
    layers: {
      beard: [S(both('M60 65.4C55 63.4 49 63.8 45 66.8C43 68.4 40.6 68 40 66C39.6 64.6 40.6 63.4 41.8 64C41.4 65.4 42.8 65.8 44.2 64.6C49 61.4 55 62 60 63Z'), 'hair', { sh: 1.2, ln: 2.2 })],
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Hair (16 styles; `hairBack` behind the head, `hairFront` over it)
// ---------------------------------------------------------------------------------------------

const H = (d: string, o: Partial<Shape> = {}): Shape => S(d, 'hair', { sh: 4, hl: 2, ln: 3.2, cast: 2.6, ...o });
const strand = (d: string): Shape => L(d, 'hair', 1.5, { lc: 'inner', lo: true });

const curlsTop = (): string => {
  const [x0, y0] = pt(60, 40, 33, 27, 165);
  return `M${x0} ${y0}${bumps(60, 40, 33, 27, 165, 375, 11, 0.12)}C87 42 80 36.4 70 37Q64 40.4 58 37.6Q51 40.4 46 37C38.8 36.6 33 41 ${x0} ${y0}Z`;
};
const afroBack = (): string => {
  const [x0, y0] = pt(60, 42, 40, 35, 0);
  return `M${x0} ${y0}${bumps(60, 42, 40, 35, 0, 360, 16, 0.12)}Z`;
};
const wildBack = (): string => `M24 70L18 58L24 52L16 40L26 36L22 22L34 24L36 12L46 18L52 6L60 14L68 6L74 18L84 12L86 24L98 22L94 36L104 40L96 52L102 58L96 70L84 66L80 74L72 64H48L40 74L36 66Z`;

const HAIR: PartLibrary = {
  hair_bald: { layers: { hairFront: [S(ell(49, 28.4, 6.4, 3.2), '#ffffff', { ln: 0, op: 0.28, lo: true })] }, capped: { hairFront: [] } },
  hair_crop: {
    layers: { hairFront: [H('M30 48C28 26 42 15.6 60 15.6C78 15.6 92 26 90 48C88.4 40.6 84.4 35 78.4 32.6C70 36.4 55.6 37.2 44 33.2C38 36 33.2 41 30 48Z'), strand('M48 22Q52 27 52 33M66 21Q68 26 70 32')] },
  },
  hair_spikes: {
    layers: {
      hairFront: [H('M30 46L26.4 29.6L37 33.6L35.6 17.6L46 25.4L52 9.6L60 23L68 9.6L74 25.4L84.4 17.6L83 33.6L93.6 29.6L90 46C86.4 38.4 80.4 34 74 33.2C66 36 54 36 46 33.2C39.6 34 33.6 38.4 30 46Z', { sh: 3.4 })],
    },
  },
  hair_long: {
    layers: {
      hairBack: [S('M27.6 46C26 22 42 13.6 60 13.6C78 13.6 94 22 92.4 46L95.6 96C87 100.4 78.6 98.4 74.4 92.4V62H45.6V92.4C41.4 98.4 33 100.4 24.4 96Z', 'hair', { sh: 5, ln: 3.2 })],
      hairFront: [H('M29 50C27 26 42 14.6 60 14.6C78 14.6 93 26 91 50C88.6 38.4 80.6 30.4 70 28.4C62 34.4 50 36.6 36 38.6C33 41.4 30.4 45.4 29 50Z'), strand('M56 18Q62 24 66 29M44 22Q50 28 52 34')],
    },
  },
  hair_topknot: {
    layers: {
      hairBack: [S(ell(60, 12.6, 8.4, 7.4), 'hair', { sh: 3, hl: 1.6, ln: 3 })],
      hairFront: [H('M30 46C28.6 26 42.4 17 60 17C77.6 17 91.4 26 90 46C86.6 38.6 78 33.6 60 33.6C42 33.6 33.4 38.6 30 46Z'), S(rr(55, 17.4, 10, 4.2, 1.6), '#b83a3a', { ln: 2, sh: 1.2 })],
    },
  },
  hair_mohawk: {
    layers: {
      hairFront: [
        S('M30.4 46C29.6 27 43 18.6 60 18.6C77 18.6 90.4 27 89.6 46C86 38 76 33.4 60 33.4C44 33.4 34 38 30.4 46Z', 'hair', { ln: 0, op: 0.3 }),
        H('M52.4 35C50 22 52 9.6 60 4.6C68 9.6 70 22 67.6 35C63.6 36.8 56.4 36.8 52.4 35Z', { sh: 3 }),
      ],
    },
    capped: { hairFront: [] },
  },
  hair_braids: {
    layers: {
      hairBack: [S(both('M26.4 50Q22.4 58 27.2 64Q22.4 70 27.2 76Q22.4 82 27.2 88Q24.4 94 30 98.4L36 96.4Q38.2 90.4 34.2 88Q38.2 82 34.2 76Q38.2 70 34.2 64Q38.2 58 34.2 50Z'), 'hair', { sh: 2.6, hl: 1.2, ln: 2.8 })],
      hairFront: [H('M29.4 50C27.6 26 42 15 60 15C78 15 92.4 26 90.6 50C88 40 82 34 74 31.6C68 31.6 62.4 28 60 22.6C57.6 28 52 31.6 46 31.6C38 34 32 40 29.4 50Z')],
    },
  },
  hair_bob: {
    layers: {
      hairBack: [S('M26.6 46C25 22 42 13.6 60 13.6C78 13.6 95 22 93.4 46L94.4 76.6C86.4 80.6 80.4 78.6 78.4 74.6H41.6C39.6 78.6 33.6 80.6 25.6 76.6Z', 'hair', { sh: 5, ln: 3.2 })],
      hairFront: [H('M28.8 52C27 26 42 14.8 60 14.8C78 14.8 93 26 91.2 52L88 53C86.6 45 84.6 40.6 82.4 39.4H37.6C35.4 40.6 33.4 45 32 53Z')],
    },
  },
  hair_curls: { layers: { hairFront: [H(curlsTop(), { sh: 3.4 })] } },
  hair_afro: {
    layers: { hairBack: [S(afroBack(), 'hair', { sh: 6, hl: 2.4, ln: 3.2 })], hairFront: [H(curlsTop(), { sh: 3, ln: 2.6 })] },
    capped: { hairFront: [] },
  },
  hair_ponytail: {
    layers: {
      hairBack: [S('M75 30C92.6 29 101.4 46 97 67C94.8 77.4 88.4 83.4 83.6 81.2C87.6 68.6 87.4 54.6 79.4 44.6Z', 'hair', { sh: 4, hl: 1.6, ln: 3 })],
      hairFront: [H('M30 47C28.6 26 42.4 16.4 60 16.4C77.6 16.4 91.4 26 90 47C87 39.6 80.6 34.6 72 33.6C64 35.6 52 35.6 46 33C38.6 35.6 33 40 30 47Z')],
    },
  },
  hair_sidepart: {
    layers: { hairFront: [H('M29 50C27 26 42 15 60 15C80 15 93 26 91 50C90 44 87 39 82 36.4C72 36.4 58 33.4 50.4 26.4C46.4 34.4 38.4 40.4 29 50Z'), strand('M52 20Q62 26 76 28')] },
  },
  hair_buzz: { layers: { hairFront: [S('M30.4 46C29.6 26 43 17.8 60 17.8C77 17.8 90.4 26 89.6 46C86 38.4 76 33.6 60 33.6C44 33.6 34 38.4 30.4 46Z', 'hair', { ln: 2, op: 0.85, sh: 2, cast: 1.6 })] } },
  hair_bun: {
    layers: {
      hairBack: [S(ell(60, 13.6, 11.4, 9.4), 'hair', { sh: 3.6, hl: 1.8, ln: 3 })],
      hairFront: [H('M30 47C28.6 26 42.4 17 60 17C77.6 17 91.4 26 90 47C86.6 38.6 77 33.4 60 33.4C43 33.4 33.4 38.6 30 47Z'), strand('M46 22Q54 26 58 33M74 22Q66 26 62 33')],
    },
  },
  hair_wild: {
    layers: {
      hairBack: [S(wildBack(), 'hair', { sh: 5, hl: 2, ln: 3.2 })],
      hairFront: [H('M29 50L30 34L38 36L40 22L50 30L56 16L62 28L70 18L74 32L84 26L82 38L91 40L91 50C87 42 80 38 72 36.6Q64 40 56 37Q46 40 40 38C35 40 31 44 29 50Z', { sh: 3 })],
    },
    capped: { hairFront: [] },
  },
  hair_tiedback: {
    layers: {
      hairBack: [S(ell(60, 18.6, 7, 4.6), 'hair', { sh: 2, ln: 2.6 })],
      hairFront: [H('M30.4 48C29.4 26 43 16.4 60 16.4C77 16.4 90.6 26 89.6 48C86 36.6 76 30.6 60 30.6C44 30.6 34 36.6 30.4 48Z', { sh: 3 }), strand('M40 30Q50 22 60 21.4M80 30Q70 22 60 21.4M48 32Q54 25 60 24.4')],
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Starter headwear (today's six hats, so every legacy look keeps its hat)
// ---------------------------------------------------------------------------------------------

const METAL = '#9aa0a6';
const GOLD = '#e8b23a';
/** The Carbineer's grey felt and the Trench Raider's olive, as their renders show them lit. */
const FELT = '#8c8883';
const OLIVE = '#6f7453';
/** The Hoplite's polished bronze, its aged dark, the verdigris rim and the red horsehair crest. */
const BRONZE = '#dcaa48';
const BRONZE_DK = '#9a6428';
const VERD = '#4f8f7f';
const CREST = '#b8453a';
/** The bronze's polished sheen, the specular streaks that tell metal from hair. */
const SHEEN = '#fff1c8';
/** The General's blackened iron. */
const IRON = '#4d535c';

/** An almond leaf centred at (cx, cy), `len` long, `w` wide, turned by `deg`. */
function leafAt(cx: number, cy: number, len: number, w: number, deg: number): string {
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const r = (v: number): number => Math.round(v * 100) / 100;
  const p = (u: number, t: number): string => `${r(cx + ux * u - uy * t)} ${r(cy + uy * u + ux * t)}`;
  return `M${p(-len / 2, 0)}Q${p(0, -w)} ${p(len / 2, 0)}Q${p(0, w)} ${p(-len / 2, 0)}Z`;
}

/** The Javelineer's laurel sprig: three pairs of leaves along a twig over the brow, rising toward the temple. */
function sprig(): string {
  let d = '';
  for (let i = 0; i < 3; i += 1) {
    const x = 45.6 - i * 4.4;
    const y = 36 + i * 2.2;
    d += leafAt(x - 0.8, y - 2.8, 7.6, 2.6, -150 + i * 4) + leafAt(x + 0.8, y + 2.4, 7.6, 2.6, -210 + i * 4);
  }
  return d;
}

const HATS: PartLibrary = {
  hat_none: { layers: {} },
  // The Hoplite's helmet (T-R4: a hat means its troop; id kept for old saves; D9 of the R4 review): an Attic helmet in
  // polished bronze, read as a helmet even at 30 px. A raised brow ridge arches over each eye and runs down into a
  // short nose guard; the cheek pieces hang from the temples in the aged dark bronze, cut round the eyes and parted
  // from the face by their ink line. The tall red horsehair crest stands upright on its verdigris holder and sweeps
  // back, its top kept under y 9 so the Profile and Customize rings do not cut it (art/blender/units/hoplite.py,
  // `B.helmet`, the incised temple scroll).
  hat_horned_helm: {
    capsHair: true,
    hidesHairBack: true,
    hidesEars: true,
    layers: {
      hatBack: [
        S('M52.6 15.6C51.4 11.4 57.6 9 66 9.4C78 10 88.4 14.4 93.6 22.8Q97.8 30.2 96.6 39.4Q92.6 31.4 86.8 26.8Q76.4 19 63.4 17.8Z', CREST, {
          sh: 3,
          hl: 1.4,
          ln: 3,
          fx: 'av-sway',
        }),
        L('M58 13.2Q66 11 76 12.6M60.4 15.8Q72 13.6 84 18.6M70 16.6Q84 18.6 92.4 28.6', CREST, 1.2, { lc: 'inner', lo: true }),
      ],
      hat: [
        S('M27 47C26 26 41 17 60 17C79 17 94 26 93 47L91 43.6Q84 39.5 79.2 36.8Q71.6 33.7 64.8 37.3Q61.8 39.2 60 41.5Q58.2 39.2 55.2 37.3Q48.4 33.7 40.8 36.8Q36 39.5 29 43.6Z', BRONZE, {
          m: 'gold',
          sh: 5,
          hl: 2.4,
          cast: 1.6,
        }),
        L('M38.6 23.6Q46 19.6 54 19.4', SHEEN, 1.6, { op: 0.8 }),
        L('M44.4 32.4Q37.2 33.2 37.6 27.8Q38.4 23.8 42.4 24.4Q45.4 25.4 44.4 28.4Q43.2 30.4 41.2 28.8', BRONZE, 1.3, { lc: 'inner', lo: true }),
        S(both('M28.2 42.6L38.6 41.6Q40.6 50 39.8 57.6Q41 62.8 46.6 64L45.8 76.4L35.4 76Q30.4 71.4 29.4 64.6Z'), BRONZE_DK, {
          m: 'gold',
          sh: 2.2,
          hl: 1.6,
          ln: 3,
          cast: 1.6,
        }),
        L(both('M32 47.6Q32.4 60 35.6 70.6'), SHEEN, 1.3, { op: 0.75 }),
        S(both(ell(35.4, 45.6, 1.1)) + both(ell(41.2, 70.8, 1.1)), SHEEN, { ln: 0, op: 0.9, lo: true }),
        S('M28.6 41.6Q36 37.4 41 34.6Q48.4 31.6 55.6 35.2Q58.4 36.8 60 38.6Q61.6 36.8 64.4 35.2Q71.6 31.6 79 34.6Q84 37.4 91.4 41.6L91 45.6Q84 41.6 79.4 39Q71.6 35.8 65.2 39.4Q62.6 41.2 62.4 43.6L61.6 57Q60 59.6 58.4 57L57.6 43.6Q57.4 41.2 54.8 39.4Q48.4 35.8 40.6 39Q36 41.6 29 45.6Z', BRONZE, {
          m: 'gold',
          sh: 1.6,
          hl: 1.1,
          ln: 2.8,
          cast: 1.4,
        }),
        L('M30.6 44.2Q36 41 40.8 38.4Q48.4 35 55 38.6M65 38.6Q71.6 35 79.2 38.4Q84 41 89.4 44.2', VERD, 1.1, { lo: true }),
        S(rr(56.2, 12.6, 7.6, 6.2, 1.8), VERD, { sh: 1.4, hl: 0.8, ln: 2.4 }),
      ],
    },
  },
  // The Javelineer's headband (T-R4: a hat means its troop): the red band with its verdigris laurel sprig over the
  // brow and the ties trailing behind (art/blender/units/javelineer.py).
  hat_headband: {
    layers: {
      hat: [
        S('M88.6 41.6L101 36.6L99.6 45.6ZM88.6 44L99.8 50.2L93 53Z', '#a83c32', { ln: 2.4, sh: 1.2, fx: 'av-sway' }),
        S('M29 39.6C40 33.6 80 33.6 91 39.6V47.2C80 41.2 40 41.2 29 47.2Z', '#c0473a', { sh: 2.4, hl: 1.1, ln: 3, cast: 2 }),
        S(sprig(), '#4f8f7f', { ln: 1.6, sh: 1, hl: 0.8 }),
        L('M35.2 42.6Q40.6 37.4 47.6 35.4', '#3e7266', 1.2, { lo: true }),
      ],
    },
  },
  // The Carbineer's slouch hat (T-R4): grey felt, a very wide soft brim that dips at the front, a pinched crown, a
  // leather band and the brim's stitched binding (art/blender/units/carbineer.py, `slouch_hat`).
  hat_ranger_hat: {
    capsHair: true,
    layers: {
      hat: [
        // the brim first: the crown hides its far half and sits on its near half
        S('M14.6 38.4Q17 32.4 30 31.4Q60 28 90 31.4Q103 32.4 105.4 38.4Q101.6 42.6 88.6 41.8Q74 40.8 60 46.6Q46 40.8 31.4 41.8Q18.4 42.6 14.6 38.4Z', FELT, { sh: 2.6, hl: 1.2, cast: 2.6 }),
        L('M20 39.2L24 40M29 40.6L33 40.8M87 40.8L91 40.6M96 40L100 39.2', '#56524e', 1.1, { lo: true }),
        S('M36.4 36.6C35.6 20 44.6 11.4 60 11.4C75.4 11.4 84.4 20 83.6 36.6Q60 40.6 36.4 36.6Z', FELT, { sh: 4.2, hl: 2 }),
        L('M51.6 15.8Q60 20.4 68.4 15.8', FELT, 1.8, { lc: 'inner' }),
        S('M36.2 29.6C46 32.2 74 32.2 83.8 29.6V36.4Q60 40.4 36.2 36.4Z', '#7a5236', { sh: 1.6, hl: 1, ln: 2.4 }),
      ],
    },
  },
  // The General's crown (id kept for old saves): a blackened iron circlet edged in gold, two short gold spikes and,
  // over the brow, the Ageborn emblem, the hourglass on its bronze shield (Wordmark), so the General's rank is the
  // game's own and not a storybook king's.
  hat_tin_crown: {
    layers: {
      hat: [
        S(both('M34.4 33.4Q37.6 26 38.8 19.6Q40 26 43.2 33.4Z') + both('M42.4 33.4Q45.6 24 46.6 15.4Q47.6 24 50.8 33.4Z'), GOLD, { m: 'gold', sh: 1.2, hl: 0.9, ln: 2.6, cast: 1.6 }),
        S(rr(31.6, 31.4, 56.8, 9.6, 3.6), IRON, { m: 'metal', sh: 2.4, hl: 1.2, ln: 3, cast: 2 }),
        L('M34.4 32.8H85.6M34.4 39.8H85.6', GOLD, 1.3, { lo: true }),
        S(both(ell(38.6, 36.3, 1.3)) + both(ell(47.2, 36.3, 1.3)), '#d8dde2', { ln: 0, lo: true }),
        S('M50.6 19.4Q60 15.4 69.4 19.4V30.6Q69.4 38.4 60 42.6Q50.6 38.4 50.6 30.6Z', BRONZE, { m: 'gold', sh: 3, hl: 1.4, ln: 3, cast: 1.6 }),
        S('M55.4 23H64.6Q64.6 26.8 60.8 29.6Q64.6 32.4 64.6 36.6H55.4Q55.4 32.4 59.2 29.6Q55.4 26.8 55.4 23Z', '#3a2a1e', { ln: 0 }),
        S('M57.2 33.6Q60 31.6 62.8 33.6V35.4H57.2Z', GOLD, { m: 'gold', ln: 0, lo: true }),
      ],
    },
  },
  // The Trench Raider's Brodie (T-R4): the wide "soup bowl" brim, the band, khaki netting, the rim's rivets and worn
  // paint, and the chin strap (art/blender/units/trench_raider.py).
  hat_olive_helmet: {
    capsHair: true,
    layers: {
      hat: [
        L('M34 44Q34.6 61 42 70M86 44Q85.4 61 78 70', '#4e5238', 2.2, { lo: true }),
        // the brim first: the dome hides its far half and sits on its near half
        S(ell(60, 39.6, 46, 5.6), OLIVE, { sh: 2.4, hl: 1.2, cast: 2 }),
        S([24, 36, 48, 60, 72, 84, 96].map((x) => ell(x, 43.6 - ((x - 60) / 46) ** 2 * 2.2, 0.9)).join(''), '#9aa07e', { ln: 0, lo: true }),
        S('M33.4 38.6C33.4 22.6 45 14.6 60 14.6C75 14.6 86.6 22.6 86.6 38.6Q60 42.4 33.4 38.6Z', OLIVE, { sh: 4.4, hl: 2.2 }),
        L('M40.4 30.6Q52 22.4 66.4 18.2M50 31.8Q64 24.2 81.6 27.6', '#b8a67a', 1, { op: 0.55, lo: true }),
        S(ell(50.6, 22.6, 2.4, 1.4) + ell(72, 29.4, 1.8, 1.1), '#8a8e70', { ln: 0, lo: true }),
        S('M33.4 32.6C44 35.2 76 35.2 86.6 32.6V38.6Q60 42.4 33.4 38.6Z', '#4e5238', { sh: 1.4, hl: 0.8, ln: 2.2 }),
      ],
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Tops (cloth tint)
// ---------------------------------------------------------------------------------------------

export const BODY = 'M12 124C12 104 22 95 40 91L50 88.6H70L80 91C98 95 108 104 108 124Z';
const body = (c: Tone = 'cloth', o: Partial<Shape> = {}): Shape => S(BODY, c, { hl: 2.6, ln: 3.5, ...o });
/** Arm-side shading that gives the bust volume (drawn after the body fill, before details). */
const sides = (c: Tone = 'clothDark'): Shape => S(both('M14.6 124C14.6 106 21 98 31 93.8C28 104 27.6 114 29.4 124Z'), c, { ln: 0, op: 0.42 });
const chinShade = (c: Tone = 'clothDark'): Shape => S('M45 90Q60 101 75 90Q60 95.6 45 90Z', c, { ln: 0, op: 0.55 });
const fold = (d: string, c: Tone = 'cloth'): Shape => L(d, c, 1.6, { lc: 'inner', lo: true });

const TOPS: PartLibrary = {
  // The Javelineer's tunic (T-R4): its verdigris brooches pin it at the shoulders.
  top_tunic: {
    layers: {
      body: [body(), sides(), fold('M38 104Q40 112 38 122M82 104Q80 112 82 122')],
      collar: [
        S('M50 88.6L60 102L70 88.6Z', 'skin', { ln: 0, sh: 3 }),
        L('M49 88.6L60 103L71 88.6', 'clothLight', 3),
        S(both(ell(37.4, 97.6, 3.6)), '#4f8f7f', { m: 'gloss', ln: 1.6, sh: 1.2, hl: 1 }),
        S(both(ell(37.4, 97.6, 1.4)), '#78ae9f', { ln: 0, lo: true }),
      ],
    },
  },
  top_hoodie: {
    layers: {
      body: [body(), sides(), S(rr(40, 108, 40, 14, 5), 'clothDark', { ln: 2, lc: 'inner', op: 0.9 })],
      collar: [
        S('M36.4 93C40 83.6 50 83 60 85.6C70 83 80 83.6 83.6 93C77 98.6 68.6 96 60 98.4C51.4 96 43 98.6 36.4 93Z', 'clothDark', { sh: 2, hl: 1.2, ln: 3 }),
        L('M54 96.6V108M66 96.6V108', 'white', 1.8),
        S(both(ell(54, 109, 1.4)), 'white', { ln: 0.8, lc: 'ink' }),
      ],
    },
  },
  // The Carbineer's kit (T-R4): the cream neckerchief knotted at the throat and the leather bandolier with its brass
  // cartridge tips over the vest.
  top_vest: {
    layers: {
      body: [
        body('#efe6d6'),
        S('M14 124C14 104 24 96 41 92L50 89.6L56 124Z', 'cloth', { sh: 0, hl: 1.6, ln: 3, m: 'matte' }),
        S('M106 124C106 104 96 96 79 92L70 89.6L64 124Z', 'cloth', { hl: 1.6, ln: 3, m: 'matte' }),
        L('M28 104L34 104M86 104L92 104', 'clothLight', 1.6, { lo: true }),
        S('M27.4 98.4L35.4 93.6L91.6 124H79.4Z', '#7a6050', { sh: 1.4, hl: 1, ln: 2.4 }),
        S([0.18, 0.38, 0.58, 0.78].map((t) => ell(33.2 + t * 50, 97.4 + t * 24.6, 1.5, 2)).join(''), '#b8a776', { m: 'gold', ln: 1, hl: 0.7, lo: true }),
      ],
      collar: [
        L('M51 89L60 96.4L69 89', '#d8ccb4', 2.4),
        S('M52.4 92.6Q60 89.6 67.6 92.6Q66 98.6 60 99.4Q54 98.6 52.4 92.6Z', '#d8cdb6', { sh: 1.4, hl: 0.8, ln: 2 }),
        S('M56.6 98.6L53 107.4L57.8 106.4L60 99.6ZM63.4 98.6L67 107.4L62.2 106.4L60 99.6Z', '#d8cdb6', { sh: 1, ln: 1.8, fx: 'av-sway' }),
      ],
    },
  },
  top_tee: {
    layers: {
      body: [body(), sides(), fold('M28 106Q30 114 28 122M92 106Q90 114 92 122')],
      collar: [chinShade(), L('M47.4 89.4Q60 97.4 72.6 89.4', 'clothDark', 3.6)],
    },
  },
  // The Trench Raider's kit (T-R4): the khaki webbing brace and the breast pocket over the padded jacket.
  top_padded: {
    layers: {
      body: [
        body(),
        sides(),
        L('M18 106Q60 112 102 106M14 117Q60 123 106 117', 'clothDark', 1.8, { lo: true }),
        L('M60 96V124', 'clothDark', 2),
        S(rr(30.6, 100.4, 15, 10.4, 2), 'cloth', { sh: 1.4, hl: 0.8, ln: 2 }),
        S('M30.6 100.4H45.6V104.6Q38.1 107.4 30.6 104.6Z', 'clothDark', { ln: 1.6, sh: 0.8 }),
        S('M71.4 91.6L78.6 90.4L82.6 124H75.4Z', '#b8a67a', { sh: 1.2, hl: 0.8, ln: 2 }),
        S(rr(73.4, 104.4, 8.4, 5.6, 1.2), '#8a7c56', { m: 'gold', ln: 1.4, hl: 0.6, lo: true }),
      ],
      collar: [S('M44 84.6Q60 90 76 84.6L78 94Q60 100 42 94Z', 'clothDark', { sh: 2, hl: 1, ln: 3 }), S(both(ell(56, 103, 1.3)) + both(ell(56, 113, 1.3)), '#c9c2b4', { ln: 0.8, lc: 'ink', lo: true })],
    },
  },
  top_robe: {
    layers: {
      body: [body(), sides(), S('M50 88.6L74 124H66L46 90Z', 'clothLight', { ln: 2, lc: 'inner' }), fold('M28 104Q31 113 29 122')],
      collar: [S('M50 88.6L60 98L70 88.6Z', 'skin', { ln: 0, sh: 2 }), S('M16 112Q60 122 104 110L104 116Q60 128 16 118Z', '#c9a227', { m: 'gold', ln: 2, sh: 1.4, hl: 0.8 })],
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Starter accessories
// ---------------------------------------------------------------------------------------------

const ACCESSORIES: PartLibrary = {
  acc_none: { layers: {} },
  acc_war_paint: { layers: { faceAcc: [S(both('M37.4 57.6L47.6 59.2L47.4 61.8L37.4 60.8Z') + both('M38.4 62.6L46.6 63.8L46.4 65.6L38.6 65Z'), '#b83a3a', { ln: 0, op: 0.85 })] } },
  acc_freckles: {
    layers: {
      faceAcc: [S(both(ell(42.6, 61.6, 0.9)) + both(ell(45.6, 63.4, 0.8)) + both(ell(46.4, 60.2, 0.75)) + both(ell(43, 64.8, 0.7)), 'skinDark', { ln: 0, op: 0.6, lo: true })],
    },
  },
  acc_bandage: {
    layers: {
      faceAcc: [S('M63 59.4L76 55.2L77.6 60L64.6 64.2Z', '#efe3c8', { ln: 1.6, lc: 'inner', sh: 1 }), L('M68.6 58.6L71.4 61.2M71.4 58.6L68.6 61.2', '#c9a37a', 0.9, { lo: true })],
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Background plates (8): a soft radial light and a lit ring, in the art sheet's style
// ---------------------------------------------------------------------------------------------

const plate = (hex: string): PartArt => ({
  layers: {
    bg: [
      S('M0 0H120V120H0Z', hex as Tone, {
        ln: 0,
        grad: { kind: 'radial', cx: 0.5, cy: 0.38, r: 0.75, stops: [[0, mix(hex, '#ffffff', 0.32) as Tone], [0.62, hex as Tone], [1, shade(hex, 0.58) as Tone]] },
      }),
      S(ell(60, 54, 46), '#ffffff', { ln: 0, op: 0.1 }),
      L('M8 30L36 0M84 120L120 82', '#ffffff', 10, { op: 0.06, lo: true }),
    ],
  },
});

const BACKGROUNDS: PartLibrary = {
  bg_sky: plate('#4a8fd0'),
  bg_meadow: plate('#4caf6a'),
  bg_violet: plate('#9a5ad8'),
  bg_ember: plate('#d8603e'),
  bg_sun: plate('#e8b84a'),
  bg_lagoon: plate('#2fb0c4'),
  bg_rose: plate('#d86a9a'),
  bg_slate: plate('#5a6a80'),
};

/** Every starter part's art. */
export const STARTER_ART: PartLibrary = { ...FACES, ...EYES, ...BROWS, ...NOSES, ...MOUTHS, ...FACIAL, ...HAIR, ...HATS, ...TOPS, ...ACCESSORIES, ...BACKGROUNDS };

export { S, L, H as hairShape, body, sides, chinShade, fold, plate, METAL, GOLD };
