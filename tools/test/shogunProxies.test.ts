/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10 G5): the Samurai Age's exploit proxies, read from
 * the content's fields on the `--shogun` content, their gates, and the live runs they leave alone.
 */
import { describe, expect, it } from 'vitest';
import type { Loadout } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { CONTROLS, exploitDefaults, heldControlCheck, proxyChecks, SHOGUN_FORMATS, withControls } from '../exploits';
import { baselinePlan, formatAges } from '../lib/plans';
import { proportion } from '../lib/stats';
import { EXPLOIT_PROXIES, inMonoGroup, SHOGUN_PROXIES, STRATEGIES } from '../proxies';
import { gateOf } from '../signatures/report';
import { isDraw } from '../signatures/roles';
import { contentVariant, isVariantId } from '../signatures/variants';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });
const units = (id: (typeof SHOGUN_PROXIES)[number] | 'flag_ball', age: string, c = sh): (string | null)[] => (STRATEGIES[id].plan(c)[age as never] as Loadout).units;

describe("the Samurai Age's proxies (4.10 G5)", () => {
  it('reads the First Cut from its field', () => {
    expect(Object.values(sh.units).filter(isDraw).map((u) => u.id)).toEqual(['foot_samurai']);
    expect(Object.values(liveContent.units).some(isDraw)).toBe(false);
    expect(inMonoGroup(sh.units['foot_samurai']!, 'draw')).toBe(true);
    expect(inMonoGroup(sh.units['whistle_archer']!, 'draw')).toBe(false);
  });

  it('fields ready samurai behind bamboo with the Teppo Gunner behind them (draw_hold)', () => {
    const l = units('draw_hold', 'shogun');
    expect(l[0]).toBe('taketaba_bearer');
    expect(l).toContain('foot_samurai');
    expect(l).toContain('teppo_gunner');
    expect(STRATEGIES.draw_hold.stance).toBe('flagBall');
    expect(STRATEGIES.draw_hold.holdP).toBe(800);
  });

  it('holds markers, Long range and siege range at the flag (spot_ball)', () => {
    const l = units('spot_ball', 'shogun');
    expect(l).toEqual(expect.arrayContaining(['whistle_archer', 'far_shot', 'province_breaker']));
    expect(STRATEGIES.spot_ball.stance).toBe('flagBall');
  });

  it('keeps the baseline in ages without the cards', () => {
    expect(units('draw_hold', 'medieval')).toEqual((baselinePlan(sh).medieval as Loadout).units);
    expect(units('mono_draw', 'gunpowder')).toEqual((baselinePlan(sh).gunpowder as Loadout).units);
  });

  it('joins only a --shogun run, with the Short Wars that hold the age', () => {
    expect(exploitDefaults('smoke', 2, false).proxies).not.toEqual(expect.arrayContaining([...SHOGUN_PROXIES]));
    expect(exploitDefaults('smoke', 2, false).formats).toEqual(['short', 'short.medieval', 'standard']);
    const d = exploitDefaults('smoke', 2, true);
    expect(d.proxies.slice(-SHOGUN_PROXIES.length)).toEqual([...SHOGUN_PROXIES]);
    expect(d.proxies.slice(0, EXPLOIT_PROXIES.length)).toEqual([...EXPLOIT_PROXIES]);
    expect(d.formats).toEqual(['short', 'short.medieval', 'short.bronze', 'standard']);
    for (const f of SHOGUN_FORMATS) expect(formatAges(sh, f)).toContain('shogun');
  });

  it('brings its controls along', () => {
    expect(withControls(['draw_hold', 'spot_ball'])).toEqual(['draw_hold', 'spot_ball', 'flag_ball', 'longrange_ball']);
    expect(CONTROLS).toEqual(expect.arrayContaining([['draw_hold', 'flag_ball'], ['spot_ball', 'longrange_ball']]));
  });

  it('gates them: mono_draw ≤ 35%, the held balls ≤ 45% with no floor and within + 2 of their controls', () => {
    const p = { proxy: 'draw_hold' as const, title: 'Draw hold', format: 'short.bronze' as const, matches: 1000, winRate: proportion(400, 1000), bellPct: 10, futureMedianSec: Number.NaN, futureReached: 0, futureReachedPct: 0, botFutureMedianSec: Number.NaN, medianLengthSec: 0, rejectedPerMatch: 0, stancePerMatch: 0 };
    type P = Parameters<typeof proxyChecks>[0];
    const verdict = (proxy: string, w: number): string | undefined => proxyChecks({ ...p, proxy, winRate: proportion(w, 1000) } as P).find((c) => c.id === `exploit.${proxy}.short.bronze.winRate`)?.verdict;
    expect(verdict('draw_hold', 400)).toBe('pass');
    expect(verdict('draw_hold', 600)).toBe('fail');
    expect(verdict('draw_hold', 20)).toBe('pass'); // no floor
    expect(verdict('spot_ball', 600)).toBe('fail');
    expect(verdict('mono_draw', 300)).toBe('pass');
    expect(verdict('mono_draw', 450)).toBe('fail');
    const ctl = { ...p, proxy: 'flag_ball', title: 'Flag ball', winRate: proportion(300, 1000) } as P;
    const vs = (w: number) => heldControlCheck({ ...p, winRate: proportion(w, 1000) } as P, ctl, 2, 'short.bronze', 'item 15 4.10 G5');
    expect(vs(330).verdict).toBe('fail');
    expect(vs(310).verdict).toBe('pass');
    expect(vs(310).target).toContain('item 15 4.10 G5');
  });

  it('puts their rows into G5 of the gate table', () => {
    for (const id of SHOGUN_PROXIES) expect(gateOf('exploits', `exploit.${id}.short.bronze.winRate`, new Set(), 2, null)?.gate).toBe('G5');
  });

  it("switches the First Cut off for every card or one card (`draw.off`, 4.10's control arm)", () => {
    expect(isVariantId('draw.off')).toBe(true);
    expect(isVariantId('draw.off.foot_samurai')).toBe(true);
    const off = contentVariant(sh, 'draw.off');
    expect(Object.values(off.units).some(isDraw)).toBe(false);
    expect(off.hash).toBe(`${sh.hash}~draw.off`);
    // nothing else on the samurai moves
    const { abilities: a, ...rest } = off.units['foot_samurai']!;
    const { abilities: b, ...was } = sh.units['foot_samurai']!;
    expect(rest).toEqual(was);
    expect(a).toEqual(b.filter((x) => x.kind !== 'draw'));
  });

  it('leaves flag_ball as it was', () => {
    expect(units('flag_ball', 'shogun')).toEqual((baselinePlan(sh)['shogun' as never] as Loadout).units);
  });
});
