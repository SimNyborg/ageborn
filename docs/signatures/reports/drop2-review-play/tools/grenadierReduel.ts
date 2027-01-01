/**
 * DROP2-NUMBERS: the re-duel proof for the regenerated drop 2 counter files after the Grenadier's HP 253 → 262, and
 * the G2 cells of his named counters and of the cards that name him. For every pair whose cell moved, a fresh duel on
 * today's content must give the new cell and a duel on the content with the Grenadier at 253 the old one; a sample of
 * unchanged pairs must give their cell both ways. `reachOff` also switches A2.7's reach retarget off for the old side
 * (the item 15 files were last made before A2.7).
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/grenadierReduel.ts <old-dir> <file> [merge15|shogun] [reachOff]
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { CompiledContent } from '../../../../../src/contracts';
import { contentFor } from '../../../../../src/content/drops';
import { duelPair, matrixBpOf, parseCounterFile } from '../../../../../src/content/counters/matrix';
import { counterDuelFor } from '../../../../../tools/counterDuel';

const [oldDir, name, build, reach] = process.argv.slice(2);
if (!oldDir || !name) throw new Error('usage: grenadierReduel.ts <old-dir> <file> [merge15|shogun] [reachOff]');
const GEN = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..', 'src', 'content', 'generated');
const before = parseCounterFile(JSON.parse(readFileSync(path.join(oldDir, name), 'utf8')));
const after = parseCounterFile(JSON.parse(readFileSync(path.join(GEN, name), 'utf8')));
const c = contentFor({ signatures: 2, ...(build === 'merge15' ? { merge15: true } : build === 'shogun' ? { shogun: true } : {}) });
const g = c.units['grenadier'];
if (!g) throw new Error('no grenadier');
// the old Grenadier: HP 253 at every level (the level table scales the base HP)
const oldUnits = { ...c.units, grenadier: { ...g, hp: 253 } };
const old: CompiledContent = { ...c, units: oldUnits, ...(reach === 'reachOff' ? { battle: { ...c.battle, reachRetarget: 0 } } : {}) } as CompiledContent;
const duelNew = counterDuelFor(c, 2);
const duelOld = counterDuelFor(old, 2);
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
let newOk = 0;
let oldOk = 0;
let withGren = 0;
const miss: string[] = [];
for (const [a, b] of changed) {
  if (a === 'grenadier' || b === 'grenadier') withGren += 1;
  const n = matrixBpOf(duelPair(c, a, b, duelNew)).ab === after.matrixBp[a]?.[b];
  const o = matrixBpOf(duelPair(old, a, b, duelOld)).ab === before.matrixBp[a]?.[b];
  if (n) newOk += 1;
  if (o) oldOk += 1;
  if (!n || !o) miss.push(`${a}-${b}`);
}
let sameOk = 0;
for (const [a, b] of same) {
  const want = after.matrixBp[a]?.[b];
  if (matrixBpOf(duelPair(c, a, b, duelNew)).ab === want && matrixBpOf(duelPair(old, a, b, duelOld)).ab === want) sameOk += 1;
}
console.log(`${name}: ${before.hash} -> ${after.hash}; ${changed.length} changed pairs (${withGren} with the Grenadier): new cell ${newOk}/${changed.length}, old cell ${oldOk}/${changed.length}; unchanged sample ${sameOk}/${same.length} both ways${miss.length ? `; misses ${miss.slice(0, 12).join(' ')}` : ''}`);
const cell = (m: typeof after, a: string, b: string): number | undefined => m.matrixBp[a]?.[b];
for (const [a, b] of [['corsair', 'grenadier'], ['highlander', 'grenadier'], ['voltigeurs', 'grenadier'], ['grenadier', 'cuirassier'], ['grenadier', 'dragoon']] as const) {
  console.log(`G2 ${a} vs ${b}: ${cell(before, a, b)} -> ${cell(after, a, b)} (bar 6000)`);
}
