/**
 * Service rank art (queue item 9; design item9-item1 6.3 and 6.10): the nine service frames and the rank badges.
 *
 * **Every picture here is a placeholder** ({@link RANK_ART_PLACEHOLDER}): the final frames and badges are drawn by the
 * art track (P3, branch `ranks-art`) to 6.3 (a material and edge pattern of the army, a crest on the top band, a seat
 * on the bottom band where the badge sits). Until then these stand-ins keep the screens buildable behind the ranks
 * switch: the same 120-unit ring as the Codex frames, in the army's material colour, with a plain crest and seat, and
 * badges with the army's shape and 1-5 countable marks. They are tagged in data, and `rankArt.test.ts` fails if the
 * switch goes on or a service frame is released while any of them is still a placeholder (ai-tells rule 3).
 *
 * Pure: SVG strings, no DOM.
 */
import type { AgeId } from '@/contracts/ids';
import { ell, star } from './path';
import { shapesMarkup } from './render';
import type { Shape } from './types';

/** True while the art below is the stand-in; the art track sets it false with the final drawings. */
export const RANK_ART_PLACEHOLDER = true;

/** The frame ids whose art in this file is a placeholder (all nine until P3). */
export const PLACEHOLDER_FRAMES: ReadonlySet<string> = new Set(['tusk', 'crest', 'helm', 'gorget', 'red_tab', 'wings', 'pennant', 'planet', 'admiralty']);

// ---------------------------------------------------------------------------------------------
// Service frames (the 120-unit avatar box; the ring is the outer 11 units, as the Codex frames)
// ---------------------------------------------------------------------------------------------

interface ServiceFrameLook {
  /** The ring's material colour. */
  ring: `#${string}`;
  /** The edge pattern's colour (a line along the ring's middle). */
  edge: `#${string}`;
  /** The crest on the top band and the seat on the bottom band. */
  crest: `#${string}`;
  seat: `#${string}`;
  metal?: boolean;
}

/** 6.3's materials: rawhide, bronze, oak, dark wood, steel with a wine tab, olive canvas, ceramic, violet-black, gold rope. */
const SERVICE_LOOKS: Record<string, ServiceFrameLook> = {
  tusk: { ring: '#c9a27a', edge: '#8a6440', crest: '#f2ead8', seat: '#8a8378' },
  crest: { ring: '#c0843a', edge: '#e2ab5c', crest: '#6b4a2a', seat: '#b07830', metal: true },
  helm: { ring: '#8a6236', edge: '#5d646c', crest: '#9aa3ad', seat: '#6d4c2a' },
  gorget: { ring: '#5a3a24', edge: '#d6a640', crest: '#2f2a36', seat: '#d6a640' },
  red_tab: { ring: '#8d959e', edge: '#5f666e', crest: '#6f7446', seat: '#6e2333', metal: true },
  wings: { ring: '#6f7446', edge: '#9a9e6a', crest: '#c7ccd2', seat: '#c7ccd2' },
  pennant: { ring: '#e9eef2', edge: '#7fe0c4', crest: '#b8c4cc', seat: '#7fe0c4' },
  planet: { ring: '#2e2340', edge: '#d9c8ff', crest: '#7a5bc2', seat: '#d9c8ff' },
  admiralty: { ring: '#d9a73a', edge: '#f6dc98', crest: '#f6dc98', seat: '#a77bff', metal: true },
};

const OUTER = 'M0 0H120V120H0Z';
const INNER = 'M20 11Q11 11 11 20V100Q11 109 20 109H100Q109 109 109 100V20Q109 11 100 11Z';
const RING = OUTER + INNER;

/** The placeholder art of a service frame (for `ProfileArt`'s frame table), or undefined for other ids. */
export function serviceFrameShapes(id: string): Shape[] | undefined {
  const l = SERVICE_LOOKS[id];
  if (!l) return undefined;
  return [
    { d: RING, c: l.ring, ...(l.metal ? { m: 'metal' as const } : {}), sh: 3, hl: 2, ln: 2.4 },
    // the edge pattern: one line round the ring's middle
    { d: 'M22 5.6H98M114.4 22V98M98 114.4H22M5.6 98V22', c: l.edge, st: true, ln: 1.2, op: 0.85, lo: true },
    // the crest on the top band and the seat on the bottom band (the badge sits on it)
    { d: ell(60, 6, 11, 5.4), c: l.crest, sh: 1.2, hl: 0.8, ln: 1.4 },
    { d: 'M46 109H74Q76 109 76 111V117Q76 119 74 119H46Q44 119 44 117V111Q44 109 46 109Z', c: l.seat, sh: 1, hl: 0.7, ln: 1.3 },
  ];
}

/** Each service frame's metal (the plate outline and the ring behind the art). */
export const SERVICE_FRAME_COLORS: Record<string, string> = Object.fromEntries(Object.entries(SERVICE_LOOKS).map(([id, l]) => [id, l.ring]));

// ---------------------------------------------------------------------------------------------
// Badges (a 40-unit box): the army gives the shape, the grade 1-5 countable marks
// ---------------------------------------------------------------------------------------------

type BadgeKind = AgeId | 'top';

interface BadgeLook {
  body: string;
  c: `#${string}`;
  m?: 'metal' | 'gold' | 'gloss';
  mark: `#${string}`;
  /** One mark centred at (x, y). */
  markAt: (x: number, y: number) => string;
  /** Mark row height and spacing. */
  y: number;
  gap: number;
  stroke?: boolean;
}

const bar = (w: number, h: number) => (x: number, y: number) => `M${x - w / 2} ${y - h / 2}H${x + w / 2}V${y + h / 2}H${x - w / 2}Z`;
const stud = (r: number) => (x: number, y: number) => ell(x, y, r);
const chevron = (x: number, y: number) => `M${x - 9} ${y - 2.6}L${x} ${y + 1.4}L${x + 9} ${y - 2.6}V${y + 0.6}L${x} ${y + 4.6}L${x - 9} ${y + 0.6}Z`;
const starAt = (r: number) => (x: number, y: number) => star(x, y, 5, r, r * 0.45);

/** 6.2's badges, in the army order. */
const BADGES: Record<BadgeKind, BadgeLook> = {
  stone: { body: 'M9 6H31Q34 6 34 9L33 29Q20 37 7 29L6 9Q6 6 9 6Z', c: '#b98a5a', mark: '#d98a2b', markAt: bar(2.2, 14), y: 18, gap: 4.6 },
  bronze: { body: ell(20, 20, 15.5), c: '#c8893a', m: 'gold', mark: '#5a3414', markAt: stud(2.4), y: 20, gap: 5.5 },
  medieval: { body: 'M6 5H34V18Q34 31 20 37Q6 31 6 18Z', c: '#9aa3ad', m: 'metal', mark: '#3a3f55', markAt: bar(18, 2.4), y: 0, gap: 4.4 },
  gunpowder: { body: 'M4 8Q20 17 36 8L34 21Q20 35 6 21Z', c: '#d6a640', m: 'gold', mark: '#5a3a24', markAt: bar(2.2, 9), y: 20, gap: 4.6 },
  industrial: { body: 'M8 6H32Q34 6 34 8V32Q34 34 32 34H8Q6 34 6 32V8Q6 6 8 6Z', c: '#6e2333', mark: '#e8d9b0', markAt: chevron, y: 0, gap: 5.2 },
  modern: { body: 'M20 12Q11 8 2 10Q6 16 14 18Q9 21 10 26Q16 22 20 20Q24 22 30 26Q31 21 26 18Q34 16 38 10Q29 8 20 12Z', c: '#c7ccd2', m: 'metal', mark: '#2f3542', markAt: bar(10, 1.8), y: 0, gap: 3 },
  future: { body: 'M20 3L35 11.5V28.5L20 37L5 28.5V11.5Z', c: '#e9eef2', m: 'gloss', mark: '#2fb894', markAt: bar(14, 2.2), y: 0, gap: 4.6 },
  cosmic: { body: ell(20, 20, 11), c: '#5a3f8f', m: 'gloss', mark: '#fff1b8', markAt: starAt(2.6), y: 34, gap: 6.4 },
  top: {
    body: 'M18.6 6H21.4V30Q27 29 30 24L32 26Q27 34 20 34Q13 34 8 26L10 24Q13 29 18.6 30ZM14 12H26V14.6H14Z' + ell(20, 6, 3),
    c: '#d9a73a',
    m: 'gold',
    mark: '#fff1b8',
    markAt: starAt(2.4),
    y: 0,
    gap: 6,
  },
};

/** Mark centres: a row (horizontal marks stack in a column) centred on the badge. */
function markCentres(k: BadgeKind, n: number): [number, number][] {
  const b = BADGES[k];
  const out: [number, number][] = [];
  const vertical = k === 'medieval' || k === 'industrial' || k === 'modern' || k === 'future';
  for (let i = 0; i < n; i += 1) {
    const off = (i - (n - 1) / 2) * b.gap;
    if (k === 'top') {
      // five stars in an arc above the anchor
      const a = ((-90 + (i - 2) * 34) * Math.PI) / 180;
      out.push([20 + Math.cos(a) * 17.5, 21 + Math.sin(a) * 17.5]);
    } else if (vertical) out.push([20, 20 + off]);
    else out.push([20 + off, b.y]);
  }
  return out;
}

/** The badge's kind: its army, or the top rank's own anchor. */
export function badgeKind(army: AgeId, index: number, top: number): BadgeKind {
  return index >= top ? 'top' : army;
}

/** A rank badge as a standalone SVG (40-unit box): the army's shape with `grade` marks (1-5). */
export function badgeSvg(kind: BadgeKind, grade: number): string {
  const b = BADGES[kind];
  const marks = markCentres(kind, Math.max(1, Math.min(5, Math.trunc(grade)))).map(([x, y]) => b.markAt(x, y)).join('');
  const shapes: Shape[] = [];
  if (kind === 'cosmic') shapes.push({ d: ell(20, 20, 18, 5.2) + ell(20, 20, 14.5, 3), c: '#d9c8ff', sh: 0, hl: 0, ln: 1.4 });
  shapes.push({ d: b.body, c: b.c, ...(b.m ? { m: b.m } : {}), sh: 2, hl: 1.4, ln: 2 });
  shapes.push({ d: marks, c: b.mark, sh: 0, hl: 0, ln: 0.9 });
  const m = shapesMarkup(shapes, 'b');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>${m.defs}</defs>${m.body}</svg>`.replace(/§/g, 'rb');
}
