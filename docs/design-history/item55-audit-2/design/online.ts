/**
 * Item 55 audit 2 (design): the simulated online players, sampled.
 * Run: npx tsx docs/design-history/item55-audit-2/design/online.ts
 * (1) 5,000 gamer tags: the share of each visible shape (two capitalised words, a word and digits ...), the
 *     most repeated words; (2) per arena, 400 Ranked opponents as found players: which brain plays, how many
 *     different troop lists, and how many found players carry an AI disclosure on their VS screen.
 */
import { content, asContent } from '@/content';
import { createMeta, asOnlineOpponent, onlineTag } from '@/meta';
import { seedSfc32 } from '@/core/rng';
import type { Clock, SaveDoc } from '@/contracts';

const c = asContent(content);
const rng = seedSfc32('tags');
const shapes = new Map<string, number>();
const words = new Map<string, number>();
const N = 5000;
for (let i = 0; i < N; i += 1) {
  const { name } = onlineTag(rng, c.names.online);
  const shape = /^[A-Z][a-z]+[A-Z][a-z]+$/.test(name) ? 'TwoWords (SwiftOtter)'
    : /^[A-Z][a-z]+[A-Z][a-z]+\d+$/.test(name) ? 'TwoWords+digits'
    : /^The[A-Z]/.test(name) ? 'TheTwoWords'
    : /^xX/.test(name) ? 'xXWordXx'
    : /^[a-z]+(_)?[a-z]+$/.test(name) ? 'lower_words'
    : /\d/.test(name) ? 'word+digits'
    : 'one word / other';
  shapes.set(shape, (shapes.get(shape) ?? 0) + 1);
  for (const w of name.match(/[A-Z][a-z]+/g) ?? []) words.set(w, (words.get(w) ?? 0) + 1);
}
console.log(`## 1. ${N} tags`);
for (const [k, v] of [...shapes.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(24)} ${((100 * v) / N).toFixed(1)}%`);
const capWords = [...shapes.entries()].filter(([k]) => k.startsWith('TwoWords') || k.startsWith('The')).reduce((s, [, v]) => s + v, 0);
console.log(`  built from two dictionary words with capitals: ${((100 * capWords) / N).toFixed(1)}%`);
console.log('  commonest words:', [...words.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w, n]) => `${w} ${n}`).join(', '));
console.log(`  pool: ${c.names.online.adjectives.length} adjectives, ${c.names.online.nouns.length} nouns`);

console.log('\n## 2. Ranked opponents by arena (400 seeds each)');
const meta = createMeta(content) as any;
let now = Date.UTC(2026, 11, 1, 8);
const clock: Clock = { now: () => now };
for (let a = 0; a < c.arenas.list.length; a += 1) {
  const brains = new Map<string, number>();
  const lists = new Set<string>();
  let disclosed = 0;
  let legendaries = 0;
  const examples: string[] = [];
  for (let seed = 1; seed <= 400; seed += 1) {
    let s: SaveDoc = meta.newSave(content, clock, 7);
    const tr = c.arenas.list[a]!.trophies + 40;
    const tier = c.arenas.list[a]!.botTiers ?? null; void tier;
    s = { ...s, trophies: { ...s.trophies, current: tr, best: tr }, arenaIndex: a, matchesPlayed: 20 + seed, mmr: 870 + 100 * (2 + a), flags: { ...s.flags, 'ladder.played': true, 'meta.ladderPlayed': true } } as SaveDoc;
    const o = meta.pickOpponent(s, 'ladder', content, clock);
    const shown = asOnlineOpponent(s, c, o);
    const b = o.generalId.startsWith('commander:') ? `C:${o.generalId.split(':')[1]}` : o.generalId;
    brains.set(b, (brains.get(b) ?? 0) + 1);
    lists.add(Object.values(o.side.loadouts as Record<string, { units: (string | null)[] }>).map((l) => l.units.filter(Boolean).sort().join('+')).join('/'));
    if (o.disclosures.length) { disclosed += 1; if (examples.length < 2) examples.push(`${shown.side.online!.name}: ${o.disclosures.join(', ')}`); }
    const leg = Object.values(o.side.loadouts as Record<string, { units: (string | null)[] }>).flatMap((l) => l.units).filter((u) => u && c.units[u]?.rarity === 'legendary').length;
    if (leg >= 3) legendaries += 1;
  }
  const top = [...brains.entries()].sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${Math.round(v / 4)}%`).join(', ');
  console.log(`Arena ${a + 1}: ${lists.size} troop lists; with an AI disclosure on VS: ${disclosed}/400; with 3+ Legendaries: ${legendaries}/400\n   ${top}${examples.length ? '\n   e.g. ' + examples.join(' | ') : ''}`);
}

console.log('\n## 3. The troop lists behind Arena 1 and Arena 4 found players (per age of the format)');
for (const a of [0, 3]) {
  const seen = new Map<string, number>();
  for (let seed = 1; seed <= 200; seed += 1) {
    let s: SaveDoc = meta.newSave(content, clock, 7);
    const tr = c.arenas.list[a]!.trophies + 40;
    s = { ...s, trophies: { ...s.trophies, current: tr, best: tr }, arenaIndex: a, matchesPlayed: 20 + seed, mmr: 870 + 100 * (2 + a), flags: { ...s.flags, 'meta.ladderPlayed': true } } as SaveDoc;
    const o = meta.pickOpponent(s, 'ladder', content, clock);
    const k = `${o.format}: ` + Object.entries(o.side.loadouts as Record<string, { units: (string | null)[] }>).map(([age, l]) => `${age}[${l.units.filter(Boolean).join(' ')}]`).join(' ');
    seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  console.log(`Arena ${a + 1}:`);
  for (const [k, v] of [...seen.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4)) console.log(`  ${v}× ${k.slice(0, 400)}`);
}
