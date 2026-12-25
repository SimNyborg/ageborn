/**
 * The lead's marks in the world (queue item 28 prototype; item28-unit-control.md 6.11): the plume over a led troop
 * and the cream ring at its feet, for both sides, the strike's steady glow while armed and the strike's burst.
 *
 * - **Take:** the plume drops in from 24 px above with an overshoot (220 ms, back-out) and a ring ripples out from
 *   the feet to 1.6x (300 ms).
 * - **Lead:** the plume sways ±6° on a 2 s cycle and swings with follow-through when the troop starts or stops.
 * - **End:** the plume folds with a small spin (180 ms) and the ring melts; on a death the plume tumbles down with
 *   the body and fades.
 * - **Strike:** while armed a steady cream glow at the weapon (no blinking, U15); the blow throws a cream burst of
 *   6-8 shards over the contact (half with Lite; a plain fading flash with Reduce motion).
 * - **Opponent:** the same plume and ring on their troop; their ring keeps the enemy's diamond shape (6.12: no colour
 *   alone).
 *
 * Code-drawn with plain Graphics, as the Hold flag is (`holdFlag.ts`); the P1 build moves the plume into the visual
 * manifest (`fx.lead_plume`, per-age shapes later). Presentation only: the sim owns every time (B5).
 */
import { Container, Graphics } from 'pixi.js';
import type { Pt, Side } from '@/contracts';

const CREAM = 0xfff0c8;
const CREAM_HI = 0xffffff;
const INK = 0x2a1c10;
const STEM = 0xb98a4a;
const TAKE_DROP_MS = 220;
const RIPPLE_MS = 300;
const FOLD_MS = 180;
const DIE_MS = 520;
const BURST_MS = 300;
const SWAY_MS = 2000;
const SWAY_DEG = 6;
/**
 * The plume's height (px). The design's 18 / 24 px read as a speck at game scale next to the troops (checked in
 * Playwright at 844 x 390), so the prototype draws it a third larger.
 */
const PLUME_PHONE_PX = 24;
const PLUME_DESK_PX = 32;
/** The plume's foot stands this far above the top of the HP bar (px). */
const PLUME_GAP_PX = 3;

/** One led troop as drawn this frame (world lu, y up negative). */
export interface LeadDraw {
  id: number;
  /** Feet. */
  x: number;
  y: number;
  /** The top of its HP bar (the plume stands just above it). */
  barY: number;
  /** Half its body width (lu), for the ring. */
  half: number;
  /** Strike armed: the glow at `glow` (the weapon). */
  armed: boolean;
  glow: Pt;
  /** +1 when it faces right. */
  dir: 1 | -1;
}

export interface LeadMarksInput {
  /** World scale (px per lu). */
  scale: number;
  /** Phones draw the 18 px plume, desktops 24 px. */
  phone: boolean;
  reduce: boolean;
  lite: boolean;
  colors: [number, number];
  mySide: Side;
  led: [LeadDraw | null, LeadDraw | null];
}

function backOut(t: number): number {
  const s = 1.9;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/** The plume's outline in its own px frame (base at 0,0, tip up, facing right), from the HUD icon's 24-box path. */
function drawPlume(g: Graphics, h: number, band: number): void {
  const k = h / 21;
  const P = (x: number, y: number): [number, number] => [(x - 12) * k, (y - 22.5) * k];
  const m = (x: number, y: number): void => {
    const [a, b] = P(x, y);
    g.moveTo(a, b);
  };
  const c = (x1: number, y1: number, x2: number, y2: number, x: number, y: number): void => {
    const [a1, b1] = P(x1, y1);
    const [a2, b2] = P(x2, y2);
    const [a, b] = P(x, y);
    g.bezierCurveTo(a1, b1, a2, b2, a, b);
  };
  g.clear();
  // the stem
  m(12, 22.5);
  g.lineTo(...P(12, 15));
  g.stroke({ color: INK, width: 2.8 * k, cap: 'round' });
  m(12, 22.5);
  g.lineTo(...P(12, 15));
  g.stroke({ color: STEM, width: 1.3 * k, cap: 'round' });
  // the feather: a cream body, a team band at its root, a dark outline and one highlight (two-tone cel)
  m(12, 15.6);
  c(6.2, 13.8, 5.4, 6.4, 12.6, 1.6);
  c(11.8, 5.6, 17.6, 8.4, 15.6, 13);
  c(14.9, 14.6, 13.6, 15.6, 12, 15.6);
  g.closePath();
  g.fill({ color: CREAM });
  g.stroke({ color: INK, width: 1.5 * k, join: 'round' });
  // the shade side (the back curve), a darker cream
  m(12.6, 1.6);
  c(11.8, 5.6, 17.6, 8.4, 15.6, 13);
  c(15, 10, 12.6, 6, 12.6, 1.6);
  g.closePath();
  g.fill({ color: 0xe8cf98 });
  m(12, 15.6);
  c(9.6, 14.8, 8.4, 13.4, 8, 11.8);
  c(10, 13, 13.4, 13.4, 15.4, 12.9);
  c(14.8, 14.5, 13.5, 15.6, 12, 15.6);
  g.closePath();
  g.fill({ color: band });
  g.stroke({ color: INK, width: 1 * k, join: 'round' });
  m(11.2, 4.8);
  c(8.6, 7.4, 8.6, 10, 9.6, 11.6);
  g.stroke({ color: CREAM_HI, width: 1.3 * k, cap: 'round', alpha: 0.85 });
}

interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
}

interface Burst {
  x: number;
  y: number;
  t: number;
  shards: Shard[];
  plain: boolean;
}

/** One side's mark: the plume container (moved and turned each frame) and its state. */
class SideMark {
  readonly plume = new Container();
  readonly plumeG = new Graphics();
  id = 0;
  /** ms since the take. */
  t = 1e9;
  /** The last drawn state, for the fold and the death. */
  last: LeadDraw | null = null;
  ending: { t: number; die: boolean; from: LeadDraw } | null = null;
  vx = 0;
  lean = 0;
  drawnH = 0;
  drawnBand = -1;
  drawnDir = 0;

  constructor() {
    this.plume.addChild(this.plumeG);
  }
}

export class LeadMarks {
  /** Under the units: the rings. */
  readonly under = new Graphics();
  /** Over the units: the plumes, the glow and the bursts. */
  readonly over = new Container();
  private readonly glow = new Graphics();
  private readonly bursts = new Graphics();
  private readonly sides: [SideMark, SideMark] = [new SideMark(), new SideMark()];
  private timeMs = 0;
  private readonly live: Burst[] = [];
  private seed = 1;

  constructor() {
    this.under.label = 'leadRings';
    this.over.label = 'leadMarks';
    this.under.eventMode = 'none';
    this.over.eventMode = 'none';
    this.over.addChild(this.glow, this.sides[0].plume, this.sides[1].plume, this.bursts);
  }

  /** A troop died while led: its plume tumbles with the body (the next update sees it gone). */
  died(side: Side, id: number): void {
    const s = this.sides[side];
    if (s.id === id && s.last) {
      s.ending = { t: 0, die: true, from: s.last };
      s.id = 0;
    }
  }

  /** The strike's burst at a contact point (world lu), thrown along `dir`. */
  burst(at: Pt, dir: 1 | -1, o: { reduce: boolean; lite: boolean }): void {
    const n = o.reduce ? 0 : o.lite ? 4 : 7;
    const shards: Shard[] = [];
    for (let i = 0; i < n; i++) {
      // a fixed fan with a small seeded jitter (view only)
      this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
      const j = (this.seed % 1000) / 1000 - 0.5;
      const a = (-0.95 + (1.9 * i) / Math.max(1, n - 1)) * 1.1 + j * 0.25;
      const sp = 0.16 + ((this.seed >> 10) % 100) / 1000;
      shards.push({ x: 0, y: 0, vx: Math.cos(a) * sp * dir, vy: Math.sin(a) * sp - 0.05, rot: a });
    }
    this.live.push({ x: at.x, y: at.y, t: 0, shards, plain: o.reduce });
    if (this.live.length > 6) this.live.shift();
  }

  hide(): void {
    for (const s of this.sides) {
      s.id = 0;
      s.ending = null;
      s.last = null;
      s.plume.visible = false;
    }
    this.under.clear();
    this.glow.clear();
    this.bursts.clear();
    this.live.length = 0;
  }

  update(dtMs: number, i: LeadMarksInput): void {
    this.timeMs += dtMs;
    const px = 1 / Math.max(0.01, i.scale);
    this.under.clear();
    this.glow.clear();
    for (const side of [0, 1] as const) this.updateSide(side, dtMs, i, px);
    this.drawBursts(dtMs, px);
  }

  private updateSide(side: Side, dt: number, i: LeadMarksInput, px: number): void {
    const s = this.sides[side];
    const d = i.led[side];
    const mine = side === i.mySide;
    if (d && d.id !== s.id) {
      // a new lead (or a switch): the old plume folds where it was, the new one drops in
      if (s.id !== 0 && s.last) s.ending = { t: 0, die: false, from: s.last };
      s.id = d.id;
      s.t = 0;
      s.vx = 0;
      s.lean = 0;
    } else if (!d && s.id !== 0) {
      if (s.last) s.ending = { t: 0, die: false, from: s.last };
      s.id = 0;
    }
    const h = (i.phone ? PLUME_PHONE_PX : PLUME_DESK_PX) * px;
    const band = i.colors[side];
    if (s.drawnH !== h || s.drawnBand !== band) {
      // drawn in px (the container scales it into lu)
      drawPlume(s.plumeG, i.phone ? PLUME_PHONE_PX : PLUME_DESK_PX, band);
      s.drawnH = h;
      s.drawnBand = band;
    }
    s.plume.scale.set(px * (d?.dir ?? s.last?.dir ?? 1), px);
    if (d) {
      s.t += dt;
      const prevX = s.last && s.last.id === d.id ? s.last.x : d.x;
      const vx = dt > 0 ? ((d.x - prevX) / dt) * 1000 : 0;
      // follow-through: the plume trails the troop's change of speed and swings back
      s.vx += (vx - s.vx) * Math.min(1, dt / 120);
      const target = i.reduce ? 0 : Math.max(-14, Math.min(14, -s.vx * 0.22 * d.dir));
      s.lean += (target - s.lean) * Math.min(1, dt / 90);
      s.last = { ...d, glow: { ...d.glow } };
      const sway = i.reduce ? 0 : Math.sin((this.timeMs / SWAY_MS) * Math.PI * 2 + side) * SWAY_DEG;
      const drop = i.reduce ? 0 : (1 - backOut(clamp01(s.t / TAKE_DROP_MS))) * 24 * px;
      const fadeIn = i.reduce ? clamp01(s.t / 150) : clamp01(s.t / 80);
      s.plume.visible = true;
      s.plume.alpha = fadeIn;
      s.plume.position.set(d.x, d.barY - PLUME_GAP_PX * px - drop);
      s.plume.rotation = ((sway + s.lean) * Math.PI) / 180;
      this.ring(d, mine, 1, 1, px);
      // the take's ripple
      if (!i.reduce && !i.lite && s.t < RIPPLE_MS) {
        const k = s.t / RIPPLE_MS;
        this.ring(d, mine, 1 + 0.6 * k, (1 - k) * 0.9, px);
      }
      if (d.armed) this.drawGlow(d.glow, px);
    } else if (!s.ending) {
      s.plume.visible = false;
    }
    const e = s.ending;
    if (e) {
      e.t += dt;
      const f = e.from;
      if (e.die) {
        const k = clamp01(e.t / DIE_MS);
        s.plume.visible = !d;
        s.plume.alpha = 1 - k;
        s.plume.position.set(f.x - f.dir * 10 * k, f.barY - PLUME_GAP_PX * px + (f.y - f.barY) * k * k);
        s.plume.rotation = -f.dir * k * 1.7;
        if (k >= 1) s.ending = null;
      } else {
        const k = clamp01(e.t / (i.reduce ? 150 : FOLD_MS));
        // a switch draws the new plume; the old one only melts its ring
        if (!d) {
          s.plume.visible = true;
          s.plume.alpha = 1 - k;
          s.plume.position.set(f.x, f.barY - PLUME_GAP_PX * px);
          s.plume.rotation = i.reduce ? 0 : k * 1.2 * f.dir;
          s.plume.scale.set(px * f.dir * (1 - 0.6 * k), px * (1 - k));
        }
        this.ring(f, mine, 1 + 0.25 * k, 1 - k, px);
        if (k >= 1) s.ending = null;
      }
    }
  }

  /** The ring at the feet: a circle for your troop, the enemy's diamond for theirs (6.12). */
  private ring(d: LeadDraw, mine: boolean, grow: number, alpha: number, px: number): void {
    if (alpha <= 0.01) return;
    const g = this.under;
    const rx = (d.half * 1.35 + 8 * px) * grow;
    const ry = (7 + 3 * px) * grow;
    const y = d.y + 1;
    const draw = (): void => {
      if (mine) g.ellipse(d.x, y, rx, ry);
      else g.poly([d.x - rx, y, d.x, y - ry, d.x + rx, y, d.x, y + ry], true);
    };
    draw();
    g.stroke({ color: INK, width: 4.2 * px, alpha: 0.55 * alpha });
    draw();
    g.stroke({ color: CREAM, width: 2.4 * px, alpha: 0.95 * alpha });
    draw();
    g.fill({ color: CREAM, alpha: 0.12 * alpha });
  }

  /** The armed strike: a steady glow at the weapon (no blinking, U15). */
  private drawGlow(at: Pt, px: number): void {
    const g = this.glow;
    g.circle(at.x, at.y, 11 * px).fill({ color: CREAM, alpha: 0.18 });
    g.circle(at.x, at.y, 7 * px).fill({ color: CREAM, alpha: 0.38 });
    g.circle(at.x, at.y, 3.6 * px).fill({ color: CREAM_HI, alpha: 0.95 });
  }

  private drawBursts(dt: number, px: number): void {
    const g = this.bursts;
    g.clear();
    for (let n = this.live.length - 1; n >= 0; n--) {
      const b = this.live[n] as Burst;
      b.t += dt;
      const k = b.t / BURST_MS;
      if (k >= 1) {
        this.live.splice(n, 1);
        continue;
      }
      // the flash: a cream disc that swells and fades
      const r = (8 + 16 * Math.sqrt(k)) * px;
      g.circle(b.x, b.y, r).fill({ color: CREAM, alpha: (b.plain ? 0.55 : 0.75) * (1 - k) });
      if (!b.plain) g.circle(b.x, b.y, r * 1.25).stroke({ color: CREAM_HI, width: 2 * px, alpha: 0.8 * (1 - k) });
      for (const s of b.shards) {
        const d = b.t * px * 1.6;
        const x = b.x + s.vx * d * 60;
        const y = b.y + s.vy * d * 60 + 0.5 * 0.0004 * b.t * b.t * px * 60;
        const len = (7 - 4 * k) * px;
        const w = 2.6 * px;
        const ca = Math.cos(s.rot);
        const sa = Math.sin(s.rot);
        const dx = ca * len * Math.sign(s.vx || 1);
        const dy = sa * len;
        g.poly([x - dx, y - dy, x - sa * w, y + ca * w, x + dx, y + dy, x + sa * w, y - ca * w], true)
          .fill({ color: CREAM, alpha: 1 - k })
          .stroke({ color: INK, width: 1 * px, alpha: 0.7 * (1 - k) });
      }
    }
  }
}
