/**
 * Conquest folds into the War Path (A18.7.10, item 55 design-8; `CONQUEST_FOLD_LIVE`): the board is closed, the stars
 * a General's Conquest gave are carried to their War Path node without counting as a clear, and the Conquest milestones
 * pay once from the Conqueror track.
 */
import { describe, expect, it } from 'vitest';
import type { SaveDoc, WarPathDifficulty } from '@/contracts';
import { CONQUEST_FOLD_LIVE, carriedStars, conquerorLevels, conquerorTrack } from '@/content/conquestFold';
import { applyConquerorMilestones, closeFoldNotice, conquestBoard, heldConquestStars, settleConquerorMilestones, settleFoldAtTick } from '../conquest';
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

describe('the fold notice: nothing about the fold arrives without a reason (release review F5)', () => {
  /** Every Stone, Bronze and Medieval level at 3 stars, no Conquest: the track is at 12, the 9 chest unpaid. */
  const reached = (): SaveDoc => withStars(scripted(), W.regions.slice(0, 3).flatMap((r) => r.levels), 3);
  const titleIds = new Set(C.generals.conquest.milestones.flatMap((m) => (m.title ? [m.title] : [])));

  it('a save that held Conquest stars gets the explanation at its first tick, once', () => {
    const s = withConquest(scripted(4, 2), { kettle: 2, moss: 1 });
    expect(heldConquestStars(s)).toBe(true);
    expect(s.foldNotice).toBeUndefined();
    const t1 = M.tickTimers(s, clock());
    expect(t1.foldNotice).toEqual({ due: true, explain: true, chests: [], titles: [] });
    // A second tick (any later load) changes nothing
    const t2 = M.tickTimers(t1, clock());
    expect(t2.foldNotice).toEqual(t1.foldNotice);
    // Closed, it is kept as a record and never comes back
    const closed = closeFoldNotice(t2);
    expect(closed.foldNotice).toEqual({ due: false, explain: false, chests: [], titles: [] });
    expect(closeFoldNotice(closed)).toBe(closed);
    const t3 = M.tickTimers(closed, clock());
    expect(t3.foldNotice).toEqual(closed.foldNotice);
    expect(settleFoldAtTick(closed, C, 0)).toBe(closed);
  });

  it('a save that never earned a Conquest star gets no notice; a lost Conquest match is no progress', () => {
    const s = scripted(4, 2);
    expect(M.tickTimers(s, clock()).foldNotice).toBeUndefined();
    const lost: SaveDoc = { ...s, conquest: { stars: { pip: [false, false, false] }, milestonesClaimed: [] } };
    expect(heldConquestStars(lost)).toBe(false);
    expect(settleFoldAtTick(lost, C, 0)).toBe(lost);
  });

  it('nothing with the switch off', () => {
    const s = withConquest(reached(), { kettle: 2 });
    expect(settleFoldAtTick(s, C, 0, false)).toBe(s);
  });

  it('a chest the first tick pays is named with its capsule, even for a save that never played Conquest (F3)', () => {
    const s = reached();
    const t1 = M.tickTimers(s, clock());
    const cap = t1.capsules.pending.find((p) => p.kind === 'warPath' && !s.capsules.pending.some((q) => q.id === p.id))!;
    expect(cap).toBeDefined();
    expect(t1.foldNotice).toEqual({ due: true, explain: false, chests: [{ stars: 9, capsuleId: cap.id }], titles: [] });
    // Paid once: a later tick neither pays again nor repeats it
    expect(M.tickTimers(t1, clock()).foldNotice).toEqual(t1.foldNotice);
    expect(M.tickTimers(closeFoldNotice(t1), clock()).foldNotice?.due).toBe(false);
  });

  it('the explanation and the chests it paid share one notice; a Conquest-paid chest is not named again', () => {
    // pip 3 + kettle 3 + ledger 3 + moss 3 = 12 carried; Conquest paid the 9 chest; own stars lift the track past 18
    const s = withConquest(withStars(scripted(4, 2), ['wp.gunpowder.l10', 'wp.industrial.l10'], 3), { pip: 3, kettle: 3, ledger: 3, moss: 3 }, [9]);
    expect(conquerorTrack(s, C).stars).toBe(18);
    const t1 = M.tickTimers(s, clock());
    expect(t1.conquest.milestonesClaimed).toEqual([9, 18]);
    expect(t1.foldNotice?.explain).toBe(true);
    expect(t1.foldNotice?.chests.map((c) => c.stars)).toEqual([18]);
    expect(t1.capsules.pending.some((p) => p.id === t1.foldNotice?.chests[0]?.capsuleId)).toBe(true);
  });

  it('the 27 chest names the Conqueror title; titles it did not give wait for the next result’s line', () => {
    const all = C.generals.conquest.board.map((b) => b.general);
    const base = withConquest(scripted(4, 2), Object.fromEntries(all.map((g) => [g, 3])), [9, 18]);
    // a won match on record, but no Firestarter title yet: earned, not swept by the tick
    const s: SaveDoc = { ...base, stats: { ...base.stats, wins: 1 }, cosmetics: { ...base.cosmetics, owned: base.cosmetics.owned.filter((id) => id !== 'firestarter' && id !== 'conqueror') } };
    const t1 = M.tickTimers(s, clock());
    expect(t1.conquest.milestonesClaimed).toEqual([9, 18, 27]);
    expect(t1.foldNotice?.titles).toEqual(['conqueror']);
    expect([...titleIds]).toEqual(['conqueror']);
    expect(t1.cosmetics.owned).toContain('conqueror');
    expect(t1.cosmetics.owned).not.toContain('firestarter');
    // ...and the next result shows it with its usual "new title" step
    const a = play(t1, 'ladder', 'win');
    expect(a.rewards).toContainEqual({ kind: 'title', title: 'firestarter' });
    expect(a.rewards).not.toContainEqual({ kind: 'title', title: 'conqueror' });
  });
});
