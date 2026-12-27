/**
 * Re-duel proof for the A2.7 reach-retarget regeneration of the counter matrices (SIM_VERSION 10.1.0): every pair whose
 * cell moved is duelled again on today's sim with `battle.reachRetarget` on and off. On must give the new file's cell,
 * off the old file's (the matrix moved because of the switch, not because of anything else); a sample of unchanged pairs
 * must give their cell both ways.
 *
 *   npx tsx tools/retargetReduel.ts <old-dir>   (the old counters.json, counters.sig1.json, counters.sig2.json)
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { CompiledContent } from '../src/contracts';
import { contentFor } from '../src/content/drops';
import { duelPair, matrixBpOf, parseCounterFile } from '../src/content/counters/matrix';
import { counterDuelFor } from './counterDuel';

const oldDir = process.argv[2];
if (!oldDir) throw new Error('usage: npx tsx tools/retargetReduel.ts <old-dir>');
const GEN = path.resolve(import.meta.dirname, '..', 'src', 'content', 'generated');

for (const [drop, name] of [
  [0, 'counters.json'],
  [1, 'counters.sig1.json'],
  [2, 'counters.sig2.json'],
] as const) {
  const before = parseCounterFile(JSON.parse(readFileSync(path.join(oldDir, name), 'utf8')));
  const after = parseCounterFile(JSON.parse(readFileSync(path.join(GEN, name), 'utf8')));
  const c = contentFor({ signatures: drop });
  const off = { ...c, battle: { ...c.battle, reachRetarget: 0 } } as CompiledContent;
  const duelOn = counterDuelFor(c, drop);
  const duelOff = counterDuelFor(off, drop);
  const changed: [string, string][] = [];
  const same: [string, string][] = [];
  const units = after.units;
  for (let i = 0; i < units.length; i += 1) {
    for (let j = i + 1; j < units.length; j += 1) {
      const a = units[i] as string;
      const b = units[j] as string;
      if ((before.matrixBp[a]?.[b] ?? -1) !== (after.matrixBp[a]?.[b] ?? -1)) changed.push([a, b]);
      else if ((i * 31 + j) % 97 === 0) same.push([a, b]);
    }
  }
  let onOk = 0;
  let offOk = 0;
  for (const [a, b] of changed) {
    if (matrixBpOf(duelPair(c, a, b, duelOn)).ab === after.matrixBp[a]?.[b]) onOk += 1;
    if (matrixBpOf(duelPair(off, a, b, duelOff)).ab === before.matrixBp[a]?.[b]) offOk += 1;
  }
  let sameOk = 0;
  for (const [a, b] of same) {
    const want = after.matrixBp[a]?.[b];
    if (matrixBpOf(duelPair(c, a, b, duelOn)).ab === want && matrixBpOf(duelPair(off, a, b, duelOff)).ab === want) sameOk += 1;
  }
  console.log(`${name}: ${changed.length} changed pairs: on reproduces the new cell ${onOk}/${changed.length}, off the old cell ${offOk}/${changed.length}; unchanged sample ${sameOk}/${same.length} both ways`);
}
