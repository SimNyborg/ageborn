/**
 * The drawing of the War Council III marks (queue item 12 P3; addendum A.6), in the look of the age
 * (`councilLooks.ts`). Loaded on demand by `councilMarks.ts` the first time a battle on content with paths makes a
 * mark, so the live game never carries it (review r1 finding 6).
 *
 * - **Troops** (`unit`): the line's Council pips on a dark pill in the team colour, at 1.5x, 4 lu under the role glyph
 *   and level trim. The render layer shows one plate per line and side, on that line's foremost troop (review r1
 *   finding 1); every ranked troop carries one, hidden unless it leads.
 * - **Turrets**: nothing at rank 0 (finding 7). From rank I the age's mount plate with a socket per rank, a band of the
 *   age's material round the foot per rank, and at rank III the branch's part beside the foot on the lane side.
 * - **Bases**: a wall course of the age on each of the base's runs per wall pick (Thick Walls, then Keep Walls on top),
 *   never across the door (finding 2).
 *
 * A new rank lands: the turret squashes and springs back, the new band drops onto it, the new pip pops from 1.6 with a
 * bright ring round the plate; the dust kicks out behind the plate 60 ms later, so the new pip is seen at once (finding
 * 5). At rank I the plate arrives with its pip. A wall course rises out of the ground. Reduce motion fades the new piece
 * in; Lite has no dust.
 */
import { Container, Graphics } from 'pixi.js';
import type { Side, TeamPreset } from '@/contracts/ids';
import { teamColor } from './palette';
import { councilLook, darken, drawBand, drawPlate, drawWall, lighten, WALL, type CouncilLook } from './councilLooks';
import { Bits, DEFAULT_MOTION, easeOutBack, easeOutCubic, type ViewMotion } from './adapters/world/upgradeFx';
import type { CouncilMarkKind } from './councilMarks';

/** Geometry in lu (part-local, feet at y 0). */
export const PIP = {
  /** Pip radius and outline. */
  r: 3.1,
  line: 1.1,
  /** Centre-to-centre spacing in a row. */
  step: 7.4,
  /** The troop plate's scale (review r2: 1.2x on the pill, at the left end of the enemy leader's HP bar row). */
  troopScale: 1.2,
  /** A turret's plate row: its centre this far below the turret's foot. */
  plateY: 6.5,
  /** The mount plate's width. */
  plateW: 29,
} as const;

/** Where the rank III part stands: beside the turret's foot on the lane side. */
const PART = { x: 27, y: PIP.plateY + 3.6 } as const;

/** A band's width bounds, and the share of the turret's narrower half it spans. */
const BAND_W = { min: 18, max: 40, k: 0.78, fallback: 26 } as const;

/** The dust waits this long after the stamp starts, so the new pip shows first. */
const DUST_DELAY_MS = 160;

/** One pip: an outline in the team colour darkened, a lighter rim, a cel-shaded lower crescent, one highlight. */
export function drawPip(g: Graphics, x: number, y: number, team: number, on: boolean, socket = 0x1c1f26): void {
  const { r, line } = PIP;
  if (!on) {
    // an empty socket: a recess in what carries it, its lower lip catching the light
    g.circle(x, y, r).fill({ color: darken(socket, 0.6) });
    g.circle(x, y + 0.4, r - 0.75).fill({ color: lighten(socket, 0.28) });
    g.circle(x, y - 0.2, r - 1.05).fill({ color: darken(socket, 0.42) });
    return;
  }
  g.circle(x, y, r + line * 0.5).fill({ color: darken(team, 0.55) });
  g.circle(x, y, r - line * 0.15).fill({ color: lighten(team, 0.38) });
  g.circle(x, y, r - line * 0.75).fill({ color: team });
  // the cel shadow: the lower crescent
  g.ellipse(x + r * 0.12, y + r * 0.34, r * 0.66, r * 0.42).fill({ color: darken(team, 0.24), alpha: 0.95 });
  g.circle(x - r * 0.34, y - r * 0.36, r * 0.26).fill({ color: 0xffffff, alpha: 0.88 });
}

/**
 * A Graphics that always joins the sprite batch around it. Pixi batches a Graphics only under 200 vertices by default
 * ('auto'); a band, a part or a wall course with its strokes goes past that and would cost a draw call of its own,
 * between the turret's and the next one's sprites (measured: +22 draw calls for eight ranked turrets).
 */
function batched(): Graphics {
  const g = new Graphics();
  g.context.batchMode = 'batch';
  return g;
}

/** The marks of one troop, one turret or one base, drawn into `root`. */
export class CouncilMarksArt {
  /** Turret: the bands round the foot, one Graphics each so a new one can drop on its own. */
  private readonly bands: Graphics[] = [];
  private readonly plate = batched();
  private readonly part = batched();
  /** Base: one Graphics per wall course, so a new one can rise on its own. */
  private readonly walls: Graphics[] = [];
  /** The dust, behind everything the stamp shows. */
  private readonly fxLayer = new Container();
  private readonly ring = batched();
  private readonly pips = batched();
  private readonly bits = new Bits(this.fxLayer, 28);
  private readonly team: number;
  private look: CouncilLook;
  private ranks = 0;
  private branch = -1;
  private motion: ViewMotion = DEFAULT_MOTION;
  /** The rank-up moment: ms into it, or -1. */
  private stampT = -1;
  private stampRank = 0;
  private smokeT = 0;
  /** A band's width once measured from the turret it sits on (0 until then). */
  private bandW = 0;
  private measureTries = 0;
  private destroyed = false;

  constructor(
    readonly root: Container,
    private readonly kind: CouncilMarkKind,
    side: Side,
    preset: TeamPreset,
    private age: string,
  ) {
    this.team = teamColor(side, preset);
    this.look = councilLook(age);
    this.root.addChild(this.fxLayer);
    if (kind === 'turret') {
      for (let i = 0; i < 3; i++) this.bands.push(batched());
      this.root.addChild(...this.bands, this.plate, this.part);
    } else if (kind === 'base') {
      for (let i = 0; i < 2; i++) this.walls.push(batched());
      this.root.addChild(...this.walls);
      // the base's root is not mirrored (its art is): the runs are authored toward the lane on either side
      this.root.scale.x = side === 1 ? -1 : 1;
    } else {
      this.root.addChild(this.plate);
    }
    this.root.addChild(this.ring, this.pips);
    this.part.position.set(PART.x, PART.y);
    this.draw();
  }

  setMotion(m: ViewMotion): void {
    this.motion = m;
  }

  setAge(age: string): void {
    if (this.destroyed || age === this.age) return;
    this.age = age;
    this.look = councilLook(age);
    this.bandW = 0;
    this.measureTries = 0;
    this.draw();
  }

  set(o: { ranks: number; branch?: number; animate?: boolean }): void {
    if (this.destroyed) return;
    const max = this.kind === 'base' ? 2 : 3;
    const ranks = Math.max(0, Math.min(max, Math.trunc(o.ranks)));
    const branch = o.branch ?? -1;
    if (ranks === this.ranks && branch === this.branch) return;
    const up = ranks > this.ranks;
    this.ranks = ranks;
    this.branch = branch;
    this.draw();
    if (o.animate && up) this.startStamp(ranks);
  }

  private draw(): void {
    const g = this.pips;
    g.clear();
    this.plate.clear();
    if (this.kind === 'unit') {
      if (this.ranks <= 0) return;
      // the line's plate: the pips on a dark pill in the team colour. Its right edge is at x 0 and its middle at y 0:
      // the render layer sets it against the left end of the leader's HP bar row
      const w = (this.ranks - 1) * PIP.step + PIP.r * 2 + 4.6;
      const h = PIP.r * 2 + 3.4;
      for (const c of [this.plate, g]) c.scale.set(PIP.troopScale);
      this.plate.roundRect(-w, -h / 2, w, h, h / 2).fill({ color: darken(this.team, 0.62), alpha: 0.92 }).stroke({ color: darken(this.team, 0.78), width: 0.8 });
      this.plate.roundRect(-w + 1.6, -h / 2 + 0.7, w - 3.2, 0.7, 0.35).fill({ color: lighten(this.team, 0.2), alpha: 0.45 });
      const x0 = -w / 2 - ((this.ranks - 1) * PIP.step) / 2;
      for (let i = 0; i < this.ranks; i++) drawPip(g, x0 + i * PIP.step, 0, this.team, true);
      return;
    }
    if (this.kind === 'base') {
      this.walls.forEach((w, i) => {
        w.clear();
        if (i < this.ranks) drawWall(w, this.look, i);
      });
      return;
    }
    this.drawBands();
    this.part.clear();
    // nothing at rank 0: the first rank brings the plate with its pip (finding 7)
    if (this.ranks <= 0) return;
    drawPlate(this.plate, this.look, 0, PIP.plateY, PIP.plateW);
    for (let i = 0; i < 3; i++) drawPip(g, (i - 1) * PIP.step, PIP.plateY, this.team, i < this.ranks, this.look.plate.fill);
    if (this.ranks >= 3 && this.branch === 0) this.look.heavy(this.part, 0, 0);
    if (this.ranks >= 3 && this.branch === 1) this.look.tar(this.part, 0, 0);
  }

  private drawBands(): void {
    const w = this.bandW > 0 ? this.bandW : BAND_W.fallback;
    this.bands.forEach((b, i) => {
      b.clear();
      if (i < this.ranks) drawBand(b, this.look, i, w);
    });
  }

  /**
   * A band spans the turret's foot: the narrower of its two halves about the mount (a barrel or an arm reaches out
   * on one side only), so it never hangs past the body. Measured once the turret's art is in (its first frames may
   * still be loading), with the marks hidden so they do not count.
   */
  private measure(): void {
    const host = this.root.parent;
    if (!host || this.ranks === 0 || this.bandW > 0) return;
    this.root.visible = false;
    const b = host.getLocalBounds();
    this.root.visible = true;
    this.measureTries++;
    const half = Math.min(-b.minX, b.maxX);
    if (b.maxX - b.minX < 8 || half <= 0) {
      if (this.measureTries > 90) this.bandW = BAND_W.fallback;
      return;
    }
    this.bandW = Math.max(BAND_W.min, Math.min(BAND_W.max, 2 * half * BAND_W.k));
    this.drawBands();
  }

  private startStamp(rank: number): void {
    this.stampT = 0;
    this.stampRank = rank;
    if (this.motion.reduce || this.motion.lite) return;
    if (this.kind === 'base') {
      // a line of dust along the new course as it rises, on each run
      const y = rank === 1 ? -1 : -WALL.h1;
      for (const [from, to] of this.look.wall.runs) {
        const n = Math.max(3, Math.round((to - from) / 9));
        for (let i = 0; i < n; i++) {
          const x = from + ((i + 0.5) / n) * (to - from);
          this.dust(x, y, (i % 2 === 0 ? -1 : 1) * 10, -20 - (i % 3) * 8, 3.4 + (i % 3) * 1.2, 620, 60);
        }
      }
      return;
    }
    if (this.kind !== 'turret') return;
    // a ring of dust kicked out from under the plate as the turret lands, behind the plate and the new pip
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.dust(Math.cos(a) * 10, PIP.plateY + Math.sin(a) * 2.5, Math.cos(a) * 46, -16 - (i % 2) * 12, 3 + (i % 3) * 1.2, 520, DUST_DELAY_MS);
    }
    if (rank === 3) for (let i = 0; i < 4; i++) this.dust(PART.x + (i - 1.5) * 4, PART.y - 2, (i - 1.5) * 16, -26, 2.6, 460, DUST_DELAY_MS + 20);
  }

  private dust(x: number, y: number, vx: number, vy: number, r: number, life: number, delay: number): void {
    const g = new Graphics();
    g.circle(0, 0, r).fill({ color: 0xd9cfbd, alpha: 0.9 });
    g.circle(-r * 0.3, -r * 0.3, r * 0.45).fill({ color: 0xf4eee2, alpha: 0.7 });
    g.position.set(x, y);
    this.bits.add(g, { vx, vy, drag: 2.4, life, delay, s0: 0.8, s1: 1.8 });
  }

  /** -1 when the turret's or troop's root is mirrored (side 1 faces left): the pips still fill left to right. */
  private mirror(): number {
    const sx = this.root.parent?.scale.x ?? 1;
    return sx < 0 ? -1 : 1;
  }

  update(dtMs: number): void {
    if (this.destroyed) return;
    if (this.kind === 'turret') {
      this.measure();
      if (this.stampT < 0) this.pips.scale.x = this.mirror();
    }
    this.bits.update(dtMs);
    this.updateStamp(dtMs);
    this.updateTar(dtMs);
  }

  /**
   * The rank-up: the turret dips 100 ms (squashed 14%), springs back past its height and settles over 200 ms; the
   * new band drops onto the foot as the turret lands; the new pip pops from 1.6 with an overshoot over 260 ms while a
   * bright ring opens round the plate; at rank I the plate pops in with it, at rank III the part beside the foot. A
   * wall course rises out of the ground over 280 ms past its height and settles. Reduce motion fades the new piece in.
   */
  private updateStamp(dtMs: number): void {
    if (this.stampT < 0) return;
    this.stampT += dtMs;
    if (this.kind === 'base') return this.updateWallStamp();
    if (this.kind === 'unit') return this.updatePlateStamp();
    const parent = this.root.parent;
    const reduce = this.motion.reduce;
    const DIP = 100;
    const BACK = 200;
    const POP = 260;
    const RING = 340;
    const SQUASH = 0.14;
    if (!reduce && parent) {
      // squash the turret's foot-anchored root, keeping its facing (scale.x sign), then spring back past 1 and settle
      if (this.stampT < DIP) parent.scale.y = 1 - SQUASH * Math.sin(((this.stampT / DIP) * Math.PI) / 2);
      else parent.scale.y = 1 - SQUASH * (1 - easeOutBack(Math.min(1, (this.stampT - DIP) / BACK), 2.4));
    }
    const t = Math.max(0, this.stampT - DIP) / POP;
    const e = easeOutBack(t, 2.2);
    const s = reduce ? 1 : 1.6 - 0.6 * e;
    const fade = Math.min(1, 0.3 + t);
    this.pips.alpha = reduce ? fade : 1;
    // scale about the new pip's centre
    const cx = (this.stampRank - 2) * PIP.step;
    const cy = PIP.plateY;
    this.pips.pivot.set(cx, cy);
    this.pips.position.set(cx * this.mirror(), cy);
    this.pips.scale.set((t >= 1 ? 1 : s) * this.mirror(), t >= 1 ? 1 : s);
    if (this.stampRank === 1) {
      // the plate arrives with the first pip
      this.plate.alpha = reduce ? fade : Math.min(1, t * 3);
      this.plate.pivot.set(0, PIP.plateY);
      this.plate.position.set(0, PIP.plateY);
      this.plate.scale.set(reduce || t >= 1 ? 1 : 0.7 + 0.3 * e);
    }
    // the new band drops from above onto the foot and lands with the turret (DIP), then settles with it
    const band = this.bands[this.stampRank - 1];
    if (band) {
      const u = Math.min(1, this.stampT / (DIP + 60));
      band.alpha = reduce ? fade : 1;
      band.y = reduce ? 0 : -7 * (1 - easeOutCubic(u));
      band.scale.x = reduce ? 1 : 1.18 - 0.18 * easeOutBack(u, 2);
    }
    const p = this.stampRank === 3 ? (reduce ? 1 : Math.max(0, e)) : 1;
    this.part.scale.set(t >= 1 ? 1 : p);
    this.part.alpha = this.stampRank === 3 && reduce ? fade : 1;
    this.drawRing(reduce ? 1 : Math.min(1, Math.max(0, this.stampT - DIP) / RING));
    if (t >= 1 && (reduce || this.stampT - DIP >= RING)) {
      this.stampT = -1;
      if (parent) parent.scale.y = 1;
      this.pips.scale.set(this.mirror(), 1);
      this.pips.position.set(0, 0);
      this.pips.pivot.set(0, 0);
      this.pips.alpha = 1;
      this.plate.alpha = 1;
      this.plate.scale.set(1);
      this.plate.pivot.set(0, 0);
      this.plate.position.set(0, 0);
      this.part.scale.set(1);
      this.part.alpha = 1;
      for (const b of this.bands) {
        b.y = 0;
        b.scale.x = 1;
        b.alpha = 1;
      }
      this.ring.clear();
    }
  }

  /** A troop plate's new rank: the whole plate pops from 1.6 with an overshoot (260 ms); Reduce motion fades it in. */
  private updatePlateStamp(): void {
    const t = Math.min(1, this.stampT / 260);
    const k = this.motion.reduce ? 1 : (1.6 - 0.6 * easeOutBack(t, 2.2)) * PIP.troopScale;
    for (const c of [this.plate, this.pips]) {
      c.scale.set(t >= 1 ? PIP.troopScale : k);
      c.alpha = this.motion.reduce ? Math.min(1, 0.3 + t) : 1;
    }
    if (t >= 1) this.stampT = -1;
  }

  /** A bright ring in the team colour opening round the plate (`u` 0-1); none at 1 or with Reduce motion. */
  private drawRing(u: number): void {
    const g = this.ring;
    g.clear();
    if (u <= 0 || u >= 1 || this.motion.reduce) return;
    const k = easeOutCubic(u);
    const a = 1 - u;
    const rx = 10 + 17 * k;
    const ry = 3.4 + 5.4 * k;
    g.ellipse(0, PIP.plateY, rx, ry).stroke({ color: lighten(this.team, 0.5), width: 4.4 * a + 0.6, alpha: Math.min(1, 1.6 * a) });
    g.ellipse(0, PIP.plateY, rx, ry).stroke({ color: 0xffffff, width: 1.6 * a + 0.3, alpha: Math.min(1, 1.4 * a) });
  }

  private updateWallStamp(): void {
    const course = this.walls[this.stampRank - 1];
    const RISE = 280;
    const SETTLE = 160;
    const u = Math.min(1, this.stampT / (RISE + SETTLE));
    if (course) {
      if (this.motion.reduce) {
        course.alpha = Math.min(1, this.stampT / 220);
      } else {
        // rise from its foot (scale about the ground line of its own course), past its height, and settle
        const foot = this.stampRank === 1 ? 0 : -WALL.h1 + 0.6;
        const sy = this.stampT < RISE ? easeOutBack(this.stampT / RISE, 1.8) * 1.04 : 1 + 0.04 * (1 - (this.stampT - RISE) / SETTLE);
        course.pivot.y = foot;
        course.y = foot;
        course.scale.y = Math.max(0.02, sy);
      }
    }
    if (u >= 1 || (this.motion.reduce && this.stampT >= 220)) {
      this.stampT = -1;
      for (const w of this.walls) {
        w.alpha = 1;
        w.scale.y = 1;
        w.pivot.y = 0;
        w.y = 0;
      }
    }
  }

  /** Tar Shot's open vessels smoke: a slow wisp every 0.9 s (none in Lite or Reduce motion, none on sealed ones). */
  private updateTar(dtMs: number): void {
    const smoke = this.look.smoke;
    if (smoke === null || this.branch !== 1 || this.ranks < 3 || this.motion.lite || this.motion.reduce) return;
    this.smokeT += dtMs;
    if (this.smokeT < 900) return;
    this.smokeT = 0;
    const g = new Graphics();
    g.circle(0, 0, 2.2).fill({ color: smoke, alpha: 0.7 });
    g.position.set(this.part.x, this.part.y - 14);
    this.bits.add(g, { vx: 3, vy: -16, life: 1300, s0: 1, s1: 2.2, a0: 0.8 });
  }

  /** The band width in use (lu). */
  get bandWidth(): number {
    return this.bandW > 0 ? this.bandW : BAND_W.fallback;
  }

  destroy(): void {
    this.destroyed = true;
    this.bits.clear();
  }
}
