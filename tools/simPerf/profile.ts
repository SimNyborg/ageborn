/**
 * SIM-PERF: reads a V8 `.cpuprofile` (from `node --cpu-prof --import tsx tools/simPerf/identity.ts --bench ...`) and
 * prints where the time goes: self time by function, and inclusive time of the `src/sim` functions (each function's
 * own samples plus everything it called, counted once per sample however deep the recursion).
 *
 *   npx tsx tools/simPerf/profile.ts <file.cpuprofile> [--top 25] [--filter src/sim]
 */
import { readFileSync } from 'node:fs';

interface Node {
  id: number;
  callFrame: { functionName: string; url: string; lineNumber: number };
  children?: number[];
}
interface Profile {
  nodes: Node[];
  samples: number[];
  timeDeltas: number[];
}

const args = process.argv.slice(2);
const file = args[0] as string;
const top = Number(args[args.indexOf('--top') + 1] ?? 25) || 25;
const filter = args.includes('--filter') ? (args[args.indexOf('--filter') + 1] as string) : 'src/sim';
const p = JSON.parse(readFileSync(file, 'utf8')) as Profile;

const byId = new Map(p.nodes.map((n) => [n.id, n] as const));
const parent = new Map<number, number>();
for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const label = (n: Node): string => {
  const url = n.callFrame.url.replace(/^.*\/ageborn\//, '');
  return `${n.callFrame.functionName || '(anon)'} ${url}:${n.callFrame.lineNumber + 1}`;
};

const self = new Map<string, number>();
const incl = new Map<string, number>();
let total = 0;
p.samples.forEach((id, k) => {
  const dt = (p.timeDeltas[k] ?? 0) / 1000;
  total += dt;
  const n = byId.get(id) as Node;
  self.set(label(n), (self.get(label(n)) ?? 0) + dt);
  const seen = new Set<string>();
  for (let cur: number | undefined = id; cur !== undefined; cur = parent.get(cur)) {
    const l = label(byId.get(cur) as Node);
    if (seen.has(l)) continue;
    seen.add(l);
    incl.set(l, (incl.get(l) ?? 0) + dt);
  }
});

const pct = (ms: number): string => `${((ms * 100) / total).toFixed(1)}%`;
const show = (title: string, m: Map<string, number>, keep: (l: string) => boolean): void => {
  console.log(`\n## ${title}\n\n| ms | share | function |\n|---|---|---|`);
  for (const [l, ms] of [...m].filter(([l]) => keep(l)).sort((a, b) => b[1] - a[1]).slice(0, top)) console.log(`| ${ms.toFixed(0)} | ${pct(ms)} | ${l} |`);
};
console.log(`${file}: ${total.toFixed(0)} ms sampled`);
show('Self time, all', self, () => true);
show(`Inclusive time, ${filter}`, incl, (l) => l.includes(filter));
