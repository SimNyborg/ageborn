/** Dumps the drop-1 card facts the analyser needs (group, families, named counters) as JSON. */
import { writeFileSync } from 'node:fs';
import { contentFor } from '@/content/drops';
import { cardBook } from '@/ai/book';
const c = contentFor({ signatures: 1 });
const book = cardBook(c);
const out: Record<string, unknown> = {};
for (const u of Object.values(c.units) as any[]) {
  const b: any = (book.units as any)[u.id];
  const kinds = (u.abilities ?? []).map((a: any) => a.kind);
  out[u.id] = {
    age: u.age, group: u.group, rarity: u.rarity, cost: u.cost, melee: b?.melee ?? null, range: u.attacks?.[0]?.range ?? 0,
    kinds, sig: b?.sig ?? null, warCry: b?.warCryTicks ?? 0, shooter: b ? (b.group === 'ranged' || (u.attacks?.[0]?.range ?? 0) >= 150) : false,
    counters: u.signature?.counters ?? [], keyword: u.signature?.keyword ?? null,
  };
}
writeFileSync(process.argv[2] ?? '/tmp/claude-0/s/584639185814/scratchpad/bots/cards.json', JSON.stringify(out, null, 1));
