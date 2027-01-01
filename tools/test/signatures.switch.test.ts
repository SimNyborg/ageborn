/**
 * The signature-drop switch in the tools (DESIGN A18.17.13-A18.17.14, docs/signatures/gates-1.md task 1):
 * `--signatures <n>` plays drop n's content in the main thread and in every worker thread, the reports name the
 * drop and the content hash, and without it every tool plays the live content exactly as before.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { content, LIVE_SIGNATURE_DROP } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import type { CardId, FormatId } from '../../src/contracts';
import { balanceDefaults, balanceJobs, g1Check, rowDiff, selectTests } from '../balance';
import type { JobResult, MatchJob } from '../lib/jobs';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import { baselinePlan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import type { Estimate } from '../lib/stats';
import { estimateWithinCheck } from '../report';
import { SIGNATURES_ENV, dropContent, dropParams, dropReportDir, dropTitle, isDropRun, parseDrop, setSignatureDrop, signatureDrop } from '../lib/signatures';
import { COMMAND_FLAGS, HELP, main } from '../sim-cli';

/**
 * Tests of drop 1 as a drop above the live game (the release gate's tools and settings). They run while the live game
 * plays drop 0; once drop 1 is live (R4) drop 1 is the live drop and drop 2's tests cover the same tools
 * (`docs/requests/drop1-recheck-r4-checklist.md`).
 */
const DROP1_ABOVE_LIVE = LIVE_SIGNATURE_DROP < 1;


const saved = { sig: process.env[SIGNATURES_ENV], patch: process.env[PATCH_ENV] };
const tmp = mkdtempSync(path.join(tmpdir(), 'ageborn-sig-'));

function restoreEnv(): void {
  for (const [k, v] of [
    [SIGNATURES_ENV, saved.sig],
    [PATCH_ENV, saved.patch],
  ] as const) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
}

afterEach(restoreEnv);
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** Three short Stone matches: a melee rush (Tuskbacks) against cheap spam (Bonkers); drop 1 changes both cards. */
function jobs(): MatchJob[] {
  const plan = baselinePlan(content);
  return [11, 12, 13].map((seed, i) => ({
    id: i,
    tag: `t${i}`,
    seed,
    format: 'w1.stone',
    level: 7,
    plans: [plan, plan],
    seats: [
      { kind: 'proxy', proxy: 'rush' },
      { kind: 'proxy', proxy: 'cheap_spam' },
    ],
    subject: 0,
    maxTicks: 900,
  }));
}

describe('the drop setting', () => {
  it.runIf(DROP1_ABOVE_LIVE)('reads the drop from AGEBORN_SIGNATURES; unset is the live drop', () => {
    delete process.env[SIGNATURES_ENV];
    expect(signatureDrop()).toBe(LIVE_SIGNATURE_DROP);
    expect(isDropRun()).toBe(false);
    setSignatureDrop(1);
    expect(process.env[SIGNATURES_ENV]).toBe('1');
    expect(signatureDrop()).toBe(1);
    expect(isDropRun()).toBe(true);
    // the live drop clears the env, so the tools run exactly as without the flag
    setSignatureDrop(LIVE_SIGNATURE_DROP);
    expect(process.env[SIGNATURES_ENV]).toBeUndefined();
  });

  it('refuses a drop that is not defined, or not a number', () => {
    expect(parseDrop('1')).toBe(1);
    expect(() => parseDrop('9')).toThrow(/defined signature drop/);
    expect(() => parseDrop('one')).toThrow(/signatures/);
    expect(() => parseDrop('')).toThrow(/signatures/);
    expect(() => parseDrop('1.5')).toThrow(/signatures/);
    expect(() => signatureDrop({ [SIGNATURES_ENV]: '-1' })).toThrow(/signatures/);
  });
});

describe('the content the tools play', () => {
  it('is the live content itself without a drop', () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    expect(patchedGameContent()).toBe(content);
    expect(dropContent(LIVE_SIGNATURE_DROP)).toBe(content);
  });

  it.runIf(DROP1_ABOVE_LIVE)("is drop n's content with --signatures n (the same object contentFor gives)", () => {
    delete process.env[PATCH_ENV];
    setSignatureDrop(1);
    const c = patchedGameContent();
    expect(c).toBe(contentFor({ signatures: 1 }));
    expect(c.hash).not.toBe(content.hash);
    expect(c.units['woolly_rhino']?.abilities.some((a) => a.kind === 'hardened')).toBe(true);
    expect(content.units['woolly_rhino']?.abilities.some((a) => a.kind === 'hardened')).toBe(false);
  });

  it('applies a --patch over the drop, and the hash names both', () => {
    const file = path.join(tmp, 'wall30.json');
    writeFileSync(file, JSON.stringify({ economy: { formation: { links: { shieldWall: { bp: 3000 } } } } }));
    setSignatureDrop(1);
    process.env[PATCH_ENV] = file;
    const c = patchedGameContent();
    const drop = contentFor({ signatures: 1 });
    expect(c.hash).toBe(`${drop.hash}+wall30`);
    expect(c.economy.formation?.links?.shieldWall?.bp).toBe(3000);
    expect(c.economy.formation?.links?.shieldWall?.behindLu).toBe(drop.economy.formation?.links?.shieldWall?.behindLu);
    // the drop's own content is untouched
    expect(drop.economy.formation?.links?.shieldWall?.bp).toBe(3500);
  });
});

describe('reports of a drop run', () => {
  it.runIf(DROP1_ABOVE_LIVE)('name the drop and the content hash; a live run adds nothing', () => {
    const drop = contentFor({ signatures: 1 });
    expect(dropParams(drop, 1)).toEqual({ signatures: 1, contentHash: drop.hash });
    expect(dropParams(content, LIVE_SIGNATURE_DROP)).toEqual({});
    expect(dropTitle('Ageborn exploit proxies', 1)).toBe('Ageborn exploit proxies, signatures drop 1');
    expect(dropTitle('Ageborn exploit proxies', LIVE_SIGNATURE_DROP)).toBe('Ageborn exploit proxies');
    expect(dropReportDir('/r', 1)).toBe(path.join('/r', 'sig1'));
    expect(dropReportDir('/r', LIVE_SIGNATURE_DROP)).toBe('/r');
  });
});

describe('worker threads', () => {
  it.runIf(DROP1_ABOVE_LIVE)('play the same drop content as the main thread (AGEBORN_SIGNATURES is inherited)', async () => {
    delete process.env[PATCH_ENV];
    delete process.env[SIGNATURES_ENV];
    const live = await runJobs(jobs(), { workers: 0 });
    setSignatureDrop(1);
    const inline = await runJobs(jobs(), { workers: 0 });
    const pooled = await runJobs(jobs(), { workers: 2 });
    expect(pooled.results.map((r) => r.summary)).toEqual(inline.results.map((r) => r.summary));
    // drop 1's shoving Bonker and charging Tuskback change the state, so the hashes differ from the live run
    expect(inline.results.map((r) => r.summary.hash)).not.toEqual(live.results.map((r) => r.summary.hash));
  }, 120_000);
});

describe('sim-cli --signatures', () => {
  it('is accepted by the match-playing commands and documented in the help text', () => {
    for (const c of ['balance', 'exploits', 'strength', 'forts', 'lbs', 'match']) expect(COMMAND_FLAGS[c]).toContain('signatures');
    for (const c of ['economy', 'drops', 'csv', 'replay-verify']) expect(COMMAND_FLAGS[c]).not.toContain('signatures');
    expect(HELP).toContain('--signatures');
  });

  it('refuses an undefined drop before it plays anything', async () => {
    await expect(main(['match', '--signatures', '9'])).rejects.toThrow(/defined signature drop/);
    await expect(main(['drops', '--signatures', '1'])).rejects.toThrow(/unknown flag --signatures/);
    delete process.env[SIGNATURES_ENV];
    await expect(main(['balance', '--live-rows', '--matches', '2', '--no-mirror'])).rejects.toThrow(/--live-rows needs --signatures/);
  });

  it.runIf(DROP1_ABOVE_LIVE)('writes a report that names the drop and its content hash', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const err = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    try {
      const out = path.join(tmp, 'balance');
      const code = await main(['balance', '--signatures', '1', '--matches', '2', '--cards', 'woolly_rhino', '--card-format', 'w1.stone', '--no-mirror', '--no-scenarios', '--live-rows', '--workers', '0', '--out', out, '--no-gate']);
      expect(code).toBe(0);
      expect(process.env[SIGNATURES_ENV]).toBe('1');
      const r = JSON.parse(readFileSync(path.join(out, 'balance.json'), 'utf8')) as { title: string; params: Record<string, unknown>; data: { cards: { card: string; live?: unknown }[] } };
      expect(r.params['signatures']).toBe(1);
      // G1's reading: the card's live row beside its drop row
      expect(r.params['liveRows']).toBe(true);
      expect(r.data.cards.find((c) => c.card === 'woolly_rhino')?.live).toBeDefined();
      expect(r.params['contentHash']).toBe(contentFor({ signatures: 1 }).hash);
      expect(r.title).toMatch(/signatures drop 1$/);
      expect(readFileSync(path.join(out, 'balance.md'), 'utf8')).toContain('signatures drop 1');
    } finally {
      log.mockRestore();
      err.mockRestore();
    }
  }, 120_000);
});

describe("G1's live rows (A18.17.14, the lead's reading of 2026-12-21)", () => {
  const est = (value: number, half: number): Estimate => ({ value, lo: value - half, hi: value + half, n: 200 });
  const metric = 'Win-rate delta, x';

  it('passes a card within the bound of 0, or of its live row; a card the live content lacks is held to 0', () => {
    expect(g1Check('x', metric, est(1, 4), { delta: est(-20, 4), diff: est(21, 3) }, 6)).toMatchObject({ id: 'card.x', verdict: 'pass', note: 'passes against 0' });
    const vsLive = g1Check('x', metric, est(25, 4), { delta: est(23, 4), diff: est(2, 3) }, 6);
    expect(vsLive).toMatchObject({ id: 'card.x', verdict: 'pass', note: 'passes against its live row' });
    expect(vsLive.value).toContain('live 23.0');
    expect(vsLive.value).toContain('drop − live 2.0');
    expect(vsLive.target).toContain('estimate within ±6 points and its 95% CI within ±12');
    expect(g1Check('x', metric, est(25, 4), { delta: est(5, 4), diff: est(20, 3) }, 6).verdict).toBe('fail');
    const held = g1Check('legion', metric, est(8, 5), null, 6);
    expect(held.verdict).toBe('fail');
    expect(held.note).toContain('held to 0');
    expect(g1Check('legion', metric, est(1, 4), null, 6).verdict).toBe('pass');
  });

  it('judges each reading on the estimate, with its 95% CI within twice the bound (the lead\'s rule of 2026-12-23)', () => {
    // inside the bound with a CI inside twice the bound: a pass, though the CI reaches past the bound
    expect(estimateWithinCheck('c', 'm', est(-0.8, 6.4), 6)).toMatchObject({ verdict: 'pass' });
    expect(estimateWithinCheck('c', 'm', est(2.9, 2.9), 3)).toMatchObject({ verdict: 'pass', target: 'estimate within ±3 points and its 95% CI within ±6' });
    // the estimate outside: a fail, however narrow the CI
    expect(estimateWithinCheck('c', 'm', est(-8.2, 2.8), 3).verdict).toBe('fail');
    expect(estimateWithinCheck('c', 'm', est(3.1, 0.5), 3).verdict).toBe('fail');
    // the estimate inside but the CI past twice the bound: an undersized run fails, and says so
    const wide = estimateWithinCheck('c', 'm', est(1, 5.5), 3);
    expect(wide.verdict).toBe('fail');
    expect(wide.note).toContain('CI wider than ±6');
    // both readings of a card follow the rule: the live reading passes a card whose CI against 0 is too wide
    expect(g1Check('x', metric, est(5, 8), { delta: est(4, 8), diff: est(1, 10) }, 6)).toMatchObject({ verdict: 'pass', note: 'passes against its live row' });
    expect(g1Check('x', metric, est(5, 8), { delta: est(4, 8), diff: est(1, 13) }, 6)).toMatchObject({ verdict: 'fail' });
  });

  it("pairs the drop row with the live row by seed (a seed without its pair is left out)", () => {
    const res = (seed: number, subject: 0 | 1, winner: 0 | 1 | null): JobResult => ({ subject, summary: { seed, winner } }) as unknown as JobResult;
    // seed 1: drop 1 against live 0; seed 2: drop 0.5 against live 0; seed 3 has no live row
    const drop = [res(1, 0, 0), res(1, 1, 1), res(2, 0, 1), res(2, 1, 1), res(3, 0, 0)];
    const live = [res(1, 0, 1), res(1, 1, 0), res(2, 0, 1), res(2, 1, 0)];
    expect(rowDiff(drop, live)).toMatchObject({ value: 75, n: 2 });
  });

  it.runIf(DROP1_ABOVE_LIVE)("plays each changed card's row on the live rules too (same window, seeds and plans); the Legion has none", () => {
    const drop1 = contentFor({ signatures: 1 });
    expect(content.units['legion' as CardId]).toBeUndefined();
    const o = { ...balanceDefaults('smoke'), pairsPerCard: 3, mirror: false, cardFormat: 'w1.bronze' as FormatId, workers: 0 };
    const tests = selectTests(drop1, ['minotaur', 'legion'] as CardId[]);
    const jobs = balanceJobs(drop1, { ...o, liveRows: true }, tests);
    const rows = (tag: string) => jobs.filter((j) => j.tag === tag).map((j) => ({ seed: j.seed, format: j.format, plans: j.plans, seats: j.seats, subject: j.subject }));
    expect(rows('live.card.minotaur')).toEqual(rows('card.minotaur'));
    expect(rows('live.card.minotaur')).toHaveLength(6);
    expect(jobs.filter((j) => j.tag === 'live.card.minotaur').every((j) => j.variant === 'live')).toBe(true);
    expect(jobs.filter((j) => j.tag === 'card.minotaur').every((j) => j.variant === undefined)).toBe(true);
    expect(rows('card.legion')).toHaveLength(6);
    expect(rows('live.card.legion')).toHaveLength(0);
    // every card a live row fields is on the live content (an empty slot is null)
    for (const j of jobs.filter((x) => x.variant === 'live')) {
      for (const plan of j.plans) for (const l of Object.values(plan)) for (const u of l?.units ?? []) if (u !== null) expect(content.units[u], u).toBeDefined();
    }
    // without the reading, the run is as before
    expect(balanceJobs(drop1, o, tests).some((j) => j.tag.startsWith('live.'))).toBe(false);
  });

  it("plays a probe's drop rows on its variant (today's card on the drop's content) and its live rows on the live game", () => {
    const drop1 = contentFor({ signatures: 1 });
    const o = { ...balanceDefaults('smoke'), pairsPerCard: 2, mirror: false, cardFormat: 'w1.bronze' as FormatId, workers: 0, liveRows: true, variant: 'revert.shield_bearer' };
    const jobs = balanceJobs(drop1, o, selectTests(drop1, ['shield_bearer'] as CardId[]));
    expect(jobs.filter((j) => j.tag === 'card.shield_bearer').map((j) => j.variant)).toEqual(Array(4).fill('revert.shield_bearer'));
    expect(jobs.filter((j) => j.tag === 'live.card.shield_bearer').map((j) => j.variant)).toEqual(Array(4).fill('live'));
    expect(COMMAND_FLAGS['balance']).toContain('variant');
  });

  it.runIf(DROP1_ABOVE_LIVE)('plays the live variant under drop 1 exactly as the live game', async () => {
    delete process.env[PATCH_ENV];
    delete process.env[SIGNATURES_ENV];
    const live = await runJobs(jobs(), { workers: 0 });
    setSignatureDrop(1);
    const asLive = await runJobs(jobs().map((j) => ({ ...j, variant: 'live' })), { workers: 0 });
    expect(asLive.results.map((r) => r.summary.hash)).toEqual(live.results.map((r) => r.summary.hash));
    expect(asLive.results.map((r) => r.summary.winner)).toEqual(live.results.map((r) => r.summary.winner));
  }, 120_000);
});
