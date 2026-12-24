/**
 * Level marks on a sprite-sheet unit (P3 phase 1, design 4.5 "Runtime"): the marks of the unit's tier drawn on the
 * atlas view, 1-3 pieces (a tassel is three segments), placed from the marks bundle's spot data for the frame on screen
 * (position, in-plane turn, foreshortening and visibility, so an arm passing in front hides a token). A crest tucked
 * behind the head goes in a layer under the body; tokens and the rest in a layer right over the base frame (under the
 * damage marks, the cross-dissolve ghost and the hit flash). The moving piece hangs from its spot and swings on a
 * small spring per segment (follow-through: each segment lags the one above), kicked by its spot's motion on screen and
 * trailing while the troop walks; Reduce motion halves the sway, Lite keeps the marks.
 *
 * The two layers are made on first use (a troop below L4, and every troop while the marks are off, adds nothing to its
 * view). Presentation only: the tier comes from `UnitPose.levelTrim`.
 */
import { Container, Sprite } from 'pixi.js';
import type { AgeId } from '@/contracts/ids';
import { choosePiece, levelMarks, type LevelMarksStore } from './store';
import type { KitPiece, MarkFrame, MarkSpot, MarkTier, MarksKit, MarksUnitData } from './types';

/** The pop of a mark that just arrived (the level-up moment): 1.25 -> 1.0 with an overshoot over this long (ms). */
export const MARK_POP_MS = 200;
/** Reduce motion: the mark fades in instead, over this long (ms). */
export const MARK_FADE_MS = 150;
/** The angular kick a tassel gets when it arrives (deg/s): it sways and settles (follow-through). */
const ARRIVAL_KICK = 160;
/** deg/s of swing per lu the tassel's spot moves on screen in a frame (the frame steps kick it). */
const MOTION_KICK = 26;
/** deg of trailing lean per lu/s of walking speed, and its most (deg). */
const TRAIL_PER_LU_S = 0.22;
const TRAIL_MAX = 18;
/** The breeze: a slow sway so a standing troop's tassel still lives (deg, ms). */
const BREEZE = [1.5, 2600, 0.6, 1150] as const;
/** Spring stiffness (1/s^2) and damping (1/s) per segment: the lower ones softer, so they lag (follow-through). */
const SPRING_K = [95, 70, 52];
const SPRING_C = [7.5, 6.2, 5.0];
/** A segment swings at most this far from its rest lean (deg). */
const SWING_MAX = 55;

interface Placed {
  spot: MarkSpot;
  parts: readonly KitPiece[];
  scale: number;
  sprites: Sprite[];
  /** Per segment: angle (deg, counter-clockwise, 0 hanging straight down) and angular speed (deg/s). */
  theta: number[];
  omega: number[];
  bornMs: number;
  lastX: number;
  lastY: number;
  hasLast: boolean;
}

export interface UnitLevelMarksOptions {
  /** The view's body container (sheet px, mirrored by the facing). */
  body: Container;
  /** The base frame: the front layer goes right after it, the behind layer at the bottom of the body. */
  after: Container;
  /** The sheet slug (`bonker`, or `bonker@skin`: a skin wears its unit's marks). */
  slug: string;
  /** The unit's age (its marks load on first use), or null when its sheet has none. */
  age: AgeId | null;
  seed: number;
  store?: LevelMarksStore;
  /** Called once the front layer exists (the view puts its damage marks after it). */
  onFront?: (front: Container) => void;
}

const DEG = Math.PI / 180;

export class UnitLevelMarks {
  private readonly store: LevelMarksStore;
  private tier: MarkTier = 0;
  private first = true;
  private entry: { data: MarksUnitData; kit: MarksKit } | null = null;
  private version = -1;
  private placed: Placed[] = [];
  private behind: Container | null = null;
  private front: Container | null = null;
  private clock = 0;
  private reduce = false;
  private anim = 'idle';
  private frame = 0;
  private speed = 0;
  private readonly phase: number;
  private top: number | null = null;
  private destroyed = false;

  constructor(private readonly o: UnitLevelMarksOptions) {
    this.store = o.store ?? levelMarks;
    // a per-unit breeze phase (a crowd's tassels do not sway in step)
    this.phase = (((o.seed >>> 0) % 997) / 997) * Math.PI * 2;
  }

  /** The tier shown. The first call sets it silently (a troop is made at its level); a later rise pops the new marks. */
  setTier(t: MarkTier): void {
    if (t === this.tier && !this.first) return;
    const rise = !this.first && t > this.tier;
    const was = this.tier;
    this.first = false;
    this.tier = t;
    this.top = null;
    if (t > 0 && this.o.age && !this.store.loaded(this.o.age)) void this.store.request(this.o.age);
    this.rebuild(rise ? was : null);
  }

  get shownTier(): MarkTier {
    return this.tier;
  }

  /** Replays the arrival of the marks of the current top tier (the level-up moment, the showcase). */
  pop(): void {
    for (const p of this.placed) {
      if (p.spot.tier !== this.tier) continue;
      p.bornMs = this.clock;
      if (p.parts.length > 1) p.omega[0] = (p.omega[0] ?? 0) + ARRIVAL_KICK;
    }
  }

  setMotion(o: { reduce: boolean; lite: boolean }): void {
    this.reduce = o.reduce;
  }

  /** The frame on screen (the sheet's animation name and unique frame index); the marks follow it. */
  setFrame(anim: string, frame: number): void {
    this.anim = anim;
    this.frame = frame;
  }

  /** Advances the clocks (game ms) and the tassel's springs; `speedLuPerS` is the walking speed (the trailing lean). */
  update(dtMs: number, speedLuPerS = 0): void {
    if (this.destroyed) return;
    this.refresh();
    if (this.placed.length === 0) return;
    const dt = Math.max(0, Math.min(100, dtMs));
    this.clock += dt;
    this.speed = Number.isFinite(speedLuPerS) ? Math.abs(speedLuPerS) : 0;
    for (const p of this.placed) if (p.parts.length > 1 && p.sprites[0]?.visible) this.swing(p, dt);
  }

  /** Lays the marks out for the frame on screen. */
  layout(luPerUnit: number): void {
    if (this.destroyed || this.placed.length === 0) return;
    if (this.o.body.parent?.visible === false) return;
    const e = this.entry;
    if (!e) return;
    const clips = e.data.clips[this.anim];
    const k = 1 / (luPerUnit || 1);
    const s0 = 1 / (e.kit.pxPerLu * (luPerUnit || 1));
    for (const p of this.placed) {
      const f = frameAt(clips?.[p.spot.id], this.frame);
      if (!f) {
        for (const s of p.sprites) s.visible = false;
        p.hasLast = false;
        continue;
      }
      const [x, y, rot, scalePct, visPct] = f;
      let a = Math.max(0, Math.min(1, (visPct - 35) / 45));
      let pop = 1;
      const age = this.clock - p.bornMs;
      if (this.reduce) {
        if (age < MARK_FADE_MS) a *= Math.max(0, age / MARK_FADE_MS);
      } else if (age < MARK_POP_MS) {
        const u = age / MARK_POP_MS;
        pop = 1 + 0.25 * Math.cos(u * Math.PI * 1.5) * (1 - u);
      }
      const on = a > 0.02;
      if (p.parts.length > 1) {
        // a hanging piece: its spot's motion on screen kicks the swing (each frame step of the sheet is a small jolt)
        if (p.hasLast) {
          const dx = x - p.lastX;
          if (Math.abs(dx) < 12) p.omega[0] = (p.omega[0] ?? 0) - dx * MOTION_KICK;
        }
        p.lastX = x;
        p.lastY = y;
        p.hasLast = true;
        let px = x * k;
        let py = -y * k;
        const sc = p.scale * s0 * pop;
        for (let i = 0; i < p.sprites.length; i++) {
          const spr = p.sprites[i] as Sprite;
          spr.visible = on;
          if (!on) continue;
          const th = this.shownAngle(p, i);
          spr.position.set(px, py);
          spr.rotation = -th * DEG;
          spr.scale.set(sc);
          spr.alpha = a;
          const len = (p.parts[i]?.len ?? 0) * p.scale * pop * k;
          px += Math.sin(th * DEG) * len;
          py += Math.cos(th * DEG) * len;
        }
        continue;
      }
      const spr = p.sprites[0] as Sprite;
      spr.visible = on;
      if (!on) continue;
      const fore = Math.max(0.3, scalePct / 100);
      const sc = p.scale * s0 * pop;
      spr.position.set(x * k, -y * k);
      // counter-clockwise on screen is positive in the data; the body's mirror carries the facing
      spr.rotation = -(rot + p.spot.turn) * DEG;
      if (p.spot.tier === 4) spr.scale.set(sc, sc * fore);   // a token is painted on: it foreshortens with its surface
      else {
        const u = Math.max(0.8, Math.min(1.2, fore));       // a crest stands clear: it keeps most of its size
        spr.scale.set(sc * u);
      }
      spr.alpha = a;
    }
  }

  /**
   * How high the marks reach above the feet at rest (sheet lu: the idle's first frame), or 0 with none above the body
   * line: the view lifts its over-head stack (health bar, stun stars) by the part of it that clears the head.
   */
  topLu(): number {
    this.refresh();
    if (this.top !== null) return this.top;
    let top = 0;
    const e = this.entry;
    if (e) {
      const clips = e.data.clips['idle'] ?? Object.values(e.data.clips)[0];
      for (const p of this.placed) {
        if (p.spot.tier === 4) continue;
        const f = frameAt(clips?.[p.spot.id], 0);
        const head = p.parts[0];
        if (!f || !head) continue;
        // the piece's extent above its anchor (a tassel hangs from its anchor: nothing above it)
        const above = p.parts.length > 1 ? 0 : (head.texture.height * (head.texture.defaultAnchor?.y ?? 0.5)) / e.kit.pxPerLu;
        top = Math.max(top, f[1] + above * p.scale * Math.max(0.8, Math.min(1.2, f[3] / 100)));
      }
    }
    this.top = top;
    return top;
  }

  destroy(): void {
    this.destroyed = true;
    this.placed = [];
  }

  /** Takes the store's entry for the unit when something new arrived; true when it changed. */
  private sync(): boolean {
    if (this.version === this.store.version) return false;
    this.version = this.store.version;
    const e = this.store.entry(this.o.slug);
    if (e?.data === this.entry?.data && e?.kit === this.entry?.kit) return false;
    this.entry = e;
    this.top = null;
    return true;
  }

  /** Picks the store's entry up once it arrives (a view made before its age's marks loaded). */
  private refresh(): void {
    if (this.sync()) this.rebuild(null);
  }

  /** Makes the pieces of the tiers shown (`risenFrom`: the tier before a rise; the newer pieces pop in). */
  private rebuild(risenFrom: MarkTier | null): void {
    if (this.destroyed) return;
    this.sync();
    const e = this.entry;
    const want = e && this.tier > 0 ? e.data.spots.filter((s) => s.tier <= this.tier) : [];
    const keep = new Map(this.placed.map((p) => [p.spot.id, p]));
    const next: Placed[] = [];
    for (const spot of want) {
      const had = keep.get(spot.id);
      if (had && had.spot === spot) {
        next.push(had);
        keep.delete(spot.id);
        continue;
      }
      const pick = e ? choosePiece(e.kit, spot.piece, spot.size) : null;
      if (!pick) continue;
      const layer = this.layer(spot.layer);
      const sprites = pick.parts.map((part) => {
        const s = new Sprite(part.texture);
        const an = part.texture.defaultAnchor;
        s.anchor.set(an?.x ?? 0.5, an?.y ?? 0.5);
        s.visible = false;
        layer.addChild(s);
        return s;
      });
      const rest = pick.parts.map((_, i) => restAngle(spot, i));
      const arrived = risenFrom !== null && spot.tier > risenFrom;
      next.push({
        spot,
        parts: pick.parts,
        scale: pick.scale,
        sprites,
        theta: rest,
        omega: pick.parts.map((_, i) => (arrived && i === 0 ? ARRIVAL_KICK : 0)),
        bornMs: arrived ? this.clock : -1e9,
        lastX: 0,
        lastY: 0,
        hasLast: false,
      });
    }
    for (const p of keep.values()) for (const s of p.sprites) s.destroy();
    this.placed = next;
  }

  private layer(which: 'front' | 'behind'): Container {
    if (which === 'behind') {
      if (!this.behind) {
        this.behind = new Container();
        this.behind.label = 'levelMarksBehind';
        this.o.body.addChildAt(this.behind, 0);
      }
      return this.behind;
    }
    if (!this.front) {
      this.front = new Container();
      this.front.label = 'levelMarks';
      const at = this.o.body.getChildIndex(this.o.after) + 1;
      this.o.body.addChildAt(this.front, Math.min(at, this.o.body.children.length));
      this.o.onFront?.(this.front);
    }
    return this.front;
  }

  /** The segment's target lean (deg): its rest lean, the walk's trailing lean and the breeze. */
  private target(p: Placed, i: number): number {
    const trail = -Math.min(TRAIL_MAX, this.speed * TRAIL_PER_LU_S) * (1 + 0.2 * i);
    const t = this.clock;
    const breeze = BREEZE[0] * Math.sin((t / BREEZE[1]) * Math.PI * 2 + this.phase) + BREEZE[2] * Math.sin((t / BREEZE[3]) * Math.PI * 2 + this.phase * 1.7);
    return restAngle(p.spot, i) + trail + breeze * (1 + 0.3 * i);
  }

  /** The angle drawn: Reduce motion halves the sway around the target. */
  private shownAngle(p: Placed, i: number): number {
    const th = p.theta[i] ?? 0;
    if (!this.reduce) return th;
    const tg = this.target(p, i);
    return tg + (th - tg) * 0.5;
  }

  private swing(p: Placed, dtMs: number): void {
    let left = dtMs / 1000;
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 120);
      left -= h;
      for (let i = 0; i < p.theta.length; i++) {
        const th = p.theta[i] as number;
        const w = p.omega[i] as number;
        const tg = this.target(p, i);
        // the top segment springs toward its lean; each lower one toward the one above it plus its own rest offset
        const goal = i === 0 ? tg : (p.theta[i - 1] as number) + (tg - this.target(p, i - 1));
        const acc = -(SPRING_K[i] ?? 50) * (th - goal) - (SPRING_C[i] ?? 5) * w;
        const nw = w + acc * h;
        let nt = th + nw * h;
        const rest = restAngle(p.spot, i);
        nt = Math.max(rest - SWING_MAX, Math.min(rest + SWING_MAX, nt));
        p.omega[i] = nw;
        p.theta[i] = nt;
      }
    }
  }
}

/** A hanging piece's rest lean per segment (deg): its spot's turn, each lower segment a little nearer plumb. */
function restAngle(spot: MarkSpot, seg: number): number {
  return spot.turn * (1 - 0.25 * seg);
}

/** A clip's spot frame for unique frame `frame` (the last one when the list is shorter), or null. */
function frameAt(list: readonly (MarkFrame | null)[] | undefined, frame: number): MarkFrame | null {
  if (!list || list.length === 0) return null;
  const i = Math.max(0, Math.min(list.length - 1, frame | 0));
  return list[i] ?? null;
}
