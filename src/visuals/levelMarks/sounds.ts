/**
 * P3: the level marks' sounds and their release gate (CLAUDE.md "no AI tells": placeholders are tagged and blocked from
 * a release). The level-up moment's sound is AUDIO's (orchestrator, round 2; made in UI-SOUNDS): while a sound is a
 * placeholder the moment plays its borrowed stand-in, tagged here, and `test/levelMarksRelease.test.ts` fails the
 * moment `LEVEL_MARKS_LIVE` turns on while any mark sound or visual is still a placeholder.
 */

export interface MarkAsset {
  /** The id the finished asset will have (a sound id, or the kit's manifest key). */
  readonly id: string;
  readonly kind: 'sound' | 'visual';
  /** What it is for (AUDIO's brief for a sound). */
  readonly use: string;
  /** True while a stand-in plays in its place. */
  readonly placeholder: boolean;
  /** The existing sound that stands in while `placeholder` (a sound only). */
  readonly borrowed?: string;
}

export const MARK_ARRIVE_SOUND = 'mark_arrive';

export const MARK_ASSETS: readonly MarkAsset[] = [
  // AUDIO's sound landed (UI-SOUNDS, 2026-12-25: `src/audio/sounds.ts`, the recorded `rewards` sheet); it stood in as
  // the borrowed `foil_shine` until then
  {
    id: MARK_ARRIVE_SOUND,
    kind: 'sound',
    use: 'a level mark pops on in the level-up moment (L4, L7, L10), on the pop after the 120 ms brace',
    placeholder: false,
  },
  { id: 'marks.stone', kind: 'visual', use: 'the Stone kit (clay token, ivory crescent, hide tassel) and its spots', placeholder: false },
  { id: 'marks.bronze', kind: 'visual', use: 'the Bronze kit (olive wreath, victor\'s palm, victor\'s ribbons) and its spots', placeholder: false },
  { id: 'marks.medieval', kind: 'visual', use: 'the Medieval kit (a favour, a tournament crest, heraldic mantling) and its spots', placeholder: false },
  { id: 'marks.gunpowder', kind: 'visual', use: 'the Gunpowder kit (a gilt gorget, a white hackle, an officer\'s sash) and its spots', placeholder: false },
  { id: 'marks.modern', kind: 'visual', use: 'the Modern kit (a unit patch, helmet scrim with sprigs, a camouflage cape) and its spots', placeholder: false },
  { id: 'marks.future', kind: 'visual', use: 'the Future kit (a mint light stripe, a hardlight fin or vane, hardlight ribbons) and its spots', placeholder: false },
  { id: 'marks.cosmic', kind: 'visual', use: 'the Cosmic kit (a crystal stud, crystal shards or a crystal spire, crystal chimes) and its spots', placeholder: false },
  { id: 'marks.industrial', kind: 'visual', use: 'the Industrial kit (a long-service medal, brass-rimmed goggles, an ace\'s silk scarf) and its spots', placeholder: false },
];

/** The sound id to play for a mark asset: its stand-in while it is a placeholder. */
export function markSoundId(id: string, assets: readonly MarkAsset[] = MARK_ASSETS): string {
  const a = assets.find((m) => m.id === id && m.kind === 'sound');
  return a?.placeholder && a.borrowed ? a.borrowed : id;
}
