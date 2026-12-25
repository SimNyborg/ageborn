// L0 (item 41 design 8.1, criterion 3): the board Worker's size with one and with two bundled game versions, as
// wrangler builds it for upload, and the cost of starting it (evaluating the script), measured in Node as a stand-in
// for the platform's start-up (V8 in both; Cloudflare's limit is on the script's start-up CPU).
// Run scripts/prev-engine.mjs first for the two-version build. Usage: node scripts/measure-bundle.mjs
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const SERVER = fileURLToPath(new URL('../', import.meta.url));
const OUT = path.join(SERVER, 'test/results/bundle');
const PREV = path.join(SERVER, 'test/results/prev/engine.mjs');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

function wranglerBuild(name, alias) {
  const dir = path.join(OUT, name);
  const args = ['wrangler', 'deploy', '--dry-run', '-c', 'board.wrangler.toml', '--outdir', dir];
  if (alias) args.push('--alias', `ageborn-prev-engine:${alias}`);
  execFileSync('npx', args, { cwd: SERVER, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' }, stdio: 'pipe' });
  const files = readdirSync(dir).filter((f) => f.endsWith('.js'));
  const raw = files.reduce((n, f) => n + statSync(path.join(dir, f)).size, 0);
  const gz = files.reduce((n, f) => n + gzipSync(readFileSync(path.join(dir, f)), { level: 9 }).length, 0);
  return { raw, gzip: gz };
}

async function startup(name, alias, minify) {
  const stub = path.join(OUT, 'cf-stub.mjs');
  writeFileSync(stub, 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }\n');
  const file = path.join(OUT, `${name}${minify ? '.min' : ''}.node.mjs`);
  await build({
    entryPoints: [path.join(SERVER, 'board/worker.ts')],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    minify,
    tsconfig: path.join(SERVER, 'tsconfig.json'),
    alias: { 'cloudflare:workers': stub, 'ageborn-prev-engine': alias ?? path.join(SERVER, 'board/prev.ts') },
    outfile: file,
    logLevel: 'warning',
  });
  const probe = `const t=performance.now();const m=await import(${JSON.stringify(file)});const a=performance.now()-t;const {VERSIONS}=m;console.log(JSON.stringify({importMs:a}));`;
  const runs = [];
  for (let i = 0; i < 9; i += 1) runs.push(JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', probe], { encoding: 'utf8' })).importMs);
  runs.sort((x, y) => x - y);
  return { bytes: statSync(file).size, gzip: gzipSync(readFileSync(file), { level: 9 }).length, importMsMedian: Math.round(runs[4] * 10) / 10, importMsMax: Math.round(runs[8] * 10) / 10 };
}

const hasPrev = existsSync(PREV);
const out = {
  at: new Date().toISOString(),
  node: process.version,
  wrangler: { one: wranglerBuild('one'), ...(hasPrev ? { two: wranglerBuild('two', PREV) } : {}) },
  startup: { one: await startup('one'), ...(hasPrev ? { two: await startup('two', PREV), twoMinified: await startup('two', PREV, true) } : {}) },
  prev: hasPrev ? JSON.parse(readFileSync(path.join(SERVER, 'test/results/prev/info.json'), 'utf8')) : null,
  limits: { gzipCriterion: 1_048_576, freeUncompressed: 64 * 1_048_576, startupMs: 1000 },
};
writeFileSync(path.join(SERVER, 'test/results/l0-bundle.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
