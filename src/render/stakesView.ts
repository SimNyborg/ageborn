/**
 * Show the stakes on the lane (queue item 58, change 2; `stakes.ts` has the rules it draws). Behind the stakes
 * switch: the battle view makes one only when its options ask for it, so with the switch off nothing here runs.
 *
 * Every decal comes from the art provider (`fx.band_last_stand`, `fx.band_gate_fall`, `fx.siege_line`,
 * `fx.siege_front`, visual manifest B5); this class only places them, fades them in and out (A12 easing) and keeps
 * one band per side. It also keeps the snapshot the HUD reads through the view bridge (`stakes()`): the Siege
 * call's state and the last Last Stand blast, so the HUD can write their words (render has no i18n).
 */
import type { ArtProvider, EffectView, MatchConfig, Side, SimState } from '@/contracts';
import type { Container } from 'pixi.js';
import { gateX, facingOf, LANE_LU } from './layout';
import { SIEGE_CALM_MS, siegeCrack, stakesOf, type StakesBand, type StakesSiege } from './stakes';

/** Fade times (ms): decals come in fast and leave a little slower than they came (A15 motion rules: exits 0.7×). */
const FADE_IN_MS = 220;
const FADE_OUT_MS = 320;
/** Bands sit under the troops at this alpha; the enemy's Last Stand band reads first, so it is the strongest. */
const ALPHA = { lastStand: 1, gateFall: 0.9, line: 0.95, front: 1 } as const;
/** The rope line and fronts dim to this once Siege has run a while (they stay: the rope decides the end). */
const CALM_ALPHA = 0.55;
/** The Last Stand caption stands this far in front of the blast's gate (inside the reach, clear of the base). */
const BLAST_CAPTION_LU = 220;

interface Decal {
  key: string;
  view: EffectView;
  /** Current and target opacity (0-1). */
  a: number;
  to: number;
  base: number;
}

/** What the HUD reads (bridge `stakes()`). */
export interface StakesHudSnapshot {
  /** The Siege call: ms until Siege (negative once running), and the rope's verdict now for you and them. */
  siege: { inMs: number; meCrumbles: boolean; foeCrumbles: boolean; crack: boolean } | null;
  /** The enemy's Last Stand band is up: its stage (the HUD's first-seen caption keys on `armed`). */
  foeLastStand: 'warn' | 'armed' | 'charging' | null;
  /** That band's reach in world x (lu): from their gate to its edge, for the minimap mark; `edgeP` is its edge as your
   * own-side p (lu), where its marker post stands (the HUD's first-seen caption points at it). */
  foeReach: { from: number; to: number; edgeP: number } | null;
  /** The last Last Stand that fired: its side, where its caption stands (own-side p, lu), a sequence number and when. */
  blast: { side: Side; p: number; seq: number; atMs: number } | null;
}

export interface StakesOverlayOptions {
  art: ArtProvider;
  ground: Container;
  /**
   * Where the rope fronts go: a layer over the troops, so the leading troop's feet never hide its side's chevron
   * (review round 2 N1). Without it they go on the ground with the rest.
   */
  over?: Container;
  mySide: Side;
  reduce: () => boolean;
  lite: () => boolean;
  /** The team colour preset now: a change re-draws the team-tinted decals (keys carry it). */
  team?: () => string;
}

export class StakesOverlay {
  private readonly decals = new Map<string, Decal>();
  private readonly leaving: Decal[] = [];
  private lastStand: [SimState['sides'][number]['lastStand'] | null, SimState['sides'][number]['lastStand'] | null] = [null, null];
  private blastSeq = 0;
  private snap: StakesHudSnapshot = { siege: null, foeLastStand: null, foeReach: null, blast: null };
  private destroyed = false;

  constructor(private readonly o: StakesOverlayOptions) {}

  /** The HUD's copy of the stakes now. */
  snapshot(): StakesHudSnapshot {
    return this.snap;
  }

  update(state: Readonly<SimState>, config: Readonly<MatchConfig>, realDt: number): void {
    if (this.destroyed) return;
    const s = stakesOf(state, config);
    const want = new Map<string, { make: () => EffectView; x: number; base: number }>();
    const tint = this.o.team?.() ?? '';
    for (const b of s.bands) want.set(this.bandKey(b) + tint, { make: () => this.makeBand(b), x: gateX(b.side), base: ALPHA[b.kind] });
    const calm = s.siege && s.siege.inMs < -SIEGE_CALM_MS ? CALM_ALPHA : 1;
    if (s.siege) {
      const siege = s.siege;
      want.set('line', { make: () => this.fx('fx.siege_line', { deadBand: siege.deadBandLu }, { x: siege.midX, y: 0 }), x: siege.midX, base: ALPHA.line * calm });
      for (const side of [0, 1] as const) {
        const fx = siege.fronts[side];
        if (fx !== null) want.set(`front${side}${tint}`, { make: () => this.fx('fx.siege_front', { side, dir: facingOf(side) }, { x: fx, y: 0 }), x: fx, base: ALPHA.front * calm });
      }
    }
    // retire what is no longer wanted, start what is new
    for (const [key, d] of this.decals) {
      if (want.has(key)) continue;
      d.to = 0;
      this.leaving.push(d);
      this.decals.delete(key);
    }
    for (const [key, w] of want) {
      let d = this.decals.get(key);
      if (!d) {
        const view = w.make();
        // a front over the troops (when there is such a layer); every band under the troops' shadows and every other
        // ground decal
        if (key.startsWith('front') && this.o.over) this.o.over.addChildAt(view.root, 0);
        else this.o.ground.addChildAt(view.root, 0);
        d = { key, view, a: this.o.reduce() ? w.base : 0, to: w.base, base: w.base };
        view.root.alpha = d.a;
        this.decals.set(key, d);
      }
      d.to = w.base;
      // a front follows its troops: eased, so a death at the front does not snap the marker back
      if (key.startsWith('front')) d.view.root.x += (w.x - d.view.root.x) * Math.min(1, realDt / 160);
    }
    const fade = (d: Decal): void => {
      const ms = d.to > d.a ? FADE_IN_MS : FADE_OUT_MS;
      const step = this.o.reduce() ? 1 : realDt / ms;
      d.a = d.to > d.a ? Math.min(d.to, d.a + step) : Math.max(d.to, d.a - step);
      d.view.root.alpha = d.a;
      d.view.update(realDt);
    };
    for (const d of this.decals.values()) fade(d);
    for (let i = this.leaving.length - 1; i >= 0; i--) {
      const d = this.leaving[i] as Decal;
      fade(d);
      if (d.a <= 0) {
        d.view.root.parent?.removeChild(d.view.root);
        d.view.destroy();
        this.leaving.splice(i, 1);
      }
    }
    this.noteBlasts(state);
    const foe: Side = this.o.mySide === 0 ? 1 : 0;
    const foeBand = s.bands.find((b) => b.side === foe && b.kind === 'lastStand');
    this.snap = {
      siege: s.siege ? this.siegeSnap(s.siege) : null,
      foeLastStand: foeBand ? (foeBand.stage as 'warn' | 'armed' | 'charging') : null,
      foeReach: foeBand ? this.reach(foe, foeBand.lengthLu) : null,
      blast: this.blast,
    };
  }

  private blast: StakesHudSnapshot['blast'] = null;

  private reach(side: Side, length: number): NonNullable<StakesHudSnapshot['foeReach']> {
    const to = gateX(side) + facingOf(side) * length;
    return { from: gateX(side), to, edgeP: this.o.mySide === 0 ? to : LANE_LU - to };
  }

  private noteBlasts(state: Readonly<SimState>): void {
    for (const side of [0, 1] as const) {
      const now = state.sides[side].lastStand;
      const was = this.lastStand[side];
      if (was === 'charging' && now === 'used') this.blast = { side, p: side === this.o.mySide ? BLAST_CAPTION_LU : LANE_LU - BLAST_CAPTION_LU, seq: ++this.blastSeq, atMs: state.tick * 50 };
      this.lastStand[side] = now;
    }
  }

  private siegeSnap(siege: StakesSiege): NonNullable<StakesHudSnapshot['siege']> {
    const me = this.o.mySide;
    const foe: Side = me === 0 ? 1 : 0;
    return { inMs: siege.inMs, meCrumbles: siege.wouldCrumble[me], foeCrumbles: siege.wouldCrumble[foe], crack: siegeCrack(siege, me) };
  }

  /** A band's key includes its look, so a stage change (warn → armed) cross-fades the decal. */
  private bandKey(b: StakesBand): string {
    const look = b.kind === 'gateFall' ? 'g' : b.stage === 'warn' ? 'w' : b.stage === 'armed' ? 'a' : 'c';
    return `band${b.side}${look}`;
  }

  private makeBand(b: StakesBand): EffectView {
    const dir = facingOf(b.side);
    if (b.kind === 'gateFall') return this.fx('fx.band_gate_fall', { side: b.side, dir, length: b.lengthLu }, { x: gateX(b.side), y: 0 });
    const armed = b.stage === 'warn' ? 0 : b.stage === 'armed' ? 1 : 2;
    return this.fx('fx.band_last_stand', { side: b.side, dir, length: b.lengthLu, armed }, { x: gateX(b.side), y: 0 });
  }

  private fx(id: string, o: Record<string, number>, at: { x: number; y: number }): EffectView {
    const motion = { reduce: this.o.reduce() ? 1 : 0, lite: this.o.lite() ? 1 : 0 };
    const view = this.o.art.createEffect(id, { ...o, ...motion });
    view.playAt(at, { ...o, ...motion });
    return view;
  }

  destroy(): void {
    this.destroyed = true;
    for (const d of [...this.decals.values(), ...this.leaving]) {
      d.view.root.parent?.removeChild(d.view.root);
      d.view.destroy();
    }
    this.decals.clear();
    this.leaving.length = 0;
  }
}
