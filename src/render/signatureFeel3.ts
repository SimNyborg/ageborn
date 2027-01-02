/**
 * Drop 3's tells on the lane (A18.17.18, `docs/signatures/PLAN-3.md` 6.6, track VIEW-3): the charges on the hulls, the
 * dives' marks and the plane wheeling down, the hardlight walls and the held screens switched off, the primed glints.
 * Split from `signatureFeel.ts` with the held screens' measured frames (`hardlightScreens.ts`), so they load with their
 * drop (R5 review, POLISH-PERF): `signatureFeel.ts` loads this module with `loadDrop3Feel` (a dynamic import) when the
 * app's content carries drop 3, and its overlay hands these tells its frame. A build whose drop is below 3 never
 * downloads it. The tells are unchanged.
 */
import type { EffectView, UnitView } from '@/contracts';
import type { Container } from 'pixi.js';
import { DECK_ANCHORS_ART } from './deckAnchors.gen';
import { HARDLIGHT_SCREEN_FRAMES, type ScreenFrame } from './hardlightScreens';
import { facingOf } from './layout';
import {
  abilityOf,
  bodyHeightLu,
  PRIMED_ANCHORS,
  SCREEN_MATCH_LU,
  sizeCodeOf,
  type PoseView,
  type SigFuse,
  type SignatureHost,
  type SignatureState,
  type SignatureTuning,
  type SigUnit,
} from './signatureFeel';

/** What the overlay lends drop 3's tells: its host and state, its tuning, its effect makers and its leaving list. */
export interface Drop3Context {
  host: SignatureHost;
  state: SignatureState;
  tuning(): SignatureTuning;
  /** The overlay's effects playing out (drop 3's one-shots join them). */
  leaving: EffectView[];
  make(effectId: string, layer: Container, o: Record<string, number>, at: { x: number; y: number }): EffectView;
  retire(fx: EffectView, now?: boolean): void;
  muzzle(u: SigUnit): { x: number; y: number };
}

/** Drop 3's tells for one overlay (`SignatureOverlay` makes it and runs it after drop 2's each frame). */
export class Drop3Overlay {
  private readonly host: SignatureHost;
  private readonly state: SignatureState;
  private readonly leaving: EffectView[];
  /** The charges drawn on hulls, by `carrier:planter:blastTick`. */
  private readonly charges = new Map<string, { fx: EffectView; carrier: number; dir: 1 | -1 }>();
  /** Each dive's shadow or strip on the ground, by diver. */
  private readonly marks = new Map<number, EffectView>();
  /** Each diver's pitch (degrees) and drawn shift over its point (lu), eased; the clip beat it last played. */
  private readonly pitch = new Map<number, { deg: number; shift: number; toward: number }>();
  private readonly diveBeat = new Map<number, number>();
  /** Whether a dive's plane plays its own clip, fixed at the telegraph (a sheet that lands mid-dive keeps the pitch). */
  private readonly diveOwn = new Map<number, boolean>();
  /** Each hardlight Cover troop's wall while it is up, and its dead emitter while it is switched off. */
  private readonly walls = new Map<number, EffectView>();
  private readonly dead = new Map<number, EffectView>();
  /** The switch-off each hardlight troop last showed (its tick), so the flicker-out and the arc play once per switch. */
  private readonly offShown = new Map<number, number>();
  /** The primed glints, by unit. */
  private readonly glints = new Map<number, EffectView>();
  /** Each switched-off held screen: its dead glass on the face as drawn, its emitter and the frame it shows. */
  private readonly screens = new Map<number, DeadScreen>();
  /** Each held screen's boot-up while it plays (it rides the screen). */
  private readonly boots = new Map<number, EffectView>();

  /** Each hurt Crystal Guard's cracks (one per damage stage). */
  private readonly cracks = new Map<number, EffectView[]>();
  /** The glowing ground under each troop a pulse marked, and the tick it ends. */
  private readonly tints = new Map<number, { fx: EffectView; until: number }>();
  /** Each carrier's drones over its deck, whose turn it is to fire, and its bob's clock (ms). */
  private readonly decks = new Map<number, { drones: UnitView[]; next: number; t: number }>();

  constructor(private readonly c: Drop3Context) {
    this.host = c.host;
    this.state = c.state;
    this.leaving = c.leaving;
  }

  private get tuning(): SignatureTuning {
    return this.c.tuning();
  }

  private make(effectId: string, layer: Container, o: Record<string, number>, at: { x: number; y: number }): EffectView {
    return this.c.make(effectId, layer, o, at);
  }

  private retire(fx: EffectView, now = false): void {
    this.c.retire(fx, now);
  }

  private muzzle(u: SigUnit): { x: number; y: number } {
    return this.c.muzzle(u);
  }

  /** One frame (game ms), in the order the overlay always ran them: the charges, the dives, the hardlight, the glints. */
  update(gameDt: number): void {
    this.updateFuses(gameDt);
    this.updateDives(gameDt);
    this.updateHardlight(gameDt);
    this.updatePrimed(gameDt);
    this.updateCracks(gameDt);
    this.updatePulsed(gameDt);
    this.updateDeck(gameDt);
  }

  /** A diver's drawn shift over its point (lu) while it dives or slides back, else undefined. */
  shiftOf(id: number): number | undefined {
    return this.pitch.size > 0 ? this.pitch.get(id)?.shift : undefined;
  }

  destroy(): void {
    for (const c of this.charges.values()) c.fx.destroy();
    for (const list of this.cracks.values()) for (const fx of list) fx.destroy();
    this.cracks.clear();
    for (const t of this.tints.values()) t.fx.destroy();
    this.tints.clear();
    for (const d of this.decks.values()) for (const v of d.drones) v.destroy();
    this.decks.clear();
    for (const m of [this.marks, this.walls, this.dead, this.glints]) {
      for (const fx of m.values()) fx.destroy();
      m.clear();
    }
    this.charges.clear();
    for (const d of this.screens.values()) dropScreen(d);
    this.screens.clear();
    for (const fx of this.boots.values()) fx.destroy();
    this.boots.clear();
    this.pitch.clear();
    this.diveBeat.clear();
    this.diveOwn.clear();
    this.offShown.clear();
  }

  /** Fuse: each charge sits on its carrier's hull, its cord burning down to the sim's blast tick. */
  private updateFuses(gameDt: number): void {
    if (this.state.hands.size > 0) {
      for (const id of this.state.hands) {
        const u = this.host.unit(id);
        if (!u || u.dying) continue;
        const v = u.view as UnitView & PoseView;
        if (v.hasPose?.('detonate') === true) u.view.play('detonate');
        else if (this.host.near(u.drawX)) this.leaving.push(this.make('fx.fuse_hand', this.host.layers.vfx, { dir: facingOf(u.side) }, this.muzzle(u)));
      }
      this.state.hands.clear();
    }
    if (this.state.fuses.size === 0 && this.charges.size === 0) return;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const seen = new Set<string>();
    for (const [carrier, list] of this.state.fuses) {
      const u = this.host.unit(carrier);
      if (!u || u.dying) continue;
      // on the hull as drawn (a carrier that falls back for long turns for home, and its charges with it)
      const dir = drawnFacingOf(u);
      const hc = u.view.anchors.hitCenter;
      // up to three charges show on one hull (a fourth waits for one of them to go)
      for (let i = 0; i < Math.min(3, list.length); i++) {
        const f = list[i] as SigFuse;
        const key = `${carrier}:${f.by}:${f.blastTick}`;
        seen.add(key);
        let c = this.charges.get(key);
        const [ox, oy] = CHARGE_SLOTS[i] ?? [0, 0];
        const at = { x: u.drawX + (hc.x + ox) * dir, y: u.y + hc.y + oy };
        if (!c) {
          const left = Math.max(50, (f.blastTick - tick - alpha) * 50);
          const fuse = this.fuseOf(f.by);
          const total = Math.max(left, fuse?.delayMs ?? left);
          c = { fx: this.make('fx.fuse_charge', this.host.layers.vfx, { durationMs: left, totalMs: total, dir, size: sizeCodeOf(u.def) }, at), carrier, dir };
          this.charges.set(key, c);
        }
        c.fx.root.position.set(at.x, at.y);
        // made facing one way: mirrored while its hull faces the other
        c.fx.root.scale.x = dir === c.dir ? 1 : -1;
        c.fx.root.visible = u.view.root.visible && this.host.near(u.drawX);
        c.fx.update(gameDt);
      }
    }
    // a charge that blew or fizzled goes at once (the mapper's blast or dud plays in its place)
    for (const [key, c] of this.charges) {
      if (seen.has(key)) continue;
      c.fx.destroy();
      this.charges.delete(key);
    }
  }

  /**
   * Geode: the slab's cracks, one more at each of item 40's damage stages (75, 50, 25% HP), on the body as drawn, just
   * above it in its depth row. They go the moment it falls (the burst plays in their place).
   */
  private updateCracks(gameDt: number): void {
    const seen = new Set<number>();
    for (const u of this.host.units()) {
      if (u.dying || u.def?.id !== 'crystal_guard' || !abilityOf(u.def, 'onDeathExplode')) continue;
      const stage = (u.view as UnitView & { damageStage?: number }).damageStage ?? 0;
      if (stage < 1) continue;
      seen.add(u.id);
      let list = this.cracks.get(u.id);
      if (!list) this.cracks.set(u.id, (list = []));
      const parent = u.view.root.parent ?? this.host.layers.vfx;
      // a stage gained opens one more crack (at the last, all are made again: their light beats); one mended closes it
      if (list.length !== stage) {
        if (stage === 3 || stage < list.length) for (const fx of list.splice(0)) fx.destroy();
        while (list.length < stage) list.push(this.make('fx.geode_cracks', parent, { crack: list.length, last: stage === 3 ? 1 : 0 }, { x: u.drawX, y: u.y }));
      }
      const body = bodySpace(u);
      const [c, s] = [Math.cos(body.r), Math.sin(body.r)];
      const shown = u.view.root.visible && this.host.near(u.drawX);
      list.forEach((fx, i) => {
        const [id, x, y, dx, dy] = CRACK_SPOTS[i] as (typeof CRACK_SPOTS)[number];
        const spot = (u.view as UnitView & SpotView).damageSpot?.(id);
        const at = spot ?? { x, y, r: 0 };
        const [lx, ly] = [(at.x + dx) * body.sx, (at.y + dy) * body.sy];
        fx.root.position.set(body.x + lx * c - ly * s, body.y + lx * s + ly * c);
        fx.root.rotation = body.r + at.r * (Math.sign(body.sx) || 1);
        fx.root.scale.set(body.sx, body.sy);
        fx.root.zIndex = u.view.root.zIndex + 0.5;
        // (null: an arm or the weapon is in front of the spot on this frame)
        fx.root.visible = shown && spot !== null;
        fx.update(gameDt);
      });
    }
    for (const [id, list] of this.cracks) {
      if (seen.has(id)) continue;
      for (const fx of list) fx.destroy();
      this.cracks.delete(id);
    }
  }

  /** The pulse: the ground under each marked troop glows until the sim's mark ends (a new pulse renews it). */
  private updatePulsed(gameDt: number): void {
    if (this.state.pulsed.size === 0 && this.tints.size === 0) return;
    const now = this.host.tick() + this.host.alpha();
    for (const [id, until] of this.state.pulsed) {
      const u = this.host.unit(id);
      if (!u || u.dying || now >= until) {
        this.state.pulsed.delete(id);
        continue;
      }
      let t = this.tints.get(id);
      if (!t || t.until !== until) {
        t?.fx.destroy();
        t = { fx: this.make('fx.pulse_tint', this.host.layers.ground, { durationMs: (until - now) * 50, radius: u.sizeLu }, { x: u.drawX, y: u.y }), until };
        this.tints.set(id, t);
      }
      t.fx.root.position.set(u.drawX, u.y);
      t.fx.root.visible = u.view.root.visible && this.host.near(u.drawX);
      t.fx.update(gameDt);
    }
    for (const [id, t] of this.tints) {
      if (this.state.pulsed.has(id)) continue;
      t.fx.destroy();
      this.tints.delete(id);
    }
  }

  /**
   * Deck Drones: the carrier's two riders hover over its berths (ART-3's `DECK_ANCHORS_ART`) as the drones they are,
   * and take turns to fire. They go as it falls: the sim's own two drones fly on from there.
   */
  private updateDeck(gameDt: number): void {
    const seen = new Set<number>();
    for (const u of this.host.units()) {
      const berths = DECK_ANCHORS_ART[u.def?.id ?? ''];
      const riders = berths ? abilityOf(u.def, 'riders') : undefined;
      if (u.dying || !berths || !riders || !this.host.extra) continue;
      seen.add(u.id);
      let d = this.decks.get(u.id);
      if (!d) {
        d = { drones: [], next: 0, t: 0 };
        for (let i = 0; i < Math.min(berths.length, riders.count); i++) {
          const v = this.host.extra(`unit.${riders.onDeathSpawn}`, u.side);
          // no ring and role glyph in mid-air: it is the carrier's gun until it flies on
          (v as UnitView & { setGroundMarks?(on: boolean): void }).setGroundMarks?.(false);
          (v as UnitView & { setMotion?(m: { reduce: boolean; lite: boolean }): void }).setMotion?.(this.host.motion());
          d.drones.push(v);
        }
        this.decks.set(u.id, d);
      }
      d.t += gameDt;
      if (this.state.deckShots.has(u.id)) {
        d.drones[d.next % d.drones.length]?.play('attack', { impactAtMs: 50 });
        d.next++;
      }
      const dir = drawnFacingOf(u);
      const h = bodyHeightLu(u);
      const hc = u.view.anchors.hitCenter;
      const visible = u.view.root.visible && this.host.near(u.drawX);
      const reduce = this.host.motion().reduce;
      d.drones.forEach((v, i) => {
        const [bx, by] = berths[i] as readonly [number, number];
        const bob = reduce ? 0 : DECK_BOB_LU * Math.sin((d.t / DECK_BOB_MS + i * 0.5) * Math.PI * 2);
        v.setPose({ x: u.drawX + (hc.x + bx * h) * dir, y: u.y + hc.y - by * h + bob, facing: dir, hpBp: 10_000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'ranged' });
        const parent = u.view.root.parent;
        if (parent && v.root.parent !== parent) parent.addChild(v.root);
        v.root.zIndex = u.view.root.zIndex + 0.5 + i * 0.1;
        v.root.visible = visible;
        v.update(gameDt);
      });
    }
    this.state.deckShots.clear();
    for (const [id, d] of this.decks) {
      if (seen.has(id)) continue;
      for (const v of d.drones) v.destroy();
      this.decks.delete(id);
    }
  }

  /** Where the deck drone that fires now shoots from (world), else null. */
  deckMuzzle(id: number): { x: number; y: number } | null {
    const d = this.decks.get(id);
    const v = d?.drones[Math.max(0, d.next - 1) % d.drones.length];
    return v ? { x: v.root.x + v.anchors.muzzle.x * (Math.sign(v.root.scale.x) || 1), y: v.root.y + v.anchors.muzzle.y } : null;
  }

  /** The planter's fuse (its attack with `fuse`), for the cord's full length. */
  private fuseOf(by: number): { delayMs: number } | undefined {
    const p = this.host.unit(by)?.def;
    for (const a of p?.attacks ?? []) if (a.fuse) return a.fuse;
    return undefined;
  }

  /**
   * Dive: the shadow (bomb) or the dotted strip (strafe) on the ground at the locked point for the telegraph, and the
   * plane wheeling down to it: its `dive` clip, or (the fallback) its drawn x easing over the point while it pitches
   * nose down, so plane, shadow and bomb meet at one point. It levels out and slides back after.
   */
  private updateDives(gameDt: number): void {
    if (this.state.dives.size === 0 && this.marks.size === 0 && this.pitch.size === 0) return;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const d3 = this.tuning.drop3;
    const reduce = this.host.motion().reduce;
    for (const [id, d] of this.state.dives) {
      const u = this.host.unit(id);
      const left = Math.max(0, (d.impactTick - tick - alpha) * 50);
      let m = this.marks.get(id);
      if (!m) {
        const ab = abilityOf(u?.def, 'dive');
        const total = Math.max(left, ab?.telegraphMs ?? (d.impactTick - d.tick) * 50);
        m = this.make(d.shape === 'strafe' ? 'fx.strafe_line' : 'fx.dive_shadow', this.host.layers.ground, { durationMs: Math.max(50, left), totalMs: total, halfLu: d.halfLu, dir: facingOf(d.side) }, { x: d.x, y: 0 });
        this.marks.set(id, m);
      }
      m.root.visible = this.host.near(d.x);
      m.update(gameDt);
      if (!u || u.dying) continue;
      const v = u.view as UnitView & PoseView;
      // the bomber's `dive`, the Strafer's `strafe` (its run): the clip of the dive's shape
      const clip = d.shape === 'strafe' ? 'strafe' : 'dive';
      if (this.diveBeat.get(id) !== d.tick) {
        this.diveBeat.set(id, d.tick);
        // fixed for the whole dive: a pose sheet that lands mid-dive must not drop the fallback pitch
        const has = v.hasPose?.(clip) === true;
        this.diveOwn.set(id, has);
        // the clip's drop (its impact step) lands on the sim's strike tick: the telegraph is the sim's, never the clip's
        if (has && !reduce) u.view.play(clip, { impactAtMs: Math.max(50, left) });
      }
      const own = this.diveOwn.get(id) === true;
      const span = Math.max(1, (d.impactTick - d.tick) * 50);
      // 0 until the last `diveDrawShare` of the telegraph, then eases to 1 at the drop
      const q = Math.max(0, Math.min(1, 1 - left / (span * d3.diveDrawShare)));
      const k = q * q * (3 - 2 * q);
      const p = this.pitch.get(id) ?? { deg: 0, shift: 0, toward: 0 };
      // the shift is measured from where the sim has the plane now (it keeps flying its own path)
      p.toward = d.x - u.x;
      p.shift = p.toward * k;
      p.deg = own ? 0 : d3.diveTiltDeg * (reduce ? 0.45 : 1) * k;
      this.pitch.set(id, p);
      u.view.root.rotation = (facingOf(u.side) * p.deg * Math.PI) / 180;
    }
    for (const [id, m] of this.marks) {
      if (this.state.dives.has(id)) continue;
      // the strike or the spoil plays from the mapper in its place
      m.destroy();
      this.marks.delete(id);
    }
    // a diver out of its dive levels out and slides back to where the sim has it
    for (const [id, p] of this.pitch) {
      if (this.state.dives.has(id)) continue;
      const u = this.host.unit(id);
      const step = gameDt / Math.max(1, d3.diveReturnMs);
      p.deg = Math.max(0, p.deg - d3.diveTiltDeg * step);
      p.shift = Math.abs(p.shift) <= Math.abs(p.toward) * step + 0.01 ? 0 : p.shift - Math.sign(p.shift) * Math.abs(p.toward) * step;
      if (u) u.view.root.rotation = (facingOf(u.side) * p.deg * Math.PI) / 180;
      if (!u || (p.deg === 0 && p.shift === 0)) {
        this.pitch.delete(id);
        this.diveBeat.delete(id);
        this.diveOwn.delete(id);
      }
    }
  }

  /**
   * The hardlight Cover (A18.17.18): its wall stands in front of it while it is up (drawn by the view: the art has only
   * the emitter). The EMP's switch: a violet arc from the Saboteur strikes it, the wall flickers out, and while it is
   * off its dead emitter sputters; when it comes back on it boots up and builds again. The view places these (it
   * knows where the wall stands); the mapper plays their sounds.
   *
   * Where the art holds the wall as a screen (`HARDLIGHT_SCREEN_FRAMES`), the off look sits on the screen as drawn on
   * every frame from the switch-off to the boot-up, whatever the troop does (REVIEW-D3V 4): the atlas view's frame on
   * screen (its `extentLu`) picks the measured frame, the dead glass is drawn as that frame's face (a blade or an arm
   * in front stays in front) and rides the body through its frame lock, lunge, lean, squash and pop, and the facing it
   * is drawn with: a trooper that falls back for longer than 0.7 s turns for home, and its face with it (narrowing
   * through the turn, REVIEW-D3V round 4). The emitter's sparks spit from the screen's foot. It is drawn just above the
   * troop in its depth row, so a troop in front covers it.
   */
  private updateHardlight(gameDt: number): void {
    const on = this.tuning.drop3.hardlightPanel;
    const seen = new Set<number>();
    for (const u of this.host.units()) {
      if (u.dying || abilityOf(u.def, 'cover')?.hardlight !== true) continue;
      seen.add(u.id);
      const offAt = this.state.coverOff.get(u.id);
      const off = offAt !== undefined;
      const dir = facingOf(u.side);
      const visible = u.view.root.visible && this.host.near(u.drawX);
      const h = bodyHeightLu(u);
      // where the troop holds its wall in the art (a screen), its switch-off and dead glass sit on the screen as drawn;
      // where the view draws the wall (or the card has no measured screen), on the wall's foot in front of it
      const held = on ? undefined : heldScreen(u, this.screens.get(u.id)?.frame);
      const at = held ? { x: held.x, y: held.y } : { x: u.drawX + dir * (u.sizeLu * 0.5 + 3), y: u.y };
      const shape: Record<string, number> = held ? { screenW: Math.round(held.w), screenH: Math.round(held.h), dir: held.dir } : { heightLu: h, dir };
      const shown = this.offShown.get(u.id);
      if (offAt && shown !== offAt.tick) {
        this.offShown.set(u.id, offAt.tick);
        if (visible) {
          const flick = this.make('fx.hardlight_off', this.host.layers.vfx, shape, at);
          if (held) {
            // on a held screen the flicker-out rides the screen, like the dead glass after it
            const d = this.screenOf(u, held);
            d.flick?.destroy();
            (u.view.root.parent ?? this.host.layers.vfx).addChild(flick.root);
            placeOnFace(flick, held);
            d.flick = flick;
          } else this.leaving.push(flick);
          const emp = this.host.unit(offAt.by);
          if (emp && !emp.dying) {
            const from = { x: emp.drawX + emp.view.anchors.hitCenter.x * facingOf(emp.side), y: emp.y + emp.view.anchors.hitCenter.y };
            const to = held ? at : { x: at.x, y: at.y - h * 0.45 };
            this.leaving.push(this.make('fx.emp_switch', this.host.layers.vfx, { dx: to.x - from.x, dy: to.y - from.y }, from));
          }
        }
      } else if (!off && shown !== undefined) {
        this.offShown.delete(u.id);
        if (visible) {
          const boot = this.make('fx.hardlight_on', this.host.layers.vfx, shape, at);
          if (held) {
            // on a held screen the boot-up rides the screen as drawn (back from its swing, through a turn)
            placeOnFace(boot, held);
            this.boots.get(u.id)?.destroy();
            this.boots.set(u.id, boot);
          } else this.leaving.push(boot);
        }
      }
      const boot = this.boots.get(u.id);
      if (boot && held) {
        placeOnFace(boot, held);
        boot.root.visible = visible;
        boot.update(gameDt);
        if (boot.done) {
          boot.destroy();
          this.boots.delete(u.id);
        }
      }
      const wall = this.walls.get(u.id);
      if (on && !off) {
        const fx = wall ?? this.make('fx.hardlight_panel', this.host.layers.vfx, { heightLu: h, dir }, at);
        if (!wall) this.walls.set(u.id, fx);
        fx.root.position.set(at.x, at.y);
        fx.root.visible = visible;
        fx.update(gameDt);
      } else if (wall) {
        // switched off: the wall goes at once (the mapper's flicker-out stands in for it)
        wall.destroy();
        this.walls.delete(u.id);
      }
      if (off && held) {
        // the dead screen follows the face through the whole switch-off (the troop still moves, flinches and fights)
        const d = this.screenOf(u, held);
        d.t += gameDt;
        placeScreen(d, held, u, visible);
        d.glass.update(gameDt);
        d.emit.update(gameDt);
        if (d.flick) {
          d.flick.update(gameDt);
          if (d.flick.done) {
            d.flick.destroy();
            d.flick = null;
          }
        }
      } else {
        const d = this.screens.get(u.id);
        if (d) {
          // back on: the boot-up's flash takes over the glass at once; the emitter's last sparks die down
          this.screens.delete(u.id);
          this.retire(d.emit);
          dropScreen(d, false);
        }
      }
      const dd = this.dead.get(u.id);
      if (off && !held) {
        const fx = dd ?? this.make('fx.hardlight_dead', this.host.layers.vfx, shape, at);
        if (!dd) this.dead.set(u.id, fx);
        fx.root.position.set(at.x, at.y);
        fx.root.visible = visible;
        fx.update(gameDt);
      } else if (dd) {
        this.dead.delete(u.id);
        this.retire(dd);
      }
    }
    for (const [id, fx] of this.walls) {
      if (seen.has(id)) continue;
      this.walls.delete(id);
      this.retire(fx, this.host.unit(id) === undefined);
    }
    for (const [id, fx] of this.dead) {
      if (seen.has(id)) continue;
      this.dead.delete(id);
      fx.destroy();
    }
    for (const [id, d] of this.screens) {
      if (seen.has(id)) continue;
      this.screens.delete(id);
      dropScreen(d);
    }
    for (const [id, fx] of this.boots) {
      if (seen.has(id)) continue;
      this.boots.delete(id);
      fx.destroy();
    }
    for (const id of this.offShown.keys()) if (!seen.has(id)) this.offShown.delete(id);
  }

  /** The switched-off screen of a troop: made on its first frame off, in the troop's depth row (a troop in front covers it). */
  private screenOf(u: SigUnit, held: HeldScreen): DeadScreen {
    const had = this.screens.get(u.id);
    if (had) return had;
    const row = u.view.root.parent ?? this.host.layers.vfx;
    // each wall fails to boot on its own beat
    const phase = (u.id * 389) % 1100;
    // the glass is the face of this frame (`placeScreen` plays it again on each new frame); the emitter is made at the
    // glass's nominal size and scaled to each frame's face
    const glass = this.make('fx.hardlight_dead', row, { part: 1, ...screenOpts(held.frame, 0, phase) }, { x: held.ox, y: held.oy });
    const emit = this.make('fx.hardlight_dead', row, { screenW: SCREEN_NOMINAL_W, screenH: SCREEN_NOMINAL_H, dir: held.dir, part: 2 }, { x: held.x, y: held.y });
    const d: DeadScreen = { glass, emit, flick: null, frame: null, drawn: held.frame, t: 0, phase };
    this.screens.set(u.id, d);
    return d;
  }

  /**
   * Primed (A18.17.18): one shared glint at the card's anchor while its cycle is ready, kept at `primedPx` on screen.
   * The anchors are ART-3's, measured on the rigs (`PRIMED_ANCHORS`).
   */
  private updatePrimed(gameDt: number): void {
    if (this.state.primed.size === 0 && this.glints.size === 0) return;
    const scale = Math.max(0.0001, this.host.scale());
    const k = this.tuning.drop3.primedPx / 24 / scale;
    for (const id of this.state.primed) {
      const u = this.host.unit(id);
      if (!u || u.dying) continue;
      const at = primedAnchor(u);
      let fx = this.glints.get(id);
      if (!fx) {
        fx = this.make('fx.primed', this.host.layers.bars, { seed: id % 97 }, at);
        this.glints.set(id, fx);
      }
      fx.root.position.set(at.x, at.y);
      fx.root.scale.set(k, k);
      fx.root.visible = u.view.root.visible && this.host.near(u.drawX);
      fx.update(gameDt);
    }
    for (const [id, fx] of this.glints) {
      if (this.state.primed.has(id)) continue;
      this.glints.delete(id);
      const u = this.host.unit(id);
      this.retire(fx, !u || u.dying);
    }
  }

  /** The glints the overlay shows now (tests: they agree with the observation's `primed`). */
  primedShown(): number[] {
    return [...this.glints.keys()].sort((a, b) => a - b);
  }
}

/** What each crack runs across: a damage spot of the card's sheet, and where it is at rest (lu from the feet, y down), and how far it sits from the spot (onto the slab's face). */
const CRACK_SPOTS: readonly (readonly [spot: string, x: number, y: number, dx: number, dy: number])[] = [
  ['slab', 16, -24, -6, -9],
  ['head', -3, -47, 1, 0],
  ['slab', 16, -24, -9, -6],
];

/** The atlas view's damage spots on the frame on screen (absent on stand-ins; null: hidden on this frame). */
interface SpotView {
  damageSpot?(id: string): { x: number; y: number; r: number } | null | undefined;
}

/** A deck drone's hover: how far (lu) and how long one bob takes; the two are half a beat apart. */
const DECK_BOB_LU = 2.6;
const DECK_BOB_MS = 1100;

/** Where a second and third charge sit on a hull beside the first (lu, facing +x; the first sits at the hit centre). */
const CHARGE_SLOTS: readonly (readonly [number, number])[] = [
  [0, 0],
  [-14, -8],
  [13, 8],
];

/** The dead screen's emitter is made at this size (lu) and scaled to each frame's face. */
const SCREEN_NOMINAL_W = 20;
const SCREEN_NOMINAL_H = 32;
/** A switched-off held screen: its glass (the face of the frame on screen), its emitter, its flicker-out. */
interface DeadScreen {
  glass: EffectView;
  emit: EffectView;
  flick: EffectView | null;
  /** The measured frame it last showed (kept while the view shows a frame it cannot match, as in a cross-dissolve). */
  frame: ScreenFrame | null;
  /** The frame whose face the glass draws now. */
  drawn: ScreenFrame;
  /** Game ms since the switch-off (a glass played again for a new frame goes on from here) and its failed boot's beat. */
  t: number;
  phase: number;
}

/** The held screen on the lane now. */
interface HeldScreen {
  frame: ScreenFrame;
  /** The facing the view draws the body with (mirrored while a long retreat walks home): the face is on this side. */
  dir: 1 | -1;
  /** The body's origin on the lane (world lu) and its turn (radians): the frame's own space. */
  ox: number;
  oy: number;
  rot: number;
  /** The frame's own space's scale per lu (x signed: the drawn facing; the turn's narrowing, squash, pop and weave). */
  gx: number;
  gy: number;
  /** The face's centre (world lu), its turn (radians) and its size (lu, before the body's scale). */
  x: number;
  y: number;
  r: number;
  w: number;
  h: number;
}

/** The atlas view's hooks the held screen reads (duck-typed: absent on stand-ins and the procedural views). */
interface ScreenView {
  extentLu?(): { front: number; back: number; top: number } | null;
  /** The body's transform in the root (`docs/requests/d3-view-atlas-body-xform.md`): x scale signed by the drawn facing. */
  bodyXformNow?(): { x: number; y: number; rotation: number; sx: number; sy: number } | null;
  aimNow?(attackIndex?: number): { x: number; y: number; deg: number; drawnDeg: number } | null;
  muzzleNow?(attackIndex?: number): { x: number; y: number } | null;
}

/**
 * The measured frame whose drawn extent (front, back, top; lu) matches the view's frame on screen: the nearest within
 * `SCREEN_MATCH_LU`, else none.
 */
export function screenFrameOf(card: string, ext: { front: number; back: number; top: number } | null | undefined): ScreenFrame | undefined {
  const frames = HARDLIGHT_SCREEN_FRAMES[card];
  if (!frames || !ext) return undefined;
  let best: ScreenFrame | undefined;
  let bestD = Infinity;
  for (const f of frames) {
    const d = Math.max(Math.abs(f.e[0] - ext.front), Math.abs(f.e[1] - ext.back), Math.abs(f.e[2] - ext.top));
    if (d < bestD) {
      bestD = d;
      best = f;
    }
  }
  return bestD <= SCREEN_MATCH_LU ? best : undefined;
}

/**
 * Where the view draws the body in its root (lu, y down), how far it is turned (radians) and its scale per lu, x signed
 * by the facing it is drawn with. The atlas view gives its body's transform (`bodyXformNow`): its frame lock, lunge
 * compensation, reaction push, lean and hop, its squash and pop, and its facing, which a retreat longer than 0.7 s turns
 * for home, narrowing through the 140 ms turn (REVIEW-D3V round 4, item 4). A view without that hook faces its side and
 * reports the muzzle as drawn through the body (`aimNow`); less the muzzle's own place (the manifest's: a hardlight
 * Cover's sheets carry no muzzle of their own, which `test/hardlightScreens.test.ts` checks) that leaves the body's
 * offset. None on views with neither.
 */
function bodyNow(u: SigUnit): { x: number; y: number; r: number; sx: number; sy: number } {
  const v = u.view as UnitView & ScreenView;
  const xf = v.bodyXformNow?.();
  if (xf && xf.sx !== 0 && Number.isFinite(xf.x) && Number.isFinite(xf.y) && Number.isFinite(xf.rotation) && Number.isFinite(xf.sx) && Number.isFinite(xf.sy)) {
    return { x: xf.x, y: xf.y, r: xf.rotation, sx: xf.sx, sy: xf.sy };
  }
  const dir = facingOf(u.side);
  const a = v.aimNow?.(0);
  if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.y)) return { x: 0, y: 0, r: 0, sx: dir, sy: 1 };
  const m = v.muzzleNow?.(0) ?? u.view.anchors.muzzle;
  const r = (dir * (a.drawnDeg - a.deg) * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const mx = m.x * dir;
  return { x: a.x - (mx * c - m.y * s), y: a.y - (mx * s + m.y * c), r, sx: dir, sy: 1 };
}

/**
 * The held screen on the lane now, or none for a card without a measured screen: the frame on screen (the last one
 * matched, or the first, while the view shows none it can match), the body's place, turn and scale (its drawn facing
 * in x), and the face's.
 */
function heldScreen(u: SigUnit, last: ScreenFrame | null | undefined): HeldScreen | undefined {
  const frames = HARDLIGHT_SCREEN_FRAMES[u.def?.id ?? ''];
  if (!frames || frames.length === 0) return undefined;
  const frame = screenFrameOf(u.def?.id ?? '', (u.view as UnitView & ScreenView).extentLu?.()) ?? last ?? (frames[0] as ScreenFrame);
  const root = u.view.root;
  const b = bodyNow(u);
  const dir = b.sx < 0 ? -1 : 1;
  const rc = Math.cos(root.rotation);
  const rs = Math.sin(root.rotation);
  const bx = b.x * root.scale.x;
  const by = b.y * root.scale.y;
  const ox = root.x + bx * rc - by * rs;
  const oy = root.y + bx * rs + by * rc;
  const rot = root.rotation + b.r;
  // the root's weave scale and the body's (drawn facing, turn, squash, pop) on the frame's own space
  const gx = root.scale.x * b.sx;
  const gy = root.scale.y * b.sy;
  const [fx, fy, w, h, lean] = frame.r;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const lx = gx * fx;
  const ly = -gy * fy;
  return { frame, dir, ox, oy, rot, gx, gy, x: ox + lx * c - ly * s, y: oy + lx * s + ly * c, r: rot + (dir * lean * Math.PI) / 180, w, h };
}

/**
 * The options of a dead glass on a frame's face (`fx.hardlight_dead` `part: 1`): its polygons as numbered points (the
 * effect options are numbers), the face's rect and lean, the time since the switch-off and the failed boot's beat.
 */
function screenOpts(f: ScreenFrame, t0: number, phase: number): Record<string, number> {
  const o: Record<string, number> = { pn: f.p.length, rx: f.r[0], ry: f.r[1], rw: f.r[2], rh: f.r[3], rl: f.r[4], t0, phase };
  let k = 0;
  f.p.forEach((p, i) => {
    o[`pc${i}`] = p.length / 2;
    for (const v of p) o[`p${k++}`] = v;
  });
  return o;
}

/** Puts a dead screen on its face this frame: the glass (played again on a new frame's face) and its emitter. */
function placeScreen(d: DeadScreen, held: HeldScreen, u: SigUnit, visible: boolean): void {
  d.frame = held.frame;
  if (d.drawn !== held.frame) {
    d.drawn = held.frame;
    d.glass.playAt({ x: held.ox, y: held.oy }, screenOpts(held.frame, d.t, d.phase));
  }
  // the face's polygons are x along the facing and y up from the feet: on the body's feet, turned, scaled and facing
  // with it as drawn (a trooper turned for home has its face on the home side; the turn narrows it and flips it at its
  // middle, with the body)
  d.glass.root.position.set(held.ox, held.oy);
  d.glass.root.rotation = held.rot;
  d.glass.root.scale.set(held.gx, held.gy);
  // the emitter's glow and its spit sit on the face's foot, as wide as the face; the flicker-out rides the face
  // (it was made at the face's own size)
  for (const fx of [d.emit, d.flick]) {
    if (!fx) continue;
    placeOnFace(fx, held);
  }
  d.emit.root.scale.set((held.w / SCREEN_NOMINAL_W) * Math.abs(held.gx), (held.h / SCREEN_NOMINAL_H) * Math.abs(held.gy));
  for (const fx of [d.glass, d.emit, d.flick]) {
    if (!fx) continue;
    fx.root.visible = visible;
    // just above the troop in its depth row (`depthZ` steps are whole numbers)
    fx.root.zIndex = u.view.root.zIndex + (fx === d.glass ? 0.5 : 0.6);
  }
}

/**
 * Puts an effect made at a face's own size (the flicker-out, the boot-up, the emitter before its own size) on the face
 * as drawn now: its centre, its turn, and the body's scale (the turn's narrowing, squash, pop and weave; the face recipes
 * are symmetric, so the drawn facing needs no mirror).
 */
function placeOnFace(fx: EffectView, held: HeldScreen): void {
  fx.root.position.set(held.x, held.y);
  fx.root.rotation = held.r;
  fx.root.scale.set(Math.abs(held.gx), Math.abs(held.gy));
}

/** The body's own space as drawn now (feet at its origin): where it is, its turn and its scale, mirrored with its facing. */
function bodySpace(u: SigUnit): { x: number; y: number; r: number; sx: number; sy: number } {
  const root = u.view.root;
  const b = bodyNow(u);
  const [bx, by] = [b.x * root.scale.x, b.y * root.scale.y];
  const [c, s] = [Math.cos(root.rotation), Math.sin(root.rotation)];
  return { x: root.x + bx * c - by * s, y: root.y + bx * s + by * c, r: root.rotation + b.r, sx: root.scale.x * b.sx, sy: root.scale.y * b.sy };
}

/** Drops a dead screen at once (its unit is gone, or its boot-up flash covers the glass and `emit` is retiring). */
function dropScreen(d: DeadScreen, emit = true): void {
  d.flick?.destroy();
  d.glass.destroy();
  if (emit) d.emit.destroy();
}

/**
 * The facing a unit is drawn with: the atlas view's body's (`bodyXformNow`; mirrored while a retreat longer than 0.7 s
 * walks home, flipping at the middle of its turn), else its side's.
 */
function drawnFacingOf(u: SigUnit): 1 | -1 {
  const sx = (u.view as UnitView & ScreenView).bodyXformNow?.()?.sx;
  return sx === undefined || sx === 0 || !Number.isFinite(sx) ? facingOf(u.side) : sx < 0 ? -1 : 1;
}

function primedAnchor(u: SigUnit): { x: number; y: number } {
  // on the body as drawn (a Saboteur that falls back for long keeps its glint on its backpack coil)
  const dir = drawnFacingOf(u);
  const hc = u.view.anchors.hitCenter;
  const h = bodyHeightLu(u);
  const [ax, ay] = PRIMED_ANCHORS[u.def?.id ?? ''] ?? [0, 0.6];
  return { x: u.drawX + (hc.x + ax * h) * dir, y: u.y + hc.y - ay * h };
}


/** What `signatureFeel.ts` reads once this module is loaded. */
export interface Drop3Feel {
  overlay(c: Drop3Context): Drop3Overlay;
  screenFrameOf: typeof screenFrameOf;
}

export const DROP3_FEEL: Drop3Feel = { overlay: (c) => new Drop3Overlay(c), screenFrameOf };
