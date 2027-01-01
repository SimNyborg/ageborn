/**
 * War Council III marks in the battle (queue item 12, behind `upgradePaths`; item 12 addendum A.6), drawn in code
 * through the provider (`ArtProvider.createCouncilMarks`), in the look of the age (`councilLooks.ts`):
 *
 * - **Council pips** at a troop's feet: one per rank its class line had when it was trained, a flat round boss in
 *   the team colour with a lighter rim, a cel-shaded lower crescent and one highlight, outlined in the team colour
 *   darkened (A11), centred under the role glyph and clear of the ground ring and the level trim (A.6 states the gap).
 *   Never faceted, never bronze, silver or gold. The pips are one vocabulary with the tray and the popover, so they
 *   look the same in every age; the age shows in what carries them.
 * - **A turret's path**: the age's mount plate under the turret with three pip sockets (filled for the ranks owned),
 *   a band of the age's metal (or lashing) round the turret's foot per rank, and at rank III the branch's part beside
 *   the foot on the lane side: the age's heavy shot (Heavy Shot) or its tar vessel (Tar Shot, smoking where it is
 *   open).
 * - **A base's walls** (`kind: 'base'`): a wall course of the age along the base's foot per wall pick (Thick Walls,
 *   then Keep Walls on top of it).
 *
 * A new rank lands (phase 3 review N3, final look): the turret squashes and springs back, the new band drops onto it
 * and clanks, the new pip pops from 1.6 with an overshoot, a light ring opens round the plate and dust kicks out; at
 * rank III the part pops up beside the foot. A wall course rises out of the ground with a line of dust. Reduce motion
 * cross-fades the new piece instead. Lite keeps the stamp and drops most of the dust.
 */
import { Container, Graphics } from 'pixi.js';
import type { CouncilMarksView } from '@/contracts/art';
import type { Side, TeamPreset } from '@/contracts/ids';
import { teamColor } from './palette';
import { councilLook, darken, drawBand, drawPlate, drawWall, lighten, WALL, type CouncilLook } from './councilLooks';
import { Bits, DEFAULT_MOTION, easeOutBack, easeOutCubic, type ViewMotion } from './adapters/world/upgradeFx';

/**
 * The marks' manifest ids (A.6). `placeholder` tags a stand-in look: a release check fails while the switch is on
 * and any id is still tagged. Since P3 every id has its final look in every age.
 */
export const COUNCIL_MARK_VISUALS: Readonly<Record<string, { placeholder: 'proto-item12' | null; what: string }>> = {
  'fx.council_pip': { placeholder: null, what: 'a Council pip (troops; the sockets of a turret mount plate of the age)' },
  'turret.path.band': { placeholder: null, what: "a path rank's band round the turret's foot, in the age's metal or lashing" },
  'turret.path.heavy': { placeholder: null, what: "Heavy Shot: the age's heavy shot stacked beside the turret" },
  'turret.path.tar': { placeholder: null, what: "Tar Shot: the age's tar vessel beside the turret" },
  'base.walls.1': { placeholder: null, what: "Thick Walls: a wall course of the age along the base's foot" },
  'base.walls.2': { placeholder: null, what: 'Keep Walls: a second, crowned course on top of the first' },
};

/** What a set of marks belongs to. */
export type CouncilMarkKind = 'unit' | 'turret' | 'base';

/** Geometry in lu (part-local, feet at y 0). */
export const PIP = {
  /** Pip radius and outline. */
  r: 3.1,
  line: 1.1,
  /** Centre-to-centre spacing in a row. */
  step: 7.4,
  /**
   * A troop's role glyph and level trim end 11.3 lu below its feet (`atlas.ts` places the glyph at y 5.2, 10.5 lu
   * tall, and the trim at y 5.4, 7.4 lu tall at 0.8); the pips' top edge sits `troopGap` below that.
   */
  troopMarksBottom: 11.3,
  troopGap: 4.2,
  /** A turret's plate row: its centre this far below the turret's foot. */
  plateY: 6.5,
  /** The mount plate's width. */
  plateW: 29,
} as const;

/** Where the rank III part stands: beside the turret's foot on the lane side. */
const PART = { x: 27, y: PIP.plateY + 3.6 } as const;

/** A band's width bounds, and the share of the turret's narrower half it spans. */
const BAND_W = { min: 18, max: 40, k: 0.78, fallback: 26 } as const;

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

/** The marks of one troop, one turret or one base. */
export class CouncilMarks implements CouncilMarksView {
  readonly root = new Container();
  /** Turret: the bands round the foot, one Graphics each so a new one can drop on its own. */
  private readonly bands: Graphics[] = [];
  private readonly plate = batched();
  private readonly part = batched();
  /** Base: one Graphics per wall course, so a new one can rise on its own. */
  private readonly walls: Graphics[] = [];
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
    private readonly kind: CouncilMarkKind,
    side: Side,
    preset: TeamPreset,
    private age: string = 'stone',
  ) {
    this.team = teamColor(side, preset);
    this.look = councilLook(age);
    this.root.label = `council.${kind}`;
    if (kind === 'turret') {
      for (let i = 0; i < 3; i++) this.bands.push(batched());
      this.root.addChild(...this.bands, this.plate, this.part);
    } else if (kind === 'base') {
      for (let i = 0; i < 2; i++) this.walls.push(batched());
      this.root.addChild(...this.walls);
      // the base's root is not mirrored (its art is): the courses run back from the gate on either side
      this.root.scale.x = side === 1 ? -1 : 1;
    }
    this.root.addChild(this.fxLayer, this.ring, this.pips);
    this.part.position.set(PART.x, PART.y);
    this.draw();
  }

  setMotion(m: ViewMotion): void {
    this.motion = m;
  }

  /** The age whose look the marks take (a turret's own age, a base's age): redrawn when it changes. */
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
    if (this.kind === 'unit') {
      // only the ranks owned, centred under the glyph
      const y = PIP.troopMarksBottom + PIP.troopGap + PIP.r;
      const x0 = (-(this.ranks - 1) * PIP.step) / 2;
      for (let i = 0; i < this.ranks; i++) drawPip(g, x0 + i * PIP.step, y, this.team, true);
      return;
    }
    if (this.kind === 'base') {
      this.walls.forEach((w, i) => {
        w.clear();
        if (i < this.ranks) drawWall(w, this.look, i);
      });
      return;
    }
    // a turret's plate always shows its three sockets once it has paths
    this.plate.clear();
    drawPlate(this.plate, this.look, 0, PIP.plateY, PIP.plateW);
    for (let i = 0; i < 3; i++) drawPip(g, (i - 1) * PIP.step, PIP.plateY, this.team, i < this.ranks, this.look.plate.fill);
    this.drawBands();
    this.part.clear();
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
    if (this.motion.reduce) return;
    if (this.kind === 'base') {
      // a line of dust along the new course as it rises
      const n = this.motion.lite ? 4 : 9;
      const y = rank === 1 ? -1 : -WALL.h1;
      for (let i = 0; i < n; i++) {
        const x = WALL.from + ((i + 0.5) / n) * (WALL.to - WALL.from);
        this.dust(x, y, (i % 2 === 0 ? -1 : 1) * 10, -20 - (i % 3) * 8, 3.4 + (i % 3) * 1.2, 620);
      }
      return;
    }
    if (this.kind !== 'turret') return;
    // a ring of dust kicked out from the plate as the turret lands (phase 3 review N3: wide enough to read on a phone)
    const n = this.motion.lite ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.dust(Math.cos(a) * 8, PIP.plateY + Math.sin(a) * 2.5, Math.cos(a) * 44, -18 - (i % 2) * 12, 3 + (i % 3) * 1.2, 520, 100);
    }
    if (rank === 3 && !this.motion.lite) {
      for (let i = 0; i < 4; i++) this.dust(PART.x + (i - 1.5) * 4, PART.y - 2, (i - 1.5) * 16, -26, 2.6, 460, 120);
    }
  }

  private dust(x: number, y: number, vx: number, vy: number, r: number, life: number, delay = 0): void {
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
    if (this.kind === 'turret') this.measure();
    if (this.stampT < 0 && this.kind !== 'base') this.pips.scale.x = this.mirror();
    this.bits.update(dtMs);
    this.updateStamp(dtMs);
    this.updateTar(dtMs);
  }

  /**
   * The rank-up: the turret dips 100 ms (squashed 14%), springs back past its height and settles over 200 ms; the
   * new band drops onto the foot as the turret lands; the new pip pops from 1.6 with an overshoot over 260 ms while a
   * light ring opens round the plate; at rank III the part pops beside the foot. A wall course rises out of the ground
   * over 280 ms past its height and settles. Reduce motion fades the new piece in instead.
   */
  private updateStamp(dtMs: number): void {
    if (this.stampT < 0) return;
    this.stampT += dtMs;
    if (this.kind === 'base') return this.updateWallStamp();
    const parent = this.root.parent;
    const reduce = this.motion.reduce;
    const DIP = 100;
    const BACK = 200;
    const POP = 260;
    const RING = 340;
    const SQUASH = 0.14;
    const turret = this.kind === 'turret';
    if (!reduce && parent && turret) {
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
    const cx = turret ? (this.stampRank - 2) * PIP.step : 0;
    const cy = turret ? PIP.plateY : 0;
    this.pips.pivot.set(cx, cy);
    this.pips.position.set(cx * this.mirror(), cy);
    this.pips.scale.set((t >= 1 ? 1 : s) * this.mirror(), t >= 1 ? 1 : s);
    if (turret) {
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
    }
    const done = t >= 1 && (!turret || reduce || this.stampT - DIP >= RING);
    if (done) {
      this.stampT = -1;
      if (parent && turret) parent.scale.y = 1;
      this.pips.scale.set(this.mirror(), 1);
      this.pips.position.set(0, 0);
      this.pips.pivot.set(0, 0);
      this.pips.alpha = 1;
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

  /** A light ring in the team colour opening round the plate (`u` 0-1); none at 1 or with Reduce motion. */
  private drawRing(u: number): void {
    const g = this.ring;
    g.clear();
    if (u <= 0 || u >= 1 || this.motion.reduce) return;
    const k = easeOutCubic(u);
    g.ellipse(0, PIP.plateY, 10 + 16 * k, 3.4 + 5 * k).stroke({ color: lighten(this.team, 0.55), width: 2.2 * (1 - u) + 0.4, alpha: 0.9 * (1 - u) });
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

  /** The band width in use (lu), for tests and the contact sheet. */
  get bandWidth(): number {
    return this.bandW > 0 ? this.bandW : BAND_W.fallback;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.bits.clear();
    this.root.destroy({ children: true });
  }
}
