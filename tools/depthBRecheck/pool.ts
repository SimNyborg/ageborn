/**
 * DEPTH-B-RECHECK: pools two or more `rating --mode full` runs (different `--seed`, same everything else) into one fit.
 *
 * Pools the raw counts, not the fits: each level-edge cell's score and matches, and each adjacent-tier pair's score
 * and matches, are summed over the runs; then the same fits as `tools/rating.ts` (`fitEdge`, `eloPoints`,
 * `refitAnchors`) run on the sums. Writes a file in the shape `criterion3.ts` reads (`data.edges`, `data.anchors.refit`)
 * and prints each run and the pool side by side.
 *
 *   npx tsx tools/depthBRecheck/pool.ts reports/dbr/pooled.json reports/dbr/rating/rating.json reports/dbr/rating2/rating.json
 */
import { writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { proportion } from '../lib/stats';
import { eloPoints, fitEdge, refitAnchors, type EdgeObs } from '../rating';

interface Est {
  value: number;
  lo: number;
  hi: number;
  n: number;
}
interface RunJson {
  params: Record<string, unknown>;
  data: {
    edgeCells: { level: number; k: number; format: string; matches: number; winRate: Est }[];
    edges: { level: number; value: number; lo: number; hi: number }[];
    edgeAll: { level: number; value: number; lo: number; hi: number };
    pairs: { lo: number; hi: number; rate: Est; points: number; pointsLo: number; pointsHi: number }[];
    anchors: { refit: number[] };
  };
}

const [outFile, ...files] = process.argv.slice(2);
if (!outFile || files.length < 2) throw new Error('usage: pool.ts <out.json> <run1.json> <run2.json> [...]');
const runs = files.map((f) => JSON.parse(readFileSync(f, 'utf8')) as RunJson);

const score = (e: Est): number => Math.round((e.value / 100) * e.n * 2) / 2;
const levels = [...new Set(runs[0]!.data.edgeCells.map((c) => c.level))];

const edges = levels.map((level) => {
  const obs: EdgeObs[] = [];
  for (const r of runs) for (const c of r.data.edgeCells.filter((x) => x.level === level)) obs.push({ k: c.k, score: score(c.winRate), n: c.winRate.n });
  return { level, ...fitEdge(obs) };
});
const allObs: EdgeObs[] = runs.flatMap((r) => r.data.edgeCells.map((c) => ({ k: c.k, score: score(c.winRate), n: c.winRate.n })));
const edgeAll = { level: 0, ...fitEdge(allObs) };

const pairs = runs[0]!.data.pairs.map((p0) => {
  let s = 0;
  let n = 0;
  for (const r of runs) {
    const p = r.data.pairs.find((x) => x.lo === p0.lo && x.hi === p0.hi)!;
    s += score(p.rate);
    n += p.rate.n;
  }
  const rate = proportion(s, n);
  return { lo: p0.lo, hi: p0.hi, rate, points: eloPoints(rate.value / 100), pointsLo: eloPoints(rate.lo / 100), pointsHi: eloPoints(rate.hi / 100) };
});
const refit = refitAnchors(new Map(pairs.filter((p) => p.hi === p.lo + 1).map((p) => [p.lo, p.points] as const)));

// levelPoints as `tools/rating.ts` and `levelStep.ts` derive them: the nearest measured level's edge (ties to the
// lower level), rounded to 10; index 0 unused (set to level 1's).
const nearest = (es: { level: number; value: number }[], l: number): number => {
  let best = es[0]!;
  for (const e of es) if (Math.abs(e.level - l) < Math.abs(best.level - l)) best = e;
  return Math.round(best.value / 10) * 10;
};
const levelPoints = (es: { level: number; value: number }[]): number[] => Array.from({ length: 11 }, (_, l) => nearest(es, Math.max(1, l)));

const f = (x: number): string => x.toFixed(0);
const iv = (v: number, lo: number, hi: number): string => `${f(v)} [${f(lo)}, ${f(hi)}]`;
const names = [...runs.map((r) => `seed ${String(r.params['seed'])}`), 'pooled'];
console.log(`| Measure | ${names.join(' | ')} |`);
console.log(`|---|${names.map(() => '---').join('|')}|`);
for (const level of levels) {
  const cells = runs.map((r) => r.data.edges.find((e) => e.level === level)!);
  const p = edges.find((e) => e.level === level)!;
  console.log(`| Level edge L${level} | ${[...cells, p].map((e) => iv(e.value, e.lo, e.hi)).join(' | ')} |`);
}
console.log(`| Level edge, pooled over levels | ${[...runs.map((r) => r.data.edgeAll), edgeAll].map((e) => iv(e.value, e.lo, e.hi)).join(' | ')} |`);
for (const p of pairs) {
  const cells = runs.map((r) => r.data.pairs.find((x) => x.lo === p.lo && x.hi === p.hi)!);
  console.log(`| Pair ${p.lo}-${p.hi} | ${[...cells, p].map((x) => iv(x.points, x.pointsLo, x.pointsHi)).join(' | ')} |`);
}
console.log(`| Anchors | ${[...runs.map((r) => r.data.anchors.refit), refit].map((a) => a.join(', ')).join(' | ')} |`);
console.log(`| levelPoints L1-L10 | ${[...runs.map((r) => levelPoints(r.data.edges.filter((e) => e.level > 0))), levelPoints(edges)].map((a) => a.slice(1).join(', ')).join(' | ')} |`);

writeFileSync(outFile, JSON.stringify({ params: { seed: 1, pooled: true, sources: files }, data: { edges: [...edges, edgeAll], pairs, anchors: { refit }, levelPoints: levelPoints(edges) } }, null, 1));
console.log(`\nwrote ${outFile}`);
