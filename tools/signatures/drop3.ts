/**
 * Drop 3's gate tools from the command line (PLAN-3 6.10), until `tools/sim-cli.ts` takes them after F2 (the hooks
 * request). Prints markdown.
 *
 *   npx tsx tools/signatures/drop3.ts <what> [--fixture | --signatures 3 [--merge15]] [--matches n] [--formats a,b]
 *
 *   scenarios   G2's drop-3 scenarios (a row whose kind fires 0 times fails, lesson 19)
 *   breakers    G6's Dive and EMP breaker rows on the forced row on Hold (`--matches` seeds a row, default 20)
 *   g4          (--matrix <file>, default generated/counters.sig3.json, from `tools/counters.ts --signatures 3`) G4 on Modern and the merged Future, with the watch list; G1's reported air-hitting Commons
 *   proxies     G5's drop-3 proxies against tier VII (`--matches` a proxy and format, default 4; smoke reads only)
 *   skill       the SK rows at smoke size (`--matches` seeds a row and format, default 2; each seed both ways)
 *   shards      the release-size batch list and the five-shard table
 *
 * `--fixture` plays the drop-3-shaped test fixture (`tools/test/drop3Fixture.ts`, built on drop 2 before the merge, so
 * its Future and Cosmic stand for the merged Future); `--signatures 3` plays CONTENT-3's drop 3, which always carries
 * item 15's merge (`contentFor`), against drop 2 merged (`--signatures 2 --merge15`). `--merge15` says so out loud: it
 * is implied by `--signatures 3` and refused with `--fixture`, whose cards are the unmerged ages'.
 */
import { existsSync, readFileSync } from 'node:fs';
import { parseCounterFile } from '../../src/content/counters/matrix';
import { contentFor, SIGNATURE_DROP_IDS } from '../../src/content/drops';
import type { CompiledContent, FormatId } from '../../src/contracts';
import { loadBots } from '../lib/modules';
import { drop3Fixture } from '../test/drop3Fixture';
import { drop3Breakers } from './drop3Breakers';
import { DROP3_G5_FORMATS, DROP3_PROXIES, gate3Pass, PROXIES3, playProxy3 } from './drop3Proxies';
import { airHittingCommons, drop3G4, g4Fails3, smokeEventTable } from './drop3Rows';
import { drop3Scenarios, scenariosWithoutRows } from './drop3Scenarios';
import { drop3Batches, drop3ShardTable, shardMarkdown } from './drop3Shards';
import { drop3SkRows, pairPoints, playPair3 } from './drop3Skill';

const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): string =>
  [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, '\\|')).join(' | ')} |`)].join('\n');

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function contents(): { content: CompiledContent; reference: CompiledContent; label: string } {
  const merge15 = process.argv.includes('--merge15');
  if (process.argv.includes('--fixture')) {
    if (merge15) throw new Error('the fixture is built on drop 2 before the merge (its Future and Cosmic stand for the merged Future); use --signatures 3 for the merged content');
    return { content: drop3Fixture(), reference: contentFor({ signatures: 2 }), label: 'the drop-3 fixture' };
  }
  if (arg('--signatures') === '3') {
    if (!(SIGNATURE_DROP_IDS as readonly number[]).includes(3)) throw new Error('drop 3 is not in SIGNATURE_DROPS yet (CONTENT-3 adds it on C3a); use --fixture');
    return { content: contentFor({ signatures: 3 }), reference: contentFor({ signatures: 2, merge15: true }), label: '--signatures 3 (with item 15\'s merge: the merged Future is one age)' };
  }
  throw new Error('say --fixture or --signatures 3');
}

async function main(): Promise<void> {
  const what = process.argv[2];
  const { content, reference, label } = contents();
  const out: string[] = [`# Drop 3 ${what ?? ''} on ${label}`, ''];
  switch (what) {
    case 'scenarios': {
      const rows = drop3Scenarios(content);
      out.push(table(['scenario', 'sub', 'threat', 'answer', 'pass', 'value', 'off', 'fired', 'note'], rows.map((r) => [r.scenario, r.sub, r.threat, r.answer, String(r.pass), r.value, r.offValue ?? '', r.fired, r.note])));
      const none = scenariosWithoutRows(rows);
      out.push('', none.length > 0 ? `Scenarios with no row (fail): ${none.join(', ')}` : 'Every scenario has a row.');
      break;
    }
    case 'breakers':
      out.push(table(['breaker', 'card', 'wall', 'format', 'value', 'with breaker', 'margin', 'margin with', 'locks', 'fired', 'status', 'note'], drop3Breakers(content, Number(arg('--matches') ?? 20)).map((r) => [r.breaker, r.card, r.wall, r.format, r.value, r.valueWith, r.margin, r.marginWith, r.breaker === 'emp' ? '' : r.locks, r.fired, r.status, r.note])));
      break;
    case 'g4': {
      const file = arg('--matrix') ?? 'src/content/generated/counters.sig3.json';
      if (!existsSync(file)) throw new Error(`g4 needs drop 3's own matrix: run npx tsx tools/counters.ts --signatures 3 (looked for ${file})`);
      const rows = drop3G4(content, reference, parseCounterFile(JSON.parse(readFileSync(file, 'utf8'))));
      out.push(`${rows.length} fighting pairs; ${g4Fails3(rows).length} at or above 0.92 (not report-only).`, '');
      out.push(table(['group', 'pair', 'r', 'watched', 'report only'], rows.filter((r) => r.r >= 0.9 || r.watched).map((r) => [r.group, `${r.a} / ${r.b}`, r.r.toFixed(3), r.watched ? 'yes' : '', r.reportOnly ? 'yes' : ''])));
      out.push('', `G1 reported (unchanged air-hitting Commons): ${airHittingCommons(content, reference).join(', ') || 'none'}`);
      break;
    }
    case 'proxies': {
      const n = Number(arg('--matches') ?? 4);
      const formats = (arg('--formats')?.split(',') as FormatId[] | undefined) ?? [...DROP3_G5_FORMATS];
      const bots = await loadBots();
      const rows: (string | number)[][] = [];
      const counts: Parameters<typeof smokeEventTable>[0][number][] = [];
      for (const id of DROP3_PROXIES) {
        for (const f of formats) {
          const rs = Array.from({ length: n }, (_, k) => playProxy3(content, bots, { id, seed: k + 1, format: f, proxySide: (k % 2) as 0 | 1 }));
          counts.push(...rs.map((r) => r.counts));
          const win = Math.round((rs.reduce((s, r) => s + r.score, 0) * 10_000) / rs.length);
          const air = Math.round(rs.reduce((s, r) => s + r.airBaseShareBp, 0) / rs.length);
          rows.push([id, f, n, (win / 100).toFixed(1), (air / 100).toFixed(1), String(gate3Pass(PROXIES3[id].gate, win))]);
        }
      }
      out.push(table(['proxy', 'format', 'matches', 'win %', 'air share of base damage %', 'gate'], rows), '', '## Event counts', '');
      const t = smokeEventTable(counts);
      out.push(table(['kind', 'total', 'per match'], t.rows.map((r) => [r.kind, r.total, r.perMatch.toFixed(2)])), '', `Silent kinds: ${t.silent.join(', ') || 'none'}`);
      break;
    }
    case 'skill': {
      const n = Number(arg('--matches') ?? 2);
      const rows: (string | number)[][] = [];
      for (const r of drop3SkRows({ smoke: true })) {
        for (const f of r.formats) {
          const pairs = Array.from({ length: n }, (_, k) => playPair3(content, r.a, r.b, k + 1, f));
          rows.push([r.id, f, pairs.length * 2, pairPoints(pairs).toFixed(1)]);
        }
      }
      out.push(table(['row', 'format', 'matches', 'A points'], rows));
      break;
    }
    case 'shards': {
      const batches = drop3Batches(content, reference);
      out.push(`${batches.length} batches, about ${batches.reduce((s, b) => s + b.matches, 0).toLocaleString('en')} matches at release size.`, '', shardMarkdown(drop3ShardTable(batches)));
      break;
    }
    default:
      throw new Error('what: scenarios, breakers, g4, proxies, skill or shards');
  }
  console.log(out.join('\n'));
}

void main();
