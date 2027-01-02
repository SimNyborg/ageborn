/**
 * GATES-2 (docs/signatures/PLAN-2.md 6.7): the drop-2 tools on a drop-2-shaped test content (`drop2Fixture.ts`) until
 * CONTENT-2's overlay lands, and the guarantee that drop 1's runs measure what they did.
 */
import { describe, expect, it } from 'vitest';
import type { CardId, FormatId, Loadout, UnitDef } from '../../src/contracts';
import { contentFor as contentOfDrop } from '../../src/content/drops';

/** The game before the signature drops (drop 0: the live game until drop 1 ships, then measurable by name). */
const liveContent = contentOfDrop({ signatures: 0 });
import { contentFor } from '../../src/content/drops';
import { balanceDefaults, balanceJobs, todaySelfTest } from '../balance';
import { DROP_FORMATS, exploitDefaults, heldControlCheck, proxyChecks, withControls } from '../exploits';
import { mergePatch } from '../lib/patch';
import { baselinePlan, cardTest } from '../lib/plans';
import { dropOfContent, referenceContent, referenceDrop } from '../lib/signatures';
import { proportion } from '../lib/stats';
import { SIGNATURE_PROXIES, signatureProxies, STRATEGIES, inMonoGroup } from '../proxies';
import { baselineProbes, changedCards } from '../signatures/cards';
import { breakerScenario, memberOf, runBreakers } from '../signatures/formations';
import { answersFor, burnRow, kindAges, runKinds, spottingRow } from '../signatures/kinds';
import { G1_PROBES, g1Probes, gateOf } from '../signatures/report';
import { canSpot, isBackstep, isBurn, isFocus, isLine, isMarker, isOverrun, isRampage, isTunneler } from '../signatures/roles';
import { DROP2_SCENARIOS, drop2Kind, GATE_GUARD, RAID_KEPT_MAX, runScenario, scenarioKind, TUNNEL_STACK, tunnelOpen } from '../signatures/scenarios';
import { g3Rows } from '../signatures/static';
import { contentVariant, isVariantId, kindOff } from '../signatures/variants';
import { drop2Fixture } from './drop2Fixture';

const d1 = contentFor({ signatures: 1 });
const d2 = drop2Fixture();
const unit = (id: string): UnitDef => d2.units[id] as UnitDef;

describe('the reference content (drop n − 1)', () => {
  it('is drop 0 (the game before the drops) for drop 1 and drop 1 for drop 2', () => {
    expect(referenceDrop(1)).toBe(0);
    expect(referenceDrop(2)).toBe(1);
    expect(referenceContent(1)).toBe(liveContent);
  });
  it('names the drop of a content by its hash', () => {
    expect(dropOfContent(liveContent)).toBe(0);
    expect(dropOfContent(d1)).toBe(1);
    expect(dropOfContent(contentVariant(d1, 'links.off'))).toBe(1);
    expect(dropOfContent(d2)).toBe(1); // the fixture keeps drop 1's hash before its suffix
  });
  it('keeps the `live` variant of drop 1 the live content', () => {
    const v = contentVariant(d1, 'live');
    expect(v.units).toBe(liveContent.units);
    expect(v.hash).toBe(`${d1.hash}~live`);
  });
});

describe("drop 2's roles and kind-off variants", () => {
  it('reads every kind from its field', () => {
    expect(isFocus(unit('steam_driller'))).toBe(true);
    expect(isBackstep(unit('voltigeurs'))).toBe(true);
    expect(isTunneler(unit('sapper'))).toBe(true);
    expect(isOverrun(unit('mammoth_matriarch'))).toBe(true);
    expect(isRampage(unit('hydra'))).toBe(true);
    expect(isBurn(unit('lindworm'))).toBe(true);
    expect(isMarker(unit('flare_spotter'))).toBe(true);
    expect(canSpot(unit('trench_mortar'))).toBe(true);
    expect(isLine(unit('fusilier')) && isLine(unit('carbineer'))).toBe(true);
    // drop 1's content carries none of them
    for (const u of Object.values(d1.units)) expect([isFocus, isBackstep, isTunneler, isOverrun, isRampage, isBurn, isLine].some((f) => f(u)), u.id).toBe(false);
  });

  it('switches each kind off, for every card or one', () => {
    for (const id of ['burn.off', 'focus.off', 'backstep.off.voltigeurs', 'tunnel.off', 'overrun.off', 'rampage.off', 'spotting.off', 'marks.off.flare_spotter']) expect(isVariantId(id), id).toBe(true);
    expect(isVariantId('spotting.off.flare_spotter')).toBe(false);
    expect(isVariantId('wobble.off')).toBe(false);
    const off = contentVariant(d2, 'focus.off');
    expect(isFocus(off.units['steam_driller'] as UnitDef)).toBe(false);
    expect(isFocus(d2.units['steam_driller'] as UnitDef)).toBe(true);
    expect(isTunneler(contentVariant(d2, 'tunnel.off.sapper').units['sapper'] as UnitDef)).toBe(false);
    expect(isBurn(contentVariant(d2, 'burn.off.lindworm').units['lindworm'] as UnitDef)).toBe(false);
    expect(isMarker(contentVariant(d2, 'marks.off.flare_spotter').units['flare_spotter'] as UnitDef)).toBe(false);
    expect(contentVariant(d2, 'spotting.off').economy.spotting).toBeUndefined();
    // a card without the kind is the same object
    const corsair = d2.units['corsair'] as UnitDef;
    expect(kindOff(corsair, 'focus')).toBe(corsair);
    expect(() => contentVariant(d2, 'focus.off.no_such_card')).toThrow();
  });
});

describe("drop 2's proxies (A18.17.17 G5)", () => {
  it('adds four proxies to drop 2 and keeps drop 1 as it was', () => {
    expect(SIGNATURE_PROXIES[1]).toHaveLength(9);
    expect(signatureProxies(1)).toEqual(SIGNATURE_PROXIES[1]);
    // item 8 section 5 (2026-12-25): the tunnel stack joins the drop-2 proxies
    expect(signatureProxies(2)).toEqual([...(SIGNATURE_PROXIES[1] ?? []), 'tunnel_rush', 'line_ball', 'focus_wall', 'tunnel_stack']);
  });

  it('builds each plan from the content fields and falls back to the baseline without them', () => {
    const tunnel = STRATEGIES.tunnel_rush.plan(d2).industrial as Loadout;
    expect(tunnel.units).toContain('sapper');
    expect(inMonoGroup(unit('sapper'), 'tunnel')).toBe(true);
    expect((STRATEGIES.line_ball.plan(d2).gunpowder as Loadout).units[1]).toBe('fusilier');
    const wall = STRATEGIES.focus_wall.plan(d2).industrial as Loadout;
    expect(wall.units[0]).toBe('iron_mantlet');
    expect(wall.units[3]).toBe('steam_driller');
    for (const id of ['tunnel_rush', 'line_ball', 'focus_wall'] as const) expect(STRATEGIES[id].plan(liveContent)).toEqual(baselinePlan(liveContent));
  });

  it("keeps drop 1's formation ball plan: no drop-1 card is a line member", () => {
    expect(Object.values(d1.units).some(isLine)).toBe(false);
    expect(STRATEGIES.formation_ball.plan(d2).gunpowder).toEqual(STRATEGIES.formation_ball.plan(d2).gunpowder);
  });

  it('plays short.medieval beside Short and Standard from drop 2 on', () => {
    expect(exploitDefaults('smoke', 1).formats).toEqual(['short', 'standard']);
    expect(exploitDefaults('smoke', 0).formats).toEqual(['short', 'standard']);
    expect(exploitDefaults('smoke', 2).formats).toEqual(['short', ...(DROP_FORMATS[2] ?? []), 'standard']);
    expect(exploitDefaults('smoke', 2).proxies).toEqual(expect.arrayContaining(['tunnel_rush', 'line_ball', 'focus_wall']));
  });

  it('gates the line ball as a held ball: ≤ 45%, no floor, and within + 5 points of formation_ball (PLAN-2 8.1 item 8)', () => {
    expect(withControls(['line_ball'])).toEqual(['line_ball', 'formation_ball']);
    const p = { proxy: 'line_ball' as const, title: 'Line ball', format: 'short.medieval' as const, matches: 100, winRate: proportion(40, 100), bellPct: 10, futureMedianSec: Number.NaN, futureReached: 0, futureReachedPct: 0, botFutureMedianSec: Number.NaN, medianLengthSec: 0, rejectedPerMatch: 0, stancePerMatch: 0 };
    const checks = proxyChecks(p as Parameters<typeof proxyChecks>[0]);
    expect(checks.find((c) => c.id === 'exploit.line_ball.short.medieval.winRate')?.verdict).toBe('pass');
    const high = proxyChecks({ ...p, winRate: proportion(60, 100) } as Parameters<typeof proxyChecks>[0]);
    expect(high.find((c) => c.id === 'exploit.line_ball.short.medieval.winRate')?.verdict).toBe('fail');
    // a weak line ball passes: no floor
    const weak = proxyChecks({ ...p, winRate: proportion(2, 100) } as Parameters<typeof proxyChecks>[0]);
    expect(weak.find((c) => c.id === 'exploit.line_ball.short.medieval.winRate')?.verdict).toBe('pass');
    const ctl = { ...p, proxy: 'formation_ball' as const, title: 'Formation ball', winRate: proportion(65, 1000) };
    const at = (w: number) => heldControlCheck({ ...p, matches: 1000, winRate: proportion(w, 1000) } as Parameters<typeof proxyChecks>[0], { ...ctl, matches: 1000 } as Parameters<typeof proxyChecks>[0], 5, 'short.medieval');
    // run 1's short.medieval: 14.8% against 6.5% + 5 fails; 11.5% passes
    expect(at(148).verdict).toBe('fail');
    expect(at(115).verdict).toBe('pass');
    expect(at(148).id).toBe('exploit.line_ball.short.medieval.vsControl');
    const tunnel = proxyChecks({ ...p, proxy: 'tunnel_rush', winRate: proportion(30, 100) } as Parameters<typeof proxyChecks>[0]);
    expect(tunnel.find((c) => c.id === 'exploit.tunnel_rush.short.medieval.winRate')?.verdict).toBe('fail');
  });

  it('puts the drop-2 proxies into G5 of the gate table', () => {
    expect(gateOf('exploits', 'exploit.tunnel_rush.short.winRate', new Set(), 2, null)?.gate).toBe('G5');
    expect(gateOf('exploits', 'exploit.tunnel_rush.short.winRate', new Set(), 1, null)?.gate).toBe('G7');
    expect(gateOf('kinds', 'kind.focus.steam_driller.coal_miners', new Set(), 2, null)?.gate).toBe('G2');
  });
});

describe("drop 2's G2 scenarios", () => {
  it('picks a drop-2 scenario only for drop-2 kinds', () => {
    expect(drop2Kind(unit('sapper'), unit('steam_tractor'))).toBe('tunnel');
    expect(drop2Kind(unit('steam_driller'), unit('coal_miners'))).toBe('focus');
    expect(drop2Kind(unit('steam_driller'), unit('clockwork_tinker'))).toBe('focus');
    expect(drop2Kind(unit('voltigeurs'), unit('hussar'))).toBe('backstep');
    expect(drop2Kind(unit('voltigeurs'), unit('corsair'))).toBe('backstep');
    expect(drop2Kind(unit('voltigeurs'), unit('dragoon'))).toBeNull();
    expect(drop2Kind(unit('mammoth_matriarch'), unit('spear_hunter'))).toBe('overrun');
    expect(drop2Kind(unit('fusilier'), unit('coehorn_crew'))).toBe('line');
    expect(scenarioKind(unit('cuirassier'), unit('fusilier'))).toBe('square');
    // every drop-1 pair keeps its drop-1 scenario
    for (const u of Object.values(d1.units)) for (const c of u.signature?.counters ?? []) expect(drop2Kind(u, d1.units[c] as UnitDef), `${u.id} vs ${c}`).toBeNull();
  });

  it.each(DROP2_SCENARIOS.map((k) => [k]))('plays the %s scenario end to end', (kind) => {
    const pair: Record<string, [CardId, CardId]> = {
      focus: ['steam_driller', 'coal_miners'],
      backstep: ['voltigeurs', 'hussar'],
      tunnel: ['sapper', 'coal_miners'],
      overrun: ['mammoth_matriarch', 'woolly_rhino'],
      line: ['fusilier', 'coehorn_crew'],
    };
    const [threat, counter] = pair[kind] as [CardId, CardId];
    const r = runScenario(d2, kind, threat, counter, 1);
    expect(r.kind).toBe(kind);
    expect(r.seeds).toBe(1);
    expect(typeof r.fired).toBe('boolean');
    expect(r.note.length).toBeGreaterThan(0);
    if (kind === 'tunnel') expect(r.note).toMatch(/gate turrets alone \(gatling_gun, mortar_pit\)/);
  });

  it('lists the answers A18.17.17 names for each drop-2 card, by field', () => {
    const names = (id: string) => answersFor(d2, unit(id)).map((a) => `${a.family}:${a.what}:${a.answer.id}`);
    expect(names('steam_driller')).toEqual(['focus:chaff:coal_miners', 'focus:a summoner:clockwork_tinker']);
    expect(names('voltigeurs')).toEqual(['backstep:fast melee:corsair', 'backstep:a leaper:hussar']);
    expect(names('sapper')).toEqual(['tunnel:a gate defender (Infantry):riveter', 'tunnel:a gate defender (Heavy):steam_golem']);
    expect(names('mammoth_matriarch')).toEqual(['overrun:braced:spear_hunter', 'overrun:large:tuskback']);
    expect(names('fusilier')).toEqual(['firingLine:artillery:bronze_cannon', 'firingLine:a lob:grenadier', 'square:a charger:cuirassier', 'square:a leaper:hussar']);
    expect(kindAges(d2)).toEqual(['stone', 'medieval', 'gunpowder', 'industrial']);
    expect(kindAges(d1)).toEqual([]);
  });

  it('plays the Spotting and Burn checks', () => {
    const sp = spottingRow(d2, 'industrial', 1);
    expect(sp?.threat).toBe('trench_mortar');
    expect(sp?.answer).toBe('flare_spotter');
    expect(spottingRow(d1, 'industrial', 1)).toBeNull(); // no economy.spotting
    const burn = burnRow(d2, unit('lindworm'), 1);
    expect(burn?.answer).toBe('friar');
    expect(burn?.note).toMatch(/Burn ticks/);
  });

  it('writes a kinds report whose rows are G2 checks', () => {
    const r = runKinds({ ages: ['industrial'], seeds: 1 }, d2);
    expect(r.data.rows.map((x) => x.family)).toEqual(expect.arrayContaining(['focus', 'tunnel', 'firingLine', 'square', 'spotting']));
    // every row a G2 check, beside the info rows reported with it (Spotting's own share)
    expect(r.checks.every((c) => c.id.startsWith('kind.') || (c.id.startsWith('info.kind.') && c.verdict === 'info'))).toBe(true);
    expect(runKinds({ ages: null, seeds: 1 }, d1).data.rows).toEqual([]);
  });
});

describe("G6's Firing Line and Square rows", () => {
  it('makes the line cards members of both and gives each a breaker scenario', () => {
    expect(memberOf(d2, unit('fusilier'), 'firingLine')).toBe(true);
    expect(memberOf(d2, unit('fusilier'), 'square')).toBe(true);
    expect(memberOf(d2, unit('blunderbuss'), 'firingLine')).toBe(false);
    const fl = breakerScenario(d2, 'firingLine', 'gunpowder');
    expect(fl?.formation).toEqual([{ card: 'fusilier', count: 3, p: 450 }]);
    expect(fl?.breakers.map((b) => b.what)).toEqual(['artillery', 'a lob', 'a charger in the open', 'a leaper']);
    const sq = breakerScenario(d2, 'square', 'industrial');
    expect(sq?.oppEscort[0]).toMatchObject({ card: 'steam_golem', charged: true });
    expect(breakerScenario(d1, 'square', 'gunpowder')).toBeNull();
    const rs = runBreakers(d2, { ...(sq as NonNullable<typeof sq>), breakers: (sq as NonNullable<typeof sq>).breakers.slice(0, 1) }, 1);
    expect(rs).toHaveLength(2);
    expect(rs[0]?.what).toBe('neutral');
  });
});

describe("G1's baseline probes", () => {
  it('picks an unchanged card of the same group for each changed baseline card', () => {
    const changed = changedCards(d1, d2);
    expect(changed.map((c) => c.card)).toEqual(expect.arrayContaining(['fusilier', 'carbineer', 'cuirassier', 'steam_golem', 'steam_driller', 'mammoth_matriarch', 'lindworm', 'hydra']));
    const probes = baselineProbes(d2, baselinePlan(d2), changed, ['gunpowder', 'industrial']);
    const by = Object.fromEntries(probes.map((p) => [p.baseline, p.probe]));
    expect(by['fusilier']).toBe('blunderbuss');
    expect(by['carbineer']).toBe('bomb_bowler');
    expect(by['cuirassier']).toBe('dragoon');
    expect(by['steam_golem']).toBeNull(); // the Steam Tractor changed too: no unchanged Heavy in Industrial
    for (const p of probes) if (p.probe) expect(changed.some((c) => c.card === p.probe)).toBe(false);
    // G1P reads the lead's hand list for drops 1 and 2 (PLAN-2 8.1 item 3); a drop without one gets the tool's picks
    expect(g1Probes(2, probes)).toBe(G1_PROBES[2]);
    expect(g1Probes(1, probes)).toBe(G1_PROBES[1]);
    expect(g1Probes(3, probes).map((p) => p.probe)).toContain('blunderbuss');
    expect(g1Probes(3, probes).some((p) => p.baseline === 'steam_golem')).toBe(false);
  });
});

describe('the line variant keeps the content\'s own Firing Line and Square (PLAN-2 8.1 item 6)', () => {
  it('passes a patched Square to the G2 Square scenario and keeps the starting values for drop 1', async () => {
    const real2 = contentFor({ signatures: 2 });
    const own = real2.economy.formation?.links?.square;
    expect(own).toBeDefined();
    const patched = mergePatch(real2, { economy: { formation: { links: { square: { fireRateBp: 9000, vsChargeBp: 10000 } } } } });
    const sq = contentVariant(patched, 'line.fusilier').economy.formation?.links?.square;
    expect(sq?.fireRateBp).toBe(9000);
    expect(sq?.vsChargeBp).toBe(10000);
    expect(sq?.triggerLu).toBe(own?.triggerLu);
    expect(contentVariant(patched, 'line.fusilier').economy.formation?.links?.firingLine).toEqual(patched.economy.formation?.links?.firingLine);
    // drop 1 has neither: the A18.17.5 starting values switch them on
    const { LINE_LINKS } = await import('../signatures/variants');
    expect(contentVariant(d1, 'line.footman').economy.formation?.links?.square).toEqual(LINE_LINKS.square);
  });
});

describe('the unjudged G2 rows get rules (PLAN-2 8.1 item 11)', () => {
  const real2 = contentFor({ signatures: 2 });

  it("judges Overrun's answers by what Overrun takes from them, tramples or none", () => {
    for (const answer of ['spear_hunter', 'tuskback']) {
      const sc = runScenario(real2, 'overrun', 'mammoth_matriarch', answer, 1);
      expect(sc.pass, answer).not.toBeNull();
      expect(sc.target).toMatch(/Overrun takes ≤ 2 points/);
      expect(sc.offValue).toBeDefined();
      // the rule itself: at most 2 points taken
      expect(sc.pass).toBe((sc.offValue ?? 0) - sc.value <= 200);
    }
  });

  it('judges Focus against a summoner by what Focus adds against the summons, and keeps the chaff row', () => {
    const r = runKinds({ ages: ['industrial'], seeds: 1 }, real2);
    const summoner = r.data.rows.find((x) => x.family === 'focus' && x.what === 'a summoner');
    expect(summoner?.pass).not.toBeNull();
    expect(summoner?.target).toMatch(/Focus adds ≤ 2 points against the summons/);
    const chaff = r.data.rows.find((x) => x.family === 'focus' && x.what === 'chaff');
    expect(chaff?.target).toMatch(/counter scores ≥ 60/);
  });

  it('lists the hand-picked probes for drop 2: two today\'s cards, the Carbineer on itself, the Bomb Bowler as information (PLAN-2 8.1 item 3)', () => {
    expect(g1Probes(2, [])).toEqual([
      { baseline: 'fusilier', probe: 'blunderbuss' },
      { baseline: 'riveter', probe: 'coal_miners' },
      { baseline: 'carbineer', probe: 'carbineer', self: true },
      { baseline: 'carbineer', probe: 'bomb_bowler', info: true },
      { baseline: 'cuirassier', probe: 'dragoon', today: true },
      { baseline: 'steam_golem', probe: 'steam_tractor', today: true },
    ]);
    expect(G1_PROBES[1]).toHaveLength(5);
  });
});

describe("G1's self probe: a baseline card as today's card in its own slot (the lead's ruling of 2026-12-25)", () => {
  const real2 = contentFor({ signatures: 2 });
  const ref = referenceContent(2);

  it("adds today's card as a twin: the reference content's rules under its own id, the drop's counter rows", () => {
    expect(isVariantId('today.carbineer')).toBe(true);
    const v = contentVariant(real2, 'today.carbineer');
    expect(v.units['carbineer_today']).toEqual({ ...ref.units['carbineer'], id: 'carbineer_today' });
    // the drop's own card is untouched, so the opponent's baseline plays the drop's Carbineer
    expect(v.units['carbineer']).toBe(real2.units['carbineer']);
    expect(v.units['carbineer']).not.toEqual({ ...ref.units['carbineer'] });
    expect(v.counters['carbineer_today']).toEqual(real2.counters['carbineer']);
    const rows = Object.entries(real2.counters).filter(([, row]) => row['carbineer'] !== undefined);
    expect(rows.length).toBeGreaterThan(0);
    for (const [a, row] of rows) expect(v.counters[a]?.['carbineer_today']).toBe(row['carbineer']);
    expect(() => contentVariant(real2, 'today.no_such_card')).toThrow(/not a unit/);
  });

  it("plays the baseline with the twin in the card's slot against the drop's baseline, every job on the twin's variant, no live row", () => {
    const t = todaySelfTest(real2, cardTest(real2, 'carbineer'));
    const base = baselinePlan(real2);
    expect(t.inBaseline).toBe(false);
    expect(t.replaces).toBe('carbineer');
    expect(t.plan['industrial']?.units).toEqual(base['industrial']?.units.map((c) => (c === 'carbineer' ? 'carbineer_today' : c)));
    expect(t.plan['industrial']?.units).not.toContain('carbineer');
    const o = { ...balanceDefaults('smoke'), pairsPerCard: 2, mirror: false, cardFormat: 'w1.industrial' as FormatId, workers: 0, liveRows: true, todaySelf: true };
    const jobs = balanceJobs(real2, o, [t]);
    expect(jobs).toHaveLength(4);
    expect(jobs.every((j) => j.tag === 'card.carbineer' && j.variant === 'today.carbineer')).toBe(true);
    // the twin sits in the subject's plan only
    for (const j of jobs) {
      const subject = j.plans[j.subject as 0 | 1];
      const other = j.plans[1 - (j.subject as number)];
      expect(subject?.['industrial']?.units).toContain('carbineer_today');
      expect(other?.['industrial']?.units).toContain('carbineer');
    }
    // a card outside the baseline is no self probe
    expect(() => todaySelfTest(real2, cardTest(real2, 'bomb_bowler'))).toThrow(/not a baseline unit card/);
  });
});

describe('the G2 line scenarios play equal gold (PLAN-2 8.1 item 12)', () => {
  it('match the sides within a few percent, with at least three line troops', async () => {
    const { lineCounts } = await import('../signatures/scenarios');
    const c = lineCounts(75, 100);
    expect(c.line).toBeGreaterThanOrEqual(3);
    expect(Math.abs(c.gold[0] - c.gold[1]) / Math.max(...c.gold)).toBeLessThanOrEqual(0.05);
    expect(lineCounts(100, 100)).toEqual({ line: 3, other: 3, gold: [300, 300] });
  });
});

describe("the G2 Spotting row is judged on the marker's value (PLAN-2 8.1 item 9, 2026-12-25)", () => {
  it('passes when the marker adds at least 2 points and only reports the Spotting shots', async () => {
    const { SPOT_MARKER_MIN_POINTS } = await import('../signatures/kinds');
    expect(SPOT_MARKER_MIN_POINTS).toBe(2);
    const row = spottingRow(contentFor({ signatures: 2 }), 'industrial', 2);
    expect(row?.target).toMatch(/the marker adds ≥ 2 points/);
    expect(row?.pass).not.toBeNull();
    expect(row?.shown).toMatch(/Spotting shots \(reported\)/);
    const gain = Number(/the marker ([+-]\d+\.\d) points/.exec(row?.shown ?? '')?.[1]);
    expect(row?.pass).toBe(gain >= 2);
    // Spotting's own share is reported beside it, not gated
    expect(row?.infos?.[0]?.key).toBe('share');
    expect(row?.infos?.[0]?.value).toMatch(/^[+-]\d+\.\d points \(\d+ Spotting shots\)$/);
    const r = runKinds({ ages: ['industrial'], seeds: 1 }, contentFor({ signatures: 2 }));
    const info = r.checks.find((c) => c.id === 'info.kind.spotting.trench_mortar.flare_spotter.share');
    expect(info?.verdict).toBe('info');
    expect(gateOf('kinds', info?.id ?? '', new Set(), 2, null)?.gate).toBe('G2');
  });
});

describe("the raider hold-back (F2: measured beside the drop in cloud round 2, the content since round 3)", () => {
  const real2 = contentFor({ signatures: 2 });
  const ref = referenceContent(2);
  const id = 'holdback.powder_monkey+dispatch_rider';
  const cards = ['powder_monkey', 'dispatch_rider'] as const;
  const raids = (u: UnitDef | undefined): boolean => u?.abilities.some((a) => a.kind === 'raider') === true;
  // drop 2 as round 2 measured it: both late raiders with their raid (today's abilities plus the raid)
  const raided = mergePatch(real2, {
    units: Object.fromEntries(cards.map((c) => [c, { abilities: [{ kind: 'raider' }, ...(real2.units[c]?.abilities ?? [])] }])),
  } as never);

  it('is what the content builds: drop 2 holds both back since round 3, today\'s rules under the Raider chip', () => {
    for (const card of cards) {
      const now = real2.units[card] as UnitDef;
      expect(raids(now)).toBe(false);
      expect(now.signature?.family).toBe('raider');
      // today's card; the Raider chip and the weak list (compiled from the drop's matrix) are the drop's
      expect(now).toEqual({ ...ref.units[card], signature: now.signature, weakVs: now.weakVs });
    }
    // on the content as built the variant changes nothing
    const v = contentVariant(real2, id);
    for (const card of cards) expect(v.units[card]).toEqual(real2.units[card]);
  });

  it('holds back a raid-carrying raider the way the content does, and nothing else', () => {
    expect(isVariantId(id)).toBe(true);
    expect(isVariantId('holdback.powder_monkey')).toBe(true);
    expect(isVariantId('holdback.')).toBe(false);
    const v = contentVariant(raided, id);
    for (const card of cards) {
      expect(raids(raided.units[card])).toBe(true);
      const held = v.units[card] as UnitDef;
      expect(held).toEqual({ ...ref.units[card], signature: raided.units[card]?.signature, weakVs: raided.units[card]?.weakVs });
      expect(held).toEqual(real2.units[card]);
      expect(raids(held)).toBe(false);
      expect(held.hp).toBe(ref.units[card]?.hp);
    }
    // nothing else moves: the other units and the drop's matrix
    for (const [c, u] of Object.entries(raided.units)) if (!(cards as readonly string[]).includes(c)) expect(v.units[c]).toBe(u);
    expect(v.counters).toBe(raided.counters);
    expect(() => contentVariant(real2, 'holdback.fusilier')).toThrow(/not one of the drop's raiders/);
    expect(() => contentVariant(real2, 'holdback.no_such_card')).toThrow(/not a unit/);
  });

  it('lets the raider rush spam the same cards with the raid and held back', () => {
    const rush = STRATEGIES.raider_rush;
    for (const c of [raided, real2]) {
      const plan = rush.plan(c);
      expect(plan['gunpowder']?.units).toContain('powder_monkey');
      expect(plan['industrial']?.units).toContain('dispatch_rider');
      expect(inMonoGroup(c.units['powder_monkey'] as UnitDef, 'raider')).toBe(true);
    }
    // a card that is no raider in either option stays out
    expect(inMonoGroup(real2.units['fusilier'] as UnitDef, 'raider')).toBe(false);
  });
});

describe("item 8's Sapper measurement (docs/design-history/item8-burrowing.md 3.4 and 5, the lead's 2026-12-25 brief)", () => {
  const real2 = contentFor({ signatures: 2 });
  const sapper = real2.units['sapper'] as UnitDef;

  it('holds the guard at its gate, between the surfacing point and the gate, in front of the tunneler\'s own base', () => {
    const tunnel = sapper.abilities.find((a) => a.kind === 'tunnel');
    expect(tunnel?.kind === 'tunnel' ? tunnel.surfaceLu : 0).toBeGreaterThan(GATE_GUARD);
    expect(GATE_GUARD).toBeLessThanOrEqual(30);
    const r = runScenario(real2, 'tunnel', 'sapper', 'riveter', 2);
    expect(r.note).toContain(`1 × riveter standing at its gate (p ${GATE_GUARD}), w1.industrial`);
    // the open run hits the Industrial base and does not kill it: "kept" reads a live base
    const base = real2.ages['industrial']?.baseHp ?? 0;
    expect(base).toBeGreaterThan(real2.ages['stone']?.baseHp ?? 0);
    const perRun = tunnelOpen(real2, sapper, 2) / 100 / 2;
    expect(perRun).toBeGreaterThan(0);
    expect(perRun).toBeLessThan(base);
    // a guard at the gate stops a single Sapper (the design's check 2)
    expect(r.pass).toBe(true);
    expect(r.value).toBeLessThanOrEqual(RAID_KEPT_MAX);
  }, 60_000);

  it('reports the stack beside the single tunneler: three at once against one, two and three guards', () => {
    const r = runScenario(real2, 'tunnel', 'sapper', 'coal_miners', 2);
    expect(r.stack?.map((x) => [x.tunnelers, x.guards])).toEqual(Array.from({ length: TUNNEL_STACK }, (_, i) => [TUNNEL_STACK, i + 1]));
    for (const x of r.stack ?? []) expect(Number.isFinite(x.kept)).toBe(true);
    expect(r.note).toMatch(/the stack \(reported\): 3 × sapper keep \d+% against 1, \d+% against 2, \d+% against 3 × coal_miners/);
    // the gated number stays the single tunneler's
    expect(r.shown).toBe(`raid kept ${r.value.toFixed(0)}%`);
    expect(r.pass).toBe(r.value <= RAID_KEPT_MAX);
  }, 60_000);

  it("reads a tunneler's G3 answers from the tunnel scenario, not the matrix's 50.0 rows", () => {
    expect(real2.counters['riveter']?.['sapper']).toBe(0.5);
    const row = g3Rows(real2, ['industrial'], { seeds: 1 }).find((r) => r.card === 'sapper');
    expect(row?.basis).toBe('tunnel');
    expect(row?.answers.map((a) => a.card)).toEqual(expect.arrayContaining(['riveter', 'coal_miners']));
    for (const a of row?.answers ?? []) expect(a.kept).toBeLessThanOrEqual(RAID_KEPT_MAX);
    expect(row?.answers.some((a) => a.cost <= sapper.cost)).toBe(true);
    expect(row?.verdict).toBe('pass');
    // other cards keep the matrix's reading; without scenarios the tunneler's row is not judged
    expect(g3Rows(real2, ['industrial'], { seeds: 1 }).find((r) => r.card === 'riveter')?.basis).toBeUndefined();
    expect(g3Rows(real2, ['industrial'], { scenarios: false }).find((r) => r.card === 'sapper')?.verdict).toBe('skipped');
  }, 120_000);
});

describe('revert.<card>+<card> (several drop changes undone at once, a diagnosis)', () => {
  it('reverts each named card as its own revert does, and nothing else', () => {
    const real2 = contentFor({ signatures: 2 });
    const both = contentVariant(real2, 'revert.riveter+steam_golem');
    expect(isVariantId('revert.riveter+steam_golem')).toBe(true);
    expect(both.units['riveter']).toEqual(contentVariant(real2, 'revert.riveter').units['riveter']);
    expect(both.units['steam_golem']).toEqual(contentVariant(real2, 'revert.steam_golem').units['steam_golem']);
    expect(both.units['carbineer']).toBe(real2.units['carbineer']);
    expect(() => contentVariant(real2, 'revert.riveter+no_such_card')).toThrow(/not a unit of both contents/);
  });
});
