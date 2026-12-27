/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10 G5): the Samurai Age's exploit proxies, read from
 * the content's fields on the `--shogun` content, their gates, and the live runs they leave alone.
 */
import { describe, expect, it } from 'vitest';
import type { Loadout } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { CONTROLS, exploitDefaults, baitInfoCheck, baitRowValue, heldControlCheck, proxyChecks, SHOGUN_FORMATS, withControls } from '../exploits';
import { agesOf, baselinePlan, formatAges } from '../lib/plans';
import { proportion } from '../lib/stats';
import { EXPLOIT_PROXIES, inMonoGroup, SHOGUN_PROXIES, STRATEGIES } from '../proxies';
import { gateOf } from '../signatures/report';
import { isDraw } from '../signatures/roles';
import { contentVariant, isVariantId } from '../signatures/variants';
import { baitCheck, bpPctText } from '../signatures/firstCut';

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

  it('changes no age but the Samurai Age, over every age of the content (push 19 FIX 1)', () => {
    const ages = agesOf(sh);
    // every age a measured format plays is covered
    for (const f of [...SHOGUN_FORMATS, 'standard' as const]) expect(ages).toEqual(expect.arrayContaining(formatAges(sh, f)));
    expect(ages).toEqual(expect.arrayContaining(['stone', 'bronze', 'medieval', 'shogun', 'gunpowder', 'industrial']));
    const base = baselinePlan(sh);
    for (const id of SHOGUN_PROXIES) {
      const plan = STRATEGIES[id].plan(sh);
      for (const age of ages) {
        // mono_draw's plan is the baseline's in the Samurai Age too (it already fields the samurai); the mono rule does the rest
        if ((age as string) === 'shogun') {
          if (id !== 'mono_draw') expect(plan[age as never], `${id} ${age}`).not.toEqual(base[age as never]);
        } else expect(plan[age as never], `${id} ${age}`).toEqual(base[age as never]);
      }
    }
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

describe('the bait check in an exploits --shogun run (push 19 nit 2)', () => {
  it('reports it as an info row beside the G5 rows, and only on a --shogun run', () => {
    // the default 12 seeds, where a printed share has a remainder digit, so a row rebuilt with a rounded print goes red
    // (push 28 nit 1; at 2 seeds every share rounds and truncates alike)
    const row = baitInfoCheck(sh, ['draw_hold']);
    expect(row?.id).toBe('info.shogun.bait');
    expect(row?.verdict).toBe('info');
    expect(row?.value).not.toContain('inert');
    // cut_bait's own reading: its verdict and the bait arm's score, truncated (push 26 FIX 1)
    const b = baitCheck(sh);
    expect(['pass', 'fail']).toContain(b?.cutBaitVerdict);
    expect(row?.value).toContain(`cut_bait ${b?.cutBaitVerdict}: the charger's side scores ${bpPctText(b?.cutBaitBp ?? -1)}% in the bait arm`);
    // the row is baitRowValue's text, not a copy of it (push 27 nit 1)
    expect(b).not.toBeNull();
    if (b) expect(row?.value).toBe(baitRowValue(b));
    // the guard can tell: at least one printed share rounds differently from its truncation
    if (b) expect([b.gainOnBp, b.gainOffBp, b.pointsBp, b.cutBaitBp].some((v) => Math.abs(v) % 10 >= 5)).toBe(true);
    expect(baitInfoCheck(sh, ['flag_ball'], 2)).toBeNull();
    expect(baitInfoCheck(liveContent, ['draw_hold'], 2)).toBeNull();
  });

  it('prints cut_bait\'s own verdict and score beside the gain\'s, truncated', () => {
    const arm = (scoreBp: number, cuts: number) => ({ scoreBp, cuts });
    // A synthetic pair the code cannot produce (cut_bait passes at 5,999 bp, under its 6,000 bar): it only shows that
    // the row prints the two verdicts it is given, each from its own field (push 27 nit 4).
    const b = { verdict: 'fail' as const, gainOnBp: 1000, gainOffBp: 1000, pointsBp: 0, on: { bait: arm(5999, 8), plain: arm(5000, 4) }, cutBaitVerdict: 'pass' as const, cutBaitBp: 5999 };
    expect(baitRowValue(b)).toBe("fail: gain +10.0 with the cut, +10.0 without (+0.0 points; cuts 12); cut_bait pass: the charger's side scores 59.9% in the bait arm");
  });

  it('truncates the gain\'s points, so a gain just under 15 points never prints as 15 (push 27 nit 3)', () => {
    const arm = (scoreBp: number, cuts: number) => ({ scoreBp, cuts });
    const row = (pointsBp: number): string =>
      baitRowValue({ verdict: 'fail', gainOnBp: 1499 + pointsBp, gainOffBp: 1499, pointsBp, on: { bait: arm(6000, 1), plain: arm(5000, 1) }, cutBaitVerdict: 'pass', cutBaitBp: 6000 });
    expect(row(1499)).toContain('(+14.9 points;');
    expect(row(1496)).toContain('(+14.9 points;');
    expect(row(1500)).toContain('(+15.0 points;');
    expect(row(-5)).toContain('(+0.0 points;');
    expect(row(-150)).toContain('(-1.5 points;');
    expect(row(1499)).toContain('gain +29.9 with the cut, +14.9 without');
  });
});
