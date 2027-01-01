/**
 * War Council III marks in the battle view (queue item 12, behind `upgradePaths`; item 12 addendum A.6): a troop
 * shows its class line's ranks at spawn as Council pips at its feet, a turret its path (plate, bands and the rank
 * III part) and a base its wall picks as wall courses on its foot. The art draws them (`ArtProvider
 * .createCouncilMarks`) in the age's look; this keeps them in step with the sim. Everything is read from state each
 * frame, the rank-up moment too (a rank higher than the one drawn plays the stamp), so no event cue is needed and a
 * fast-forward or a restored match draws the marks it finds without replaying them. Inert on content without turret
 * paths (the live game): it makes nothing and costs one check per call.
 */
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

interface BaseMarks {
  marks: AgedMarks;
  courses: number;
  age: string;
}

export class CouncilMarksSync {
  private readonly on: boolean;
  private readonly turrets = new WeakMap<object, TurretMarks>();
  private readonly bases = new WeakMap<object, BaseMarks>();
  private readonly live = new Set<TurretMarks | BaseMarks>();
  private readonly create: CreateMarks | null;
  private motion = { reduce: false, lite: false };

  constructor(
    art: ArtProvider,
    private readonly content: CompiledContent,
    private readonly preset: () => TeamPreset,
  ) {
    this.on = content.turretPaths !== undefined && art.createCouncilMarks !== undefined;
    this.create = art.createCouncilMarks ? (art.createCouncilMarks.bind(art) as unknown as CreateMarks) : null;
  }

  setMotion(m: { reduce: boolean; lite: boolean }): void {
    this.motion = m;
    for (const t of this.live) t.marks.setMotion?.(m);
  }

  /** A troop was created: pips for its class ranks now (the snapshot the sim takes at spawn, A.3 rule 2). */
  unit(view: UnitView, side: Side, card: CardId, research: Readonly<ResearchState>): void {
    if (!this.on) return;
    const ranks = classRankAt(this.content, research, card);
    if (ranks <= 0) return;
    const m = this.create!({ kind: 'unit', side, teamPreset: this.preset() });
    const age = this.content.units[card]?.age;
    if (age) m.setAge?.(age);
    m.set({ ranks });
    // a child of the troop's root: it moves, fades and is destroyed with it
    view.root.addChild(m.root);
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
