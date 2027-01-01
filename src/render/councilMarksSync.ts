/**
 * The Council marks sync's body, loaded by `councilMarks.ts` only for content with paths (review r1 finding 6).
 *
 * War Council III marks in the battle view (queue item 12, behind `upgradePaths`; item 12 addendum A.6): a troop
 * shows its class line's ranks at spawn as Council pips at its feet, a turret its path (plate, bands and the rank
 * III part) and a base its wall picks as wall courses on its foot. The art draws them (`ArtProvider
 * .createCouncilMarks`) in the age's look; this keeps them in step with the sim. Everything is read from state each
 * frame, the rank-up moment too (a rank higher than the one drawn plays the stamp), so no event cue is needed and a
 * fast-forward or a restored match draws the marks it finds without replaying them. Inert on content without turret
 * paths (the live game): it makes nothing and costs one check per call.
 */
import { barWidthLu } from './healthbars';
import type { AgeId, ArtProvider, CardId, CompiledContent, CouncilMarksView, ResearchState, Side, TeamPreset, TurretState, UnitView } from '@/contracts';

/**
 * The marks as this layer uses them. Two optional parts go past today's art contract's types: `setAge` (the marks
 * take the age's look) and the `'base'` kind (a base's wall courses). Today's provider hands the kind to the visuals'
 * `CouncilMarks` untouched and returns it, so both work; the types are requested for `contracts/art.ts` and
 * `provider.ts` (`docs/requests/paths-art-contract.md`). A provider without `setAge` draws its default look.
 */
type AgedMarks = CouncilMarksView & { setAge?(age: AgeId | string): void };
type CreateMarks = (o: { kind: 'unit' | 'turret' | 'base'; side: Side; teamPreset: TeamPreset }) => AgedMarks;

/** Wall picks whose courses a base shows, in course order (Thick Walls, then Keep Walls; A.6 `base.walls.<1|2>`). */
export const WALL_PICKS: readonly string[] = ['defences.thick_walls', 'defences.keep_walls'];

/** How many wall courses a side's research gives its base (0-2). */
export function wallCourses(content: CompiledContent, research: Readonly<ResearchState>): number {
  let n = 0;
  for (const i of research.owned) {
    const id = content.research.picks[i]?.id;
    if (id !== undefined && WALL_PICKS.includes(id)) n++;
  }
  return Math.min(2, n);
}

/**
 * The plate's place for a troop: its right edge `PLATE_GAP_LU` left of the troop's HP bar (past the state icon there)
 * and its middle on the bar's row. The bar is drawn centred on the troop, its top 12 lu over the head anchor and lifted with it (battleView
 * `put(...)`, `overheadLift`), so the plate never covers the bar, nor the status icons and flags over and right of it.
 */
export function platePlace(root: { x: number; y: number }, view: UnitView, barW: number): { x: number; y: number } {
  const v = view as UnitView & { overheadLiftLu?: number };
  const head = v.anchors?.head.y ?? -60;
  const lift = typeof v.overheadLiftLu === 'number' && Number.isFinite(v.overheadLiftLu) ? v.overheadLiftLu : 0;
  return { x: root.x - barW / 2 - PLATE_GAP_LU, y: root.y + head - 12 - lift + BAR_MID_LU };
}

/** Calls `dead` once the troop starts to die (its `die` clip or the atlas views' `dieWith`). */
function watchDeath(view: UnitView, dead: () => void): void {
  const v = view as UnitView & { dieWith?: (...a: never[]) => unknown };
  const play = v.play.bind(v);
  v.play = (clip, o) => {
    if (clip === 'die') dead();
    return play(clip, o);
  };
  const die = v.dieWith?.bind(v);
  if (die) {
    v.dieWith = (...a: never[]) => {
      dead();
      return die(...a);
    };
  }
}

/**
 * The line's carrier: the foremost living troop (highest x for side 0, lowest for side 1). It keeps the plate until
 * it dies or another troop leads it by `CARRIER_LEAD_LU`, so two troops passing each other never make it jump.
 */
export function pickCarrier(line: { side: Side; troops: { root: { x: number }; dead: boolean }[]; carrier: unknown }): void {
  const f = line.side === 0 ? 1 : -1;
  let best: (typeof line.troops)[number] | null = null;
  for (const t of line.troops) if (!t.dead && (!best || f * t.root.x > f * best.root.x)) best = t;
  const cur = line.carrier as (typeof line.troops)[number] | null;
  if (cur && !cur.dead && line.troops.includes(cur) && best && f * (best.root.x - cur.root.x) < CARRIER_LEAD_LU) return;
  line.carrier = best;
}

/** The ranks a side owns in a card's class line now (research is stored as pick indices), 0-3. */
export function classRankAt(content: CompiledContent, research: Readonly<ResearchState>, card: CardId): number {
  const role = content.units[card]?.role;
  if (!role || role === 'fort') return 0;
  const group = content.research.classOfRole[role];
  let rank = 0;
  for (const i of research.owned) {
    const p = content.research.picks[i];
    if (p && p.track === 'troops' && p.group === group && p.rank > rank) rank = p.rank;
  }
  return rank;
}

interface TurretMarks {
  marks: AgedMarks;
  rank: number;
  branch: number;
  age: string;
}

/** A ranked troop: it carries its line's plate, shown only while it leads its line (review r1 finding 1). */
interface TroopMarks {
  marks: AgedMarks;
  root: import('pixi.js').Container;
  view: UnitView;
  /** The troop's own snapshot of its line's ranks, and its HP bar's width (lu). */
  ranks: number;
  barW: number;
  dead: boolean;
  /** The plate's shown share, 0-1, easing toward `want`. */
  shown: number;
  want: number;
}

/** One class line of one side: its ranked troops and the one showing the plate. */
interface Line {
  side: Side;
  troops: TroopMarks[];
  carrier: TroopMarks | null;
  /** The highest rank of the line seen on the field, and the rank the plate last stamped. */
  rank: number;
  stamped: number;
}

/**
 * Where the plate sits: this far left of the HP bar's left end, and its middle this far under the bar's top (lu). The
 * gap clears the state icon (burn, stun, ...) that `signatureFeel.ts` puts on the bar's left end, 5 px out and about
 * 11 px wide, so the plate never covers it; 3 lu more keep it off a Heavy leader's chevron tag (review r3 nit 1).
 */
const PLATE_GAP_LU = 17;
const BAR_MID_LU = 2.6;

/** A troop must lead the carrier by this much to take the plate over (no flicker between two that pass each other). */
export const CARRIER_LEAD_LU = 40;
/** The plates' draw order in the troops' layer: over every ground troop (ground rows stay under 4.5 million). */
const PLATE_Z = 8_000_000;
/** The plate's fade when it moves to another troop. */
const CARRIER_FADE_MS = 160;

interface BaseMarks {
  marks: AgedMarks;
  courses: number;
  age: string;
}

export class CouncilMarksSyncImpl {
  private readonly on: boolean;
  private readonly turrets = new WeakMap<object, TurretMarks>();
  private readonly bases = new WeakMap<object, BaseMarks>();
  private readonly live = new Set<TurretMarks | BaseMarks>();
  private readonly create: CreateMarks | null;
  private readonly lines = new Map<string, Line>();
  private lastTick = -1;
  private motion = { reduce: false, lite: false };

  constructor(
    art: ArtProvider,
    private readonly content: CompiledContent,
    private readonly preset: () => TeamPreset,
    motion: { reduce: boolean; lite: boolean } = { reduce: false, lite: false },
    private readonly mySide: Side = 0,
  ) {
    this.motion = motion;
    this.on = content.turretPaths !== undefined && art.createCouncilMarks !== undefined;
    this.create = art.createCouncilMarks ? (art.createCouncilMarks.bind(art) as unknown as CreateMarks) : null;
  }

  setMotion(m: { reduce: boolean; lite: boolean }): void {
    this.motion = m;
    for (const t of this.live) t.marks.setMotion?.(m);
  }

  /**
   * A troop was created: it gets its line's plate with its class ranks now (the snapshot the sim takes at spawn, A.3
   * rule 2), hidden; the line's foremost living troop shows it (`tick`). The plate is a child of the troop's root, so
   * it moves, fades and is destroyed with it.
   */
  unit(view: UnitView, side: Side, card: CardId, research: Readonly<ResearchState>): void {
    // your own lines draw no plate on the lane: your ranks stand on your cards in the tray (review r2)
    if (!this.on || side === this.mySide) return;
    const ranks = classRankAt(this.content, research, card);
    if (ranks <= 0) return;
    const def = this.content.units[card];
    const m = this.create!({ kind: 'unit', side, teamPreset: this.preset() });
    if (def?.age) m.setAge?.(def.age);
    m.set({ ranks });
    m.root.alpha = 0;
    // the plate lives in the troops' own layer above every ground troop, placed at its carrier's HP bar row each
    // frame (`tick`); until the troop is in that layer it waits on the troop itself
    m.root.zIndex = PLATE_Z;
    view.root.addChild(m.root);
    const sizeLu = def ? (this.content.economy.sizes[def.size] ?? 24) : 24;
    const troop: TroopMarks = { marks: m, root: view.root, view, ranks, barW: barWidthLu(sizeLu), dead: false, shown: 0, want: 0 };
    watchDeath(view, () => (troop.dead = true));
    const role = def?.role;
    const key = `${side}:${role && role !== 'fort' ? this.content.research.classOfRole[role] : card}`;
    let line = this.lines.get(key);
    if (!line) {
      line = { side, troops: [], carrier: null, rank: 0, stamped: 0 };
      this.lines.set(key, line);
    }
    line.troops.push(troop);
    line.rank = Math.max(line.rank, ranks);
    // every frame the plates are drawn, the lines pick their carriers (once a frame, whichever plate asks first)
    m.root.onRender = () => this.tick();
  }

  /** Picks each line's carrier and eases the plates (once per drawn frame). */
  tick(nowMs: number = performance.now()): void {
    if (this.lastTick >= 0 && nowMs - this.lastTick < 1) return;
    const dt = this.lastTick < 0 ? 16 : Math.min(100, nowMs - this.lastTick);
    this.lastTick = nowMs;
    for (const [key, line] of this.lines) {
      line.troops = line.troops.filter((t) => {
        if (t.root.destroyed || t.marks.root.destroyed) {
          if (!t.marks.root.destroyed) t.marks.destroy();
          return false;
        }
        return true;
      });
      if (line.troops.length === 0) {
        this.lines.delete(key);
        continue;
      }
      pickCarrier(line);
      const step = this.motion.reduce ? 1 : dt / CARRIER_FADE_MS;
      const lead = line.carrier as TroopMarks | null;
      if (lead) {
        // the plate says the line's rank; a higher one than last shown stamps in on the leader
        lead.marks.set({ ranks: line.rank, animate: line.rank > line.stamped && line.stamped > 0 });
        if (line.rank > line.stamped) line.stamped = line.rank;
      }
      for (const t of line.troops) {
        t.want = t === line.carrier ? 1 : 0;
        t.shown = t.want > t.shown ? Math.min(t.want, t.shown + step) : Math.max(t.want, t.shown - step);
        const plate = t.marks.root;
        const layer = t.root.parent;
        if (layer && plate.parent !== layer) layer.addChild(plate);
        if (plate.parent === layer) {
          const p = platePlace(t.root, t.view, t.barW);
          plate.position.set(p.x, p.y);
        }
        plate.visible = t.root.visible;
        plate.alpha = t.shown * t.root.alpha;
        if (t.shown > 0) t.marks.update(dt);
      }
    }
  }

  /** Each frame for each turret on a mount: its path's marks, stamped in when a rank is new. */
  turret(view: { readonly root: import('pixi.js').Container }, side: Side, t: Readonly<TurretState>, dtMs: number): void {
    if (!this.on) return;
    const rank = t.path?.rank ?? 0;
    const branch = t.path?.branch ?? -1;
    let e = this.turrets.get(view);
    if (!e) {
      const marks = this.create!({ kind: 'turret', side, teamPreset: this.preset() });
      marks.setMotion?.(this.motion);
      marks.setAge?.(t.age);
      marks.set({ ranks: rank, branch });
      view.root.addChild(marks.root);
      e = { marks, rank, branch, age: t.age };
      this.turrets.set(view, e);
      this.live.add(e);
    } else if (t.age !== e.age) {
      // modernised into a new age: the new age's look, as it stands (no stamp)
      e.marks.setAge?.(t.age);
      e.age = t.age;
    }
    if (rank !== e.rank || branch !== e.branch) {
      e.marks.set({ ranks: rank, branch, animate: rank > e.rank });
      e.rank = rank;
      e.branch = branch;
    }
    if (e.marks.root.destroyed) {
      this.live.delete(e);
      return;
    }
    e.marks.update(dtMs);
  }

  /**
   * Each frame for each side's base: its wall courses (Thick Walls, Keep Walls), a new one rising when it is bought.
   * `standing` false (the base is collapsing or gone) hides them. Needs the provider's `'base'` kind (see `AgedMarks`).
   */
  base(view: { readonly root: import('pixi.js').Container }, side: Side, research: Readonly<ResearchState>, age: AgeId, dtMs: number, standing = true): void {
    if (!this.on) return;
    const courses = wallCourses(this.content, research);
    let e = this.bases.get(view);
    if (!e) {
      if (courses === 0) return;
      const marks = this.create!({ kind: 'base', side, teamPreset: this.preset() });
      marks.setMotion?.(this.motion);
      marks.setAge?.(age);
      marks.set({ ranks: courses });
      view.root.addChild(marks.root);
      e = { marks, courses, age };
      this.bases.set(view, e);
      this.live.add(e);
    } else {
      if (age !== e.age) {
        e.marks.setAge?.(age);
        e.age = age;
      }
      if (courses !== e.courses) {
        e.marks.set({ ranks: courses, animate: courses > e.courses });
        e.courses = courses;
      }
    }
    if (e.marks.root.destroyed) {
      this.live.delete(e);
      return;
    }
    e.marks.root.visible = standing;
    e.marks.update(dtMs);
  }

  /** Forget marks whose turret or base view is gone (its root destroyed them with it). */
  sweep(): void {
    for (const e of this.live) if (e.marks.root.destroyed) this.live.delete(e);
  }
}
