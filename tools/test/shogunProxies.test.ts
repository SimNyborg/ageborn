/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10 G5): the Samurai Age's exploit proxies, read from
 * the content's fields on the `--shogun` content, their gates, and the live runs they leave alone.
 */
import { describe, expect, it } from 'vitest';
import type { Loadout } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { aiCastsInfo, CONTROLS, exploitDefaults, baitInfoCheck, baitRowValue, heldControlCheck, proxyChecks, SHOGUN_FORMATS, withControls } from '../exploits';
import { agesOf, baselinePlan, formatAges } from '../lib/plans';
import { proportion } from '../lib/stats';
import { EXPLOIT_PROXIES, inMonoGroup, SHOGUN_PROXIES, STRATEGIES } from '../proxies';
import { gateOf } from '../signatures/report';
import { isDraw } from '../signatures/roles';
import { contentVariant, isVariantId } from '../signatures/variants';
import { baitWindow, baitCheck, bpPctText } from '../signatures/firstCut';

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
    const row = baitInfoCheck(sh, ['draw_hold'], 20);
    expect(row?.id).toBe('info.shogun.bait');
    expect(row?.verdict).toBe('info');
    expect(row?.value).not.toContain('inert');
    // cut_bait's tell and the gain bar, as ruled on push 34: the row is baitRowValue's text, not a copy of it
    const b = baitCheck(sh, 20);
    expect(b).not.toBeNull();
    if (b) {
      expect(['pass', 'fail']).toContain(b.verdict);
      // the gain bar is judged (ruling 1 on push 42): above 0 and above the gain without the cut
      expect(b.gainVerdict).toBe(b.gainMet ? 'pass' : 'fail');
      expect(row?.value).toBe(baitRowValue(b, baitWindow(sh)));
      expect(row?.value).toContain('bait window: the bait arm passes up to 700 lu behind (50 lu steps, 5 seeds)');
      expect(row?.value).toContain(`cut_bait ${b.verdict}: the charge swing lands unspoiled in ${bpPctText(b.baitUnspoiledBp)}%`);
    }
    expect(baitInfoCheck(sh, ['flag_ball'], 2)).toBeNull();
    expect(baitInfoCheck(liveContent, ['draw_hold'], 2)).toBeNull();
  }, 120_000);

  it('prints cut_bait\'s tell, then the gain verdict with its CIs and the idle count, truncated', () => {
    const arm = (idle: number) => ({ scoreBp: 0, cuts: 4, chargeRuns: 20, unspoiledRuns: 0, spoiledRuns: 0, idle, idleAlt: idle - 1, scores: [] });
    const ci = (meanBp: number, loBp: number, hiBp: number) => ({ meanBp, loBp, hiBp });
    const b = {
      verdict: 'pass' as const,
      baitUnspoiledBp: 9999,
      plainSpoiledBp: 9500,
      gainOnBp: 1499,
      gainOffBp: -5,
      gainOnCi: ci(1499, 1005, 1994),
      gainDiffCi: ci(1504, -150, 3158),
      gainMet: true,
      gainVerdict: 'pass' as const,
      on: { bait: arm(1), plain: arm(2) },
      off: { bait: arm(3), plain: arm(4) },
    };
    expect(baitRowValue(b)).toBe(
      'cut_bait pass: the charge swing lands unspoiled in 99.9% of bait-arm runs and is spoiled in 95.0% of plain-arm runs (cuts 8); gain pass: +14.9 with the cut [+10.0, +19.9], +0.0 without, difference +15.0 [-1.5, +31.5], over 0 distinct bait-arm scores in 0 seeds; idle in contact ≥ 2 s (another troop in reach/nothing in reach): bait 0/1, plain 1/1 with the cut; bait 2/1, plain 3/1 without',
    );
    expect(baitRowValue({ ...b, gainMet: false, gainVerdict: 'fail' })).toContain('gain fail: ');
    // the distinct scores and the bait window (ruling 3 on push 36's review)
    const scored = { ...b, on: { ...b.on, bait: { ...b.on.bait, scores: [10, 10, 20, 30] } } };
    expect(baitRowValue(scored, 650)).toContain('over 3 distinct bait-arm scores in 4 seeds;');
    expect(baitRowValue(scored, 650).endsWith('; bait window: the bait arm passes up to 650 lu behind (50 lu steps, 5 seeds)')).toBe(true);
  });
});

describe('the AI casts info row (finding 2 on push 34)', () => {
  const res = (subject: 0 | 1, botCasts: string[]) => {
    const sides = [{ power: { casts: [] as unknown[] } }, { power: { casts: [] as unknown[] } }];
    sides[1 - subject]!.power.casts = botCasts.map((id) => [id, 0, 0]);
    sides[subject]!.power.casts = [['reed_beds', 0, 0]];
    return { subject, summary: { sides } } as never;
  };

  it('counts the bot side\'s casts of the First Cut age\'s powers, never the proxy\'s', () => {
    const row = aiCastsInfo(sh, 'w1.shogun', [res(0, ['reed_beds', 'flooded_paddies']), res(1, ['flooded_paddies', 'powder_pots'])]);
    expect(row?.id).toBe('info.power.ai_casts.w1.shogun');
    expect(row?.value).toContain('reed_beds 1');
    expect(row?.value).toContain('flooded_paddies 2');
    expect(row?.value).toContain('in 2 matches');
    expect(aiCastsInfo(sh, 'w1.shogun', [])).toBeNull();
    expect(aiCastsInfo(liveContent, 'w1.medieval', [res(0, ['reed_beds'])])).toBeNull();
  });
});
