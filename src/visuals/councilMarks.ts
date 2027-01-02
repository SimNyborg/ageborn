/**
 * War Council III marks in the battle (queue item 12, behind `upgradePaths`; item 12 addendum A.6), made through the
 * provider (`ArtProvider.createCouncilMarks`). This module is the thin, always-bundled half: the manifest ids and a
 * view whose drawing (`councilMarksArt.ts` with the age looks of `councilLooks.ts`) is loaded the first time a mark is
 * made. Marks are made only on content with paths, so the live game never loads the drawing (review r1 finding 6).
 * Until it arrives (a frame or two), a view keeps what it is told and draws it then.
 */
import { Container } from 'pixi.js';
import type { CouncilMarksView } from '@/contracts/art';
import type { Side, TeamPreset } from '@/contracts/ids';
import type { CouncilMarksArt } from './councilMarksArt';

/**
 * The marks' manifest ids (A.6). `placeholder` tags a stand-in look: a release check fails while the switch is on
 * and any id is still tagged. Since P3 every id has its final look in every age.
 */
export const COUNCIL_MARK_VISUALS: Readonly<Record<string, { placeholder: 'proto-item12' | null; what: string }>> = {
  'fx.council_pip': { placeholder: null, what: "a Council pip: a line's plate on its foremost troop; a turret plate's pips" },
  'turret.path.band': { placeholder: null, what: "a path rank's band round the turret's foot, in the age's material" },
  'turret.path.heavy': { placeholder: null, what: "Heavy Shot: the age's heavy shot stacked beside the turret" },
  'turret.path.tar': { placeholder: null, what: "Tar Shot: the age's tar vessel beside the turret" },
  'base.walls.1': { placeholder: null, what: "Thick Walls: a wall course of the age on the base's foot, clear of its door" },
  'base.walls.2': { placeholder: null, what: 'Keep Walls: a second, crowned course on top of the first' },
};

/** What a set of marks belongs to. */
export type CouncilMarkKind = 'unit' | 'turret' | 'base';

type ArtModule = typeof import('./councilMarksArt');
let art: ArtModule | null = null;
let loading: Promise<ArtModule> | null = null;

/** Loads the marks' drawing once (the contact sheet and tests await it; a battle just makes marks). */
export function loadCouncilMarks(): Promise<ArtModule> {
  if (art) return Promise.resolve(art);
  loading ??= import('./councilMarksArt').then((m) => (art = m));
  return loading;
}

interface Wanted {
  ranks: number;
  branch?: number;
}

/** The marks of one troop, one turret or one base. */
export class CouncilMarks implements CouncilMarksView {
  readonly root = new Container();
  private impl: CouncilMarksArt | null = null;
  private wanted: Wanted = { ranks: 0 };
  private motion = { reduce: false, lite: false };
  private destroyed = false;

  constructor(
    private readonly kind: CouncilMarkKind,
    private readonly side: Side,
    private readonly preset: TeamPreset,
    private age: string = 'stone',
  ) {
    this.root.label = `council.${kind}`;
    if (art) this.make(art);
    else void loadCouncilMarks().then((m) => this.make(m));
  }

  private make(m: ArtModule): void {
    if (this.destroyed || this.impl) return;
    this.impl = new m.CouncilMarksArt(this.root, this.kind, this.side, this.preset, this.age);
    this.impl.setMotion(this.motion);
    this.impl.set(this.wanted);
  }

  setMotion(m: { reduce: boolean; lite: boolean }): void {
    this.motion = m;
    this.impl?.setMotion(m);
  }

  /** The age whose look the marks take (a turret's own age, a base's age): redrawn when it changes. */
  setAge(age: string): void {
    this.age = age;
    this.impl?.setAge(age);
  }

  set(o: { ranks: number; branch?: number; animate?: boolean }): void {
    if (this.destroyed) return;
    this.wanted = o.branch === undefined ? { ranks: o.ranks } : { ranks: o.ranks, branch: o.branch };
    this.impl?.set(o);
  }

  update(dtMs: number): void {
    this.impl?.update(dtMs);
  }

  /** The band width in use (lu), once the drawing is in; 0 before. */
  get bandWidth(): number {
    return this.impl?.bandWidth ?? 0;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.impl?.destroy();
    this.root.destroy({ children: true });
  }
}
