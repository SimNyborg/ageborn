/**
 * Item 55 audit 2 (design): how different the AI Generals are, in data.
 * Run: npx tsx docs/design-history/item55-audit-2/design/generals.ts
 * Prints (1) the weight vectors and their distances, (2) the War Plan overlap between Generals (shared troops
 * per age, Jaccard), (3) how often each General appears on the War Path and in which roles, (4) the level
 * names next to what the level actually is.
 */
import { content } from '@/content';
import en from '@/i18n/warpath.en.json';

const G = content.generals;
const ids = G.order.filter((id) => id !== 'grogg' && id !== 'echo');
const W = ['aggr', 'turret', 'economy', 'greed', 'patience', 'legendary', 'hold'] as const;

console.log('## 1. Personality weights (A7.4) and the nearest other General');
const vec = (id: string) => W.map((k) => (G.list as any)[id].weights[k] as number);
const dist = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]!) ** 2, 0));
for (const id of ids) {
  const v = vec(id);
  const near = ids.filter((o) => o !== id).map((o) => [o, dist(v, vec(o))] as const).sort((a, b) => a[1] - b[1])[0]!;
  console.log(`${id.padEnd(11)} ${v.map((x) => String(x).padStart(3)).join(' ')}   nearest: ${near[0]} (${near[1].toFixed(0)})`);
}
console.log('(each weight becomes a multiplier 0.5 + w/100, A7.2; a distance of 10 moves no multiplier by more than 0.1)');

console.log('\n## 2. War Plans: troops shared with each other General, summed over 8 ages (of 56)');
const plan = (id: string) => (G.list as any)[id].warPlan as Record<string, { units: (string | null)[] }> | null;
const ages = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];
const shared = (a: string, b: string) => ages.reduce((s, age) => {
  const x = new Set((plan(a)?.[age]?.units ?? []).filter(Boolean));
  return s + (plan(b)?.[age]?.units ?? []).filter((u) => u && x.has(u)).length;
}, 0);
console.log('            ' + ids.map((i) => i.slice(0, 6).padStart(7)).join(''));
for (const a of ids) console.log(a.padEnd(12) + ids.map((b) => (a === b ? '   -   ' : String(shared(a, b)).padStart(7))).join(''));
// the core every General shares
for (const age of ages) {
  const sets = ids.map((id) => new Set((plan(id)?.[age]?.units ?? []).filter(Boolean)));
  const core = [...sets[0]!].filter((u) => sets.filter((s) => s.has(u)).length >= ids.length - 2);
  console.log(`  ${age.padEnd(10)} in ${ids.length - 2}+ of ${ids.length} plans: ${core.join(', ')}`);
}

console.log('\n## 3. War Path: Generals per level (80 main levels)');
const lv = Object.values(content.warPath.levels) as any[];
const main = lv.filter((l) => l.role !== 'side');
const byG = new Map<string, number>();
for (const l of main) byG.set(l.general, (byG.get(l.general) ?? 0) + 1);
console.log([...byG.entries()].sort((a, b) => b[1] - a[1]).map(([g, n]) => `${g} ${n}`).join(', '));
console.log('Roles in every region, in order:', [...new Set(main.map((l) => l.role))].join(' > '));
const rewards = new Map<string, number>();
for (const l of main) { const k = `${l.reward.amber} Amber${l.reward.capsule ? ' + ' + l.reward.capsule : ''}${l.reward.card ? ' + card' : ''}`; rewards.set(k, (rewards.get(k) ?? 0) + 1); }
console.log('First-clear rewards:', [...rewards.entries()].map(([k, n]) => `${k} ×${n}`).join('; '));
console.log(`Levels with a "teaches" tip: ${main.filter((l) => l.teaches).length} of ${main.length}`);
console.log(`Levels with a modifier: ${main.filter((l) => l.modifiers.length).length} of ${main.length}`);

console.log('\n## 4. Level name | role | General | modifier | ★★ goal');
const names = (en as any).warPath.level;
for (const l of main) {
  const [, age, n] = l.id.split('.');
  console.log(`${l.id.padEnd(16)} ${String(names[age]?.[n]).padEnd(24)} ${l.role.padEnd(10)} ${l.general.padEnd(10)} ${(l.modifiers[0] ?? '-').padEnd(13)} ${l.goal2.kind}`);
}
