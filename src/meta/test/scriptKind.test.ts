/**
 * Item 55, design-7: the scripted third capsule (A6.5) is kind `script`, no longer the retired Supply Capsule's
 * `daily`, with the same cards, tier, climb and random stream, and it takes no allowance.
 */
import { describe, expect, it } from 'vitest';
import { C, M, clock, fresh, lastPending } from './helpers';

describe('the scripted third capsule (design-7)', () => {
  it('grants as kind script with what the old daily grant gave', () => {
    const c = clock();
    let s = fresh(6, c);
    // Capsules 1 and 2 of the script; the save is then due its third capsule.
    for (let i = 0; i < 2; i += 1) s = M.grantCapsule(s, 'win', C, c);
    const asScript = M.grantCapsule(s, 'script', C, c);
    const asDaily = M.grantCapsule(s, 'daily', C, c);
    const a = lastPending(asScript);
    const d = lastPending(asDaily);
    expect(a.kind).toBe('script');
    expect(a.scriptIndex).toBe(3);
    expect(a.startTier).toBe('bronze');
    expect({ ...a, kind: 'daily' }).toEqual(d);
    expect(asScript.rng).toEqual(asDaily.rng);
    expect(asScript.scriptStep).toBe(asDaily.scriptStep);
    expect(asScript.capsules.dailyBank).toBe(s.capsules.dailyBank);
  });

  it('opening capsule 2 grants it, and it counts for pity', () => {
    const c = clock();
    let s = fresh(3, c);
    for (let i = 0; i < 2; i += 1) {
      const g = M.grantCapsule(s, 'win', C, c);
      s = M.openCapsule(g, lastPending(g).id).save;
    }
    const third = lastPending(s);
    expect(third.kind).toBe('script');
    expect(C.capsules.kinds.script).toMatchObject({ kind: 'script', climbFrom: 'bronze', countsForPity: true });
    const opened = M.openCapsule(s, third.id);
    expect(opened.save.pity.opened).toBe(s.pity.opened + 1);
    expect(opened.reveal.capsule.kind).toBe('script');
  });

  it('capsules 3-5 granted before capsule 2 is opened: the extra capsule is the old Supply Capsule, not a Starter', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const c = clock();
      let s = fresh(seed, c);
      for (let i = 0; i < 5; i += 1) s = M.grantCapsule(s, 'win', C, c);
      expect(s.scriptStep).toBe(C.capsules.script.length);
      const bank = s.capsules.dailyBank;
      for (let i = 0; i < 2; i += 1) s = M.openCapsule(s, s.capsules.pending[0]!.id).save;
      const extra = lastPending(s);
      expect(extra.kind, `seed ${seed}`).toBe('daily');
      expect(extra.scriptIndex).toBeNull();
      expect(s.capsules.dailyBank).toBe(bank);
      expect(s.capsules.pending.some((p) => p.kind === 'script')).toBe(false);
    }
  });
});
