/**
 * Drop 3's release-size batch list and its shard table (PLAN-3 6.10 and section 9): section 9's rows over five cloud
 * shards, `w1.future` (the Future's G1 rows) split over two, in the gates README's format (one `grep -E` expression per
 * shard on `run.sh list`, covering every batch exactly once; shard 5 adds the bench and runs it last, alone).
 *
 * The list follows `tools/gates/run.sh`'s `batches()` at release size for `GATES_DROP=3` (its names, its order) plus
 * drop 3's own batches, which `run.sh` gets once F2 closes (the hooks request): `g2.scenarios3` (G2's drop-3
 * scenarios), `g6.breakers3` (G6's Dive and EMP rows), `g1r.<card>` (G1's reported unchanged air-hitting Commons),
 * `sk3.<row>.<format>` (the SK rows) and `g5.<proxy-format>` in G5's three formats. The cards come from the content
 * (`changedCards` against the reference), so the table is built on the fixture today and on C3a's content later.
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { stripPresentation } from '../../src/content/util';
import { baselinePlan } from '../lib/plans';
import { baselineProbes, changedCards } from './cards';
import { DROP3_G5_FORMATS } from './drop3Proxies';
import { airHittingCommons, drop3AgeGroups } from './drop3Rows';
import { drop3SkRows } from './drop3Skill';
import { activeFormations, memberTests } from './formations';

/** Rough cost of one match by format, in Short-War units (section 9's plan; tuned on the first cloud round). */
const FORMAT_COST: Readonly<Record<string, number>> = { 'w1.modern': 1, 'w1.future': 1, 'w2.modern': 2, 'short.industrial': 2, short: 2, standard: 4, full: 6 };

export interface Batch3 {
  name: string;
  /** Matches at release size. */
  matches: number;
  /** Matches × the format's cost (the load the shards balance). */
  load: number;
  /** The drop-3 age a G1 row, probe or reported row belongs to. */
  group?: 'modern' | 'future';
}

const b = (name: string, matches: number, format: string, group?: 'modern' | 'future'): Batch3 => ({ name, matches, load: matches * (FORMAT_COST[format] ?? 2), ...(group ? { group } : {}) });
const rulesOf = (u: UnitDef | undefined): string => (u ? JSON.stringify(stripPresentation(u)) : '');

/**
 * The camps of drop 3's ages whose levy changed (the lead's ruling, PLAN-3 14.1 CONTENT-3 1): a levy is derived from
 * its age's Infantry Common at compile time, so a changed Trench Raider changes the Conscript, and the Conscript's camp
 * gets a G1 row beside the Trench Raider's. Camps are forts (`content.forts`), so `changedCards` never lists them.
 */
export function campsWithChangedLevy(content: CompiledContent, reference: CompiledContent, ages: readonly AgeId[]): CardId[] {
  const out: CardId[] = [];
  for (const f of Object.values(content.forts)) {
    const spawn = f.camp?.spawn;
    if (spawn === undefined || !ages.includes(f.age)) continue;
    if (rulesOf(content.units[spawn]) !== rulesOf(reference.units[spawn])) out.push(f.id);
  }
  return out.sort();
}

const groupOf = (content: CompiledContent, card: string): 'modern' | 'future' => (content.units[card]?.age === 'modern' ? 'modern' : 'future');

/** Drop 3's release-size batches on `content` (measured against `reference`). */
export function drop3Batches(content: CompiledContent, reference: CompiledContent): Batch3[] {
  const groups = drop3AgeGroups(content);
  const ages = groups.flatMap((g) => g.ages);
  const changed = changedCards(reference, content, ages);
  const plan = baselinePlan(content);
  const out: Batch3[] = [b('duels', 4000, 'w1.modern')];
  for (const g of groups) {
    const fmt = `w1.${g.name}`;
    const inPlan = new Set(g.ages.flatMap((a) => (plan[a]?.units ?? []).filter((c) => c !== null)));
    for (const c of changed.filter((x) => g.ages.includes(x.age) && !inPlan.has(x.card))) out.push(b(`g1.${g.name}.${c.card}`, 4000, fmt, g.name));
    const listed = new Set(changed.map((c) => c.card));
    for (const camp of campsWithChangedLevy(content, reference, g.ages).filter((c) => !listed.has(c))) out.push(b(`g1.${g.name}.${camp}`, 4000, fmt, g.name));
  }
  for (const p of baselineProbes(content, plan, changed, ages)) if (p.probe) out.push(b(`g1p.${p.probe}`, 4000, `w1.${groupOf(content, p.probe)}`, groupOf(content, p.probe)));
  for (const c of airHittingCommons(content, reference)) out.push(b(`g1r.${c}`, 2000, `w1.${groupOf(content, c)}`, groupOf(content, c)));
  for (const f of DROP3_G5_FORMATS) out.push(b(`g5.${f}`, 400 * 18, f));
  for (const f of DROP3_G5_FORMATS) out.push(b(`g5.liverules.${f}`, 400 * 2, f));
  for (const f of DROP3_G5_FORMATS) out.push(b(`live.g5.${f}`, 400 * 6, f));
  for (const g of groups) {
    for (const k of activeFormations(content).filter((kind) => memberTests(content, kind, g.ages as AgeId[]).length > 0)) out.push(b(`g6.${g.name}.${k}`, 2000, `w1.${g.name}`));
  }
  out.push(b('g6.breakers3', 600, 'w1.modern'), b('g2.scenarios3', 1500, 'w1.modern'), b('kinds', 2000, 'w2.modern'));
  for (const f of ['short', 'standard', 'full']) out.push(b(`g7.mirror.${f}`, 2000, f));
  for (const f of ['short', 'standard']) out.push(b(`g7.exploits.${f}.a`, 400 * 25, f), b(`g7.exploits.${f}.b`, 400 * 12, f));
  out.push(b('g7.lane', 3000, 'w1.modern'), b('g7.forts.camp', 2000, 'w1.modern'), b('sigrows', 6000, 'w1.modern'));
  for (const r of drop3SkRows()) for (const f of r.formats) out.push(b(`sk3.${r.id}.${f}`, r.matches * (r.reference === true ? 2 : 1), f));
  for (const f of ['short', 'standard', 'full']) out.push(b(`live.g7.mirror.${f}`, 2000, f));
  for (const f of ['short', 'standard']) out.push(b(`live.g7.exploits.${f}.a`, 400 * 25, f), b(`live.g7.exploits.${f}.b`, 400 * 12, f));
  out.push(b('live.g7.lane', 3000, 'w1.modern'), b('live.g7.forts.camp', 2000, 'w1.modern'), b('bench', 0, 'full'));
  return out;
}

export interface Shard3 {
  shard: 1 | 2 | 3 | 4 | 5;
  /** The `grep -E` expression on `run.sh list` (anchored, exact names for the split rows). */
  regex: string;
  what: string;
  batches: string[];
  load: number;
}

const esc = (s: string): string => s.replace(/[.]/g, '\\.');
const alt = (names: readonly string[]): string => `^(${names.map(esc).join('|')})$`;

/** The batch families a shard's description names, in order. */
const FAMILIES: readonly [RegExp, string][] = [
  [/^g7\./, "G7's drop rows"],
  [/^duels$/, 'the duels'],
  [/^sigrows$/, 'sigrows (G8, RAID, WP)'],
  [/^g1\.modern\./, "Modern's G1 rows (w1.modern)"],
  [/^g1\.future\./, "the Future's G1 rows (w1.future)"],
  [/^g1p\./, "G1's probes"],
  [/^g1r\./, "G1's reported air-hitting Commons"],
  [/^g5\.(short\.industrial|full|w2\.modern)$/, 'G5'],
  [/^g5\.liverules\./, "G5's live rules"],
  [/^live\.g5\./, "G5's live rows"],
  [/^g6\.breakers3$/, "G6's Dive and EMP breakers"],
  [/^g6\./, 'G6'],
  [/^g2\.scenarios3$/, "G2's drop-3 scenarios"],
  [/^kinds$/, 'the kinds'],
  [/^sk3\..*\.w2\.modern$/, 'the SK rows in w2.modern'],
  [/^sk3\..*\.w1\.future$/, 'the SK rows in w1.future'],
  [/^live\.g7\./, 'the live G7 rows'],
  [/^bench$/, 'bench, last and alone'],
];

/**
 * The five shards. Fixed first: 1 G7's drop rows, the duels and `sigrows` (WP); 2 Modern's G1 rows with its probes and
 * reported rows; 3 and 4 the Future's G1 rows (`w1.future`) split in two by load, its probes and reported rows on 4;
 * 5 G5's drop rows, G6 with the breakers, G2's scenarios, the kinds, and the bench last. Then the movable batches
 * (the live rows, G5's live rules, the SK rows), heaviest first, each onto the lightest of shards 2-5.
 */
export function drop3ShardTable(batches: readonly Batch3[]): Shard3[] {
  const loadOf = new Map(batches.map((x) => [x.name, x.load]));
  const load = (ns: readonly string[]): number => ns.reduce((s, n) => s + (loadOf.get(n) ?? 0), 0);
  const of = (test: (x: Batch3) => boolean): string[] => batches.filter(test).map((x) => x.name);
  const half: [string[], string[]] = [[], []];
  const byLoad = (ns: readonly string[]): string[] => [...ns].sort((x, y) => load([y]) - load([x]) || (x < y ? -1 : 1));
  for (const n of byLoad(of((x) => x.name.startsWith('g1.future.')))) half[load(half[0]) <= load(half[1]) ? 0 : 1].push(n);
  const reported = (g: 'modern' | 'future'): string[] => of((x) => /^g1[pr]\./.test(x.name) && x.group === g);
  const shards: string[][] = [
    of((x) => /^(g7\.|duels$|sigrows$)/.test(x.name)),
    [...of((x) => x.name.startsWith('g1.modern.')), ...reported('modern')],
    half[0],
    [...half[1], ...reported('future')],
    of((x) => /^(g5\.(short\.industrial|full|w2\.modern)$|g6\.|g2\.scenarios3$|kinds$)/.test(x.name)),
  ];
  const taken = new Set(shards.flat());
  for (const n of byLoad(of((x) => !taken.has(x.name) && x.name !== 'bench'))) {
    let k = 1;
    for (let i = 2; i < 5; i += 1) if (load(shards[i] as string[]) < load(shards[k] as string[])) k = i;
    (shards[k] as string[]).push(n);
  }
  if (batches.some((x) => x.name === 'bench')) (shards[4] as string[]).push('bench');
  const order = new Map(batches.map((x, i) => [x.name, i]));
  return shards.map((ns, i) => {
    const list = [...ns].sort((x, y) => (order.get(x) ?? 0) - (order.get(y) ?? 0));
    const what = FAMILIES.filter(([re]) => list.some((n) => re.test(n) && FAMILIES.find(([r]) => r.test(n))?.[0] === re)).map(([, w]) => w).join(', ');
    return { shard: (i + 1) as Shard3['shard'], regex: alt(list.filter((n) => n !== 'bench')), what, batches: list, load: load(list) };
  });
}

/** The shard table as the README's markdown (load in thousands of Short-War match units). */
export function shardMarkdown(table: readonly Shard3[]): string {
  const rows = table.map((s) => `| ${s.shard} | \`${s.regex.replace(/\|/g, '\\|')}\`${s.shard === 5 ? ', then `bench`' : ''} | ${s.what} (${s.batches.length}) | ${Math.round(s.load / 1000)} |`);
  return ['| Shard | `grep -E` on `run.sh list` | Batches | Load (k units) |', '|---|---|---|---|', ...rows].join('\n');
}
