/**
 * P3: the level marks' sounds and their release gate (CLAUDE.md "no AI tells": placeholders are tagged and blocked from
 * a release). The level-up moment's sound is AUDIO's to make (orchestrator, round 2); until it lands the moment plays
 * a borrowed sound, tagged here, and `test/levelMarksRelease.test.ts` fails the moment `LEVEL_MARKS_LIVE` turns on
 * while any mark sound or visual is still a placeholder.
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
  {
    id: MARK_ARRIVE_SOUND,
    kind: 'sound',
    use: 'a level mark pops on in the level-up moment (L4, L7, L10), on the pop after the 120 ms brace',
    placeholder: true,
    borrowed: 'foil_shine',
  },
  { id: 'marks.stone', kind: 'visual', use: 'the Stone kit (clay token, ivory crescent, hide tassel) and its spots', placeholder: false },
  { id: 'marks.bronze', kind: 'visual', use: 'the Bronze kit (olive wreath, victor\'s palm, victor\'s ribbons) and its spots', placeholder: false },
  { id: 'marks.medieval', kind: 'visual', use: 'the Medieval kit (a favour, a tournament crest, heraldic mantling) and its spots', placeholder: false },
  { id: 'marks.gunpowder', kind: 'visual', use: 'the Gunpowder kit (a gilt gorget, a white hackle, an officer\'s sash) and its spots', placeholder: false },
  { id: 'marks.industrial', kind: 'visual', use: 'the Industrial kit (a long-service medal, brass-rimmed goggles, an ace\'s silk scarf) and its spots', placeholder: false },
];

/** The sound id to play for a mark asset: its stand-in while it is a placeholder. */
export function markSoundId(id: string, assets: readonly MarkAsset[] = MARK_ASSETS): string {
  const a = assets.find((m) => m.id === id && m.kind === 'sound');
  return a?.placeholder && a.borrowed ? a.borrowed : id;
}
