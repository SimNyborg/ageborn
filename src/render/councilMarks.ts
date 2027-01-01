/**
 * War Council III marks in the battle view (queue item 12, behind `upgradePaths`; addendum A.6): the thin, always-bundled
 * half. On content with turret paths it loads the sync (`councilMarksSync.ts`) and hands every call to it; on live
 * content it loads nothing and each call is one check (review r1 finding 6: the live game does not carry the marks).
 * Until the sync arrives (during the battle's opening), calls are dropped; turrets and bases are read again every frame,
 * so they catch up at once.
 */
import type { AgeId, ArtProvider, CardId, CompiledContent, ResearchState, Side, TeamPreset, TurretState, UnitView } from '@/contracts';
import type { CouncilMarksSyncImpl } from './councilMarksSync';

type Root = { readonly root: import('pixi.js').Container };

export class CouncilMarksSync {
  private impl: CouncilMarksSyncImpl | null = null;
  private motion = { reduce: false, lite: false };

  /** `mySide`: the player's side, whose lines draw no plate on the lane (battleView passes `this.mySide`; default 0). */
  constructor(art: ArtProvider, content: CompiledContent, preset: () => TeamPreset, mySide: Side = 0) {
    if (content.turretPaths === undefined || art.createCouncilMarks === undefined) return;
    void import('./councilMarksSync').then((m) => {
      this.impl = new m.CouncilMarksSyncImpl(art, content, preset, this.motion, mySide);
    });
  }

  /** Resolves once the sync is in (tests and the dev preview; a battle needs no wait). */
  get ready(): boolean {
    return this.impl !== null;
  }

  setMotion(m: { reduce: boolean; lite: boolean }): void {
    this.motion = m;
    this.impl?.setMotion(m);
  }

  unit(view: UnitView, side: Side, card: CardId, research: Readonly<ResearchState>): void {
    this.impl?.unit(view, side, card, research);
  }

  turret(view: Root, side: Side, t: Readonly<TurretState>, dtMs: number): void {
    this.impl?.turret(view, side, t, dtMs);
  }

  base(view: Root, side: Side, research: Readonly<ResearchState>, age: AgeId, dtMs: number, standing = true): void {
    this.impl?.base(view, side, research, age, dtMs, standing);
  }

  sweep(): void {
    this.impl?.sweep();
  }
}
