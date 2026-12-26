/**
 * Item 55 audit 2 (design): powers, turrets, forts and the reward tables in numbers.
 * Run: npx tsx docs/design-history/item55-audit-2/design/rest.ts
 */
import { raw } from '@/content/raw';
import { content } from '@/content';
const count = (xs: unknown[]) => { const m = new Map<string, number>(); for (const x of xs) m.set(String(x), (m.get(String(x)) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join('  '); };
const P = raw.powers as any[];
console.log(`## Powers: ${P.length}`);
console.log('cost      :', count(P.map((p) => p.cost ?? p.goldCost ?? p.price)));
console.log('reloadMs  :', count(P.map((p) => p.reloadMs ?? p.cooldownMs)));
console.log('slot      :', count(P.map((p) => p.slot)), ' source:', count(P.map((p) => p.source)));
const T = (raw.ages as any[]).flatMap((a) => a.turrets);
console.log(`\n## Turrets: ${T.length}`);
console.log('cost      :', count(T.map((t) => t.cost)));
console.log('rarity    :', count(T.map((t) => t.rarity)));
const F = (raw.ages as any[]).flatMap((a) => a.forts ?? []);
console.log(`\n## Forts: ${F.length}`);
console.log('cost      :', count(F.map((f) => f.cost)), ' hp:', count(F.map((f) => f.hp)).slice(0, 120));
console.log('\n## Reward amounts across the meta (how many distinct values)');
const road = (content.trophyRoad as any).nodes.flatMap((n: any) => n.rewards.filter((r: any) => r.kind === 'amber' || r.kind === 'dust').map((r: any) => `${r.kind} ${r.amount}`));
console.log('Trophy Road Amber/Dust :', count(road).slice(0, 300));
console.log('Quests                 :', count((content.quests as any).daily.flatMap((q: any) => q.rewards.map((r: any) => `${r.kind} ${r.amount ?? ''}`))));
console.log('Feats                  :', count((content.feats as any).order.map((id: string) => `dust ${(content.feats as any).list[id].dust}`)));
console.log('War Path first clears  :', count((Object.values(content.warPath.levels) as any[]).map((l) => `amber ${l.reward.amber}`)));
