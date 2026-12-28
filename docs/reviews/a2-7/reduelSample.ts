/**
 * REV-A27 re-duel sample for the A2.7 counter regeneration: ten changed cells (4 live, 3 drop 1, 3 drop 2), chosen as
 * the largest move plus evenly spaced others, duelled again on this checkout's sim.
 *
 *   npx tsx docs/reviews/a2-7/reduelSample.ts <old-generated-dir> <new-generated-dir> [--off]
 *
 * Run on the A2.7 head without and with `--off` (the switch forced to 0) and on the base checkout (which has no
 * switch): each duel is compared with the old and the new file's cell.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { CompiledContent } from '../../../src/contracts';
import { contentFor } from '../../../src/content/drops';
import { duelPair, matrixBpOf, parseCounterFile } from '../../../src/content/counters/matrix';
import { counterDuelFor } from '../../../tools/counterDuel';

const [oldDir, newDir] = process.argv.slice(2);
const off = process.argv.includes('--off');
if (!oldDir || !newDir) throw new Error('usage: reduelSample.ts <old-dir> <new-dir> [--off]');
let n = 0;
let matchNew = 0;
let matchOld = 0;
for (const [drop, name, take] of [[0, 'counters.json', 4], [1, 'counters.sig1.json', 3], [2, 'counters.sig2.json', 3]] as const) {
  const before = parseCounterFile(JSON.parse(readFileSync(path.join(oldDir, name), 'utf8')));
  const after = parseCounterFile(JSON.parse(readFileSync(path.join(newDir, name), 'utf8')));
  const c0 = contentFor({ signatures: drop });
  const c = off ? ({ ...c0, battle: { ...c0.battle, reachRetarget: 0 } } as CompiledContent) : c0;
  const duel = counterDuelFor(c, drop);
  const changed: { a: string; b: string; o: number; w: number }[] = [];
  const u = after.units;
  for (let i = 0; i < u.length; i += 1) {
    for (let j = i + 1; j < u.length; j += 1) {
      const a = u[i] as string;
      const b = u[j] as string;
      const o = before.matrixBp[a]?.[b] ?? -1;
      const w = after.matrixBp[a]?.[b] ?? -1;
      if (o !== w) changed.push({ a, b, o, w });
    }
  }
  const big = changed.reduce((m, x) => (Math.abs(x.w - x.o) > Math.abs(m.w - m.o) ? x : m), changed[0] as (typeof changed)[number]);
  const pick = [big, ...Array.from({ length: take - 1 }, (_, k) => changed[Math.floor(((k + 1) * changed.length) / take)] as (typeof changed)[number])];
  for (const p of pick) {
    const got = matrixBpOf(duelPair(c, p.a, p.b, duel)).ab;
    n += 1;
    if (got === p.w) matchNew += 1;
    if (got === p.o) matchOld += 1;
    console.log(`${name} ${p.a} vs ${p.b}: old ${p.o} new ${p.w} duel ${got} -> ${got === p.w ? 'new' : got === p.o ? 'old' : 'neither'}`);
  }
}
console.log(`content hash (drop 0) ${contentFor({ signatures: 0 }).hash}${off ? ' (switch forced off)' : ''}: ${n} cells, equal to the new file ${matchNew}, to the old file ${matchOld}`);
