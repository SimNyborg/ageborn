/**
 * Drop 3's track-B rules are inert before drop 3 (DESIGN A18.17.18, PLAN-3 2 rule 2): on live, drop-1 and drop-2
 * content no `hardlight` or `primed` event, no `coverOff` or `primed` observation field, no `coverOffUntil` slot and
 * no `ctx.primedOn` set ever appears. Live matches and wars also keep pinned digests, recorded on 6159b8b (the M0
 * merge) before any K3b line; if a live number change lands on `main-ipy06f`, re-record them on the merge base (run
 * the same code there without K3b) when merging, and say so in the commit. SIM_VERSION 10.1.0 (the A2.7 reach retarget,
 * on in live) re-recorded the live digests that moved; the 10.0.0 ones still hold with that switch off. Drop-1 and drop-2 content changes often,
 * so those runs carry no digest: the goldens and the reviewers' bot-vs-bot comparison cover their byte identity. The wars spawn the live Modern, Future and Cosmic cards whose cycles K3b
 * hooks into (the EMP Saboteur, the Clock Titan, the healers, the Gravity Sage, the Star Mortar), so those paths run.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Sim } from '@/contracts';
import { contentFor } from '@/content/drops';
import { devSpawn, simCtx } from '../debug';
import { arena, matchConfig, runMatch, scriptedPlayer, sideConfig, STRATEGIES } from './helpers';

/** A digest of a hash list (order-sensitive). */
function digest(hs: readonly number[]): number {
  let d = 0;
  for (const h of hs) d = (Math.imul(d, 31) + h) | 0;
  return d;
}

interface Seen {
  events: number;
  fields: number;
  /** Drop-3 track-B state seen: a `coverOffUntil` slot on any unit or a `ctx.primedOn` set. */
  slots: number;
  counts: Record<string, number>;
}

/** Counts drop-3 track-B events and observation fields; tallies the events of the cycles K3b hooks into. */
function watch(sim: Sim, ev: readonly { e: string; ability?: string }[], tick: number, seen: Seen): void {
  for (const e of ev) {
    if (e.e === 'hardlight' || e.e === 'primed') seen.events += 1;
    const key = e.e === 'abilityUsed' ? `ab:${e.ability ?? ''}` : e.e;
    seen.counts[key] = (seen.counts[key] ?? 0) + 1;
  }
  if (tick % 10 !== 0) return;
  for (const side of [0, 1] as const) for (const u of sim.observe(side).units) if (u.coverOff !== undefined || u.primed !== undefined) seen.fields += 1;
  const ctx = simCtx(sim);
  if (ctx.primedOn !== undefined) seen.slots += 1;
  for (const u of ctx.s.units) if (u.coverOffUntil !== undefined) seen.slots += 1;
}

function none(seen: Seen): void {
  expect(seen.events).toBe(0);
  expect(seen.fields).toBe(0);
  expect(seen.slots).toBe(0);
}

/** A scripted war: every 25 ticks each side spawns the next troop card of the given ages (forts left out). */
function war(c: CompiledContent, ages: readonly string[]): { d: number; n: number; seen: Seen } {
  const cards = Object.values(c.units)
    .filter((u) => ages.includes(u.age) && !(u as { fort?: unknown }).fort)
    .map((u) => u.id)
    .sort();
  const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
  const seen: Seen = { events: 0, fields: 0, slots: 0, counts: {} };
  for (let t = 0; t < 3000 && !sim.state.outcome; t += 1) {
    if (t % 25 === 0) {
      const k = t / 25;
      devSpawn(sim, 0, cards[k % cards.length] as string);
      devSpawn(sim, 1, cards[(k * 7 + 3) % cards.length] as string);
    }
    watch(sim, sim.step([]), t, seen);
  }
  const hs = simCtx(sim).s.hashes;
  return { d: digest(hs), n: hs.length, seen };
}

const MIX = 'modern+future+cosmic+industrial+gunpowder';

/** signatures, ages, digest (live only; `undefined` = structural checks only). */
const WARS: [number, string, number | undefined][] = [
  // re-recorded for SIM_VERSION 10.1.0 (the A2.7 reach retarget, on in live): modern and the mix moved, future and
  // cosmic kept theirs; the 10.0.0 values hold with the switch off (`REACH_OFF` below)
  [0, 'modern', -1135535379],
  [0, 'future', -1554272920],
  [0, 'cosmic', 1190592147],
  [0, MIX, 983052984],
  [1, 'modern', undefined],
  [1, 'future', undefined],
  [1, 'cosmic', undefined],
  [1, MIX, undefined],
  [2, 'modern', undefined],
  [2, 'future', undefined],
  [2, 'cosmic', undefined],
  [2, MIX, undefined],
];

/** signatures, seed, then for live only the ticks and the digest of every state hash. */
const MATCHES: [number, number, [number, number] | undefined][] = [
  // re-recorded for SIM_VERSION 10.1.0 (the A2.7 reach retarget): 10.0.0 had [14128, 1888163515] and [8193, -1749367405]
  [0, 11, [9593, -1728910673]],
  [0, 12, [9358, -557237266]],
  [1, 11, undefined],
  [1, 12, undefined],
  [2, 11, undefined],
  [2, 12, undefined],
];

describe('K3b is inert on live, drop-1 and drop-2 content (no K3b state; live hashes as before K3b)', () => {
  // drops 0-2 on eight ages by name (MERGE15 push 57): K3b's inertness is read on the content it was recorded on
  const content = [0, 1, 2].map((sig) => contentFor({ signatures: sig, unmerged: true }));

  for (const [sig, ages, want] of WARS) {
    it(`a ${['live', 'drop-1', 'drop-2'][sig]} war of ${ages}`, () => {
      const r = war(content[sig] as CompiledContent, ages.split('+'));
      expect(r.n).toBe(150);
      if (want !== undefined) expect(r.d).toBe(want);
      none(r.seen);
    });
  }

  for (const sig of [0, 1, 2]) {
    it(`the ${['live', 'drop-1', 'drop-2'][sig]} wars reach the cycles K3b hooks into`, () => {
      const r = war(content[sig] as CompiledContent, ['future']);
      expect(r.seen.counts['ab:emp']).toBeGreaterThan(5);
      expect(r.seen.counts['ab:timeStop']).toBeGreaterThan(5);
      expect(r.seen.counts.healed).toBeGreaterThan(100);
    });
  }

  // The live pins of SIM_VERSION 10.0.0 (6159b8b) still hold with the A2.7 reach retarget switched off: the 10.1.0 change
  // is that switch alone.
  const REACH_OFF: [string, number][] = [
    ['modern', -1186723751],
    [MIX, -1729698247],
  ];
  const live0 = contentFor({ signatures: 0, unmerged: true });
  const liveOff = { ...live0, battle: { ...live0.battle, reachRetarget: 0 } } as CompiledContent;
  for (const [ages, want] of REACH_OFF) {
    it(`a live war of ${ages} with the reach retarget off keeps its 10.0.0 digest`, () => {
      expect(war(liveOff, ages.split('+')).d).toBe(want);
    });
  }
  it('a live match, seed 11, with the reach retarget off keeps its 10.0.0 ticks and digest', () => {
    const cfg = matchConfig({ seed: 11, format: 'full', content: liveOff, sides: [sideConfig(liveOff), sideConfig(liveOff, { label: 'AI Test', isBot: true })] });
    const r = runMatch(cfg, [scriptedPlayer(liveOff, 0, 11, STRATEGIES.balanced!), scriptedPlayer(liveOff, 1, 12, STRATEGIES.rush!)], { maxTicks: 20000 });
    expect([r.ticks, digest(r.sim.state.hashes)]).toEqual([14128, 1888163515]);
  }, 60000);

  for (const [sig, seed, want] of MATCHES) {
    it(`a ${['live', 'drop-1', 'drop-2'][sig]} match, seed ${seed}`, () => {
      const c = content[sig] as CompiledContent;
      const seen: Seen = { events: 0, fields: 0, slots: 0, counts: {} };
      const cfg = matchConfig({ seed, format: 'full', content: c, sides: [sideConfig(c), sideConfig(c, { label: 'AI Test', isBot: true })] });
      const r = runMatch(cfg, [scriptedPlayer(c, 0, seed, STRATEGIES.balanced!), scriptedPlayer(c, 1, seed + 1, STRATEGIES.rush!)], {
        maxTicks: 20000,
        onTick: (sim, ev) => watch(sim, ev, sim.state.tick, seen),
      });
      if (want !== undefined) {
        expect(r.ticks).toBe(want[0]);
        expect(digest(r.sim.state.hashes)).toBe(want[1]);
      }
      none(seen);
    }, 60000);
  }
});
