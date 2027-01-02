// Builds the previous release's engine for the board Worker (item 41 design 5.9): the game's `src/` at a git ref
// (default: origin/main, the deployed release), bundled with this server's adapters (`shared/engine.ts`,
// `shared/boardRun.ts`) into one ES module that exports `prevVersion`. The deploy passes it to wrangler:
//   wrangler deploy -c board.wrangler.toml --alias ageborn-prev-engine:./test/results/prev/engine.mjs
// `git archive` only reads the repository; the tree is extracted under test/results/prev (ignored by git).
//
// A release older than the board has no `core/matchLoop`; then the current one is added to the old tree (it only
// steps a sim and bots through their interfaces). A release before the board rules version gets a `boardVersionId`
// that names its runs as it did. Usage: node scripts/prev-engine.mjs [--ref <git ref>]
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVER = fileURLToPath(new URL('../', import.meta.url));
const REPO = path.resolve(SERVER, '..');
const args = process.argv.slice(2);
const ref = args.includes('--ref') ? args[args.indexOf('--ref') + 1] : 'origin/main';
const OUT = path.join(SERVER, 'test/results/prev');
const TREE = path.join(OUT, 'tree');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(TREE, { recursive: true });
const commit = execFileSync('git', ['-C', REPO, 'rev-parse', `${ref}^{commit}`], { encoding: 'utf8' }).trim();
const tar = execFileSync('git', ['-C', REPO, 'archive', '--format=tar', commit, 'src'], { maxBuffer: 1 << 30 });
execFileSync('tar', ['-x', '-C', TREE], { input: tar });

const core = path.join(TREE, 'src/core');
const added = [];
if (!existsSync(path.join(core, 'matchLoop.ts'))) {
  copyFileSync(path.join(REPO, 'src/core/matchLoop.ts'), path.join(core, 'matchLoop.ts'));
  writeFileSync(path.join(core, 'index.ts'), `${readFileSync(path.join(core, 'index.ts'), 'utf8')}\nexport * from './matchLoop';\n`);
  added.push('core/matchLoop');
}
// A release from before BOARD_RULES_VERSION has no `boardVersionId`; its runs named `<hash>.<SIM_VERSION>`, so the
// old engine keeps that id (the server must accept what that release's tabs send).
const board = path.join(TREE, 'src/meta/board.ts');
if (existsSync(board) && !/export function boardVersionId\b/.test(readFileSync(board, 'utf8'))) {
  writeFileSync(board, `${readFileSync(board, 'utf8')}\n/** Added by prev-engine.mjs: this release named its runs without a board rules version. */\nexport function boardVersionId(contentHash: string, simVersion: string): string {\n  return \`\${contentHash}.\${simVersion}\`;\n}\n`);
  added.push('meta/board boardVersionId');
}

/** `@/x` resolves into the old tree. */
const oldTree = {
  name: 'old-tree',
  setup(b) {
    b.onResolve({ filter: /^@\// }, (a) => {
      const base = path.join(TREE, 'src', a.path.slice(2));
      for (const p of [`${base}.ts`, path.join(base, 'index.ts'), base]) if (existsSync(p) && statSync(p).isFile()) return { path: p };
      return { errors: [{ text: `${a.path} is not in ${commit.slice(0, 8)}` }] };
    });
  },
};

writeFileSync(path.join(OUT, 'entry.ts'), `export { version as prevVersion } from ${JSON.stringify(path.join(SERVER, 'shared/engine.ts'))};\n`);
await build({
  entryPoints: [path.join(OUT, 'entry.ts')],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  outfile: path.join(OUT, 'engine.mjs'),
  plugins: [oldTree],
  logLevel: 'warning',
});
const info = { ref, commit, added, bytes: statSync(path.join(OUT, 'engine.mjs')).size };
writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 2));
console.log(JSON.stringify(info));
