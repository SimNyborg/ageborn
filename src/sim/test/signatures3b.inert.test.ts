/**
 * Drop 3's track-B rules are inert before drop 3 (DESIGN A18.17.18, PLAN-3 2 rule 2): on live, drop-1 and drop-2
 * content every match and every scripted war hashes exactly as on `main-ipy06f` before K3b (the digests below were
 * recorded on 6159b8b, the M0 merge, before any K3b line), and no `hardlight` or `primed` event and no `coverOff` or
 * `primed` observation field ever appears. The wars spawn the live Modern, Future and Cosmic cards whose cycles K3b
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
  counts: Record<string, number>;
}

/** Counts drop-3 track-B events and observation fields; tallies the events of the cycles K3b hooks into. */
function watch(sim: Sim, ev: readonly { e: string; ability?: string }[], tick: number, seen: Seen): void {
  for (const e of ev) {
    if (e.e === 'hardlight' || e.e === 'primed') seen.events += 1;
    const key = e.e === 'abilityUsed' ? `ab:${e.ability ?? ''}` : e.e;
    seen.counts[key] = (seen.counts[key] ?? 0) + 1;
  }
  if (tick % 10 === 0) for (const side of [0, 1] as const) for (const u of sim.observe(side).units) if (u.coverOff !== undefined || u.primed !== undefined) seen.fields += 1;
}

/** A scripted war: every 25 ticks each side spawns the next troop card of the given ages (forts left out). */
function war(c: CompiledContent, ages: readonly string[]): { d: number; n: number; seen: Seen } {
  const cards = Object.values(c.units)
    .filter((u) => ages.includes(u.age) && !(u as { fort?: unknown }).fort)
    .map((u) => u.id)
    .sort();
  const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
  const seen: Seen = { events: 0, fields: 0, counts: {} };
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

const WARS: [number, string, number][] = [
  [0, 'modern', -1186723751],
  [0, 'future', -1554272920],
  [0, 'cosmic', 1190592147],
  [0, 'modern+future+cosmic+industrial+gunpowder', -1729698247],
  [1, 'modern', -203746057],
  [1, 'future', -1212360236],
  [1, 'cosmic', 1855690587],
  [1, 'modern+future+cosmic+industrial+gunpowder', -1698902980],
  [2, 'modern', -203746057],
  [2, 'future', -1212360236],
  [2, 'cosmic', 1855690587],
  [2, 'modern+future+cosmic+industrial+gunpowder', 341503770],
];

const MATCHES: [number, number, number, number][] = [
  // signatures, seed, ticks, digest of every state hash
  [0, 11, 14128, 1888163515],
  [0, 12, 8193, -1749367405],
  [1, 11, 13468, -444901292],
  [1, 12, 10191, 182130738],
  [2, 11, 18600, 129140036],
  [2, 12, 10211, -1336042337],
];

describe('K3b is inert on live, drop-1 and drop-2 content (hashes as on main-ipy06f before K3b)', () => {
  const content = [0, 1, 2].map((sig) => contentFor({ signatures: sig }));

  for (const [sig, ages, want] of WARS) {
    it(`a ${['live', 'drop-1', 'drop-2'][sig]} war of ${ages}`, () => {
      const r = war(content[sig] as CompiledContent, ages.split('+'));
      expect(r.n).toBe(150);
      expect(r.d).toBe(want);
      expect(r.seen.events).toBe(0);
      expect(r.seen.fields).toBe(0);
    });
  }

  it('the wars reach the cycles K3b hooks into', () => {
    const r = war(content[0] as CompiledContent, ['future']);
    expect(r.seen.counts['ab:emp']).toBeGreaterThan(5);
    expect(r.seen.counts['ab:timeStop']).toBeGreaterThan(5);
    expect(r.seen.counts.healed).toBeGreaterThan(100);
  });

  for (const [sig, seed, ticks, want] of MATCHES) {
    it(`a ${['live', 'drop-1', 'drop-2'][sig]} match, seed ${seed}`, () => {
      const c = content[sig] as CompiledContent;
      const seen: Seen = { events: 0, fields: 0, counts: {} };
      const cfg = matchConfig({ seed, format: 'full', content: c, sides: [sideConfig(c), sideConfig(c, { label: 'AI Test', isBot: true })] });
      const r = runMatch(cfg, [scriptedPlayer(c, 0, seed, STRATEGIES.balanced!), scriptedPlayer(c, 1, seed + 1, STRATEGIES.rush!)], {
        maxTicks: 20000,
        onTick: (sim, ev) => watch(sim, ev, sim.state.tick, seen),
      });
      expect(r.ticks).toBe(ticks);
      expect(digest(r.sim.state.hashes)).toBe(want);
      expect(seen.events).toBe(0);
      expect(seen.fields).toBe(0);
    }, 60000);
  }
});
