/** The HUD side of "Show the stakes" (queue item 58 change 2): the rules that decide what it writes. */
import { describe, expect, it } from 'vitest';
import type { HudStakes } from '../bridge';
import { captionsWanted, captionWanted, noteCaption, readCaptionCounts, siegeVerdict, STAKES_CAPTION_STORE, stakesBannerSub, stakesHudView } from '../stakes';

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

describe('stakes first-seen captions', () => {
  const armed: HudStakes = { siege: null, foeLastStand: 'armed', foeReach: { from: 2000, to: 1550, edgeP: 1550 }, blast: null };

  it('asks for their armed Last Stand first, then the Siege window, each until it was shown', () => {
    expect(captionWanted(null, {})).toBeNull();
    expect(captionWanted(armed, {})).toBe('lastStand');
    expect(captionWanted({ ...armed, foeLastStand: 'warn' }, {})).toBeNull();
    expect(captionWanted({ ...armed, siege: { inMs: 20_000, meCrumbles: true, foeCrumbles: false, crack: false } }, { lastStand: 1 })).toBe('siege');
    expect(captionWanted(siege(20_000, true, false), { siege: 1 })).toBeNull();
    // Siege running: the window has passed
    expect(captionWanted(siege(-1000, true, false), {})).toBeNull();
    // both wanted: the HUD tries them in this order (a Last Stand caption out of view does not block the Siege one)
    expect(captionsWanted({ ...armed, siege: { inMs: 20_000, meCrumbles: true, foeCrumbles: false, crack: false } }, {})).toEqual(['lastStand', 'siege']);
    expect(captionsWanted(null, {})).toEqual([]);
  });

  it('keeps its counts in storage and survives bad or blocked storage', () => {
    const mem = new Map<string, string>();
    const st = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    expect(readCaptionCounts(st)).toEqual({});
    expect(noteCaption('siege', st)).toEqual({ siege: 1 });
    expect(noteCaption('siege', st)).toEqual({ siege: 2 });
    expect(readCaptionCounts(st)).toEqual({ siege: 2 });
    mem.set(STAKES_CAPTION_STORE, '{not json');
    expect(readCaptionCounts(st)).toEqual({});
    mem.set(STAKES_CAPTION_STORE, JSON.stringify({ lastStand: 'x', siege: -2, other: 3 }));
    expect(readCaptionCounts(st)).toEqual({});
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readCaptionCounts(blocked)).toEqual({});
    expect(noteCaption('lastStand', blocked)).toEqual({ lastStand: 1 });
    expect(readCaptionCounts(null)).toEqual({});
  });
});
