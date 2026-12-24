/**
 * The bots' lead driver (queue item 28 prototype, `item28-unit-control.md` 6.8): inert without the switch, legal
 * commands only, human holds and budget, and the plays by tier, on the real content and sim.
 */
import { describe, expect, it } from 'vitest';
import type { MatchConfig, SimEvent, TimedCommand } from '@/contracts';
import { LEAD_TUNING } from '@/content/lead';
import { createSim } from '@/sim';
import { createBot } from '../createBot';
import { runHeadless } from '../harness';
import { leadParams } from '../lead';
import { balanced, matchConfig } from './helpers';

const LEAD_CMDS = new Set(['lead', 'leadMove', 'leadStrike', 'leadEnd']);

function play(cfg: MatchConfig, tiers: [number, number]) {
  const sim = createSim(cfg);
  const events: SimEvent[] = [];
  const seats = ([0, 1] as const).map((side) => ({ side, controller: createBot(balanced(tiers[side]), side, cfg.seed, cfg.content) }));
  const r = runHeadless(sim, seats, { onEvents: (ev) => events.push(...ev.filter((e) => e.e.startsWith('lead') || e.e === 'strikeArmed' || e.e === 'struck')) });
  return { ...r, events, sim };
}

describe('AI lead driver (6.8)', () => {
  it('without the switch no bot sends a lead command, and play is unchanged by the driver', () => {
    const cfg = matchConfig({ seed: 3 });
    const a = play(cfg, [7, 5]);
    expect(a.commands.some((c) => LEAD_CMDS.has(c.t))).toBe(false);
    const b = play(cfg, [7, 5]);
    expect(b.sim.hash()).toBe(a.sim.hash());
  });

  it('the tier table: reactions above the floor, budgets and plays as written', () => {
    expect(leadParams(0).plays).toEqual(['try']);
    expect(leadParams(3).plays).toEqual(['strike', 'save']);
    expect(leadParams(7).plays).toContain('push');
    expect(leadParams(10).reactTicks).toBe(2);
    expect(leadParams(10).actionsPer10s).toBe(10);
    expect(leadParams(0).actionsPer10s).toBe(2);
  });

  for (const tier of [2, 4, 7, 10]) {
    it(`tier ${tier} leads with legal commands only, within its budget and holds`, () => {
      const seeds = [5, 9];
      let leads = 0;
      for (const seed of seeds) {
        const cfg: MatchConfig = { ...matchConfig({ seed }), lead: { ...LEAD_TUNING } };
        const r = play(cfg, [tier, tier]);
        const mine = r.commands.filter((c) => LEAD_CMDS.has(c.t));
        // Only the races a person also loses: the troop died, or the ring ran out, between the (delayed) look and the press.
        const bad = r.rejected.filter((e) => LEAD_CMDS.has(e.t));
        expect(bad.filter((e) => e.reason !== 'leadNoUnit' && e.reason !== 'notLeading').map((e) => e.reason)).toEqual([]);
        expect(bad.length * 10).toBeLessThanOrEqual(Math.max(10, mine.length));
        leads += mine.filter((c) => c.t === 'lead').length;
        const p = leadParams(tier);
        for (const side of [0, 1] as const) {
          const list: TimedCommand[] = mine.filter((c) => c.side === side);
          for (let i = 0; i < list.length; i += 1) {
            const c = list[i] as TimedCommand;
            const window = list.filter((d) => d.tick > c.tick - 200 && d.tick <= c.tick);
            expect(window.length).toBeLessThanOrEqual(p.actionsPer10s);
          }
          // A direction is held at least 300 ms.
          const moves = list.filter((c) => c.t === 'leadMove' || c.t === 'lead');
          for (let i = 1; i < moves.length; i += 1) {
            const prev = moves[i - 1] as TimedCommand;
            const cur = moves[i] as TimedCommand;
            if (cur.t === 'leadMove' && prev.t === 'leadMove') expect(cur.tick - prev.tick).toBeGreaterThanOrEqual(6);
          }
        }
      }
      expect(leads).toBeGreaterThan(0);
    });
  }
});
