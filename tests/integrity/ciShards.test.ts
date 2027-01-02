/**
 * CI splits the browser suite over machines (`.github/workflows/ci.yml`, job `e2e`). A project left out of the list, or a
 * shard left out of a project, would let its tests stop running without anything turning red. This reads the workflow's
 * matrix and `playwright.config.ts` and holds the two together.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
const config = readFileSync('playwright.config.ts', 'utf8');

/** The matrix rows of the e2e job: each part's name, its browsers and its Playwright arguments. */
const rows = [...workflow.matchAll(/\{ part: ([\w-]+), browsers: ([\w ]+), args: '([^']+)' \}/g)].map((m) => ({ part: m[1]!, browsers: m[2]!.split(' '), args: m[3]! }));
const projectsOf = (args: string): string[] => [...args.matchAll(/--project=([\w-]+)/g)].map((m) => m[1]!);

describe('the browser suite in CI', () => {
  it('runs every Playwright project, each shard of it exactly once', () => {
    const projects = [...config.matchAll(/\bname: '([\w-]+)'/g)].map((m) => m[1]!);
    expect(projects).toEqual(expect.arrayContaining(['chromium', 'webkit', 'webkit-phone', 'firefox']));
    for (const p of projects) {
      const mine = rows.filter((r) => projectsOf(r.args).includes(p));
      const shards = mine.map((r) => /--shard=(\d+)\/(\d+)/.exec(r.args)).map((m) => (m ? [Number(m[1]), Number(m[2])] : [1, 1]));
      const of = shards[0]?.[1];
      expect(shards, p).toEqual(Array.from({ length: of ?? 0 }, (_, i) => [i + 1, of]));
      expect(shards.length, `${p} runs in CI`).toBeGreaterThan(0);
    }
  });

  it('names no unknown project, gives every part its own name and installs the browsers it needs', () => {
    expect(new Set(rows.map((r) => r.part)).size).toBe(rows.length);
    for (const r of rows) {
      for (const p of projectsOf(r.args)) {
        expect(config, `${r.part}: ${p}`).toContain(`name: '${p}'`);
        expect(r.browsers, `${r.part} installs what ${p} runs in`).toContain(p.replace('-phone', ''));
      }
    }
    // the matrix is what the job runs
    expect(workflow).toContain('npm run test:e2e -- ${{ matrix.args }}');
    expect(workflow).toContain('fail-fast: false');
  });
});
