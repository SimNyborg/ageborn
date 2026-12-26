/**
 * War Council III marks in the battle view (queue item 12 prototype, behind `upgradePaths`; item 12 addendum A.6):
 * a troop shows its class line's ranks at spawn as Council pips at its feet, a turret its path on its mount plate.
 * The art draws them (`ArtProvider.createCouncilMarks`); this keeps them in step with the sim. Inert on content
 * without turret paths (the live game): it makes nothing and costs one check per call.
 */
import type { ArtProvider, CardId, CompiledContent, CouncilMarksView, ResearchState, Side, TeamPreset, TurretState, UnitView } from '@/contracts';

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
  marks: CouncilMarksView;
  rank: number;
  branch: number;
}

export class CouncilMarksSync {
  private readonly on: boolean;
  private readonly turrets = new WeakMap<object, TurretMarks>();
  private readonly live = new Set<TurretMarks>();
  private motion = { reduce: false, lite: false };

  constructor(
    private readonly art: ArtProvider,
    private readonly content: CompiledContent,
    private readonly preset: () => TeamPreset,
  ) {
    this.on = content.turretPaths !== undefined && art.createCouncilMarks !== undefined;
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
    const m = this.art.createCouncilMarks!({ kind: 'unit', side, teamPreset: this.preset() });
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
      const marks = this.art.createCouncilMarks!({ kind: 'turret', side, teamPreset: this.preset() });
      marks.setMotion?.(this.motion);
      marks.set({ ranks: rank, branch });
      view.root.addChild(marks.root);
      e = { marks, rank, branch };
      this.turrets.set(view, e);
      this.live.add(e);
    } else if (rank !== e.rank || branch !== e.branch) {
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

  /** Forget marks whose turret view is gone (its root destroyed them with it). */
  sweep(): void {
    for (const e of this.live) if (e.marks.root.destroyed) this.live.delete(e);
  }
}
