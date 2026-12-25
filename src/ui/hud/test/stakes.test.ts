/** The HUD side of "Show the stakes" (queue item 58 change 2): the rules that decide what it writes. */
import { describe, expect, it } from 'vitest';
import type { HudStakes } from '../bridge';
import { siegeVerdict, stakesBannerSub, stakesHudView } from '../stakes';

const siege = (inMs: number, me: boolean, foe: boolean, crack = false): HudStakes => ({
  siege: { inMs, meCrumbles: me, foeCrumbles: foe, crack },
  foeLastStand: null,
  blast: null,
});

describe('stakes HUD rules', () => {
  it('says who the rope would take, both included', () => {
    expect(siegeVerdict({ inMs: 1, meCrumbles: true, foeCrumbles: false, crack: false })).toBe('me');
    expect(siegeVerdict({ inMs: 1, meCrumbles: false, foeCrumbles: true, crack: false })).toBe('foe');
    expect(siegeVerdict({ inMs: 1, meCrumbles: true, foeCrumbles: true, crack: false })).toBe('both');
  });

  it('calls Siege and shows the verdict only before Siege; the crack follows the view', () => {
    expect(stakesHudView(null)).toEqual({ call: false, verdict: null, crack: false });
    expect(stakesHudView({ siege: null, foeLastStand: 'armed', blast: null })).toEqual({ call: false, verdict: null, crack: false });
    expect(stakesHudView(siege(30_000, false, true))).toEqual({ call: true, verdict: 'foe', crack: false });
    expect(stakesHudView(siege(5_000, true, false, true))).toEqual({ call: true, verdict: 'me', crack: true });
    // Siege runs: the HUD's own Crumbling chip speaks; the crack can stay
    expect(stakesHudView(siege(0, true, false, true))).toEqual({ call: false, verdict: null, crack: true });
  });

  it('swaps the Overdrive line only while the stakes are on', () => {
    const on = { stakes: () => siege(60_000, false, false) };
    const off = { stakes: () => null };
    expect(stakesBannerSub('hud.banner.overdriveSub', on)).toBe('stakes.banner.overdriveSub');
    expect(stakesBannerSub('hud.banner.overdriveSub', off)).toBe('hud.banner.overdriveSub');
    expect(stakesBannerSub('hud.banner.overdriveSub', undefined)).toBe('hud.banner.overdriveSub');
    expect(stakesBannerSub('hud.banner.siegeSub', on)).toBe('hud.banner.siegeSub');
  });
});
