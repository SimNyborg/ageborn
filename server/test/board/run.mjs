// Bundles each test/board/*.test.ts with esbuild (the `@/` paths and the game's TypeScript) and runs them with node:test.
import { build } from 'esbuild';
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const server = fileURLToPath(new URL('../../', import.meta.url));
const only = process.argv.slice(2);
const files = readdirSync(here).filter((f) => f.endsWith('.test.ts') && (only.length === 0 || only.some((o) => f.includes(o))));
await build({
  entryPoints: files.map((f) => `${here}${f}`),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  tsconfig: `${server}tsconfig.json`,
  outdir: `${server}test/results/board`,
  outExtension: { '.js': '.mjs' },
  logLevel: 'warning',
});
const out = files.map((f) => `${server}test/results/board/${f.replace(/\.ts$/, '.mjs')}`);
const r = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...out], { stdio: 'inherit' });
process.exit(r.status ?? 1);
