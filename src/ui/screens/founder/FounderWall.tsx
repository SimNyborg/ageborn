/**
 * The Founders' Wall (queue item 35, design item35 5.2, 6.4): a strip of cave wall with three hand places. A filled
 * hand is an ochre stencil (the sprayed halo around the bare-stone palm, `founderArt.ts`); an empty one is a faint
 * scratched outline waiting for its win.
 *
 * `press` plays the moment on one hand (0-based): a hand comes up from below, lifts a little (anticipation), presses
 * on the wall with a small squash, the ochre puffs out around it, and the hand lifts away and leaves the stencil
 * (Medium, about 1.6 s). Reduce motion keeps the stencil and fades it in.
 */
import './founder.css';
import { useMemo } from 'preact/hooks';
import { handPath, stencil } from '../../components/avatar/founderArt';
import { mapPath } from '../../components/avatar/path';
import { shapesMarkup } from '../../components/avatar/render';
import type { Shape } from '../../components/avatar/types';

/** Each hand place is 44 units wide; the wall is as wide as its places. */
const SLOT_W = 44;
const H = 52;
const SLOT_Y = 30;
const HAND = 10.5;
const WALL: `#${string}` = '#cdb68a';

/** The wall: a slab of limestone with an uneven top, a shaded foot, cracks and a few old ochre dots (drawn 132 wide). */
const SLAB: Shape[] = [
  { d: 'M4 9.6C14 6.2 26 7.8 38 5.6C52 3.2 64 6.6 78 4.4C92 2.4 104 6.2 116 4.8C122 4.2 127 6 128.4 9.4L129.6 42.6C129.8 46.4 127.6 48.6 123.4 48.8H8.8C4.6 48.6 2.4 46.4 2.6 42.6Z', c: WALL, sh: 3.4, hl: 2, ln: 2.2 },
  { d: 'M18 12.4L21.6 16.6L20.4 21M46 46.2L49.4 41.6L53.2 42.8M86.6 9.4L84.8 13.8M114.4 40.2L118.6 44.6', c: '#8a7048', st: true, ln: 0.7, op: 0.75, lo: true },
  { d: 'M10 14.4a1 1 0 1 0 0.01 0M44 10.6a0.9 0.9 0 1 0 0.01 0M92.6 11.2a0.9 0.9 0 1 0 0.01 0M121 13.6a0.8 0.8 0 1 0 0.01 0', c: '#b4472b', st: true, ln: 1.6, op: 0.6, lo: true },
];

let seq = 0;

/** The slab stretched to `w` units. */
const slabFor = (w: number): Shape[] => SLAB.filter((x, i) => w >= 88 || i === 0).map((x) => ({ ...x, d: mapPath(x.d, (px, py) => [(px * w) / 132, py]) }));

function wallMarkup(hands: number, total: number, press: number | null, prefix: string): string {
  const w = SLOT_W * total;
  const slab = shapesMarkup(slabFor(w), `${prefix}s`);
  let defs = slab.defs;
  let body = slab.body;
  for (let i = 0; i < total; i += 1) {
    const x = SLOT_W * i + SLOT_W / 2;
    const tilt = total === 1 ? -6 : i === 0 ? -8 : i === 1 ? 3 : 10;
    const filled = i < hands;
    if (filled) {
      const m = shapesMarkup(stencil(x, SLOT_Y, HAND, tilt, WALL), `${prefix}h${i}`);
      defs += m.defs;
      const cls = press === i ? 'fw-stencil fw-stencil--press' : 'fw-stencil';
      body += `<g class="${cls}" style="transform-origin:${x}px ${SLOT_Y - HAND * 0.3}px">${m.body}</g>`;
    } else {
      body += `<path class="fw-empty" d="${handPath(x, SLOT_Y, HAND, tilt)}" fill="none" stroke="#7d6845" stroke-width="0.9" stroke-dasharray="1.6 1.4" stroke-linejoin="round" opacity="0.7"/>`;
    }
    if (press === i) {
      // the pressing hand: a warm palm in the house outline, which comes, squashes and goes
      body +=
        `<g class="fw-press" style="transform-origin:${x}px ${SLOT_Y + HAND}px"><path d="${handPath(x, SLOT_Y, HAND * 1.04, tilt)}" fill="#e2aa7e" stroke="#7a4a2c" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<path d="${handPath(x - 0.6, SLOT_Y - 0.6, HAND * 0.7, tilt)}" fill="#f2c9a4" opacity="0.55"/></g>` +
        `<g class="fw-puff" style="transform-origin:${x}px ${SLOT_Y - 2}px">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle cx="${x}" cy="${SLOT_Y - 2}" r="2.4" fill="#c2552f" style="--k:${k}"/>`).join('')}</g>`;
    }
  }
  return `<defs>${defs}</defs>${body}`.replace(/§/g, prefix);
}

export interface FounderWallProps {
  hands: number;
  total: number;
  /**
   * `card`: Profile (about 200 px wide); `step`: the Result's founder step (shrinks on short screens); `welcome`: the
   * welcome card; `mark`: one large hand; `mini`: a chip.
   */
  size?: 'card' | 'step' | 'welcome' | 'mark' | 'mini';
  /** The hand (0-based) whose moment plays now. */
  press?: number | null;
  /** Change it to replay the press. */
  pressKey?: number;
  class?: string;
  testid?: string;
  /** The accessible name ("2 of 3 hands"); without it the wall is decorative. */
  label?: string;
}

export function FounderWall(p: FounderWallProps) {
  const id = useMemo(() => (seq = (seq + 1) % 1e6), []);
  const press = p.press ?? null;
  const html = useMemo(() => wallMarkup(p.hands, p.total, press, `fw${id}-`), [p.hands, p.total, press, id]);
  const size = p.size ?? 'card';
  return (
    <svg
      key={p.pressKey ?? 0}
      class={`fw fw--${size} ${p.class ?? ''}`}
      viewBox={`0 0 ${SLOT_W * p.total} ${H}`}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={p.label ? undefined : 'true'}
      data-testid={p.testid}
      data-hands={p.hands}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
