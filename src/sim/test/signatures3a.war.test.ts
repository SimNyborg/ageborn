/**
 * Signatures drop 3, SIM-A3: the delayed impact, Fuse and Dive in whole battles, and the proof that they are inert.
 *
 * - An 80-troop battle (40 a side, Modern and Future rows with every drop-3 kind of K3a) plays each kind's events
 *   (lesson 22: a kind that cannot fire is a blocking finding), the same twice.
 * - A whole scripted war on the fixture with the drop-3 rows plays deterministically.
 * - Live play (`contentFor` drop 0), drops 1 and 2 and the frozen fixture play hash-identical to origin/main-ipy06f
 *   (f40ed382): the hashes below were measured there, with this file's `war`, before any SIM-A3 change.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, FormatId, Sim, SimEvent } from '@/contracts';
import { contentFor } from '@/content/drops';
import { devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { STRATEGIES, arena, fixture, matchConfig, runMatch, scriptedPlayer, sideConfig } from './helpers';
import { sig3aFixture, sig3aLoadouts } from './signatures3aHelpers';

/** The rows in the Stone age, so a scripted war (which rarely reaches Modern) fields them from the start. */
const stone = sig3aFixture({ inStone: true });

const c = sig3aFixture();

/** Two 80-troop rosters: a mixed army (anti-air in it) and a melee-heavy one (little anti-air). */
const ROSTERS: Record<string, readonly string[]> = {
  mixed: ['rifleman', 'sticky_bomber', 'tankette', 'dive_bomber', 'trench_raider', 'sticky_bomber', 'bazooka_trooper', 'star_fighter', 'behemoth_tank', 'gyrocopter'],
  melee: ['trench_raider', 'sticky_bomber', 'tankette', 'dive_bomber', 'trench_raider', 'sticky_bomber', 'behemoth_tank', 'star_fighter', 'tankette', 'trench_raider'],
};

/** 40 troops a side in ranks behind their spawn, then the battle until a side is wiped or 4,000 ticks. */
function battle(roster: readonly string[]): { sim: Sim; counts: Record<string, number>; hash: number } {
  const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
  for (const s of [0, 1] as const) for (let i = 0; i < 40; i += 1) devSpawn(sim, s, roster[i % roster.length] as string, { p: 600 - 12 * i });
  const counts: Record<string, number> = {};
  const ctx = simCtx(sim);
  for (let t = 0; t < 4000; t += 1) {
    for (const e of stepN(sim, 1) as SimEvent[]) {
      const k = keyOf(e);
      if (k) counts[k] = (counts[k] ?? 0) + 1;
    }
    if ([0, 1].some((s) => !ctx.s.units.some((u) => u.side === s && u.hp > 0))) break;
  }
  return { sim, counts, hash: hashState(ctx.s) };
}

/** The count key of a drop-3 event: `fuse.<phase>` or `dive.<phase>.<shape>`. */
function keyOf(e: SimEvent): string | null {
  if (e.e === 'fuse') return `fuse.${e.phase}`;
  if (e.e === 'dive') return `dive.${e.phase}.${e.shape}`;
  return null;
}

/** Every record that was made ended (or is still pending). */
function balanced(sim: Sim, n: Record<string, number>): void {
  const pend = simCtx(sim).s.delayed ?? [];
  const k = (key: string): number => n[key] ?? 0;
  expect(k('fuse.blast') + k('fuse.dud') + pend.filter((d) => d.kind === 'fuse').length).toBe(k('fuse.stuck'));
  const locks = k('dive.telegraph.bomb') + k('dive.telegraph.strafe');
  const ends = k('dive.strike.bomb') + k('dive.strike.strafe') + k('dive.spoiled.bomb') + k('dive.spoiled.strafe');
  expect(ends + pend.filter((d) => d.kind === 'dive').length).toBe(locks);
}

describe('SIM-A3 in battle', () => {
  it('plays every kind in two 80-troop battles, each the same twice', () => {
    const all: Record<string, number> = {};
    for (const [name, roster] of Object.entries(ROSTERS)) {
      const a = battle(roster);
      console.log(`80-troop battle ${name} (tick ${a.sim.state.tick}): ${JSON.stringify(a.counts)}`);
      balanced(a.sim, a.counts);
      for (const [k, v] of Object.entries(a.counts)) all[k] = (all[k] ?? 0) + v;
      const b = battle(roster);
      expect(b.counts).toEqual(a.counts);
      expect(b.hash).toBe(a.hash);
    }
    for (const k of ['fuse.stuck', 'fuse.blast', 'fuse.dud', 'dive.telegraph.bomb', 'dive.strike.bomb', 'dive.spoiled.bomb', 'dive.telegraph.strafe', 'dive.strike.strafe', 'dive.spoiled.strafe']) {
      expect(all[k] ?? 0, k).toBeGreaterThan(0);
    }
  });

  it('plays a whole scripted war with the drop-3 rows in its trays, deterministically', () => {
    const play = (): { ticks: number; hash: number; n: Record<string, number> } => {
      const n: Record<string, number> = {};
      const r = runMatch(
        matchConfig({ seed: 5, format: 'standard', content: stone, sides: [sideConfig(stone, { loadouts: sig3aLoadouts(stone, 'stone') }), sideConfig(stone, { label: 'AI Test', isBot: true, loadouts: sig3aLoadouts(stone, 'stone') })] }),
        [scriptedPlayer(stone, 0, 5, STRATEGIES.balanced!), scriptedPlayer(stone, 1, 6, STRATEGIES.rush!)],
        {
          maxTicks: 14000,
          onTick: (_sim, ev) => {
            for (const e of ev) {
              const k = keyOf(e);
              if (k) n[k] = (n[k] ?? 0) + 1;
            }
          },
        },
      );
      balanced(r.sim, n);
      return { ticks: r.ticks, hash: hashState(simCtx(r.sim).s), n };
    };
    const a = play();
    console.log(`scripted war: ${JSON.stringify(a)}`);
    expect(a.ticks).toBeGreaterThan(1000);
    expect(a.n['fuse.stuck'] ?? 0).toBeGreaterThan(0);
    expect((a.n['dive.telegraph.bomb'] ?? 0) + (a.n['dive.telegraph.strafe'] ?? 0)).toBeGreaterThan(0);
    expect(play()).toEqual(a);
  });
});

function war(content: CompiledContent, seed: number, format: FormatId): number[] {
  const out: number[] = [];
  const r = runMatch(
    matchConfig({ seed, format, content, sides: [sideConfig(content, { plan: { epic: true } }), sideConfig(content, { label: 'AI Test', isBot: true, plan: { legendary: true } })] }),
    [scriptedPlayer(content, 0, seed, STRATEGIES.balanced!), scriptedPlayer(content, 1, seed + 1, STRATEGIES.rush!)],
    {
      maxTicks: 12000,
      onTick: (sim) => {
        if (sim.state.tick % 1000 === 0) out.push(hashState(simCtx(sim).s));
      },
    },
  );
  out.push(r.ticks, hashState(simCtx(r.sim).s));
  return out;
}

/** Measured on origin/main-ipy06f f40ed382 (no SIM-A3 change): the hash every 1,000 ticks, the ticks, the end hash. */
const ORIGIN: Record<string, number[]> = {
  drop0: [3143229414, 2916960450, 562379845, 2246924911, 3624041068, 3586446154, 2291538480, 7877, 349996802],
  drop1: [2099844854, 575476970, 4261806553, 3164457157, 3284959800, 2809915383, 705954407, 1413801929, 2874454501, 9981, 3813121618],
  drop2: [2980276507, 3177347283, 2011505193, 3917170546, 1689286550, 3702006307, 134516951, 1157742789, 2609291552, 2386899570, 2077507381, 11727, 2125751480],
  fixture: [645204741, 1041172852, 50793375, 1103261981, 4258127391, 3160372972, 14031269, 1172900890, 8180, 2065446505],
};

describe('SIM-A3 is inert without its content', () => {
  for (const d of [0, 1, 2]) {
    it(`plays drop ${d} hash-identical to origin`, () => {
      // with the A2.7 reach retarget off (SIM_VERSION 10.1.0 switched it on in live and the drops, after this record)
      const c = contentFor({ signatures: d });
      const content = { ...c, battle: { ...c.battle, reachRetarget: 0 } } as CompiledContent;
      expect(war(content, 31 + d, 'standard')).toEqual(ORIGIN[`drop${d}`]);
    });
  }
  it('plays the frozen fixture hash-identical to origin, and makes no delayed record there', () => {
    expect(war(fixture, 41, 'standard')).toEqual(ORIGIN.fixture);
    const r = runMatch(matchConfig({ seed: 41, format: 'short', content: fixture }), [scriptedPlayer(fixture, 0, 1, STRATEGIES.balanced!), scriptedPlayer(fixture, 1, 2, STRATEGIES.rush!)], { maxTicks: 3000 });
    expect(simCtx(r.sim).s.delayed).toBeUndefined();
    expect(simCtx(r.sim).rules.sig3.dive).toBe(false);
  });
});
