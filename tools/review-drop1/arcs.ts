import { contentFor } from '@/content/drops';
const c = contentFor({ signatures: 1 });
for (const u of Object.values(c.units)) { if (!['stone','bronze','medieval'].includes(u.age)) continue; const a = u.attacks[0]; if (!a || a.range < 100) continue;
  console.log(u.id, a.dmgType, 'range', a.range, 'arc', (a as any).projectile?.arc ?? null, 'shape', (a as any).shape ?? (a as any).splash ? 'splash' : '', JSON.stringify((a as any).splash ?? (a as any).ricochet ?? ''));
}
for (const t of Object.values(c.turrets)) { if (!['stone','bronze','medieval'].includes(t.age)) continue; const a = (t as any).attacks?.[0] ?? (t as any).attack; console.log('TURRET', t.id, a?.dmgType, 'arc', a?.projectile?.arc ?? null, JSON.stringify(a?.splash ?? '')); }
