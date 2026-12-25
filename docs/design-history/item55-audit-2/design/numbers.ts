/**
 * Item 55 audit 2 (design): round and uniform numbers in the live unit tables.
 * Run: npx tsx docs/design-history/item55-audit-2/design/numbers.ts
 * Reads `raw` (live tables, signature drops off) and prints plain-text tables.
 */
import { raw } from '@/content/raw';
import { content, isReleased } from '@/content';

type U = any;
const units: U[] = (raw.ages as any[]).flatMap((a) => a.units).filter((u: U) => u.id !== 'training_dummy');
const P: Record<string, number> = Object.fromEntries(Object.values(raw.ageScale as any).map((a: any) => [a.id, a.pBp / 10000]));
const ages = (raw.ages as any[]).map((a) => a.age);

function count<T>(xs: T[]): Map<T, number> { const m = new Map<T, number>(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return m; }
function top(m: Map<any, number>, n = 12): string { return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k}×${v}`).join('  '); }
const pct = (a: number, b: number) => `${((100 * a) / Math.max(1, b)).toFixed(0)}%`;

console.log(`# Units: ${units.length} (training dummy left out), released: ${units.filter((u) => isReleased(content, u.id)).length}`);

// 1. Cost and train time by rarity and role: is the price set by the slot, not by the card?
console.log('\n## 1. Gold cost by rarity (all ages)');
for (const r of ['common', 'rare', 'epic', 'legendary']) {
  const us = units.filter((u) => u.rarity === r);
  console.log(`${r.padEnd(10)} n=${String(us.length).padStart(3)}  cost: ${top(count(us.map((u) => u.cost)))}   trainMs: ${top(count(us.map((u) => u.trainMs)), 6)}`);
}
console.log('\n## 1b. Gold cost by role group (all ages)');
for (const [g, n] of count(units.map((u) => u.group))) {
  const us = units.filter((u) => u.group === g);
  console.log(`${String(g).padEnd(12)} n=${String(n).padStart(3)}  cost: ${top(count(us.map((u) => u.cost)))}  speed: ${top(count(us.map((u) => u.speed)), 5)}`);
}
const distinctCosts = new Set(units.map((u) => u.cost));
console.log(`\nDistinct gold costs over ${units.length} units: ${[...distinctCosts].sort((a, b) => a - b).join(', ')}`);
console.log(`Distinct train times: ${[...new Set(units.map((u) => u.trainMs))].sort((a, b) => a - b).join(', ')}`);

// 2. Roundness per field and age
console.log('\n## 2. Share of values that are multiples of 10 (and of 50), per age');
const fields: [string, (u: U) => number | undefined][] = [
  ['hp', (u) => u.hp],
  ['damage', (u) => u.attacks[0]?.damage],
  ['intervalMs', (u) => u.attacks[0]?.intervalMs],
  ['range', (u) => u.attacks[0]?.range],
  ['speed', (u) => u.speed],
];
console.log('age        ' + fields.map(([f]) => f.padEnd(14)).join(''));
for (const a of ages) {
  const us = units.filter((u) => u.age === a);
  const row = fields.map(([, f]) => {
    const v = us.map(f).filter((x): x is number => typeof x === 'number');
    return `${pct(v.filter((x) => x % 10 === 0).length, v.length)}/${pct(v.filter((x) => x % 50 === 0).length, v.length)}`.padEnd(14);
  });
  console.log(a.padEnd(11) + row.join(''));
}
console.log('(a uniform random integer is a multiple of 10 about 10% of the time; designers tune to a grid, so a high share is normal for intervals and ranges, the tell is a share that does not change with the card)');

// 3. Attack interval and speed: how many distinct values
console.log('\n## 3. Distinct attack intervals and speeds');
console.log('intervalMs:', top(count(units.map((u) => u.attacks[0]?.intervalMs ?? 'none')), 20));
console.log('speed     :', top(count(units.map((u) => u.speed)), 20));

// 4. Age scaling: HP and damage of each slot's card against the Stone card of the same slot, divided by P
console.log('\n## 4. The seven slot cards per age: HP and damage as a multiple of the Stone card, against the age power P');
const SLOT = (u: U) => `${u.rarity}/${u.group}`;
const firstOf = (a: string) => new Map((units.filter((u) => u.age === a) as U[]).reverse().map((u) => [SLOT(u), u]));
const stone = firstOf('stone');
for (const a of ages.slice(1)) {
  const m = firstOf(a);
  const cells: string[] = [];
  for (const [slot, s] of stone) {
    const u = m.get(slot);
    if (!u || !u.attacks[0] || !s.attacks[0]) continue;
    const hp = u.hp / s.hp / P[a]!;
    cells.push(`${u.id}:${hp.toFixed(2)}`);
  }
  console.log(`${a.padEnd(10)} P=${P[a]!.toFixed(2)}  HP/(Stone HP × P): ${cells.join('  ')}`);
}

// 5. Abilities
console.log('\n## 5. Abilities');
const none = units.filter((u) => u.abilities.length === 0);
console.log(`Units with no ability: ${none.length} of ${units.length} (${pct(none.length, units.length)})`);
for (const a of ages) { const us = units.filter((u) => u.age === a); console.log(`  ${a.padEnd(10)} ${us.filter((u) => u.abilities.length === 0).length}/${us.length}: ${us.filter((u) => u.abilities.length === 0).map((u) => u.id).join(', ')}`); }
console.log('Ability kinds:', top(count(units.flatMap((u) => u.abilities.map((x: any) => x.kind))), 40));

// 6. Cross-age twins: same rarity, group, ability kinds, attack shape; stats within 15% after dividing by P
console.log('\n## 6. Cross-age twins (same rarity, group, ability kinds and hit shape; HP, DPS and range within 15% after dividing by P; same cost)');
const sig = (u: U) => [u.rarity, u.group, u.cost, u.abilities.map((x: any) => x.kind).sort().join('+'), u.attacks[0]?.dmgType ?? '-', u.attacks[0]?.hitsAir ? 'air' : 'gnd', u.attacks[0]?.splashRadius ? 'splash' : 'single', u.attacks.length].join('|');
const dps = (u: U) => (u.attacks[0] ? (u.attacks[0].damage * 1000) / u.attacks[0].intervalMs : 0);
const near = (x: number, y: number) => Math.abs(x - y) <= 0.15 * Math.max(x, y);
let twins = 0;
const groups = new Map<string, U[]>();
for (const u of units) { const k = sig(u); groups.set(k, [...(groups.get(k) ?? []), u]); }
const chains: string[] = [];
for (const [k, us] of groups) {
  const ageSet = new Set(us.map((u) => u.age));
  if (ageSet.size < 2) continue;
  const linked = us.filter((u) => us.some((v) => v.age !== u.age && near(u.hp / P[u.age]!, v.hp / P[v.age]!) && near(dps(u) / P[u.age]!, dps(v) / P[v.age]!) && near(u.attacks[0]?.range ?? 0, v.attacks[0]?.range ?? 0)));
  if (linked.length >= 2) { twins += linked.length; chains.push(`${k}\n    ${linked.map((u) => u.id).join(', ')}`); }
}
console.log(chains.join('\n'));
console.log(`\nUnits in a twin set: ${twins} of ${units.length} (${pct(twins, units.length)})`);
