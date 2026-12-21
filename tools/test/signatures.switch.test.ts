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
import type { MatchJob } from '../lib/jobs';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import { baselinePlan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { SIGNATURES_ENV, dropContent, dropParams, dropReportDir, dropTitle, isDropRun, parseDrop, setSignatureDrop, signatureDrop } from '../lib/signatures';
import { COMMAND_FLAGS, HELP, main } from '../sim-cli';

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
  it('reads the drop from AGEBORN_SIGNATURES; unset is the live drop', () => {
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

  it("is drop n's content with --signatures n (the same object contentFor gives)", () => {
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
  it('name the drop and the content hash; a live run adds nothing', () => {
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
  it('play the same drop content as the main thread (AGEBORN_SIGNATURES is inherited)', async () => {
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
  });

  it('writes a report that names the drop and its content hash', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const err = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    try {
      const out = path.join(tmp, 'balance');
      const code = await main(['balance', '--signatures', '1', '--matches', '2', '--cards', 'woolly_rhino', '--card-format', 'w1.stone', '--no-mirror', '--no-scenarios', '--workers', '0', '--out', out, '--no-gate']);
      expect(code).toBe(0);
      expect(process.env[SIGNATURES_ENV]).toBe('1');
      const r = JSON.parse(readFileSync(path.join(out, 'balance.json'), 'utf8')) as { title: string; params: Record<string, unknown> };
      expect(r.params['signatures']).toBe(1);
      expect(r.params['contentHash']).toBe(contentFor({ signatures: 1 }).hash);
      expect(r.title).toMatch(/signatures drop 1$/);
      expect(readFileSync(path.join(out, 'balance.md'), 'utf8')).toContain('signatures drop 1');
    } finally {
      log.mockRestore();
      err.mockRestore();
    }
  }, 120_000);
});
