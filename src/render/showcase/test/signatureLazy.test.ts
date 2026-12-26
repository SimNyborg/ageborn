/**
 * Drop 3's beats load with their drop (R4 follow-up D14): `signatureDrop3.ts` is a dynamic import that the app makes
 * only for content with a drop-3 card. Before it loads a drop-3 card stages no beat (as on content without drop 3);
 * once loaded every plan is the one the beats made when they were part of `signature.ts` (the setup file loads them
 * for the other tests, so a fresh module graph is used here).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { moveScript, showcasePlan } from '../script';
import { drop3ShowContent } from './drop3Show';

const D3 = drop3ShowContent();
const DROP3_CARDS = ['sticky_bomber', 'dive_bomber', 'star_fighter', 'barrier_trooper', 'repair_drone', 'bio_weaver', 'emp_saboteur', 'gravity_sage', 'chrono_titan'];

async function fresh() {
  vi.resetModules();
  const sig = await import('../signature');
  const script = await import('../script');
  return { sig, script };
}

beforeEach(() => {
  vi.resetModules();
});

describe('drop 3 beats load with their drop', () => {
  it('are needed by drop-3 content only', async () => {
    const { sig } = await fresh();
    expect(sig.needsDrop3Beats(content)).toBe(false);
    expect(sig.needsDrop3Beats(contentFor({ signatures: 1 }))).toBe(false);
    expect(sig.needsDrop3Beats(contentFor({ signatures: 2 }))).toBe(false);
    expect(sig.needsDrop3Beats(D3)).toBe(true);
  });

  it('stage nothing before the load and the full beat after it', async () => {
    const { sig, script } = await fresh();
    expect(sig.drop3BeatsLoaded()).toBe(false);
    const before = DROP3_CARDS.map((id) => {
      const p = script.showcasePlan(D3, id);
      return p?.kind === 'troop' ? (p.sig?.beat?.k ?? null) : 'no troop';
    });
    // a hardlight Cover keeps its plain Cover beat; every other card has no beat yet
    expect(before).toEqual([null, null, null, 'cover', null, null, null, null, null]);
    const p = script.showcasePlan(D3, 'barrier_trooper');
    expect(p?.kind === 'troop' && p.sig?.beat?.k === 'cover' ? p.sig.beat.hardlight : 'x').toBeNull();

    await sig.loadDrop3Beats();
    expect(sig.drop3BeatsLoaded()).toBe(true);
    const after = DROP3_CARDS.map((id) => {
      const q = script.showcasePlan(D3, id);
      return q?.kind === 'troop' ? (q.sig?.beat?.k ?? null) : 'no troop';
    });
    expect(after).toEqual(['fuse', 'dive', 'dive', 'cover', 'healVariant', 'healVariant', 'primed', 'primed', 'primed']);
  });

  it('give the same plans and scripts as the beats the setup loaded', async () => {
    // the statically imported script is the setup's, with the beats loaded up front
    const plans = DROP3_CARDS.map((id) => showcasePlan(D3, id));
    const scripts = plans.map((p) => (p?.kind === 'troop' ? [moveScript(p, 'signature', {}), moveScript(p, 'signature', { reduce: true })] : null));
    const { sig, script } = await fresh();
    await sig.loadDrop3Beats();
    const plans2 = DROP3_CARDS.map((id) => script.showcasePlan(D3, id));
    expect(plans2).toEqual(plans);
    const scripts2 = plans2.map((p) => (p?.kind === 'troop' ? [script.moveScript(p, 'signature', {}), script.moveScript(p, 'signature', { reduce: true })] : null));
    expect(scripts2).toEqual(scripts);
  });

  it('load once', async () => {
    const { sig } = await fresh();
    await Promise.all([sig.loadDrop3Beats(), sig.loadDrop3Beats()]);
    expect(sig.drop3BeatsLoaded()).toBe(true);
  });
});
