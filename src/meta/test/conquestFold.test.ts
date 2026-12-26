/**
 * Conquest folds into the War Path (A18.7.10, item 55 design-8; `CONQUEST_FOLD_LIVE`): the board is closed, the stars
 * a General's Conquest gave are carried to their War Path node without counting as a clear, and the Conquest milestones
 * pay once from the Conqueror track.
 */
import { describe, expect, it } from 'vitest';
import type { SaveDoc, WarPathDifficulty } from '@/contracts';
import { CONQUEST_FOLD_LIVE, carriedStars, conquerorLevels, conquerorTrack } from '@/content/conquestFold';
import { applyConquerorMilestones, conquestBoard, settleConquerorMilestones } from '../conquest';
import { currentLevelId, levelOpen } from '../warPath';
import { C, M, TestClock, clock, fresh, matchInput, play, scripted } from './helpers';

const W = C.warPath;
const BOSS = 'wp.stone.l10';
const full = (n: number): [boolean, boolean, boolean] => [n >= 1, n >= 2, n >= 3];

function withStars(s: SaveDoc, ids: readonly string[], n = 1): SaveDoc {
  const stars = { ...s.warPath.stars };
  for (const id of ids) stars[id] = n;
  return { ...s, warPath: { ...s.warPath, stars } };
}

function withConquest(s: SaveDoc, stars: Record<string, number>, claimed: number[] = []): SaveDoc {
  return { ...s, conquest: { stars: Object.fromEntries(Object.entries(stars).map(([g, n]) => [g, full(n)])), milestonesClaimed: claimed } };
}

/** Past the onboarding script, Stone L1-L9 beaten, so the Stone boss is the current level. */
const atStoneBoss = (s: SaveDoc = scripted()): SaveDoc => withStars(s, W.regions[0]!.levels.slice(0, 9));

function playLevel(s: SaveDoc, level: string, difficulty: WarPathDifficulty = 'normal') {
  const c = new TestClock();
  const opponent = M.pickOpponent(s, 'warPath', C, c, { warPath: { level, difficulty } });
  const input = { ...matchInput('warPath', 'win', opponent, { stats: { ownBaseHpBpAtEnd: 10_000, durationMs: 60_000 } }), warPath: { level, difficulty } };
  return M.applyMatchResult(s, input, C, c);
}

describe('the Conquest fold (A18.7.10)', () => {
  it('is on in this build', () => {
    expect(CONQUEST_FOLD_LIVE).toBe(true);
  });

  it('names one War Path node per General: the region boss, or Baroness Ledger’s first Lieutenant node', () => {
    const levels = conquerorLevels(C);
    expect(levels.map((x) => x.general)).toEqual(C.generals.conquest.board.map((b) => b.general));
    for (const x of levels) {
      const l = W.levels[x.level]!;
      expect(l.general, x.level).toBe(x.general);
      expect(l.side, x.level).toBeFalsy();
      expect(['boss', 'lieutenant']).toContain(l.role);
    }
    expect(levels.find((x) => x.general === 'ledger')?.level).toBe('wp.bronze.l05');
    expect(new Set(levels.map((x) => x.level)).size).toBe(levels.length);
  });

  it('closes the board: no General opens, and a Conquest result pays nothing', () => {
    const s = withConquest(scripted(4, 2), { pip: 1 });
    expect(conquestBoard(s, C).every((e) => !e.open)).toBe(true);
    expect(conquestBoard(s, C, false)[1]?.open).toBe(true);
    const a = play(s, 'conquest', 'win', new TestClock(), { conquestGeneral: 'kettle', stats: { ownBaseHpBpAtEnd: 9000, durationMs: 100_000 } });
    expect(a.save.conquest).toEqual(s.conquest);
    expect(a.rewards.some((r) => r.kind === 'star')).toBe(false);
  });

  it('carries the stars to the node without a clear: the path does not move and nothing is beaten', () => {
    const s = withConquest(fresh(), { pip: 3, kettle: 2, ledger: 1, warden: 3 });
    expect(carriedStars(s, C)).toEqual({ [BOSS]: 3, 'wp.bronze.l10': 2, 'wp.bronze.l05': 1, 'wp.cosmic.l10': 3 });
    expect(currentLevelId(s, C)).toBe(currentLevelId(fresh(), C));
    expect(levelOpen(s, C, BOSS)).toBe(false);
    expect(s.warPath.stars[BOSS]).toBeUndefined();
    expect(conquerorTrack(s, C)).toMatchObject({ stars: 9, max: 27 });
  });

  it('a carried node still pays its first clear: the boss’s Amber, capsule and Epic', () => {
    const s = withConquest(atStoneBoss(), { pip: 3 }, []);
    const card = W.levels[BOSS]!.reward.card!;
    const a = playLevel(s, BOSS);
    expect(a.rewards).toContainEqual({ kind: 'amber', amount: 60 });
    expect(a.rewards).toContainEqual(expect.objectContaining({ kind: 'card', card }));
    expect(a.save.capsules.pending.some((p) => p.kind === 'warPath' && p.tier === W.levels[BOSS]!.reward.capsule)).toBe(true);
    expect(currentLevelId(a.save, C)).toBe('wp.bronze.l01');
  });

  it('a milestone the track reaches pays once, as a War Path Capsule of its tier', () => {
    // 8 carried (Kettle 3, Ledger 3, Moss 2); the Stone boss's first win makes 9 or more.
    const s = withConquest(atStoneBoss(), { kettle: 3, ledger: 3, moss: 2 });
    const before = s.capsules.pending.length;
    const a = playLevel(s, BOSS);
    expect(a.save.conquest.milestonesClaimed).toEqual([9]);
    // The 9-star chest is Silver (Jade until item 55 P1 retired it).
    const chest = a.save.capsules.pending.slice(before).filter((p) => p.kind === 'warPath' && p.tier === 'silver');
    expect(chest).toHaveLength(1);
    expect(a.rewards).toContainEqual({ kind: 'capsule', capsuleId: chest[0]!.id });
    // A replay with more stars on the same node reaches nothing new.
    const again = playLevel(a.save, BOSS, 'legendary');
    expect(again.save.conquest.milestonesClaimed).toEqual([9]);
    expect(again.save.capsules.pending.filter((p) => p.tier === 'silver')).toHaveLength(a.save.capsules.pending.filter((p) => p.tier === 'silver').length);
  });

  it('never pays a milestone Conquest already paid', () => {
    const s = withConquest(atStoneBoss(), { kettle: 3, ledger: 3, moss: 2 }, [9]);
    const a = playLevel(s, BOSS);
    expect(a.save.conquest.milestonesClaimed).toEqual([9]);
    expect(a.save.capsules.pending.filter((p) => p.tier === 'silver')).toHaveLength(s.capsules.pending.filter((p) => p.tier === 'silver').length);
  });

  it('27 stars pay the Aeon Capsule and the title Conqueror', () => {
    const others = Object.fromEntries(C.generals.conquest.board.map((b) => [b.general, 3]).filter(([g]) => g !== 'pip'));
    const s0 = withConquest(atStoneBoss(), others, [9, 18]);
    const s = { ...s0, warPath: { ...s0.warPath, carried: { ...carriedStars(s0, C) } } };
    expect(conquerorTrack(s, C).stars).toBe(24);
    const a = playLevel(s, BOSS, 'legendary');
    expect(a.save.warPath.stars[BOSS]).toBe(3);
    expect(conquerorTrack(a.save, C).stars).toBe(27);
    expect(a.save.conquest.milestonesClaimed).toEqual([9, 18, 27]);
    expect(a.save.capsules.pending.some((p) => p.kind === 'warPath' && p.tier === 'aeon')).toBe(true);
    expect(a.save.cosmetics.owned).toContain('conqueror');
  });

  it('only a Conqueror level moves the track, and the switch off pays nothing', () => {
    const s = withConquest(fresh(), { kettle: 3, ledger: 3, moss: 3 });
    expect(applyConquerorMilestones(s, C, 'wp.stone.l03', 0).steps).toEqual([]);
    expect(applyConquerorMilestones(s, C, BOSS, 0, false).steps).toEqual([]);
    const r = applyConquerorMilestones(s, C, BOSS, 0);
    expect(r.save.conquest.milestonesClaimed).toEqual([9]);
    expect(r.steps).toHaveLength(1);
  });

  describe('a chest the track had already reached when the fold shipped (round 3 FIX 1)', () => {
    /** Every Stone, Bronze and Medieval level at 3 stars, no Conquest: the track is at 12, the 9 chest unpaid. */
    const reached = (): SaveDoc => withStars(scripted(), W.regions.slice(0, 3).flatMap((r) => r.levels), 3);

    it('the sheet calls the unpaid chest next, never the one after it', () => {
      const s = reached();
      const track = conquerorTrack(s, C);
      expect(track.stars).toBe(12);
      expect(s.conquest.milestonesClaimed).toEqual([]);
      expect(track.next?.stars).toBe(9);
      // A chest Conquest already paid is not next
      expect(conquerorTrack(withConquest(fresh(), { pip: 3, kettle: 2 }, [9]), C).next?.stars).toBe(18);
    });

    it('the first timer tick pays it once, as a War Path Capsule', () => {
      const s = reached();
      const before = s.capsules.pending.length;
      const t1 = M.tickTimers(s, clock());
      expect(t1.conquest.milestonesClaimed).toEqual([9]);
      const added = t1.capsules.pending.slice(before).filter((p) => p.kind === 'warPath');
      expect(added).toHaveLength(1);
      expect(added[0]!.tier).toBe(C.generals.conquest.milestones[0]!.capsule);
      expect(conquerorTrack(t1, C).next?.stars).toBe(18);
      const t2 = M.tickTimers(t1, clock());
      expect(t2.conquest.milestonesClaimed).toEqual([9]);
      expect(t2.capsules.pending.filter((p) => p.kind === 'warPath')).toHaveLength(t1.capsules.pending.filter((p) => p.kind === 'warPath').length);
    });

    it('a War Path result on any level pays it once if no tick has yet', () => {
      const s = reached();
      const before = s.capsules.pending.filter((p) => p.kind === 'warPath').length;
      const a = playLevel(s, W.regions[3]!.levels[0]!);
      expect(a.save.conquest.milestonesClaimed).toEqual([9]);
      expect(a.save.capsules.pending.filter((p) => p.kind === 'warPath')).toHaveLength(before + 1);
      // The War Path's own pass shows it with the result when the chest is still due there
      const r = settleConquerorMilestones(s, C, 0);
      expect(r.steps).toEqual([{ kind: 'capsule', capsuleId: r.save.capsules.pending.at(-1)!.id }]);
    });

    it('never pays a chest Conquest paid, and nothing with the switch off', () => {
      const s = { ...reached(), conquest: { stars: {}, milestonesClaimed: [9] } };
      expect(settleConquerorMilestones(s, C, 0).steps).toEqual([]);
      expect(settleConquerorMilestones(reached(), C, 0, false).steps).toEqual([]);
      expect(M.tickTimers(s, clock()).conquest.milestonesClaimed).toEqual([9]);
    });
  });
});
