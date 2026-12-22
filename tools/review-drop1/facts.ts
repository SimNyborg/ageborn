// REVIEW job 9: dump the drop-1 numbers each card's text claims (npx tsx tools/review-drop1/facts.ts)
import { contentFor } from '@/content/drops';
const c = contentFor({ signatures: 1 });
const ids = Object.values(c.units).filter((u) => ['stone', 'bronze', 'medieval'].includes(u.age)).map((u) => u.id);
for (const id of ids) {
  const u = c.units[id]!;
  const a0 = u.attacks[0];
  const abil = u.abilities.map((a) => JSON.stringify(a)).join(' ');
  console.log(
    id,
    JSON.stringify({ hp: u.hp, speed: u.speed, rarity: u.rarity, cls: u.group, sig: (u as any).signature?.family, counters: (u as any).signature?.counters, formation: (u as any).formation, squad: (u as any).squad }),
  );
  for (const a of u.attacks) console.log('   atk', JSON.stringify({ dmg: a.damage, intervalMs: (a as any).intervalMs ?? (a as any).cooldownMs, windupPct: (a as any).windupPct, range: a.range, minRange: (a as any).minRange, aim: (a as any).aim, shove: (a as any).shove, shatter: (a as any).shatter, coverPass: (a as any).coverPass, shape: (a as any).shape, pierce: (a as any).pierce, statuses: (a as any).onHit ?? (a as any).statuses, firstHit: (a as any).firstHitBonus }));
  if (abil) console.log('   abil', abil);
  if ((u as any).firstHitBonus) console.log('   fhb', JSON.stringify((u as any).firstHitBonus));
}
