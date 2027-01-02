/**
 * The Mint's art (queue item 42; MINT-ART): the visual list matches the Mint content, only a Mint with its Blender sheet
 * installed has lost the placeholder tag (code art blocks a release while it stands), the manifest routes each to its
 * sheet or its age's code drawing, the provider builds a Mint view for it, and the view lives through its whole life
 * without a GPU: the scaffold, the payouts (the tool winds up and strikes, a coin pops, the purse runs down), hits, the
 * fall and the quiet close.
 */
import { describe, expect, it } from 'vitest';
import { mintContentFor } from '@/content/mint';
import type { FortPose } from '@/contracts/art';
import { AGES } from '../ages';
import { fortSheetSource, MINT_VISUALS, mintSheetOf, mintSource } from '../forts';
import { heapStage, MINT_ART } from '../fortViews/mintArt';
import { MINT_WINDUP_MS, MintFortView } from '../fortViews/mintFortView';
import { MANIFEST } from '../manifest';
import { createArtProvider } from '../provider';

const pose = (o: Partial<FortPose> = {}): FortPose => ({ x: 0, y: 0, hpBp: 10000, scaffoldBp: 10000, decayBp: 0, crumbleStage: 0, silenced: false, purseLeft: 10, purseMax: 10, ...o });

describe('Mint visuals match the Mint content', () => {
  it('lists every Mint with its age, one per age; only a Mint with its sheet has lost the placeholder tag', () => {
    const c = mintContentFor({ unmerged: true });
    const want = Object.values(c.forts)
      .filter((f) => f.fortKind === 'mint')
      .map((f) => `${f.id}:${f.age}`)
      .sort();
    expect(MINT_VISUALS.map((m) => `${m.id}:${m.age}`).sort()).toEqual(want);
    expect(new Set(MINT_VISUALS.map((m) => m.age)).size).toBe(AGES.length);
    for (const m of MINT_VISUALS) expect(m.placeholder, m.id).toBe(!m.sheet);
    for (const f of Object.values(c.forts)) if (f.fortKind === 'mint') expect(f.visualId).toBe(`fort.${f.id}`);
  });

  it('routes each Mint to its age drawing in the manifest, with art for every age', () => {
    for (const m of MINT_VISUALS) {
      const def = MANIFEST[`fort.${m.id}`];
      if (m.sheet) {
        expect(def?.kind, m.id).toBe('atlas');
        expect(def?.source, m.id).toBe(fortSheetSource(m.age, m.id));
        expect(mintSheetOf(def?.source ?? ''), m.id).toEqual({ id: m.id, age: m.age });
        expect(mintSource(def?.source ?? ''), m.id).toBeNull();
      } else {
        expect(def?.kind, m.id).toBe('procedural');
        expect(mintSource(def?.source ?? ''), m.id).toBe(m.age);
      }
      // the code drawing stays as the stand-in while a sheet loads
      expect(MINT_ART[m.age], m.age).toBeDefined();
    }
    expect(mintSheetOf('art/forts/stone/palisade.json')).toBeNull();
    expect(mintSource('mint:nowhere')).toBeNull();
    expect(mintSource('art/forts/stone/palisade.json')).toBeNull();
  });

  it('shows the heap in four stages as the purse runs down', () => {
    expect([10, 8, 6, 5, 3, 1, 0].map((n) => heapStage(n, 10))).toEqual([4, 4, 3, 2, 2, 1, 0]);
    expect(heapStage(3, 0)).toBe(0);
  });
});

describe('the Mint view', () => {
  const art = createArtProvider({ dpr: 1, worldPxPerLu: 1 });

  it('is what the provider builds for a Mint, for every age and both sides', () => {
    for (const m of MINT_VISUALS) {
      for (const side of [0, 1] as const) {
        const v = art.createFort({ visualId: `fort.${m.id}`, side, teamPreset: 'default', kind: 'mint' });
        expect(v, m.id).toBeInstanceOf(MintFortView);
        expect(v.root.label).toBe(`fort:mint:${m.age}`);
        v.setPose(pose());
        v.update(16);
        v.destroy();
      }
    }
  });

  it('lives through its life: scaffold, payouts, hits, then the close on its last coin', () => {
    const v = art.createFort({ visualId: 'fort.penny_forge', side: 0, teamPreset: 'default', kind: 'mint' }) as MintFortView;
    const inner = v as unknown as { built: boolean; strikeT: number; purse: number; closeT: number; collapseT: number; moverC: { rotation: number } };
    for (let t = 0; t <= 5000; t += 50) {
      v.setPose(pose({ scaffoldBp: Math.min(9999, t * 2), hpBp: 5000 }));
      v.update(50);
    }
    expect(inner.built).toBe(false);
    v.setPose(pose());
    expect(inner.built).toBe(true);
    // the wind-up: the hammer lifts over the last 350 ms before a payout
    const rest = MINT_ART.medieval.mover.rest;
    v.setPose(pose({ nextPayoutInMs: MINT_WINDUP_MS / 2 }));
    v.update(16);
    expect(inner.moverC.rotation).toBeLessThan(rest);
    // the payout: the purse drops a coin and the tool strikes
    v.setPose(pose({ purseLeft: 9, nextPayoutInMs: 10000 }));
    expect(inner.purse).toBe(9);
    expect(inner.strikeT).toBe(0);
    for (let i = 0; i < 8; i++) v.update(16);
    expect(inner.moverC.rotation).toBeGreaterThan(rest);
    v.play('hit');
    for (let i = 0; i < 30; i++) v.update(16);
    v.setPose(pose({ purseLeft: 0 }));
    v.play('close');
    for (let i = 0; i < 160; i++) v.update(16);
    expect(inner.closeT).toBeGreaterThan(0);
    expect(inner.collapseT).toBe(-1);
    expect(v.root.alpha).toBeLessThan(0.05);
    v.destroy();
  });

  it('collapses when broken with coins left, and reads a death on its last payout as the close', () => {
    const broken = art.createFort({ visualId: 'fort.bank_vault', side: 1, teamPreset: 'default', kind: 'mint' }) as MintFortView;
    broken.setPose(pose({ purseLeft: 6, hpBp: 900, crumbleStage: 3 }));
    broken.play('die');
    for (let i = 0; i < 60; i++) broken.update(16);
    expect((broken as unknown as { collapseT: number }).collapseT).toBeGreaterThan(0);
    broken.destroy();
    const spent = art.createFort({ visualId: 'fort.bank_vault', side: 1, teamPreset: 'default', kind: 'mint' }) as MintFortView;
    spent.setPose(pose({ purseLeft: 1, nextPayoutInMs: 50 }));
    spent.play('die');
    expect((spent as unknown as { closeT: number }).closeT).toBe(0);
    spent.destroy();
  });

  it('keeps still under Reduce motion: no wind-up and no squash, the fades stay', () => {
    const v = art.createFort({ visualId: 'fort.coin_press', side: 0, teamPreset: 'default', kind: 'mint' }) as MintFortView;
    v.setMotion({ reduce: true, lite: false });
    v.setPose(pose({ nextPayoutInMs: 100 }));
    v.update(16);
    expect((v as unknown as { moverC: { y: number } }).moverC.y).toBe(MINT_ART.bronze.mover.y);
    v.setPose(pose({ purseLeft: 9 }));
    v.update(16);
    expect(Math.abs((v as unknown as { body: { scale: { y: number } } }).body.scale.y)).toBeCloseTo(1.25);
    v.destroy();
  });
});
