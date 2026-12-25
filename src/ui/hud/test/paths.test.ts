/**
 * The turret path and Council pips in the HUD (queue item 12 prototype, addendum A.6): the HUD model carries each
 * mount's path and each card's class rank only on content with paths; the popover's states, its reasons and the
 * command it sends; Levy prices and the Guildhall queue in the model.
 */
import type { CompiledContent, HudModel, HudTurretPath, MatchConfig, SimState } from '@/contracts';
import { content as live } from '@/content';
import { withUpgradePaths } from '@/content/upgradePaths';
import { createSim } from '@/sim/createSim';
import { devGrantResearch, devPlaceTurret, simCtx, stepN } from '@/sim/debug';
import { matchConfig, sideConfig } from '@/sim/test/helpers';
import { buildHudModel } from '@/render/hudModel';
import { describe, expect, it } from 'vitest';
import { pathDenyReason, rankBlockReason, turretPathView, turretRankIntent } from '../paths';
import { sampleHudModel } from '../samples';
import { fakeMatchConfig } from '@/contracts/fakes/sim';

const PATHS = withUpgradePaths(live) as CompiledContent;
const EXTRAS = { speed: 1 as const, paused: false };

function cfg(c: CompiledContent): MatchConfig {
  return matchConfig({ content: c, format: 'short', training: { noClock: true }, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
}

function hud(c: CompiledContent, setup: (sim: ReturnType<typeof createSim>) => void = () => undefined): HudModel {
  const config = cfg(c);
  const sim = createSim(config);
  stepN(sim, 2);
  setup(sim);
  stepN(sim, 2);
  const state = simCtx(sim).s as unknown as SimState;
  return buildHudModel({ state, config, observe: (s) => sim.observe(s) }, EXTRAS, 0);
}

function withPath(path: HudTurretPath, gold = 500): HudModel {
  const m = sampleHudModel(fakeMatchConfig(), 0, { me: { gold } });
  const mounts = m.mounts.map((mm, i) => (i === 0 ? { ...mm, state: 'active' as const, card: 'rock_tosser', path } : mm));
  return { ...m, mounts } as HudModel;
}

const NEXT1 = { rank: 1, price: 100, open: true, opensAt: null };

describe('HUD model on content with paths', () => {
  it('carries no path, rank or queue on live content', () => {
    const m = hud(live, (sim) => devPlaceTurret(sim, 0, 0, 'rock_tosser'));
    expect(m.mounts[0]?.path).toBeUndefined();
    expect(m.me.queueMax).toBeUndefined();
    expect(m.me.cards.every((c) => c.councilRank === undefined)).toBe(true);
  });

  it('gives a turret its path, the next rank and its price', () => {
    const m = hud(PATHS, (sim) => devPlaceTurret(sim, 0, 0, 'rock_tosser'));
    const p = m.mounts[0]?.path;
    expect(p).toBeDefined();
    expect(p?.rank).toBe(0);
    expect(p?.next?.rank).toBe(1);
    expect(p?.next?.open).toBe(true);
    expect(p?.next?.price).toBeGreaterThan(0);
  });

  it("shows a card's class rank, Levy's price and the Guildhall queue", () => {
    const plain = hud(PATHS);
    const m = hud(PATHS, (sim) => {
      devGrantResearch(sim, 0, 'troops.infantry.weapons');
      devGrantResearch(sim, 0, 'economy.levy');
      devGrantResearch(sim, 0, 'economy.guildhall');
    });
    const bonker = m.me.cards.find((c) => c.card === 'bonker');
    const bonker0 = plain.me.cards.find((c) => c.card === 'bonker');
    expect(bonker?.councilRank).toBe(1);
    expect(bonker0?.councilRank).toBe(0);
    // Levy: Commons 12% cheaper
    expect(bonker?.cost).toBe(Math.round(((bonker0?.cost ?? 0) * 8800) / 10000));
    expect(m.me.queueMax).toBe((plain.me.queueMax ?? 0) - 1);
  });
});

describe('turret path view and intent', () => {
  it('is ready with the gold and sends a turretRank', () => {
    const m = withPath({ rank: 0, branch: -1, refitting: false, next: NEXT1 });
    expect(turretPathView(m, 0)?.state).toBe('ready');
    expect(turretRankIntent(m, 0, 0)).toEqual({ k: 'command', cmd: { t: 'turretRank', side: 0, mount: 0 }, target: 'mounts' });
  });

  it('says what is missing when poor, locked, refitting or maxed', () => {
    const poor = turretPathView(withPath({ rank: 0, branch: -1, refitting: false, next: NEXT1 }, 40), 0)!;
    expect(poor.state).toBe('poor');
    expect(rankBlockReason(poor)).toEqual({ key: 'hud.deny.gold', params: { n: 60 } });
    const locked = turretPathView(withPath({ rank: 1, branch: -1, refitting: false, next: { rank: 2, price: 175, open: false, opensAt: 'bronze' } }), 0)!;
    expect(rankBlockReason(locked)).toEqual({ key: 'paths.hud.opensIn', params: { age: 'bronze' } });
    const never = turretPathView(withPath({ rank: 1, branch: -1, refitting: false, next: { rank: 2, price: 175, open: false, opensAt: null } }), 0)!;
    expect(rankBlockReason(never)).toEqual({ key: 'paths.hud.notThisWar' });
    const refit = turretPathView(withPath({ rank: 1, branch: -1, refitting: true, next: { rank: 2, price: 175, open: true, opensAt: null } }), 0)!;
    expect(rankBlockReason(refit)).toEqual({ key: 'paths.hud.refitting' });
    const max = turretPathView(withPath({ rank: 3, branch: 1, refitting: false, next: null }), 0)!;
    expect(max.state).toBe('max');
    expect(turretRankIntent(withPath({ rank: 3, branch: 1, refitting: false, next: null }), 0, 0)).toEqual({ k: 'deny', target: 'mounts' });
  });

  it('needs a branch for rank III and sends it', () => {
    const m = withPath({ rank: 2, branch: -1, refitting: false, next: { rank: 3, price: 250, open: true, opensAt: null } });
    expect(turretRankIntent(m, 0, 0).k).toBe('deny');
    expect(turretRankIntent(m, 0, 0, 1)).toEqual({ k: 'command', cmd: { t: 'turretRank', side: 0, mount: 0, branch: 1 }, target: 'mounts' });
  });

  it('shows nothing on an empty mount or without paths', () => {
    const m = sampleHudModel(fakeMatchConfig(), 0, {});
    expect(turretPathView(m, 0)).toBeNull();
    expect(turretPathView(m, 9)).toBeNull();
  });

  it("words the sim's path refusals and leaves the others alone", () => {
    expect(pathDenyReason('turretBusy')).toEqual({ key: 'paths.hud.refitting' });
    expect(pathDenyReason('rankLocked')).toEqual({ key: 'paths.hud.notYet' });
    expect(pathDenyReason('rankMax')).toEqual({ key: 'paths.hud.maxed' });
    expect(pathDenyReason('noGold')).toBeNull();
  });
});

describe('paths copy', () => {
  it('has every key the popover uses', async () => {
    const en = (await import('@/i18n/paths.en.json')).default as { paths: { hud: Record<string, string> } };
    for (const k of ['tapAgain', 'chooseOne', 'unranked', 'rankLabel', 'opensIn', 'notThisWar', 'notYet', 'refitting', 'maxed', 'cardRank'])
      expect(en.paths.hud[k], k).toBeTruthy();
  });
});

