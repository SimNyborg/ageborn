/**
 * The Mint in the render layer (queue item 42, addendum A5): the player's payout shows a gold number, a coin that
 * flies to the gold counter and the coin sound, the enemy's shows nothing here (its building pops the coin); the
 * close on the last payout is a quiet shutter, never a collapse; the pose carries the purse and the next payout;
 * the HUD's gold rate counts a standing Mint's 2.5 gold a second outside Siege, flat.
 */
import { describe, expect, it } from 'vitest';
import type { MatchConfig, SimEvent, UnitState } from '@/contracts';
import { mintContentFor } from '@/content/mint';
import { mulberry32 } from '@/core';
import { createSim } from '@/sim';
import { devClearLane, devPlaceFort } from '@/sim/debug';
import { matchConfig, sideConfig } from '@/sim/test/helpers';
import { EventMapper, type UnitInfo } from '../eventMapper';
import { defaultFeelConfig } from '../feelConfig';
import { FORT_SOUNDS, MINT_FORT_SOUNDS } from '../fortFeel';
import { fortPoseOf } from '../fortViews';
import { buildHudModel } from '../hudModel';
import { mintGoldPerSec } from '../mintHud';
import type { ViewAction } from '../types';

const content = mintContentFor();
const T = 100;
const ev = (e: Record<string, unknown>): SimEvent => ({ tick: T, ...e }) as unknown as SimEvent;
const UNITS: Record<number, UnitInfo> = {
  20: { side: 0, card: 'gold_sluice', x: 230 },
  21: { side: 1, card: 'gold_sluice', x: 1770 },
};
function run(events: SimEvent[], m = new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) })): ViewAction[] {
  return m.map(events, (id) => UNITS[id]);
}
const sounds = (out: ViewAction[]): string[] => out.filter((a): a is Extract<ViewAction, { a: 'sound' }> => a.a === 'sound').map((a) => a.id);

describe('Mint payouts and the close (event mapper)', () => {
  it("the player's payout: +25 over the Mint, a coin to the gold counter, the Mint's payout sound", () => {
    const out = run([ev({ e: 'goldEarned', side: 0, amount: 25_000, reason: 'mint', x: 230_000 })]);
    const num = out.find((a): a is Extract<ViewAction, { a: 'number' }> => a.a === 'number');
    expect(num?.value).toBe(25);
    expect(num?.kind).toBe('gold');
    expect(num?.at).toMatchObject({ k: 'world', x: 230 });
    expect(out.some((a) => a.a === 'fxFly' && a.to === 'gold' && a.count === 1)).toBe(true);
    expect(sounds(out)).toEqual([MINT_FORT_SOUNDS.payout]);
  });

  it("the enemy's payout shows no number and plays no sound", () => {
    expect(run([ev({ e: 'goldEarned', side: 1, amount: 25_000, reason: 'mint', x: 1_770_000 })])).toEqual([]);
  });

  it('the close: the shutter comes down, a soft settle, no debris and no shake', () => {
    const died = ev({ e: 'died', id: 20, side: 0, card: 'gold_sluice', killerId: null, killerSide: 0, killerKind: 'decay', bountyGold: 0, bountyXp: 0 });
    const out = run([ev({ e: 'fortEmptied', id: 20 }), died]);
    expect(out.some((a) => a.a === 'fortClip' && a.id === 20 && a.clip === 'close')).toBe(true);
    expect(out.some((a) => a.a === 'fx' && a.effectId.startsWith('fx.fort_debris'))).toBe(false);
    expect(out.some((a) => a.a === 'trauma')).toBe(false);
    expect(sounds(out)).toEqual([MINT_FORT_SOUNDS.close]);
  });

  it('a Mint broken with coins left collapses like any fort, its coins spilling', () => {
    const died = ev({ e: 'died', id: 21, side: 1, card: 'gold_sluice', killerId: 5, killerSide: 0, killerKind: 'unit', bountyGold: 75_000, bountyXp: 0 });
    const out = run([died]);
    expect(out.some((a) => a.a === 'fx' && a.effectId.startsWith('fx.fort_debris'))).toBe(true);
    expect(sounds(out)).toContain(MINT_FORT_SOUNDS.collapse);
    expect(sounds(out)).not.toContain(FORT_SOUNDS.collapse);
  });
});

describe('the Mint pose', () => {
  const mint = (o: Partial<NonNullable<UnitState['fort']>> = {}): UnitState =>
    ({
      fort: { pad: 1, kind: 'mint', doneTick: 100, done: true, decayFromTick: 0x7fffffff, campNextTick: 0, levyIds: [], multBp: 10000, silencedUntilTick: 0, lastEnemyHitTick: 0, lastEnemyHitBy: 0, mintLeft: 7, mintNextTick: 310, ...o },
      attacks: [],
    }) as unknown as UnitState;

  it('carries the purse and the time to the next payout', () => {
    const p = fortPoseOf(mint(), 300, 0, false, 5000, { mintPayouts: 10 });
    expect(p).toMatchObject({ purseLeft: 7, purseMax: 10, nextPayoutInMs: 500, decayBp: 0 });
  });

  it('has no next payout in Siege or while it is a scaffold, so the crew never winds up for nothing', () => {
    expect(fortPoseOf(mint(), 300, 0, true, 5000, { mintPayouts: 10 }).nextPayoutInMs).toBeUndefined();
    expect(fortPoseOf(mint({ done: false, doneTick: 400 }), 300, 0, false, 5000, { mintPayouts: 10 }).nextPayoutInMs).toBeUndefined();
  });

  it('leaves the pose of other forts alone', () => {
    const wall = { ...mint(), fort: { ...mint().fort!, kind: 'wall' } } as UnitState;
    expect(fortPoseOf(wall, 300, 0, false, 5000).purseLeft).toBeUndefined();
  });
});

describe("the HUD's gold rate with a Mint", () => {
  function sim() {
    const cfg: MatchConfig = matchConfig({ content, seed: 3, format: 'short', sides: [sideConfig(content), sideConfig(content, { isBot: true, label: 'AI Test' })], training: { noClock: true } });
    const s = createSim(cfg);
    devClearLane(s);
    return s;
  }

  it('adds 2.5 a second for a standing, finished Mint of the side, and only its own', () => {
    const s = sim();
    const before = buildHudModel(s, { speed: 1, paused: false }).me.goldPerSec;
    devPlaceFort(s, 1, 'gold_sluice', { pad: 1, done: true });
    expect(mintGoldPerSec(s.state, content, 0)).toBe(0);
    expect(buildHudModel(s, { speed: 1, paused: false }).me.mintGoldPerSec).toBeUndefined();
    devPlaceFort(s, 0, 'gold_sluice', { pad: 1, done: true });
    const m = buildHudModel(s, { speed: 1, paused: false });
    expect(m.me.goldPerSec).toBeCloseTo(before + 2.5, 5);
    expect(m.me.mintGoldPerSec).toBe(2.5);
  });

  it('counts nothing for a scaffold, an empty purse or in Siege', () => {
    const s = sim();
    devPlaceFort(s, 0, 'gold_sluice', { pad: 1 });
    expect(mintGoldPerSec(s.state, content, 0)).toBe(0);
    const done = { ...s.state, units: s.state.units.map((u) => (u.fort ? { ...u, fort: { ...u.fort, done: true } } : u)) };
    expect(mintGoldPerSec(done, content, 0)).toBe(2.5);
    const empty = { ...done, units: done.units.map((u) => (u.fort ? { ...u, fort: { ...u.fort, mintLeft: 0 } } : u)) };
    expect(mintGoldPerSec(empty, content, 0)).toBe(0);
    expect(mintGoldPerSec({ ...done, phase: 'siege' }, content, 0)).toBe(0);
  });
});

describe('the Mint sounds (no sounds of its own yet)', () => {
  it('names template sounds that exist, and hits in its own material', async () => {
    const { sounds } = await import('@/audio/sounds');
    const { MINT_MATERIAL, fortHitSound } = await import('../fortFeel');
    for (const f of Object.values(content.forts)) {
      if (f.fortKind !== 'mint') continue;
      for (const id of Object.values(f.sfx)) if (id) expect(sounds[id], `${f.id} ${id}`).toBeDefined();
      expect(MINT_MATERIAL[f.id], f.id).toBeDefined();
      expect(sounds[fortHitSound(f.id)], f.id).toBeDefined();
    }
    expect(fortHitSound('bank_vault')).toBe('fort_hit_metal');
  });

  it('every sound the battle plays for a Mint is listed for the release gate', async () => {
    const { MINT_SOUNDS } = await import('@/visuals/forts');
    const { fortBuildSound, fortHitSound } = await import('../fortFeel');
    const listed = new Set(MINT_SOUNDS.map((m) => m.id));
    const played = new Set<string>([FORT_SOUNDS.place, FORT_SOUNDS.complete, MINT_FORT_SOUNDS.payout, MINT_FORT_SOUNDS.close, MINT_FORT_SOUNDS.collapse]);
    for (const f of Object.values(content.forts)) {
      if (f.fortKind !== 'mint') continue;
      played.add(fortBuildSound(f.id));
      played.add(fortHitSound(f.id));
    }
    for (const id of played) expect(listed.has(id), id).toBe(true);
  });
});
