/**
 * Counter-matrix generator (DESIGN B4 Counter matrix): runs equal-gold 1v1 duels of every
 * collectable unit pair at L1 on a flat lane and writes `src/content/generated/counters.json`.
 * The duels run on the real sim (`src/sim/duel.ts`, build phase H2), so the bots' counter scores and
 * every Strong vs / Weak vs line match the game.
 *
 *   npx tsx tools/counters.ts           regenerate the file
 *   npx tsx tools/counters.ts --check   exit 1 when the file is stale (inputs changed)
 *   npx tsx tools/counters.ts --report  print the matrix summary (strongest and weakest matchups)
 *
 * The file is stale when the hash of the duel inputs (units, economy, battle rules, duel engine
 * and `SIM_VERSION`) differs from the one stored in it; `src/content/test/counters.test.ts` fails in CI then.
 *
 * Signature drops (DESIGN A18.17.13, docs/signatures/PLAN.md): `--signatures <n>` (or the env
 * `AGEBORN_SIGNATURES`) works on drop n's content (`contentFor({ signatures: n })`) and its own file,
 * `generated/counters.sig<n>.json`, whose input hash names the drop (`sig<n>-<hash>`). The live drop
 * (`LIVE_SIGNATURE_DROP`, 0 until drop 1 ships) is the plain run above, unchanged. Regenerate a drop's
 * matrix after each SIM milestone that changes one of its kinds and after each tuning pass, through
 * `S/bin/quiet.sh` while the machine is shared.
 *
 * Item 15 (the Future and Cosmic merge, behind its switch): `--merge15` (or the env `AGEBORN_MERGE15=1`) works on the
 * merged build of the drop (`contentFor({ signatures: n, merge15: true })`) and its own file,
 * `generated/counters.m15.sig<n>.json` (hash `m15-sig<n>-<hash>`), which `src/content/drops.ts` registers in
 * `MERGE15_COUNTERS`. The merged age has 40 troops, so its pairs are measured at their merged stats.
 *
 * The Samurai Age (item 15's phase 3, behind its switch): `--shogun` (or the env `AGEBORN_SHOGUN=1`) works on the
 * merged build with the age (`contentFor({ signatures: n, shogun: true })`) and its own file,
 * `generated/counters.shogun.sig<n>.json` (hash `shogun-sig<n>-<hash>`), registered in `SHOGUN_COUNTERS`.
 *
 * From drop 1 on the duels count a summoner's summons and a carrier's riders with their side from their spawn, and a
 * duel ends only when a side's cards and what they spawned are all down (`./counterDuel.ts`, the lead's decisions of
 * 2026-12-21); the live matrix of drop 0 keeps the sim's plain duel it was made with until the switch-on regenerates
 * it on drop 1.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { LIVE_SIGNATURE_DROP } from '../src/content';
import { buildTables, contentFor } from '../src/content/drops';
import { MERGE15_LIVE } from '../src/content/raw/merge15';
import { SHOGUN_LIVE } from '../src/content/raw/shogun';
import { buildCounterFile, counterInputHash, parseCounterFile, type DuelFn } from '../src/content/counters/matrix';
import { SIM_VERSION } from '../src/sim/replay';
import { counterDuelFor, SUMMONS_COUNT_FROM_DROP } from './counterDuel';

/** The env the tools share for the signature drop (GATES' `sim-cli --signatures`, PLAN section 6). */
const SIGNATURES_ENV = 'AGEBORN_SIGNATURES';

const argv = process.argv.slice(2);

/** The drop to work on: `--signatures <n>` or `--signatures=<n>`, else the env, else the live drop. */
function dropArg(): number {
  const i = argv.indexOf('--signatures');
  const eq = argv.find((a) => a.startsWith('--signatures='));
  const text = i >= 0 ? argv[i + 1] : eq !== undefined ? eq.slice('--signatures='.length) : process.env[SIGNATURES_ENV];
  if (text === undefined || text === '') return LIVE_SIGNATURE_DROP;
  const n = Number(text);
  if (!Number.isInteger(n) || n < 0) throw new Error(`--signatures wants a drop number, got "${text}"`);
  return n;
}

/** Item 15's merged build: `--merge15` or the env the tools share (`tools/lib/signatures.ts`). */
/** The Samurai Age (item 15's phase 3, behind its switch): `--shogun` or the env; it implies the merge. */
const shogun = !SHOGUN_LIVE && (argv.includes('--shogun') || process.env['AGEBORN_SHOGUN'] === '1');
const merged = shogun || (!MERGE15_LIVE && (argv.includes('--merge15') || process.env['AGEBORN_MERGE15'] === '1'));
const drop = dropArg();
const live = drop === LIVE_SIGNATURE_DROP && !merged;
const tables = buildTables({ signatures: drop, merge15: merged, shogun });
const content = contentFor({ signatures: drop, merge15: merged, shogun });
const fileName = shogun ? `counters.shogun.sig${drop}.json` : merged ? `counters.m15.sig${drop}.json` : live ? 'counters.json' : `counters.sig${drop}.json`;
const FILE = path.resolve(import.meta.dirname, '..', 'src', 'content', 'generated', fileName);
const label = path.basename(FILE);

const allUnits = tables.raw.ages.flatMap((t) => t.units);
const units = allUnits.filter((u) => !u.hidden);
const inputHash = counterInputHash(allUnits, tables.raw.economy, tables.raw.battle, SIM_VERSION);
/** A drop's file names its drop in the hash, so it never passes for the live matrix (or another drop's). */
const expectedHash = live ? inputHash : `${shogun ? 'shogun-' : merged ? 'm15-' : ''}sig${drop}-${inputHash}`;
/** The duel on the compiled content (the sim never reads the counter file): summons and riders count from drop 1. */
const simDuel: DuelFn = counterDuelFor(content, drop);
const countSummons = drop >= SUMMONS_COUNT_FROM_DROP;

function readCurrent(): ReturnType<typeof parseCounterFile> | null {
  try {
    return parseCounterFile(JSON.parse(readFileSync(FILE, 'utf8')));
  } catch {
    return null;
  }
}

/** Stable, reviewable JSON: one matrix row per line. */
function serialize(file: ReturnType<typeof buildCounterFile>): string {
  const rows = file.units.map((a) => `    ${JSON.stringify(a)}: ${JSON.stringify(file.matrixBp[a])}`);
  return [
    '{',
    `  "format": ${file.format},`,
    `  "engine": ${file.engine},`,
    `  "inputHash": ${JSON.stringify(file.inputHash)},`,
    `  "units": ${JSON.stringify(file.units)},`,
    '  "matrixBp": {',
    rows.join(',\n'),
    '  }',
    '}',
    '',
  ].join('\n');
}

function report(file: ReturnType<typeof parseCounterFile>): void {
  const pct = (bp: number): string => `${(bp / 100).toFixed(1)}%`;
  console.log(`counters: ${file.units.length} units, engine ${file.engine}, hash ${file.inputHash}`);
  for (const a of file.units) {
    const row = file.matrixBp[a] ?? {};
    const others = file.units.filter((b) => b !== a).map((b) => ({ b, m: row[b] ?? 5000 }));
    others.sort((x, y) => y.m - x.m);
    const top = others.slice(0, 3).map((o) => `${o.b} ${pct(o.m)}`).join(', ');
    const bottom = others.slice(-3).reverse().map((o) => `${o.b} ${pct(o.m)}`).join(', ');
    console.log(`${a.padEnd(20)} beats: ${top}\n${''.padEnd(20)} loses: ${bottom}`);
  }
}

const args = new Set(argv);
const current = readCurrent();
const regenerate = live ? 'npx tsx tools/counters.ts' : `npx tsx tools/counters.ts --signatures ${drop}${shogun ? ' --shogun' : merged ? ' --merge15' : ''}`;

if (args.has('--check')) {
  if (!current || current.inputHash !== expectedHash) {
    console.error(`${label} is stale (file ${current?.inputHash ?? 'missing'}, inputs ${expectedHash}). Run: ${regenerate}`);
    process.exit(1);
  }
  console.log(`${label} is up to date (${expectedHash}).`);
} else if (args.has('--report')) {
  if (!current) {
    console.error(`${label} is missing or malformed.`);
    process.exit(1);
  }
  report(current);
} else {
  const started = Date.now();
  let lastPct = -1;
  const built = buildCounterFile({ units, allUnits, economy: tables.raw.economy, battle: tables.raw.battle }, (done, total) => {
    const pct = Math.floor((done * 100) / total);
    if (pct % 10 === 0 && pct !== lastPct) {
      lastPct = pct;
      process.stdout.write(`\rcounters: ${pct}%`);
    }
  }, { duel: simDuel, version: SIM_VERSION });
  const file = { ...built, inputHash: expectedHash };
  writeFileSync(FILE, serialize(file));
  const pairs = (file.units.length * (file.units.length - 1)) / 2;
  const harness = countSummons ? 'summons and riders counted' : 'the plain sim duel';
  console.log(`\ncounters: wrote ${path.relative(process.cwd(), FILE)} (drop ${drop}${shogun ? ', with the Samurai Age' : merged ? ', merged' : ''}, ${harness}, ${pairs} pairs in ${Date.now() - started} ms)`);
}
