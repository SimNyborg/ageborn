/**
 * The forty service ranks (queue item 9; design `docs/design-history/item9-item1-ranks-and-rating.md` 6.2).
 *
 * Eight armies, one per age, five real ranks each, lowest to highest. At the top of one army the player is
 * called up to the next age's army, the way every evolve starts a new age. Thresholds are lifetime counting
 * wins (A15.5): 2, 6, 12 and 20 wins, then each gap is 10 + 6 × (n − 6). Rank n pays 20 × n Dust; the
 * service frames come at ranks 2, 6, 11, 16, 21, 26, 31, 36 and 40.
 *
 * Never lost: a later edit may lower a threshold or rename a rank, never raise a threshold or remove a rank
 * (`content/test/ranks.test.ts` compares the table with a frozen copy). Ids are stable forever.
 */
import type { AgeId } from '@/contracts/ids';
import type { RankDef } from '../types';

/** id, army, wins, frame: one row per rank, in ladder order. */
const ROWS: readonly (readonly [string, AgeId, number, string?])[] = [
  ['pioneer', 'stone', 0],
  ['leader_five', 'stone', 2, 'tusk'],
  ['leader_ten', 'stone', 6],
  ['leader_fifty', 'stone', 12],
  ['leader_hundred', 'stone', 20],
  ['ouragos', 'bronze', 30, 'crest'],
  ['enomotarch', 'bronze', 46],
  ['lochagos', 'bronze', 68],
  ['taxiarch', 'bronze', 96],
  ['strategos', 'bronze', 130],
  ['man_at_arms', 'medieval', 170, 'helm'],
  ['knight_bachelor', 'medieval', 216],
  ['knight_banneret', 'medieval', 268],
  ['castellan', 'medieval', 326],
  ['constable', 'medieval', 390],
  ['ensign', 'gunpowder', 460, 'gorget'],
  ['lieutenant', 'gunpowder', 536],
  ['captain', 'gunpowder', 618],
  ['colonel', 'gunpowder', 706],
  ['captain_general', 'gunpowder', 800],
  ['second_lieutenant', 'industrial', 900, 'red_tab'],
  ['major', 'industrial', 1006],
  ['brigadier_general', 'industrial', 1118],
  ['lieutenant_general', 'industrial', 1236],
  ['field_marshal', 'industrial', 1360],
  ['pilot_officer', 'modern', 1490, 'wings'],
  ['flight_lieutenant', 'modern', 1626],
  ['squadron_leader', 'modern', 1768],
  ['wing_commander', 'modern', 1916],
  ['air_chief_marshal', 'modern', 2070],
  ['midshipman', 'future', 2230, 'pennant'],
  ['lieutenant_commander', 'future', 2396],
  ['commander', 'future', 2568],
  ['post_captain', 'future', 2746],
  ['commodore', 'future', 2930],
  ['rear_admiral', 'cosmic', 3120, 'planet'],
  ['vice_admiral', 'cosmic', 3316],
  ['admiral', 'cosmic', 3518],
  ['admiral_of_the_fleet', 'cosmic', 3726],
  ['lord_high_admiral', 'cosmic', 3940, 'admiralty'],
];

/** Dust per rank index on promotion (6.1: 20 × n). */
export const RANK_DUST_PER_INDEX = 20;

export const ranks: RankDef[] = ROWS.map(([id, army, wins, frame], i) => {
  const index = i + 1;
  const grade = ((i % 5) + 1) as RankDef['grade'];
  return {
    id,
    index,
    army,
    grade,
    wins,
    dust: index === 1 ? 0 : RANK_DUST_PER_INDEX * index,
    ...(frame ? { frame } : {}),
    nameKey: `rank.${id}.name`,
    lineKey: `rank.${id}.line`,
  };
});
