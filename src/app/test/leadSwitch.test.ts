/**
 * The "Lead a troop" prototype switch and hints (queue item 28; item28-unit-control.md 6.10, 6.15): `?dev=1&lead=1`
 * in every build, never in the first training match, and the three one-time hints.
 */
import { describe, expect, it } from 'vitest';
import type { MatchConfig, SimEvent, SimState } from '@/contracts';
import { LEAD_TUNING } from '@/content';
import { matchConfig } from '@/sim/test/helpers';
import { createSim } from '@/sim';
import { devSpawn } from '@/sim/debug';
import { LEAD_HINT_FROM_TICK, LEAD_HINT_AFTER_TAKE_TICKS, LEAD_HINT_TICKS, LEAD_HINTS, LeadHints, leadAllowed, leadFromUrl, withLead } from '../leadSwitch';
import type { MatchSetup } from '../matchSetup';

const setupOf = (config: MatchConfig): MatchSetup => ({ config }) as unknown as MatchSetup;

describe('the lead switch (?dev=1&lead=1)', () => {
  it('reads the flag only with dev=1, in any build', () => {
    expect(leadFromUrl('?dev=1&lead=1')).toBe(true);
    expect(leadFromUrl('?lead=1&dev=1&game=1')).toBe(true);
    expect(leadFromUrl('?lead=1')).toBe(false);
    expect(leadFromUrl('?dev=1')).toBe(false);
    expect(leadFromUrl('?dev=1&lead=0')).toBe(false);
    expect(leadFromUrl('?dev=1&lead=yes')).toBe(false);
    expect(leadFromUrl('')).toBe(false);
  });

  it('allows leading in every format but the first training match', () => {
    expect(leadAllowed({ format: 'tutorial' })).toBe(false);
    expect(leadAllowed({ format: 'short' })).toBe(true);
    expect(leadAllowed({ format: 'standard' })).toBe(true);
  });

  it('adds the tuning only when on and allowed, and leaves the setup alone otherwise', () => {
    const short = setupOf(matchConfig({ format: 'short' }));
    expect(withLead(short, false)).toBe(short);
    const on = withLead(short, true);
    expect(on.config.lead).toEqual(LEAD_TUNING);
    expect(short.config.lead).toBeUndefined();
    // idempotent (a rematch passes the setup back in)
    expect(withLead(on, true)).toBe(on);
    const tutorial = setupOf({ ...matchConfig({ format: 'short' }), format: 'tutorial' } as MatchConfig);
    expect(withLead(tutorial, true)).toBe(tutorial);
  });
});

describe('the lead hints (6.15)', () => {
  const leadStarted = (side: 0 | 1, tick: number): SimEvent => ({ e: 'leadStarted', side, id: 1, prevId: 0, tick }) as SimEvent;

  function world() {
    const sim = createSim(matchConfig({ format: 'short', lead: { ...LEAD_TUNING } }));
    return sim;
  }
  const at = (state: Readonly<SimState>, tick: number): SimState => ({ ...state, tick }) as SimState;

  it('shows the first hint once, at a calm moment with a troop on the lane, for 5 s', () => {
    const sim = world();
    const h = new LeadHints(0, {});
    // no troop yet: nothing
    expect(h.update(at(sim.state, LEAD_HINT_FROM_TICK + 10), [], { otherOnScreen: false }).show).toBeNull();
    devSpawn(sim, 0, 'bonker', { p: 100 });
    // too early
    expect(h.update(at(sim.state, LEAD_HINT_FROM_TICK - 1), [], { otherOnScreen: false }).show).toBeNull();
    // another text on screen: it waits for the quiet after it
    h.update(at(sim.state, LEAD_HINT_FROM_TICK), [], { otherOnScreen: true });
    expect(h.update(at(sim.state, LEAD_HINT_FROM_TICK + 50), [], { otherOnScreen: false }).show).toBeNull();
    const r = h.update(at(sim.state, LEAD_HINT_FROM_TICK + 100), [], { otherOnScreen: false });
    expect(r).toEqual({ show: LEAD_HINTS.first, changed: true });
    expect(h.prompt()?.textKey).toBe('hint.lead.first');
    expect(h.update(at(sim.state, LEAD_HINT_FROM_TICK + 100 + LEAD_HINT_TICKS), [], { otherOnScreen: false }).changed).toBe(true);
    expect(h.prompt()).toBeNull();
    expect(h.update(at(sim.state, 5000), [], { otherOnScreen: false }).show).toBeNull();
    expect(h.shown()).toEqual({ [LEAD_HINTS.first]: 1 });
  });

  it('shows the bar when you first lead, the plume hint when they first lead, each once per player', () => {
    const sim = world();
    const h = new LeadHints(0, {});
    // the bar waits for the take to play (the plume's drop), then shows
    expect(h.update(at(sim.state, 20), [leadStarted(0, 20)], { otherOnScreen: false }).show).toBeNull();
    expect(h.update(at(sim.state, 20 + LEAD_HINT_AFTER_TAKE_TICKS - 1), [], { otherOnScreen: false }).show).toBeNull();
    const bar = 20 + LEAD_HINT_AFTER_TAKE_TICKS;
    expect(h.update(at(sim.state, bar), [], { otherOnScreen: false }).show).toBe(LEAD_HINTS.bar);
    // the foe's hint waits for the bar to end
    expect(h.update(at(sim.state, bar + 10), [leadStarted(1, bar + 10)], { otherOnScreen: false }).show).toBeNull();
    expect(h.update(at(sim.state, bar + LEAD_HINT_TICKS), [], { otherOnScreen: false }).show).toBe(LEAD_HINTS.foe);
    // leading first made the "tap a troop" hint moot
    expect(h.shown()).toEqual({ [LEAD_HINTS.first]: 1, [LEAD_HINTS.bar]: 1, [LEAD_HINTS.foe]: 1 });
    const again = new LeadHints(0, h.shown());
    devSpawn(sim, 0, 'bonker', { p: 100 });
    for (const t of [200, 400, 600]) expect(again.update(at(sim.state, t), [leadStarted(0, t), leadStarted(1, t)], { otherOnScreen: false }).show).toBeNull();
  });
});
