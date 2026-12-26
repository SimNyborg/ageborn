/**
 * Item 55 audit 2 (design): a scripted first week, logged as the player would meet it.
 * Run: npx tsx docs/design-history/item55-audit-2/design/week.ts [days=7] [matchesPerDay=7] [seed=1]
 *
 * An engaged player (A6.9: 7 ladder matches a day at 60% wins, every capsule opened, upgrades, quests, the
 * Trophy Road) driven through the real `Meta` rules, as `tools/economy.ts` does. It prints:
 *  - every reward the player is shown, grouped by source and kind (how many different things a week hands out);
 *  - every Ranked opponent as the online preview shows it (tag, trophies) next to what actually plays (the
 *    General or the personality behind a Commander, and a fingerprint of its War Plan), so the number of
 *    different decks behind the "players" can be counted.
 */
import { content, asContent } from '@/content';
import { createMeta, asOnlineOpponent } from '@/meta';
import { chanceBp, seedSfc32 } from '@/core/rng';
import { syntheticStats, questApi } from '../../../../tools/economy';
import type { Clock, SaveDoc } from '@/contracts';

const days = Number(process.argv[2] ?? 7);
const perDay = Number(process.argv[3] ?? 7);
const seed = Number(process.argv[4] ?? 1);
const meta = createMeta(content) as any;
const c = asContent(content);
const rng = seedSfc32(`week:${seed}`);
let now = Date.UTC(2026, 11, 1, 8);
const clock: Clock = { now: () => now };
let s: SaveDoc = meta.newSave(content, clock, seed);
const quests = questApi(meta);

const ledger = new Map<string, number>();
const add = (k: string, n = 1) => ledger.set(k, (ledger.get(k) ?? 0) + n);
const opp: string[] = [];
const decks = new Map<string, number>();
const people = new Set<string>();

function diff(before: SaveDoc, after: SaveDoc, src: string) {
  const a = after.currencies.amber - before.currencies.amber, d = after.currencies.dust - before.currencies.dust;
  if (a > 0) add(`${src}: Amber`, a);
  if (d > 0) add(`${src}: Dust`, d);
  const newCaps = after.capsules.pending.filter((p) => !before.capsules.pending.some((q) => q.id === p.id));
  for (const p of newCaps) add(`${src}: capsule ${p.kind}${p.tier ? '/' + p.tier : ''}`);
  const nw = after.capsules.wardrobe.length - before.capsules.wardrobe.length;
  if (nw > 0) add(`${src}: Wardrobe Crate`, nw);
  const tr = after.trophies.current - before.trophies.current;
  if (tr !== 0) add(`${src}: trophies ${tr > 0 ? '+' : '-'}`, Math.abs(tr));
  const pips = (after as any).capsules.clayPips - (before as any).capsules.clayPips;
  if (pips > 0) add(`${src}: Clay pip`, pips);
}
function openAll() {
  for (let g = 0; g < 200 && s.capsules.pending.length > 0; g += 1) {
    const cap = s.capsules.pending[0]!;
    const r = meta.openCapsule(s, cap.id);
    const st = r.reveal.capsule;
    add(`opened: ${st.kind}/${st.tier ?? st.contents?.tier ?? '?'}`);
    diff(s, r.save, 'capsule contents');
    s = r.save;
  }
  for (let g = 0; g < 50 && s.capsules.wardrobe.length > 0; g += 1) { const r = meta.openWardrobe(s, s.capsules.wardrobe[0]!.id); add('opened: Wardrobe Crate'); s = r.save; }
}
function upgradeAll() {
  for (let pass = 0; pass < 300; pass += 1) {
    const ids = Object.entries(s.collection).filter(([, e]) => e.level >= 1 && e.level < 10).map(([id]) => id);
    let done = false;
    for (const id of ids) { const r = meta.upgrade(s, id, content); if (r.ok) { add('upgrades'); s = r.value; done = true; break; } }
    if (!done) break;
  }
}

for (let day = 0; day < days; day += 1) {
  now = Date.UTC(2026, 11, 1, 8) + day * 86_400_000;
  s = meta.tickTimers(s, clock);
  for (let n = 0; n < perDay; n += 1) {
    now += 12 * 60_000;
    const o = meta.pickOpponent(s, 'ladder', content, clock);
    const shown = asOnlineOpponent(s, c, o);
    const behind = o.generalId.startsWith('commander:') ? `Commander(${o.generalId.split(':')[1]})` : o.generalId;
    const fp = Object.values(o.side.loadouts as Record<string, { units: (string | null)[] }>).map((l) => l.units.filter(Boolean).sort().join('+')).join('/');
    const deckKey = `${o.generalId.startsWith('commander:') ? o.generalId.split(':')[1] : o.generalId}`;
    decks.set(fp, (decks.get(fp) ?? 0) + 1);
    people.add(shown.side.online!.name);
    opp.push(`d${day + 1}m${n + 1} ${String(shown.side.online!.name).padEnd(15)} ${String(shown.side.online!.trophies).padStart(5)} trophies → plays ${behind.padEnd(20)} tier ${o.tier} L${o.level} ${o.disclosures.length ? 'disclosed:' + o.disclosures.join(',') : ''}`);
    const won = chanceBp(rng, 6000);
    const stats = syntheticStats(content, o.format, won, rng, null);
    const r = meta.applyMatchResult(s, { mode: 'ladder', outcome: { winner: won ? 0 : 1, reason: 'baseDestroyed', tick: 6000, baseHpBp: won ? [5000, 0] : [0, 5000] }, mySide: 0, opponent: o, stats }, content, clock);
    diff(s, r.save, won ? 'win' : 'loss');
    s = r.save;
    openAll();
  }
  for (const node of c.trophyRoad.nodes) {
    if (node.trophies > s.trophies.current || s.trophies.roadClaimed.includes(node.trophies) || s.trophies.roadClaimed.includes(node.index)) continue;
    const r = meta.claimRoadNode(s, node.trophies, content, clock);
    if (r.ok) { diff(s, r.value, `road ${node.trophies}`.replace(/\d+$/, 'node')); add('road nodes'); s = r.value; }
  }
  openAll(); upgradeAll();
  if (quests) for (let p = 0; p < 2; p += 1) {
    for (const slot of [...s.quests.daily.map((_, i) => i), 'weekly' as const]) {
      const q = slot === 'weekly' ? s.quests.weekly : s.quests.daily[slot];
      if (!q || q.claimed) continue;
      const r = quests.claimQuest(s, slot, content, clock);
      if (r.ok) { diff(s, r.value, slot === 'weekly' ? 'War Chest' : 'quest'); s = r.value; }
    }
    openAll(); upgradeAll();
  }
}

console.log(`# ${days} days × ${perDay} Ranked matches, seed ${seed}. End: ${s.trophies.current} trophies, arena ${s.arenaIndex + 1}, Amber ${s.currencies.amber}, Dust ${s.currencies.dust}`);
console.log('\n## Reward ledger (source: kind = count or amount)');
for (const [k, v] of [...ledger.entries()].sort()) console.log(`  ${k.padEnd(44)} ${v}`);
const kinds = new Set([...ledger.keys()].filter((k) => k.startsWith('opened:')).map((k) => k.split('/')[0]));
console.log(`\nDistinct capsule kinds opened: ${[...kinds].map((k) => k.replace('opened: ', '')).join(', ')}`);
console.log('\n## Ranked opponents: the found player and what plays');
for (const l of opp) console.log('  ' + l);
console.log(`\n${opp.length} matches, ${people.size} different tags, ${decks.size} different troop lists behind them`);
const persona = new Map<string, number>();
for (const l of opp) { const m = /plays (\S+)/.exec(l)![1]!.replace(/Commander\((\w+)\)/, '$1'); persona.set(m, (persona.get(m) ?? 0) + 1); }
console.log('Brains behind them (General or the personality a Commander borrows):', [...persona.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
