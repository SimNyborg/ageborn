/**
 * The gate table (DESIGN A18.17.14; docs/signatures/gates-1.md tasks 5-6): the cards a drop changed, the reported rows'
 * plans and shares, which gate each check belongs to, and the table built from the static gates and the drop's
 * reports.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import type { Loadout, Observation } from '../../src/contracts';
import { contentFor, isMerged } from '../../src/content/drops';
import { buildReplay, createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { SIGNATURES_ENV, setSignatureDrop } from '../lib/signatures';
import type { MatchSummary, SideStats } from '../lib/metrics';
import { baselinePlan, sideConfig } from '../lib/plans';
import { createProxy } from '../proxies';
import { benchBattle, benchBattleIsolated, timeReplay } from '../signatures/bench';
import { ablationDefaults, ablationEntries, ablationJobs } from '../signatures/ablation';
import { contentVariant } from '../signatures/variants';
import { sigOffContent, stripSignatures } from '../lib/jobs';
import { cardBook } from '../../src/ai/book';
import { changedCards } from '../signatures/cards';
import { G1_PROBES, gateOf, heldBallReading, liveReading, matrixFreshness, readReports, runGates } from '../signatures/report';
import { earlyLevels, generalPlan, heavyShare, liveBotLevel, newPlayerPlan, plannedGenerals, raidShare, rowsDefaults, rowsJobs, runRows, starterDeckPlan, warPathLevels, wpLevelsOf } from '../signatures/rows';
import { starterLoadout } from '../../src/meta/warplan';
import { LIVE_SIGNATURE_DROP } from '../../src/content';
import { MERGE15_LIVE } from '../../src/content/raw/merge15';

/**
 * Tests of drop 1 as a drop above the live game (the release gate's tools and settings). They run while the live game
 * plays drop 0; once drop 1 is live (R4) drop 1 is the live drop and drop 2's tests cover the same tools
 * (`docs/requests/drop1-recheck-r4-checklist.md`).
 */
const DROP1_ABOVE_LIVE = LIVE_SIGNATURE_DROP < 1;


/** The game before the signature drops (drop 0: the live game until drop 1 ships, then measurable by name). */
const live = contentFor({ signatures: 0 });

const drop1 = contentFor({ signatures: 1 });
const tmp = mkdtempSync(path.join(tmpdir(), 'ageborn-gates-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('the cards a drop changed (G1)', () => {
  it('lists rule changes, new cards and summoners of changed summons, never presentation alone', () => {
    const changed = changedCards(live, drop1, ['stone', 'bronze', 'medieval']);
    const why = new Map(changed.map((c) => [c.card, c.why]));
    expect(why.get('woolly_rhino')).toBe('rules');
    expect(why.get('spear_hunter')).toBe('rules');
    expect(why.get('legion')).toBe('new');
    // the Beast Caller's Cave Pup joins a Pack; the Kennel Master's own HP moved too (G1, 2026-12-22), so it reads as rules
    expect(why.get('beast_caller')).toBe('summon');
    expect(why.get('kennel_master')).toBe('rules');
    // the Pebbler only gains its signature (presentation): unchanged
    expect(why.has('pebbler')).toBe(false);
    expect(why.has('war_hound')).toBe(false);
    expect(changedCards(live, live)).toEqual([]);
  });
});

function side(o: Partial<SideStats> = {}): SideStats {
  return {
    evolveTicks: [],
    ageUpTicks: {},
    kills: { unit: 0, turret: 0, power: 0, lastStand: 0, ability: 0, decay: 0, other: 0 },
    lost: 0,
    trained: {},
    spent: {},
    damage: {},
    baseDamage: 0,
    powers: {},
    rejected: {},
    treasury: 0,
    research: [],
    researchGold: 0,
    researchDone: 0,
    goldEarned: 0,
    stanceChanges: 0,
    lastStandFired: false,
    maxUnitsAlive: 0,
    ...o,
  };
}

const summary = (winner: 0 | 1 | null, sides: [SideStats, SideStats]): MatchSummary => ({ seed: 1, format: 'short', winner, reason: 'baseDestroyed', ticks: 1, finalBell: false, baseHpBp: [0, 0], hash: 0, sides, firstClashTick: null, contact: { samples: 0, middle: 0 } });

describe('the reported rows (the raid report, G8\'s Heavy share)', () => {
  it('build the new player\'s plan with the age\'s raider, and the Generals\' War Plans', () => {
    const me = newPlayerPlan(drop1);
    expect((me.stone as Loadout).units).toContain('torch_runner');
    expect((me.bronze as Loadout).units).toContain('thracian_raider');
    const kettle = generalPlan(drop1, 'kettle');
    expect((kettle?.stone as Loadout).units).toContain('torch_runner');
    expect(generalPlan(drop1, 'echo')).toBeNull();
    const gs = plannedGenerals(drop1, 'short');
    expect(gs).toContain('kettle');
    expect(gs).not.toContain('grogg');
    const levels = warPathLevels(drop1, ['stone', 'bronze']);
    expect(levels.length).toBeGreaterThan(10);
    expect(new Set(levels.map((l) => l.region))).toEqual(new Set(['stone', 'bronze']));
    expect(levels.every((l) => l.tier >= 0 && l.tier <= 10)).toBe(true);
  });

  it('play the War Path\'s Stone, Bronze and Medieval levels 1-5 on the drop and on live, the same plans and seeds, both decks (review 9b, PLAN 10.9)', () => {
    const o = { ...rowsDefaults('smoke'), shortSeeds: 0, levelSeeds: 0, mirrorMatches: 0, wpSeeds: 2, workers: 0 };
    const levels = earlyLevels(drop1, o);
    expect(levels.map((l) => l.id)).toEqual(['stone', 'bronze', 'medieval'].flatMap((r) => [1, 2, 3, 4, 5].map((n) => `wp.${r}.l0${n}`)));
    expect(rowsDefaults('full').wpLevels).toBe(5);
    // the levels' bot levels are the drop's own once CONTENT's patch lands; the regions and Generals are the live game's
    expect(earlyLevels(live, o).map((l) => [l.id, l.general, l.format])).toEqual(levels.map((l) => [l.id, l.general, l.format]));
    const jobs = rowsJobs(drop1, o);
    // two decks, two contents, two seeds on both sides
    expect(jobs).toHaveLength(levels.length * 2 * 2 * 2 * 2);
    const shape = (j: (typeof jobs)[number]) => ({ seed: j.seed, format: j.format, level: j.level, plans: j.plans, seats: j.seats, subject: j.subject });
    for (const l of levels) {
      const d = jobs.filter((j) => j.tag === `warpath.${l.id}`);
      const lv = jobs.filter((j) => j.tag === `live.warpath.${l.id}`);
      expect(d).toHaveLength(4);
      expect(lv.map(shape)).toEqual(d.map(shape));
      expect(d.every((j) => j.variant === undefined && j.format === l.format)).toBe(true);
      expect(lv.every((j) => j.variant === 'live')).toBe(true);
    }
    expect(gateOf('sigrows', 'warpath.wp.bronze.l01', new Set(), 1, null)).toEqual({ gate: 'WP', info: true });
    expect(gateOf('sigrows', 'warpath.starter.wp.bronze.l01', new Set(), 1, null)).toEqual({ gate: 'WP', info: true });
    // the starter deck's rows: the deck a new player owns, the same seeds and seats as the stand-in's
    const starter = jobs.filter((j) => j.tag === 'warpath.starter.wp.bronze.l03');
    expect(starter).toHaveLength(4);
    expect(starter[0]?.plans[0]).toEqual(starterDeckPlan(drop1));
    expect((starterDeckPlan(drop1).bronze as Loadout).units).toEqual(starterLoadout(drop1 as never, 'bronze').units);
  });

  it.runIf(DROP1_ABOVE_LIVE)('move one level\'s bot level alone (the wpbot variant, R2F\'s lever): the player keeps the live game\'s', () => {
    const o = { ...rowsDefaults('smoke'), shortSeeds: 0, levelSeeds: 0, mirrorMatches: 0, wpSeeds: 1, workers: 0 };
    const id = 'wp.bronze.l03';
    const was = liveBotLevel(id, 0);
    expect(was).toBeGreaterThan(1);
    const v = contentVariant(drop1, `wpbot.${id}-1+wp.medieval.l01-1`);
    expect(warPathLevels(v, ['bronze']).find((l) => l.id === id)?.botLevel).toBe(was - 1);
    expect(warPathLevels(v, ['bronze']).find((l) => l.id === 'wp.bronze.l02')?.botLevel).toBe(liveBotLevel('wp.bronze.l02', 0));
    expect(() => contentVariant(drop1, 'wpbot.wp.bronze.l99-1')).toThrow(/no War Path level/);
    const jobs = rowsJobs(drop1, { ...o, wpIds: [id, 'wp.bronze.l02'], variant: `wpbot.${id}-1` });
    expect(wpLevelsOf(drop1, { ...o, wpIds: [id] }).map((l) => l.id)).toEqual([id]);
    const moved = jobs.filter((j) => j.tag === `warpath.${id}`);
    // the bot side plays one level lower, the player at the live level; the drop's jobs play the variant
    expect(moved.map((j) => j.levels)).toEqual([[was, was - 1], [was - 1, was]]);
    expect(moved.every((j) => j.variant === `wpbot.${id}-1`)).toBe(true);
    // the live rows and the other level keep both sides at one level
    expect(jobs.filter((j) => j.tag === `live.warpath.${id}`).every((j) => j.levels === undefined && j.level === was)).toBe(true);
    expect(jobs.filter((j) => j.tag === 'warpath.wp.bronze.l02').every((j) => j.levels === undefined)).toBe(true);
  });

  it('report each early level\'s win rate on the drop, on live and their paired difference', async () => {
    const before = process.env[SIGNATURES_ENV];
    setSignatureDrop(1);
    try {
      const r = await runRows({ ...rowsDefaults('smoke'), shortSeeds: 0, levelSeeds: 0, mirrorMatches: 0, wpRegions: ['bronze'], wpLevels: 1, wpSeeds: 2, workers: 0 }, drop1);
      expect(r.data.warPath.map((x) => `${x.deck}:${x.id}`)).toEqual(['standin:wp.bronze.l01', 'starter:wp.bronze.l01']);
      const row = r.data.warPath[0];
      expect(r.checks.find((x) => x.id === 'warpath.starter.wp.bronze.l01')?.value).toMatch(/^drop .*; live .*; drop − live /);
      expect(row?.matches).toBe(4);
      expect(row?.diff.n).toBe(2);
      const c = r.checks.find((x) => x.id === 'warpath.wp.bronze.l01');
      expect(c?.verdict).toBe('info');
      expect(c?.value).toMatch(/^drop .*; live .*; drop − live /);
    } finally {
      if (before === undefined) delete process.env[SIGNATURES_ENV];
      else process.env[SIGNATURES_ENV] = before;
    }
  }, 120_000);

  it('measure the raiders\' share of the loser\'s base damage and the winner\'s Heavy gold', () => {
    const raid = summary(0, [side({ baseDamage: 1000, baseDamageBy: { torch_runner: 400, bonker: 600 } }), side()]);
    expect(raidShare(drop1, raid)).toBeCloseTo(40, 9);
    expect(raidShare(live, raid)).toBe(0);
    expect(raidShare(drop1, summary(null, [side(), side()]))).toBeNull();
    const heavy = summary(1, [side(), side({ spent: { tuskback: 300, bonker: 100, rock_tosser: 150 } })]);
    expect(heavyShare(drop1, heavy)).toBeCloseTo(75, 9);
  });
});

describe('the gate of a check', () => {
  const changed = new Set(['woolly_rhino']);
  it('files card rows, proxies and the reported rows under their gates', () => {
    expect(gateOf('balance', 'card.woolly_rhino', changed, 1, 'w1.stone')).toEqual({ gate: 'G1', info: false });
    expect(gateOf('balance', 'card.woolly_rhino', changed, 1, 'w2.stone')).toEqual({ gate: 'G1', info: true });
    expect(gateOf('balance', 'card.pebbler', changed, 1, 'w1.stone')).toEqual({ gate: 'G7', info: true });
    expect(gateOf('balance', 'mirror.short.medianLength', changed, 1, null)).toEqual({ gate: 'G7', info: false });
    expect(gateOf('exploits', 'exploit.raider_rush.short.winRate', changed, 1, null)).toEqual({ gate: 'G5', info: false });
    expect(gateOf('exploits', 'exploit.cover_ball.short.bell', changed, 1, null)).toEqual({ gate: 'G5', info: false });
    expect(gateOf('exploits', 'exploit.mono_heavy.short.winRate', changed, 1, null)).toEqual({ gate: 'G8', info: false });
    expect(gateOf('exploits', 'exploit.lane.mono_heavy.w1.stone', changed, 1, null)).toEqual({ gate: 'G8', info: false });
    expect(gateOf('exploits', 'exploit.xp_bank.short.winRate', changed, 1, null)).toEqual({ gate: 'G7', info: false });
    expect(gateOf('exploits', 'info.exploit.raider_rush.short.finalAge', changed, 1, null)).toEqual({ gate: 'G5', info: false });
    expect(gateOf('formations', 'formation.wedge.tuskback', changed, 1, null)?.gate).toBe('G6');
    expect(gateOf('bench', 'bench.fullwar.perUnitTick', changed, 1, null)?.gate).toBe('G9');
    expect(gateOf('sigrows', 'raid.short.t2', changed, 1, null)).toEqual({ gate: 'RAID', info: true });
    expect(gateOf('sigrows', 'item13.heavyShare.short', changed, 1, null)).toEqual({ gate: 'G8', info: true });
    expect(gateOf('economy', 'x', changed, 1, null)).toBeNull();
  });
});

describe('G5\'s ablation', () => {
  it('lists the drop, the live reference, each drop-changed card in play, the links and the AI off, on paired seeds', () => {
    const entries = ablationEntries(drop1, live, { proxy: 'cover_ball', format: 'short' });
    const ids = entries.map((e) => e.id);
    expect(ids.slice(0, 2)).toEqual(['drop', 'live']);
    expect(ids).toContain('revert.hide_shield');
    expect(ids).toContain('revert.longbowman');
    expect(ids).toContain('links.off');
    expect(ids[ids.length - 1]).toBe('ai.off');
    expect(ids).not.toContain('revert.pebbler');
    const jobs = ablationJobs(drop1, { ...ablationDefaults(), matchesPerEntry: 4, workers: 0 }, entries);
    expect(jobs).toHaveLength(entries.length * 4);
    expect(new Set(jobs.filter((j) => j.tag === 'drop').map((j) => j.seed))).toEqual(new Set(jobs.filter((j) => j.tag === 'ai.off').map((j) => j.seed)));
    expect(jobs.filter((j) => j.tag === 'ai.off').every((j) => j.seats.some((s) => s.kind === 'bot' && s.sigOff === true))).toBe(true);
    const back = contentVariant(drop1, 'revert.hide_shield');
    expect(back.units['hide_shield']).toEqual(live.units['hide_shield']);
    expect(back.units['footman']).toBe(drop1.units['footman']);
    expect(contentVariant(drop1, 'live').units['hide_shield']).toEqual(live.units['hide_shield']);
  });

  it('turns the AI\'s signature rules off on a copy of the content, and strips the observation\'s signature fields', () => {
    const off = sigOffContent(drop1);
    expect(off).not.toBe(drop1);
    expect(sigOffContent(drop1)).toBe(off);
    expect(cardBook(off).sigActive).toBe(false);
    expect(cardBook(drop1).sigActive).toBe(true);
    const units = [{ id: 1, charging: true, formation: 'shieldWall', testudo: 'closed', burrowed: true, hp: 5 }] as unknown as Observation['units'];
    expect(stripSignatures({ units } as Observation).units).toEqual([{ id: 1, hp: 5 }]);
  });

  it('turns drop 2\'s rules off too: sig2Active false and no Spotting in the book (PLAN-2 sections 7 and 8)', () => {
    const drop2 = contentFor({ signatures: 2 });
    const book = cardBook(sigOffContent(drop2)) as unknown as { sigActive: boolean; sig2Active: boolean; spotting: unknown; links: unknown };
    expect(book.sigActive).toBe(false);
    expect(book.sig2Active).toBe(false);
    expect(book.spotting).toBeNull();
    expect(book.links).toBeNull();
    // the content's own book keeps drop 2's rules on (the raid guard reads sig2Active, f2-lead e5b19be) and its Spotting
    expect(cardBook(drop2).sig2Active).toBe(true);
    expect(cardBook(drop2).spotting).not.toBeNull();
  });
});

describe('the gate table\'s live baselines (G7)', () => {
  it('shows a G7 row that fails on the live content too as info, not as the drop\'s failure', () => {
    const dir = path.join(tmp, 'g7');
    mkdirSync(dir, { recursive: true });
    mkdirSync(`${dir}-live`, { recursive: true });
    const check = (id: string, verdict: string) => ({ id, metric: id, target: 't', value: verdict === 'fail' ? 'bad' : 'ok', verdict });
    const report = (params: Record<string, unknown>, checks: unknown[]) => JSON.stringify({ tool: 'exploits', title: 'x', createdAt: '2026-12-21T10:00:00.000Z', durationMs: 1, params, checks, notes: [], data: {} });
    writeFileSync(path.join(dir, 'exploits.json'), report({ signatures: 1, contentHash: drop1.hash }, [check('exploit.xp_bank.short.winRate', 'fail'), check('exploit.turret_turtle.short.winRate', 'fail')]));
    writeFileSync(path.join(`${dir}-live`, 'exploits.json'), report({ contentHash: live.hash }, [check('exploit.xp_bank.short.winRate', 'fail'), check('exploit.turret_turtle.short.winRate', 'pass')]));
    const g7 = runGates({ drop: 1, content: drop1, live, reportsDir: dir, scenarios: false }).data.rows.filter((x) => x.gate === 'G7');
    expect(g7.find((x) => x.row === 'exploit.xp_bank.short.winRate')).toMatchObject({ verdict: 'info' });
    expect(g7.find((x) => x.row === 'exploit.xp_bank.short.winRate')?.note).toContain('live content too');
    expect(g7.find((x) => x.row === 'exploit.turret_turtle.short.winRate')).toMatchObject({ verdict: 'fail' });
  }, 60_000);

  it('reads the Legion screen\'s G5 row against the same proxy on the live content (+2 points at most)', () => {
    const read = (dropValue: string, liveValue: string | null): string | undefined => {
      const dir = mkdtempSync(path.join(tmp, 'g5-'));
      const check = (value: string) => ({ id: 'exploit.legion_screen.short.winRate', metric: 'ls', target: 't', value, verdict: 'fail' });
      const report = (params: Record<string, unknown>, value: string) => JSON.stringify({ tool: 'exploits', title: 'x', createdAt: '2026-12-21T10:00:00.000Z', durationMs: 1, params, checks: [check(value)], notes: [], data: {} });
      writeFileSync(path.join(dir, 'exploits.json'), report({ signatures: 1, contentHash: drop1.hash }, dropValue));
      if (liveValue !== null) {
        mkdirSync(`${dir}-live`, { recursive: true });
        writeFileSync(path.join(`${dir}-live`, 'exploits.json'), report({ contentHash: live.hash }, liveValue));
      }
      return runGates({ drop: 1, content: drop1, live, reportsDir: dir, scenarios: false }).data.rows.find((x) => x.gate === 'G5' && x.row === 'ls')?.verdict;
    };
    expect(read('77.0% [67.8, 84.2]', '78.0% [68.9, 85.0]')).toBe('pass');
    expect(read('80.0% [71.0, 86.0]', '78.0% [68.9, 85.0]')).toBe('pass');
    expect(read('81.0% [72.0, 87.0]', '78.0% [68.9, 85.0]')).toBe('fail');
    expect(read('77.0% [67.8, 84.2]', null)).toBe('pending');
  }, 120_000);

  it('reads the cover ball\'s G5 row against the same cards on the live rules (the `--variant live` run, +2 points at most)', () => {
    const row = (id: string, value: string) => ({ id, metric: id, target: 't', value, verdict: 'fail' as const });
    const cb = (value: string) => row('exploit.cover_ball.short.winRate', value);
    const rules = (value: string) => ({ live: undefined, liveRules: cb(value) });
    expect(liveReading(cb('82.0% [73.0, 88.0]'), rules('81.0% [72.0, 87.0]'))?.verdict).toBe('pass');
    expect(liveReading(cb('83.0% [74.0, 89.0]'), rules('81.0% [72.0, 87.0]'))?.verdict).toBe('pass');
    expect(liveReading(cb('84.0% [75.0, 90.0]'), rules('81.0% [72.0, 87.0]'))?.verdict).toBe('fail');
    // the live batch's own plan is not the cover ball's reference
    expect(liveReading(cb('82.0% [73.0, 88.0]'), { live: cb('41.0% [32.0, 51.0]'), liveRules: undefined })?.verdict).toBe('pending');
    // nor are the live rules the Legion screen's
    expect(liveReading(row('exploit.legion_screen.short.winRate', '77.0%'), { live: undefined, liveRules: row('exploit.legion_screen.short.winRate', '70.0%') })?.verdict).toBe('pending');
    expect(liveReading(row('exploit.raider_rush.short.winRate', '50.0%'), rules('10.0%'))).toBeNull();
    // in the table: the live-rules run is the reference, and no gate row of its own
    const dir = mkdtempSync(path.join(tmp, 'g5r-'));
    mkdirSync(path.join(dir, 'g5.liverules.short'), { recursive: true });
    const report = (params: Record<string, unknown>, value: string, createdAt: string) =>
      JSON.stringify({ tool: 'exploits', title: 'x', createdAt, durationMs: 1, params: { signatures: 1, contentHash: drop1.hash, ...params }, checks: [cb(value)], notes: [], data: {} });
    writeFileSync(path.join(dir, 'exploits.json'), report({}, '82.0% [73.0, 88.0]', '2026-12-22T10:00:00.000Z'));
    writeFileSync(path.join(dir, 'g5.liverules.short', 'exploits.json'), report({ variant: 'live' }, '83.0% [74.0, 89.0]', '2026-12-22T11:00:00.000Z'));
    const g5 = runGates({ drop: 1, content: drop1, live, reportsDir: dir, scenarios: false }).data.rows.filter((x) => x.gate === 'G5');
    expect(g5).toHaveLength(1);
    expect(g5[0]).toMatchObject({ verdict: 'pass', source: 'exploits.json' });
    expect(g5[0]?.value).toContain('live rules 83.0%');
  }, 60_000);

  it('shows a live-read row\'s drop row, its reference and the difference side by side, and the ceiling\'s own verdict', () => {
    const c = { id: 'exploit.legion_screen.short.winRate', metric: 'ls', target: 'wins ≤ 45%', value: '65.0% [55.3, 73.6]', verdict: 'fail' as const };
    const read = liveReading(c, { live: { ...c, value: '64.0% [54.2, 72.7]' }, liveRules: undefined });
    expect(read?.verdict).toBe('pass');
    expect(read?.value).toBe('drop 65.0% [55.3, 73.6]; live 64.0% [54.2, 72.7]; drop − live +1.0 points');
    expect(read?.note).toContain('against the ceiling alone (wins ≤ 45%): drop FAIL');
  });
});

describe('G7\'s held balls (PLAN 10.1, decision 4)', () => {
  const row = (id: string, value: string, verdict = 'fail') => ({ id, metric: id, target: 't', value, verdict: verdict as 'fail' });

  it('pass under the ceiling and within +5 of the live row; a ball the drop strengthens fails even under the ceiling', () => {
    const lb = (v: string) => row('exploit.line_ball.short.winRate', v);
    expect(heldBallReading(lb('50.5% [45.6, 55.4]'), lb('17.8% [14.4, 21.8]'))).toMatchObject({ verdict: 'fail', note: 'a held ball: over 45%, 32.7 points over its live row' });
    const fb = (v: string) => row('exploit.flag_ball.short.winRate', v);
    expect(heldBallReading(fb('41.0%'), fb('39.0%'))).toMatchObject({ verdict: 'pass', value: 'drop 41.0%; live 39.0%; drop − live +2.0 points' });
    expect(heldBallReading(fb('44.0%'), fb('38.0%'))?.verdict).toBe('fail');
    expect(heldBallReading(fb('46.0%'), fb('45.0%'))?.verdict).toBe('fail');
    expect(heldBallReading(fb('41.0%'), undefined)?.verdict).toBe('pending');
    expect(heldBallReading(row('exploit.xp_bank.short.winRate', '41.0%'), fb('39.0%'))).toBeNull();
  });

  it('read the drop\'s extra held ball in G7, its own later-drop rows reported', () => {
    expect(gateOf('exploits', 'exploit.line_ball.short.winRate', new Set(), 1, null)).toEqual({ gate: 'G7', info: false });
    expect(gateOf('exploits', 'exploit.line_ball.short.bell', new Set(), 1, null)).toEqual({ gate: 'G7', info: true });
    // drop 2 judges it as its own G5 proxy
    expect(gateOf('exploits', 'exploit.line_ball.short.bell', new Set(), 2, null)?.gate).toBe('G5');
    const dir = mkdtempSync(path.join(tmp, 'held-'));
    mkdirSync(`${dir}-live`, { recursive: true });
    const report = (params: Record<string, unknown>, checks: unknown[]) => JSON.stringify({ tool: 'exploits', title: 'x', createdAt: '2026-12-24T10:00:00.000Z', durationMs: 1, params, checks, notes: [], data: {} });
    writeFileSync(path.join(dir, 'exploits.json'), report({ signatures: 1, contentHash: drop1.hash }, [row('exploit.line_ball.short.winRate', '50.5% [45.6, 55.4]'), row('exploit.line_ball.short.bell', '30%')]));
    writeFileSync(path.join(`${dir}-live`, 'exploits.json'), report({ contentHash: live.hash }, [row('exploit.line_ball.short.winRate', '17.8% [14.4, 21.8]')]));
    const g7 = runGates({ drop: 1, content: drop1, live, reportsDir: dir, scenarios: false }).data.rows.filter((x) => x.gate === 'G7');
    expect(g7.find((x) => x.row === 'exploit.line_ball.short.winRate')).toMatchObject({ verdict: 'fail', value: expect.stringContaining('drop − live +32.7 points') });
    expect(g7.find((x) => x.row === 'exploit.line_ball.short.bell')?.verdict).toBe('info');
  }, 60_000);
});

describe('G1\'s probes and the camps in the gate table', () => {
  const est = (value: number, half: number) => ({ value, lo: value - half, hi: value + half, n: 200 });
  const balance = (dir: string, file: string, params: Record<string, unknown>, cards: unknown[], checks: unknown[] = []) => {
    mkdirSync(path.join(dir, path.dirname(file)), { recursive: true });
    writeFileSync(
      path.join(dir, file),
      JSON.stringify({ tool: 'balance', title: 'x', createdAt: '2026-12-22T20:00:00.000Z', durationMs: 1, params: { signatures: 1, contentHash: drop1.hash, liveRows: true, ciBound: 6, ...params }, checks, notes: [], data: { cards } }),
    );
  };

  it('reads each probe\'s drop row against its live row, today\'s card through its revert variant, per size; the rest pending', () => {
    const dir = mkdtempSync(path.join(tmp, 'probes-'));
    const pelt = { card: 'pelt_rager', replaces: 'bonker', matches: 400, delta: est(3, 4), live: { delta: est(1, 4), diff: est(2, 3) } };
    balance(dir, 'g1p.stone/balance.json', { cardFormat: 'w1.stone' }, [pelt], [{ id: 'card.pelt_rager', metric: 'Win-rate delta, pelt_rager', target: 't', value: 'v', verdict: 'pass' }]);
    const today = { card: 'shield_bearer', replaces: 'hoplite', matches: 400, delta: est(-9, 4), live: { delta: est(-1, 4), diff: est(-8, 3) } };
    balance(dir, 'g1p.bronze/balance.json', { cardFormat: 'w1.bronze', variant: 'revert.shield_bearer' }, [today]);
    const gk = { card: 'greatsword_knight', replaces: 'destrier_knight', matches: 2000, delta: est(-3.5, 2), live: { delta: est(3.4, 2), diff: est(-6.9, 1.5) } };
    balance(dir, 'g1p.greatsword/balance.json', { cardFormat: 'w1.medieval', ciBound: 3 }, [gk]);
    const rows = runGates({ drop: 1, content: drop1, live, reportsDir: dir, scenarios: false }).data.rows;
    const probes = rows.filter((x) => x.gate === 'G1P');
    expect(probes).toHaveLength(G1_PROBES[1]?.length ?? 0);
    expect(probes.find((x) => x.row.startsWith('pelt_rager for bonker'))).toMatchObject({ verdict: 'pass', value: expect.stringContaining('drop − live 2.0') });
    expect(probes.find((x) => x.row.startsWith('today\'s shield_bearer on the drop\'s content for hoplite'))).toMatchObject({ verdict: 'fail' });
    expect(probes.find((x) => x.row.startsWith('greatsword_knight for destrier_knight'))).toMatchObject({ verdict: 'fail', target: expect.stringContaining('±3') });
    expect(probes.find((x) => x.row.startsWith('greatsword_knight'))?.note).toContain('release size');
    expect(probes.filter((x) => x.verdict === 'pending').map((x) => x.row)).toEqual(['squire_pair for footman', 'yeoman_archer for longbowman']);
    // the probe's own card row is no G7 row, and the baseline card's G1 row points at its probe
    expect(rows.some((x) => x.gate === 'G7' && x.row.includes('pelt_rager'))).toBe(false);
    expect(rows.find((x) => x.gate === 'G1' && x.row.includes('bonker'))?.note).toContain('pelt_rager');
  }, 60_000);

  it("reads drop 2's self probe against 0 and keeps the Bomb Bowler as information (the lead's ruling of 2026-12-25)", async () => {
    const { referenceContent } = await import('../lib/signatures');
    const real2 = contentFor({ signatures: 2 });
    const dir = mkdtempSync(path.join(tmp, 'self-'));
    const self = { card: 'carbineer', replaces: 'carbineer', matches: 400, delta: est(1.5, 4) };
    const sig2 = { signatures: 2, contentHash: real2.hash, cardFormat: 'w1.industrial' };
    balance(dir, 'g1p.carbineer/balance.json', { ...sig2, liveRows: undefined, todaySelf: true }, [self], [{ id: 'card.carbineer', metric: 'Win-rate delta, carbineer', target: 't', value: 'v', verdict: 'fail' }]);
    const bowler = { card: 'bomb_bowler', replaces: 'carbineer', matches: 400, delta: est(3, 4), live: { delta: est(10, 4), diff: est(-7, 3) } };
    balance(dir, 'g1p.bomb_bowler/balance.json', sig2, [bowler]);
    const rows = runGates({ drop: 2, content: real2, live: referenceContent(2), reportsDir: dir, scenarios: false }).data.rows;
    const probes = rows.filter((x) => x.gate === 'G1P');
    expect(probes.find((x) => x.row.startsWith("today's carbineer in its own slot against the drop's baseline [w1.industrial]"))).toMatchObject({
      verdict: 'pass',
      target: expect.stringContaining('today − drop: estimate within ±6'),
      value: expect.stringContaining('today − drop 1.5'),
    });
    // the Bomb Bowler's row fails its rule but is read as information only
    expect(probes.find((x) => x.row.startsWith('bomb_bowler for carbineer'))).toMatchObject({ verdict: 'info', note: expect.stringContaining('information only') });
    // the self probe's card row is no G1 row: the Carbineer's G1 row stays the control and points at the self probe
    const g1 = rows.filter((x) => x.gate === 'G1' && x.row.includes('carbineer'));
    expect(g1).toHaveLength(1);
    expect(g1[0]).toMatchObject({ verdict: 'info', note: expect.stringContaining('self probe') });
  }, 120_000);

  it('maps the fort rows (the camps) to G7', () => {
    expect(gateOf('forts', 'forts.card.camp.w1.stone.score', new Set(), 1, null)).toEqual({ gate: 'G7', info: false });
  });
});

describe('the gate table', () => {
  it('reads the drop\'s reports at any depth (the newest wins) and adds the static gates', () => {
    const dir = path.join(tmp, 'sig1');
    mkdirSync(path.join(dir, 'exploits.short'), { recursive: true });
    const check = (id: string, verdict: string) => ({ id, metric: id, target: 't', value: 'v', verdict });
    const write = (file: string, createdAt: string, checks: unknown[], extra: Record<string, unknown> = {}) =>
      writeFileSync(path.join(dir, file), JSON.stringify({ tool: 'exploits', title: 'x', createdAt, durationMs: 1, params: { signatures: 1, contentHash: drop1.hash, ...extra }, checks, notes: [], data: {} }));
    write('exploits.short/exploits.json', '2026-12-15T10:00:00.000Z', [check('exploit.raider_rush.short.winRate', 'fail'), check('exploit.xp_bank.short.winRate', 'pass')]);
    write('exploits.json', '2026-12-15T11:00:00.000Z', [check('exploit.raider_rush.short.winRate', 'pass')]);
    // a diagnosis run (a content variant in every job) is newer but no gate row
    mkdirSync(path.join(dir, 'g5.coveroff.short'), { recursive: true });
    write('g5.coveroff.short/exploits.json', '2026-12-15T12:00:00.000Z', [check('exploit.raider_rush.short.winRate', 'fail')], { variant: 'cover.off' });
    expect(readReports(dir).map((r) => r.createdAt)).toEqual(['2026-12-15T12:00:00.000Z', '2026-12-15T11:00:00.000Z', '2026-12-15T10:00:00.000Z']);
    const r = runGates({ drop: 1, content: drop1, live, reportsDir: dir, scenarios: false });
    const g5 = r.data.rows.filter((x) => x.gate === 'G5');
    expect(g5).toHaveLength(1);
    expect(g5[0]?.verdict).toBe('pass');
    expect(r.data.rows.find((x) => x.gate === 'G7')?.verdict).toBe('pass');
    expect(r.data.rows.some((x) => x.gate === 'G2')).toBe(true);
    expect(r.data.rows.some((x) => x.gate === 'G4')).toBe(true);
    expect(r.data.rows.filter((x) => x.gate === 'SIG').map((x) => x.verdict)).toEqual(['pass', 'pass', 'pass']);
    expect(r.data.rows.find((x) => x.gate === 'G10')?.verdict).toBe('pending');
    // no card rows yet: the changed cards are pending, the baseline ones are the control
    const g1 = r.data.rows.filter((x) => x.gate === 'G1');
    expect(g1.find((x) => x.row.includes('woolly_rhino'))?.verdict).toBe('pending');
    expect(g1.find((x) => x.row.includes('tuskback'))?.verdict).toBe('info');
    expect(r.checks.map((c) => c.id)).toContain('gate.G5');
    expect(r.params['signatures']).toBe(1);
  });
});

describe('the bench (G9)', () => {
  it('times replays of a recorded match on the content it was recorded on', () => {
    const plan = baselinePlan(drop1);
    const sim = createSim({ seed: 2, format: 'w1.stone', content: drop1, sides: [sideConfig(drop1, plan, { level: 7, label: 'a', isBot: false }), sideConfig(drop1, plan, { level: 7, label: 'b', isBot: false })] });
    const m = new HeadlessMatch(sim, [
      { side: 0, controller: createProxy('rush', drop1, 0, 2, 'w1.stone') },
      { side: 1, controller: createProxy('cheap_spam', drop1, 1, 2, 'w1.stone') },
    ]);
    // a one-age window ends within minutes (its Final Bell at the latest); a replay needs an ended match
    m.run();
    expect(sim.state.outcome).not.toBeNull();
    const t = timeReplay(buildReplay(sim), drop1, 2);
    expect(t.ms).toHaveLength(2);
    expect(t.ticks).toBe(sim.state.tick);
  }, 60_000);

  it('plays the same battle in its own worker thread as in this one (the drop from the inherited switch)', async () => {
    const task = { id: 'drop' as const, seed: 2, runs: 1, format: 'w1.stone' as const };
    const here = benchBattle(task, live, drop1);
    const before = process.env[SIGNATURES_ENV];
    setSignatureDrop(1);
    try {
      const there = await benchBattleIsolated(task, drop1.hash);
      expect([there.name, there.contentHash, there.ticks, there.spawned, there.unitTicks]).toEqual([here.name, drop1.hash, here.ticks, here.spawned, here.unitTicks]);
      expect(there.ms).toHaveLength(1);
      // the worker refuses a row from content other than the one asked for
      await expect(benchBattleIsolated(task, live.hash)).rejects.toThrow(/played content/);
    } finally {
      if (before === undefined) delete process.env[SIGNATURES_ENV];
      else process.env[SIGNATURES_ENV] = before;
    }
  }, 120_000);

  it('plays a later drop\'s reference battle on the drop before it in its own worker thread, not on the live content', async () => {
    // drop 2's bench times its reference battle on drop 1 (`referenceContent`); the worker built the live content
    // until 2026-12-24, so the hash check refused drop 2's reference battle
    const task = { id: 'live' as const, seed: 2, runs: 1, format: 'w1.stone' as const };
    const before = process.env[SIGNATURES_ENV];
    setSignatureDrop(2);
    try {
      const there = await benchBattleIsolated(task, drop1.hash);
      expect(there.contentHash).toBe(drop1.hash);
      await expect(benchBattleIsolated(task, live.hash)).rejects.toThrow(/played content/);
    } finally {
      if (before === undefined) delete process.env[SIGNATURES_ENV];
      else process.env[SIGNATURES_ENV] = before;
    }
  }, 120_000);
});

describe('the gate table\'s matrix freshness (R4-PREP, review round 1 finding 6)', () => {
  it('reads the live drop\'s counters.json without a drop prefix, and a drop above it by its own', () => {
    const live = matrixFreshness(LIVE_SIGNATURE_DROP);
    expect(live.expected).not.toMatch(/^sig/);
    expect(live.stale).toBe(false);
    const above = LIVE_SIGNATURE_DROP + 1;
    // drop 3 and later are always merged: their matrix is the merged one (`m15-sig<n>-`), until the merge is live and
    // the merged matrix is the drop's own (MERGE15 push 57)
    const m15 = MERGE15_LIVE ? '' : 'm15-';
    expect(matrixFreshness(above).expected).toMatch(new RegExp(`^${isMerged({ signatures: above }) ? m15 : ''}sig${above}-`));
    // a merged build reads the merged tables and names the merged file (this threw for a drop above the merge)
    expect(matrixFreshness(3).expected).toMatch(new RegExp(`^${m15}sig3-`));
    if (!MERGE15_LIVE) expect(matrixFreshness(2, { merge15: true }).expected).toMatch(/^m15-sig2-/);
  });
});
