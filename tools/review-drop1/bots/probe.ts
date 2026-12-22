import { contentFor } from '@/content/drops';
import { plannedGenerals, generalPlan } from '../../signatures/rows';
const c = contentFor({ signatures: 1 });
console.log('formats', Object.keys(c.formats).join(' '));
for (const f of ['short','w1.stone','w1.bronze','w1.medieval']) console.log(f, c.formats[f as never] ? (c.formats[f as never] as any).ages : 'MISSING', plannedGenerals(c, f as never).join(','));
const g = (c as any).generals; console.log('generals', g.order.join(','));
for (const id of g.order) console.log(id, g.list[id].personality);
const sig = Object.values(c.units).filter((u: any) => u.abilities?.some((a: any) => ['raider','cover','momentum','testudo','periodicShieldAura','shove','shatter','hardened'].includes(a.kind)) || u.signature);
for (const u of sig as any[]) console.log(u.id, u.age, u.group, (u.abilities??[]).map((a: any)=>a.kind).join('+'), JSON.stringify(u.signature?.counters ?? null), JSON.stringify(u.formation ?? u.formations ?? null));
