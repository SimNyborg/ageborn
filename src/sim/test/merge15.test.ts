/**
 * Item 15 (the Future and Cosmic merge, design 5.1): the sim on seven ages. The merged build is content only, so the
 * sim's own rules hold: every "first card of the age" rule keeps today's answer (the Future's rows come first), the
 * Future is the last age, and whole matches with ex-Cosmic cards in the Future loadout run to an end.
 */
import { describe, expect, it } from 'vitest';
import type { Loadout } from '@/contracts';
import { contentFor } from '@/content/drops';
import { createSim } from '../createSim';
import { rulesFor } from '../rules';
import { STRATEGIES, matchConfig, runMatch, scriptedPlayer, sideConfig } from './helpers';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const merged = contentFor({ signatures: 0, merge15: true });

/** A Future loadout of ex-Cosmic troops, a Ray Gun, a Shard Launcher and a Cosmic power pair. */
const MOON: Loadout = {
  units: ['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'starwarden', 'asteroid_golem', 'mothership'],
  turrets: ['ion_turret', 'starfall_battery'],
  powers: { home: 'starfall', field: 'comet_run' },
  fort: null,
};

describe('the sim on the merged build (seven ages)', () => {
  it('seven ages with the Future last; the first-card rules keep today’s answers', () => {
    const r = rulesFor(merged);
    const live = rulesFor(content);
    expect(Object.keys(merged.ages)).toHaveLength(7);
    expect(merged.ages.future.index).toBe(Math.max(...Object.values(merged.ages).map((a) => a.index)));
    expect(merged.ages.future.xpToNext).toBeNull();
    expect(r.vanguard.future).toBe('android_pair');
    expect(r.vanguard.future).toBe(live.vanguard.future);
    for (const age of Object.keys(merged.ages) as (keyof typeof r.vanguard)[]) expect(r.vanguard[age]).toBe(live.vanguard[age]);
  });

  it('the Future’s own rows compile to the same rules; the ex-Cosmic rows carry the scaled numbers', () => {
    const r = rulesFor(merged);
    const live = rulesFor(content);
    // Every number the sim reads (`def` objects left out: a fort's Strong/Weak hint lists name the merged age's cards).
    const rules = (x: unknown): unknown => JSON.parse(JSON.stringify(x, (k, v: unknown) => (k === 'def' || k === 'idx' ? undefined : v)));
    for (const [id, u] of Object.entries(live.units)) if (u.def.age === 'future') expect(rules(r.units[id]), id).toEqual(rules(u));
    expect(r.units.star_legionnaire?.def.age).toBe('future');
    expect(r.units.star_legionnaire?.def.hp).toBe(519);
  });

  it('a Full War with ex-Cosmic cards in the Future runs to an end', () => {
    const cfg = matchConfig({
      content: merged,
      seed: 15,
      sides: [sideConfig(merged, { loadouts: { future: MOON } }), sideConfig(merged, { isBot: true, plan: { legendary: true } })],
    });
    const res = runMatch(cfg, [scriptedPlayer(merged, 0, 1, STRATEGIES.balanced!), scriptedPlayer(merged, 1, 2, STRATEGIES.heavy!)]);
    expect(res.sim.state.outcome).not.toBeNull();
  });

  it('a Future window plays both kits, and the match is deterministic', () => {
    const run = () => {
      const sim = createSim(matchConfig({ content: merged, format: 'w1.future', seed: 7, sides: [sideConfig(merged, { loadouts: { future: MOON } }), sideConfig(merged, { isBot: true })] }));
      const res = runMatch({ ...sim.config }, [scriptedPlayer(merged, 0, 1, STRATEGIES.balanced!), scriptedPlayer(merged, 1, 2, STRATEGIES.balanced!)]);
      return { hash: res.sim.hash(), outcome: res.sim.state.outcome };
    };
    const a = run();
    expect(a.outcome).not.toBeNull();
    expect(run()).toEqual(a);
  });
});
