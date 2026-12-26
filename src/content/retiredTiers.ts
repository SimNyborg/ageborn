/**
 * Item 55 P1 (owner decision 2026-12, "fewer capsule kinds and tiers"): the fixed capsule rewards that name a
 * retired tier (Jade, Platinum) are shown and granted as their live tier (`capsules.retired[t].grants`: Silver,
 * which makes Jade's guarantees since P1, and Aeon), so no screen names a tier the ladder no longer has.
 *
 * The tables that name those tiers (the Trophy Road, the arena gates, the War Path bosses and the Conquest
 * milestones) belong to other work packages, so this pass maps them where the meta tables are put together
 * (`index.ts`), once, instead of editing each file; meta's grant maps any tier it is given as well
 * (`grantedTier`), so content patched elsewhere stays honest too.
 */
import type { CapsuleTier } from '@/contracts/ids';
import { grantedTier } from './capsuleTiers';
import type { MetaTables } from './types';

/** The meta tables with every fixed capsule reward on a live tier. Tables that name no retired tier are kept as they are. */
export function withLiveRewardTiers(m: MetaTables): MetaTables {
  const caps = m.capsules;
  const live = (tier: CapsuleTier): CapsuleTier => grantedTier(caps, tier);
  const mapped = <T>(list: readonly T[], f: (x: T) => T): T[] | null => {
    const out = list.map(f);
    return out.some((x, i) => x !== list[i]) ? out : null;
  };
  const reward = <R extends { kind: string }>(r: R): R =>
    r.kind === 'capsule' && 'tier' in r && live(r.tier as CapsuleTier) !== r.tier ? { ...r, tier: live(r.tier as CapsuleTier) } : r;

  const nodes = mapped(m.trophyRoad.nodes, (n) => {
    const rewards = mapped(n.rewards, reward);
    return rewards ? { ...n, rewards } : n;
  });
  const arenaList = mapped(m.arenas.list, (a) => {
    const gateRewards = mapped(a.gateRewards, reward);
    return gateRewards ? { ...a, gateRewards } : a;
  });
  const milestones = mapped(m.generals.conquest.milestones, (x) => (live(x.capsule) !== x.capsule ? { ...x, capsule: live(x.capsule) } : x));
  let levels: MetaTables['warPath']['levels'] | null = null;
  for (const [id, level] of Object.entries(m.warPath.levels)) {
    const tier = level.reward.capsule;
    if (tier === null || live(tier) === tier) continue;
    levels ??= { ...m.warPath.levels };
    levels[id] = { ...level, reward: { ...level.reward, capsule: live(tier) } };
  }
  return {
    ...m,
    trophyRoad: nodes ? { ...m.trophyRoad, nodes } : m.trophyRoad,
    arenas: arenaList ? { ...m.arenas, list: arenaList } : m.arenas,
    generals: milestones ? { ...m.generals, conquest: { ...m.generals.conquest, milestones } } : m.generals,
    warPath: levels ? { ...m.warPath, levels } : m.warPath,
  };
}
