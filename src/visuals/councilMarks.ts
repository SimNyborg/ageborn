/**
 * War Council III marks in the battle (queue item 12 prototype, behind `upgradePaths`; item 12 addendum A.6),
 * drawn in code through the provider (`ArtProvider.createCouncilMarks`):
 *
 * - **Council pips** at a troop's feet: one per rank its class line had when it was trained, a flat round boss in
 *   the team colour with a lighter rim and one highlight, centred under the role glyph and clear of the ground ring
 *   and the level trim (A.6 states the gap). Never faceted, never bronze, silver or gold.
 * - **A turret's path**: three pips on the mount plate under the turret (filled for the ranks owned, an ink ring
 *   for the rest) and, at rank III, the branch's part beside the turret's foot: a dark iron cap (Heavy Shot) or a
 *   smoking tar pot (Tar Shot). A new rank stamps in: the turret dips, a puff, the new pip pops 1.6 to 1 with an
 *   overshoot; Reduce motion cross-fades instead.
 *
 * Every visual here is a prototype placeholder (`COUNCIL_MARK_VISUALS`, tagged `proto-item12`): a release check
 * fails while the switch is on and any of them is still tagged.
 */
import { Container, Graphics } from 'pixi.js';
import type { CouncilMarksView } from '@/contracts/art';
import type { Side, TeamPreset } from '@/contracts/ids';
import { teamColor } from './palette';
import { DEFAULT_MOTION, easeOutBack, type ViewMotion } from './adapters/world/upgradeFx';

/** The marks' manifest ids and their placeholder tags (A.6): each must be replaced or untagged before a release. */
export const COUNCIL_MARK_VISUALS: Readonly<Record<string, { placeholder: 'proto-item12' | null; what: string }>> = {
  'fx.council_pip': { placeholder: 'proto-item12', what: 'a Council pip (troops, turret plates)' },
  'turret.path.heavy': { placeholder: 'proto-item12', what: 'Heavy Shot: the iron cap beside the turret' },
  'turret.path.tar': { placeholder: 'proto-item12', what: 'Tar Shot: the smoking pot beside the turret' },
};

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
} as const;

const INK = 0x0b0e14;

function lighten(c: number, k: number): number {
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const f = (v: number): number => Math.round(v + (255 - v) * k);
  return (f(r) << 16) | (f(g) << 8) | f(b);
}

function darken(c: number, k: number): number {
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const f = (v: number): number => Math.round(v * (1 - k));
  return (f(r) << 16) | (f(g) << 8) | f(b);
}

/** One pip: an ink outline, the team colour with a darker lower crescent and a lighter rim, one highlight. */
export function drawPip(g: Graphics, x: number, y: number, team: number, on: boolean): void {
  const { r, line } = PIP;
  if (!on) {
    g.circle(x, y, r).fill({ color: INK, alpha: 0.55 }).stroke({ color: INK, width: line });
    g.circle(x, y, r - line * 0.9).stroke({ color: 0xffffff, width: 0.6, alpha: 0.22 });
    return;
  }
  g.circle(x, y, r + line * 0.5).fill({ color: INK });
  g.circle(x, y, r - line * 0.15).fill({ color: lighten(team, 0.38) });
  g.circle(x, y, r - line * 0.75).fill({ color: team });
  // the cel shadow: the lower crescent
  g.ellipse(x + r * 0.12, y + r * 0.34, r * 0.66, r * 0.42).fill({ color: darken(team, 0.28), alpha: 0.9 });
  g.circle(x - r * 0.34, y - r * 0.36, r * 0.26).fill({ color: 0xffffff, alpha: 0.85 });
}

/** The Heavy Shot part: a dark iron cap with a riveted band and a bright rim light, 18 lu wide. */
function drawHeavyCap(g: Graphics, x: number, y: number): void {
  g.roundRect(x - 9.4, y - 11.6, 18.8, 13, 6.6).fill({ color: INK });
  g.roundRect(x - 7.8, y - 10.2, 15.6, 10.6, 5.4).fill({ color: 0x5d6370 });
  g.roundRect(x - 7.8, y - 5.2, 15.6, 5.4, 2.4).fill({ color: 0x3a3e47 });
  g.roundRect(x - 8.8, y - 4.6, 17.6, 3.2, 1.2).fill({ color: INK });
  g.roundRect(x - 8, y - 4, 16, 2, 0.8).fill({ color: 0x80868f });
  g.ellipse(x - 2.6, y - 8, 3.6, 1.6).fill({ color: 0xffffff, alpha: 0.55 });
  for (const dx of [-5, 0, 5]) g.circle(x + dx, y - 3, 0.9).fill({ color: 0xd8dde4 });
}

/** The Tar Shot part: a squat copper pot with a wooden rim, black tar and a warm glint, 18 lu wide. */
function drawTarPot(g: Graphics, x: number, y: number): void {
  g.roundRect(x - 9, y - 10.8, 18, 12, 5.4).fill({ color: INK });
  g.roundRect(x - 7.6, y - 9, 15.2, 9.2, 4.2).fill({ color: 0x9a5a2c });
  g.ellipse(x + 1.4, y - 2.6, 5.8, 2.6).fill({ color: 0x6b3b1c, alpha: 0.9 });
  g.roundRect(x - 9.4, y - 12, 18.8, 3.8, 1.8).fill({ color: INK });
  g.roundRect(x - 8.4, y - 11.2, 16.8, 2.2, 1).fill({ color: 0xb98a52 });
  g.ellipse(x, y - 10.2, 6, 1.2).fill({ color: 0x15100c });
  g.ellipse(x - 3.4, y - 6.4, 1.6, 1.1).fill({ color: 0xffd9a8, alpha: 0.6 });
}

interface Puff {
  g: Graphics;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

/** The marks of one troop or one turret. */
export class CouncilMarks implements CouncilMarksView {
  readonly root = new Container();
  private readonly pips = new Graphics();
  private readonly part = new Graphics();
  private readonly smoke = new Container();
  private readonly team: number;
  private ranks = 0;
  private branch = -1;
  private motion: ViewMotion = DEFAULT_MOTION;
  /** The rank-up moment: ms into it, or -1. */
  private stampT = -1;
  private stampRank = 0;
  private smokeT = 0;
  private readonly puffs: Puff[] = [];
  private destroyed = false;

  constructor(
    private readonly kind: 'unit' | 'turret',
    side: Side,
    preset: TeamPreset,
  ) {
    this.team = teamColor(side, preset);
    this.root.label = `council.${kind}`;
    this.root.addChild(this.part, this.smoke, this.pips);
    // the branch part stands on the lane side of the turret's foot (the turret's root mirrors side 1)
    this.part.position.set(21, PIP.plateY + 3);
    this.draw();
  }

  setMotion(m: ViewMotion): void {
    this.motion = m;
  }

  set(o: { ranks: number; branch?: number; animate?: boolean }): void {
    if (this.destroyed) return;
    const ranks = Math.max(0, Math.min(3, Math.trunc(o.ranks)));
    const branch = o.branch ?? -1;
    if (ranks === this.ranks && branch === this.branch) return;
    const up = ranks > this.ranks;
    this.ranks = ranks;
    this.branch = branch;
    this.draw();
    if (o.animate && up) {
      this.stampT = 0;
      this.stampRank = ranks;
      if (!this.motion.reduce) this.puff();
    }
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
    // a turret's plate always shows its three places once it has paths
    for (let i = 0; i < 3; i++) drawPip(g, (i - 1) * PIP.step, PIP.plateY, this.team, i < this.ranks);
    this.part.clear();
    if (this.ranks >= 3 && this.branch === 0) drawHeavyCap(this.part, 0, 0);
    if (this.ranks >= 3 && this.branch === 1) drawTarPot(this.part, 0, 0);
  }

  private puff(): void {
    // a ring of dust kicked out from the plate as the turret lands (phase 3 review N3: bigger and wider, so it reads
    // on a phone as more than the pip filling)
    const n = this.motion.lite ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const g = new Graphics();
      g.circle(0, 0, 3 + (i % 3) * 1.2).fill({ color: 0xd9cfbd, alpha: 0.9 });
      const a = (i / n) * Math.PI * 2;
      g.position.set(Math.cos(a) * 8, PIP.plateY + Math.sin(a) * 2.5);
      this.smoke.addChild(g);
      this.puffs.push({ g, vx: Math.cos(a) * 44, vy: -18 - (i % 2) * 12, age: 0, life: 520 });
    }
  }

  /** -1 when the turret's or troop's root is mirrored (side 1 faces left): the pips still fill left to right. */
  private mirror(): number {
    const sx = this.root.parent?.scale.x ?? 1;
    return sx < 0 ? -1 : 1;
  }

  update(dtMs: number): void {
    if (this.destroyed) return;
    if (this.stampT < 0) this.pips.scale.x = this.mirror();
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]!;
      p.age += dtMs;
      const t = Math.min(1, p.age / p.life);
      p.g.x += (p.vx * dtMs) / 1000;
      p.g.y += (p.vy * dtMs) / 1000;
      p.g.scale.set(1 + t * 0.8);
      p.g.alpha = 1 - t * t;
      if (t >= 1) {
        p.g.destroy();
        this.puffs.splice(i, 1);
      }
    }
    this.updateStamp(dtMs);
    this.updateTar(dtMs);
  }

  /**
   * The rank-up: the turret dips 100 ms (squashed 14%), springs back past its height and settles over 200 ms, while the
   * new pip pops from 1.6 with an overshoot over 260 ms (phase 3 review N3: the earlier 8% dip and 1.35 pop read on a
   * phone as the pip filling, not a stamp).
   */
  private updateStamp(dtMs: number): void {
    if (this.stampT < 0) return;
    this.stampT += dtMs;
    const parent = this.root.parent;
    const reduce = this.motion.reduce;
    const DIP = 100;
    const BACK = 200;
    const POP = 260;
    const SQUASH = 0.14;
    if (!reduce && parent && this.kind === 'turret') {
      // squash the turret's foot-anchored root, keeping its facing (scale.x sign), then spring back past 1 and settle
      if (this.stampT < DIP) parent.scale.y = 1 - SQUASH * Math.sin(((this.stampT / DIP) * Math.PI) / 2);
      else parent.scale.y = 1 - SQUASH * (1 - easeOutBack(Math.min(1, (this.stampT - DIP) / BACK), 2.4));
    }
    const t = Math.max(0, this.stampT - DIP) / POP;
    const s = reduce ? 1 : 1.6 - 0.6 * easeOutBack(t, 2.2);
    this.pips.alpha = reduce ? Math.min(1, 0.3 + t) : 1;
    // scale about the new pip's centre
    const cx = this.kind === 'turret' ? (this.stampRank - 2) * PIP.step : 0;
    const cy = this.kind === 'turret' ? PIP.plateY : 0;
    this.pips.pivot.set(cx, cy);
    this.pips.position.set(cx * this.mirror(), cy);
    this.pips.scale.set((t >= 1 ? 1 : s) * this.mirror(), t >= 1 ? 1 : s);
    this.part.scale.set(this.stampRank === 3 ? (t >= 1 ? 1 : s) : 1);
    if (t >= 1) {
      this.stampT = -1;
      if (parent && this.kind === 'turret') parent.scale.y = 1;
      this.pips.scale.set(this.mirror(), 1);
      this.pips.alpha = 1;
    }
  }

  /** Tar Shot's pot smokes: a slow wisp every 0.9 s (none in Lite or Reduce motion). */
  private updateTar(dtMs: number): void {
    if (this.branch !== 1 || this.ranks < 3 || this.motion.lite || this.motion.reduce) return;
    this.smokeT += dtMs;
    if (this.smokeT < 900) return;
    this.smokeT = 0;
    const g = new Graphics();
    g.circle(0, 0, 2.2).fill({ color: 0x6c6864, alpha: 0.7 });
    g.position.set(this.part.x, this.part.y - 12);
    this.smoke.addChild(g);
    this.puffs.push({ g, vx: 3, vy: -16, age: 0, life: 1300 });
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.root.destroy({ children: true });
  }
}
