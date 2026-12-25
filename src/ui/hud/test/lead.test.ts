/** The lead controls' rules (queue item 28 prototype, 6.10): intents, keys and the sim's reasons. */
import { describe, expect, it } from 'vitest';
import type { HudLead, HudModel } from '@/contracts';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { keyIntent, leadIntent, leadKeyIntent, leadMoveIntent, leading, rejoinIntent, simDenyReason, strikeIntent } from '../model';
import { sampleHudModel } from '../samples';

const config = fakeMatchConfig();
const base: HudLead = { ringMs: 15000, ringMaxMs: 15000, startMinMs: 3000, strikeInMs: 0, strikeReloadMs: 6000, led: null, foeLed: null, frontId: 7 };
function model(lead: Partial<HudLead> | null): HudModel {
  const m = sampleHudModel(config);
  return lead === null ? m : { ...m, me: { ...m.me, lead: { ...base, ...lead } } };
}

describe('lead intents', () => {
  it('do nothing in a match without leading', () => {
    const m = model(null);
    expect(leading(m)).toBe(false);
    expect(leadIntent(m, 0, 3).k).toBe('none');
    expect(strikeIntent(m, 0).k).toBe('none');
    expect(leadKeyIntent('c', m, 0, 3).k).toBe('none');
    // C, A and the arrows keep their old meaning (none) without leading
    expect(keyIntent('c', m, config, 0).k).toBe('none');
    expect(keyIntent('a', m, config, 0).k).toBe('none');
  });

  it('lead a troop, rejoin on the led one, switch without the ring, need the ring for a new lead', () => {
    expect(leadIntent(model({}), 0, 3)).toEqual({ k: 'command', cmd: { t: 'lead', side: 0, id: 3 }, target: 'lead' });
    expect(leadIntent(model({ led: { id: 3, dir: 0, armed: false } }), 0, 3)).toEqual({ k: 'command', cmd: { t: 'leadEnd', side: 0 }, target: 'lead' });
    expect(leadIntent(model({ ringMs: 100, led: { id: 3, dir: 0, armed: false } }), 0, 4).k).toBe('command');
    expect(leadIntent(model({ ringMs: 1200 }), 0, 4)).toEqual({ k: 'deny', target: 'lead', reason: { key: 'hud.deny.leadRing', params: { s: 2 } } });
    expect(leadIntent(model({}), 0, null)).toEqual({ k: 'deny', target: 'lead', reason: { key: 'hud.deny.leadNone' } });
  });

  it('walk, strike and rejoin only while leading', () => {
    const idle = model({});
    const led = model({ led: { id: 3, dir: 0, armed: false } });
    expect(leadMoveIntent(idle, 0, 1).k).toBe('none');
    expect(leadMoveIntent(led, 0, -1)).toEqual({ k: 'command', cmd: { t: 'leadMove', side: 0, dir: -1 }, target: 'lead' });
    expect(strikeIntent(idle, 0)).toEqual({ k: 'deny', target: 'lead', reason: { key: 'hud.deny.strikeFirst' } });
    expect(strikeIntent(led, 0)).toEqual({ k: 'command', cmd: { t: 'leadStrike', side: 0 }, target: 'lead' });
    expect(strikeIntent(model({ strikeInMs: 2100, led: { id: 3, dir: 0, armed: false } }), 0)).toEqual({ k: 'deny', target: 'lead', reason: { key: 'hud.deny.strikeReload', params: { s: 3 } } });
    expect(strikeIntent(model({ led: { id: 3, dir: 0, armed: true } }), 0).k).toBe('none');
    expect(rejoinIntent(idle, 0).k).toBe('none');
    expect(rejoinIntent(led, 0).k).toBe('command');
  });

  it('keys: C leads the front troop or rejoins, ↑ leads or strikes, A strikes, ↓ rejoins', () => {
    const idle = model({});
    const led = model({ led: { id: 3, dir: 0, armed: false } });
    expect(leadKeyIntent('c', idle, 0, 7)).toEqual({ k: 'command', cmd: { t: 'lead', side: 0, id: 7 }, target: 'lead' });
    expect(leadKeyIntent('c', led, 0, 7)).toEqual({ k: 'command', cmd: { t: 'leadEnd', side: 0 }, target: 'lead' });
    expect(leadKeyIntent('ArrowUp', idle, 0, 7).k).toBe('command');
    expect(leadKeyIntent('ArrowUp', led, 0, 7)).toEqual({ k: 'command', cmd: { t: 'leadStrike', side: 0 }, target: 'lead' });
    expect(leadKeyIntent('a', led, 0, 7).k).toBe('command');
    expect(leadKeyIntent('ArrowDown', led, 0, 7).k).toBe('command');
    expect(leadKeyIntent('ArrowDown', idle, 0, 7).k).toBe('none');
    expect(leadKeyIntent('x', led, 0, 7).k).toBe('none');
  });

  it("names the sim's lead rejections", () => {
    const m = model({ ringMs: 1000, strikeInMs: 4500 });
    expect(simDenyReason('leadRing', m, undefined, undefined, false, true)).toEqual({ key: 'hud.deny.leadRing', params: { s: 2 } });
    expect(simDenyReason('leadCannot', m, undefined, undefined, false, true)).toEqual({ key: 'hud.deny.leadCant' });
    expect(simDenyReason('leadNoUnit', m, undefined, undefined, false, true)).toEqual({ key: 'hud.deny.leadNone' });
    expect(simDenyReason('strikeReloading', m, undefined, undefined, false, true)).toEqual({ key: 'hud.deny.strikeReload', params: { s: 5 } });
    expect(simDenyReason('notLeading', m, undefined, undefined, false, true)).toEqual({ key: 'hud.deny.strikeFirst' });
  });
});
