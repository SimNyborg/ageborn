/**
 * Item 55 P1 (five capsule tiers): Jade and Platinum are retired. A save from before keeps every capsule, every
 * bag slot and its pity; the first tick relabels the tray once and opens the ladder card when it changed something.
 */
import { describe, expect, it } from 'vitest';
import type { PendingCapsule, SaveDoc } from '@/contracts';
import { baseMetaTables, bagSlotTier, grantedTier, heldTier } from '@/content';
import { withLiveRewardTiers } from '@/content/retiredTiers';
import { trophyRoad as rawRoad } from '@/content/trophyRoad';
import { generals as rawGenerals } from '@/content/generals';
import { CAPSULE_LADDER_NOTICE_FLAG } from '../legacyAeons';
import { FIVE_TIERS_FLAG, heldCapsule, retireTiers } from '../capsules/retire';
import { bagLeft } from '../capsules';
import { C, clock, lastPending, M, scripted } from './helpers';

const caps = C.capsules;

/** A save as it was before item 55 P1: no five-tier flag. */
function before(s: SaveDoc): SaveDoc {
  const flags = { ...s.flags };
  delete flags[FIVE_TIERS_FLAG];
  return { ...s, flags };
}

function held(id: string, kind: PendingCapsule['kind'], tier: PendingCapsule['tier'], startTier = tier): PendingCapsule {
  const s = scripted(7, 4);
  const g = M.grantCapsule(s, 'road', C, clock(), { tier: 'silver' });
  return { ...lastPending(g), id, kind, tier, startTier };
}

describe('the five-tier ladder (item 55 P1)', () => {
  it('maps a retired tier to a live tier for a held capsule, a reward and a bag slot', () => {
    expect(caps.tierOrder).toEqual(['clay', 'bronze', 'silver', 'gold', 'aeon']);
    expect(heldTier(caps, 'jade')).toBe('silver');
    expect(heldTier(caps, 'platinum')).toBe('gold');
    expect(grantedTier(caps, 'jade')).toBe('silver');
    expect(grantedTier(caps, 'platinum')).toBe('aeon');
    for (const t of caps.tierOrder) {
      expect(heldTier(caps, t)).toBe(t);
      expect(grantedTier(caps, t)).toBe(t);
    }
    // The bag's save codes stay the seven-tier order, so a bag in progress reads the same.
    expect(caps.bagCodes.map((_, i) => bagSlotTier(caps, i))).toEqual(['clay', 'bronze', 'silver', 'silver', 'gold', 'aeon', 'aeon']);
    expect(bagSlotTier(caps, 7)).toBeNull();
  });

  it('a new save is already on the five tiers: the first tick changes nothing', () => {
    const s = scripted(1, 0);
    expect(s.flags[FIVE_TIERS_FLAG]).toBe(true);
    expect(retireTiers(s, C)).toBe(s);
    expect(M.tickTimers(s, clock()).flags[CAPSULE_LADDER_NOTICE_FLAG]).toBeUndefined();
  });

  it('relabels a held Jade as Silver and a Platinum as Gold, keeps their cards and opens the card once', () => {
    const s0 = scripted(2, 4);
    const jade = held('old-jade', 'road', 'jade');
    const plat = held('old-plat', 'win', 'platinum', 'clay');
    const conquest = held('old-conq', 'conquest', 'silver');
    const s = before({ ...s0, capsules: { ...s0.capsules, pending: [jade, plat, conquest] } });
    const a = retireTiers(s, C, true);
    const byId = Object.fromEntries(a.capsules.pending.map((c) => [c.id, c]));
    expect(byId['old-jade']).toMatchObject({ kind: 'road', tier: 'silver', startTier: 'silver', contents: jade.contents });
    expect(byId['old-plat']).toMatchObject({ kind: 'win', tier: 'gold', startTier: 'clay', contents: plat.contents });
    // Under the Conquest fold a held Conquest Capsule is a War Path Capsule
    expect(byId['old-conq']).toMatchObject({ kind: 'warPath', tier: 'silver' });
    expect(a.flags[FIVE_TIERS_FLAG]).toBe(true);
    expect(a.flags[CAPSULE_LADDER_NOTICE_FLAG]).toBe(true);
    expect(a.pity).toEqual(s.pity);
    // Once: a second pass returns the same object
    expect(retireTiers(a, C, true)).toBe(a);
    // Without the fold the Conquest kind stays
    expect(retireTiers(s, C, false).capsules.pending.find((c) => c.id === 'old-conq')!.kind).toBe('conquest');
  });

  it('a held Jade opens as Silver with exactly the cards it was earned with', () => {
    const s0 = scripted(3, 4);
    const jade = held('old-jade', 'road', 'jade');
    const s = { ...s0, capsules: { ...s0.capsules, pending: [jade] } };
    const o = M.openCapsule(s, 'old-jade');
    expect(o.reveal.capsule.tier).toBe('silver');
    expect(o.reveal.capsule.contents.stacks).toEqual(jade.contents.stacks);
    expect(heldCapsule(C, jade).tier).toBe('silver');
  });

  it('a bag in progress keeps every slot; a Jade slot draws as Silver, a Platinum slot as Aeon, and opens the card', () => {
    const s0 = scripted(4, 4);
    const s = before({ ...s0, capsules: { ...s0.capsules, bag: [3, 5], bagSize: 200 } });
    const a = retireTiers(s, C);
    expect(a.capsules.bag).toEqual([3, 5]);
    expect(a.flags[CAPSULE_LADDER_NOTICE_FLAG]).toBe(true);
    expect(bagLeft(a.capsules.bag, caps)).toEqual({ clay: 0, bronze: 0, silver: 1, gold: 0, aeon: 1 });
    const g1 = M.grantCapsule(a, 'win', C, clock());
    const g2 = M.grantCapsule(g1, 'win', C, clock());
    const tiers = g2.capsules.pending.slice(-2).map((c) => c.tier).sort();
    expect(tiers).toEqual(['aeon', 'silver']);
    expect(g2.capsules.bag).toEqual([]);
  });

  it('a save with nothing retired gets the flag and no card', () => {
    const s0 = scripted(5, 4);
    const s = before({ ...s0, capsules: { ...s0.capsules, bag: [0, 1, 2, 4, 6], bagSize: 200 } });
    const a = retireTiers(s, C);
    expect(a.flags[FIVE_TIERS_FLAG]).toBe(true);
    expect(a.flags[CAPSULE_LADDER_NOTICE_FLAG]).toBeUndefined();
    expect(a.capsules).toBe(s.capsules);
  });

  it('keeps the old ladder card open when it had not been closed yet', () => {
    const s0 = scripted(6, 4);
    const s = before({ ...s0, flags: { ...s0.flags, [CAPSULE_LADDER_NOTICE_FLAG]: true } });
    expect(retireTiers(s, C).flags[CAPSULE_LADDER_NOTICE_FLAG]).toBe(true);
  });

  it('fixed rewards that named a retired tier pay the tier above it', () => {
    // The source tables still name Jade (the road, the Conquest milestones); the compiled tables pay Silver.
    const tierAt = (road: typeof rawRoad, trophies: number) =>
      road.nodes.find((n) => n.trophies === trophies)!.rewards.find((r) => r.kind === 'capsule');
    expect(tierAt(rawRoad, 1500)).toMatchObject({ tier: 'jade' });
    expect(tierAt(C.trophyRoad, 1500)).toMatchObject({ tier: 'silver' });
    expect(rawGenerals.conquest.milestones.map((x) => x.capsule)).toEqual(['jade', 'jade', 'aeon']);
    expect(C.generals.conquest.milestones.map((x) => x.capsule)).toEqual(['silver', 'silver', 'aeon']);
    // A War Path boss that named Platinum would pay Aeon
    const [id, level] = Object.entries(baseMetaTables.warPath.levels).find(([, l]) => l.reward.capsule !== null)!;
    const patched = { ...baseMetaTables, warPath: { ...baseMetaTables.warPath, levels: { ...baseMetaTables.warPath.levels, [id]: { ...level, reward: { ...level.reward, capsule: 'platinum' as const } } } } };
    expect(withLiveRewardTiers(patched).warPath.levels[id]!.reward.capsule).toBe('aeon');
    // Tables that name only live tiers are not copied
    const again = withLiveRewardTiers(baseMetaTables);
    expect(again.trophyRoad).toBe(baseMetaTables.trophyRoad);
    expect(again.arenas).toBe(baseMetaTables.arenas);
    expect(again.generals).toBe(baseMetaTables.generals);
    expect(again.warPath).toBe(baseMetaTables.warPath);
  });
});
