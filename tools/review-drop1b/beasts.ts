import { contentFor } from '@/content/drops';
const c = contentFor({ signatures: 1 }) as any;
for (const u of Object.values(c.units) as any[]) if (u.formation) console.log(u.age, u.id, u.formation, u.squad?.count ?? 1);
