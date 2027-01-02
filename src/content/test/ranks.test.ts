import { describe, expect, it } from 'vitest';
import strings from '@/i18n/content.en.json';
const uiStrings = import.meta.glob<unknown>('../../i18n/*.en.json', { eager: true, import: 'default' });
import { unmergedContent } from '../drops';
import { ranks } from '../raw/ranks';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

/**
 * The frozen copy of the rank table (design item9-item1 6.1 "Never lost"): a later edit may lower a threshold or
 * rename a rank, never raise a threshold, remove a rank or change an id. Lowering a threshold here is allowed;
 * update this copy in the same change.
 */
const FROZEN: readonly (readonly [string, number])[] = [
  ['pioneer', 0], ['leader_five', 2], ['leader_ten', 6], ['leader_fifty', 12], ['leader_hundred', 20],
  ['ouragos', 30], ['enomotarch', 46], ['lochagos', 68], ['taxiarch', 96], ['strategos', 130],
  ['man_at_arms', 170], ['knight_bachelor', 216], ['knight_banneret', 268], ['castellan', 326], ['constable', 390],
  ['ensign', 460], ['lieutenant', 536], ['captain', 618], ['colonel', 706], ['captain_general', 800],
  ['second_lieutenant', 900], ['major', 1006], ['brigadier_general', 1118], ['lieutenant_general', 1236], ['field_marshal', 1360],
  ['pilot_officer', 1490], ['flight_lieutenant', 1626], ['squadron_leader', 1768], ['wing_commander', 1916], ['air_chief_marshal', 2070],
  ['midshipman', 2230], ['lieutenant_commander', 2396], ['commander', 2568], ['post_captain', 2746], ['commodore', 2930],
  ['rear_admiral', 3120], ['vice_admiral', 3316], ['admiral', 3518], ['admiral_of_the_fleet', 3726], ['lord_high_admiral', 3940],
];

describe('service ranks (queue item 9)', () => {
  it('never raises a threshold, removes a rank or changes an id against the frozen copy', () => {
    expect(ranks.length).toBeGreaterThanOrEqual(FROZEN.length);
    FROZEN.forEach(([id, wins], i) => {
      expect(ranks[i]?.id).toBe(id);
      expect(ranks[i]?.wins, id).toBeLessThanOrEqual(wins);
    });
  });

  it('has thresholds that strictly rise, 2, 6, 12, 20 and then gaps of 10 + 6 × (n − 6)', () => {
    expect(ranks[0]?.wins).toBe(0);
    for (let i = 1; i < ranks.length; i += 1) expect(ranks[i]!.wins).toBeGreaterThan(ranks[i - 1]!.wins);
    for (let n = 6; n <= 40; n += 1) expect(ranks[n - 1]!.wins - ranks[n - 2]!.wins, `rank ${n}`).toBe(10 + 6 * (n - 6));
  });

  it('has eight armies of five grades in age order, Dust 20 × n and frames at 2, 6, 11 ... 36 and 40', () => {
    expect(ranks).toHaveLength(40);
    ranks.forEach((r, i) => {
      expect(r.index).toBe(i + 1);
      expect(r.army).toBe(content.order.ages[Math.floor(i / 5)]);
      expect(r.grade).toBe((i % 5) + 1);
      expect(r.dust).toBe(r.index === 1 ? 0 : 20 * r.index);
      expect(r.nameKey).toBe(`rank.${r.id}.name`);
    });
    expect(ranks.filter((r) => r.frame).map((r) => r.index)).toEqual([2, 6, 11, 16, 21, 26, 31, 36, 40]);
    expect(ranks.filter((r) => r.frame).map((r) => r.frame)).toEqual(['tusk', 'crest', 'helm', 'gorget', 'red_tab', 'wings', 'pennant', 'planet', 'admiralty']);
    expect(ranks.reduce((a, r) => a + r.dust, 0)).toBe(16_380);
  });

  it('uses frame ids no banner, frame or title already has (they share cosmetics.owned)', () => {
    const codex = content.cosmetics.frames.filter((f) => f.rank === undefined);
    const taken = new Set([...content.cosmetics.banners, ...codex, ...content.cosmetics.titles].map((x) => x.id));
    for (const r of ranks) if (r.frame) expect(taken.has(r.frame), r.frame).toBe(false);
    const all = [...content.cosmetics.banners, ...content.cosmetics.frames, ...content.cosmetics.titles].map((x) => x.id);
    expect(new Set(all).size).toBe(all.length);
    // every rank's frame is the service frame of that rank
    for (const r of ranks) if (r.frame) expect(content.cosmetics.frames.find((f) => f.id === r.frame)?.rank).toBe(r.index);
    expect(new Set(ranks.map((r) => r.id)).size).toBe(40);
  });

  it('no rank name equals any other name in the game (cards, Generals, titles, frames, banners, arenas ...)', () => {
    const rankNames = new Set(ranks.map((r) => (strings as unknown as Record<string, Record<string, { name: string }>>)['rank']![r.id]!.name.toLowerCase()));
    expect(rankNames.size).toBe(40);
    const clash: string[] = [];
    const walk = (x: unknown, path: string): void => {
      if (typeof x === 'string') {
        if (rankNames.has(x.toLowerCase()) && !path.startsWith('rank.')) clash.push(`${path}: ${x}`);
      } else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, path ? `${path}.${k}` : k);
    };
    walk(strings, '');
    for (const [file, json] of Object.entries(uiStrings)) if (!file.endsWith('/content.en.json')) walk(json, `${file}:`);
    expect(clash).toEqual([]);
  });
});
