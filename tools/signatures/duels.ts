/**
 * Fresh equal-gold duels on a drop's current sim (`sim-cli duels --signatures <n>`): the counter matrix's own harness
 * (`duelPair` with the sim's `runDuel`, both ways averaged, L1, equal gold), for chosen pairs, so a gate can read a
 * duel after a SIM milestone without waiting for CONTENT's full matrix regeneration.
 *
 * The default rows:
 * - **The Legion** (item 45 5.6): the Legion against each Bronze Ranged card and the Belly Bowman (M ≥ 65); each
 *   Bronze Heavy against the Legion (M ≥ 65: the triangle holds); the Hoplite against the Legion (40-60: plain
 *   infantry in melee).
 * - **The triangle** in each of the drop's ages (A2.14 counter triangle, G8 "Heavy beats Infantry ≥ 65"): every Heavy
 *   Common against the starter Infantry Common (≥ 65); the starter Anti-heavy against every Heavy Common (65-85);
 *   the starter Infantry against the starter Anti-heavy (≥ 65).
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { duelPair, matrixBpOf } from '../../src/content/counters/matrix';
import { runDuel } from '../../src/sim';
import { baselinePlan, unitsOfAge } from '../lib/plans';
import { infoCheck, markdownTable, rangeCheck, startReport, type Check, type Report } from '../report';
import { isTestudo } from './roles';
import { signatureAges } from './static';

export interface DuelRow {
  id: string;
  /** What the row measures. */
  label: string;
  a: CardId;
  b: CardId;
  /** a's score against b (bp), and the band it must fall in (bp). */
  scoreBp: number;
  lo: number;
  hi: number;
  counts: [number, number];
  /**
   * The same duel on the drop's reference content (drop n − 1; the live content for drop 1), shown beside it (PLAN-2
   * 8.1 item 7: Cuirassier vs Corsair read 34.9% on drop 2; a row that fails on its reference too predates the drop).
   */
  ref?: { name: string; scoreBp: number; counts: [number, number] };
}

export interface DuelSpec {
  id: string;
  label: string;
  a: CardId;
  b: CardId;
  lo: number;
  hi: number;
}

/** a's score against b at equal gold on `content`'s sim (bp), with the counts played. */
export function duelScore(content: CompiledContent, a: CardId, b: CardId): { scoreBp: number; counts: [number, number] } {
  const units: Record<CardId, UnitDef> = {};
  for (const u of Object.values(content.units)) units[u.id] = u;
  // the duel function replaces the compact engine, so the pair reads only the units' costs from its table
  const rec = duelPair({ units } as never, a, b, (x, y, nx, ny) => runDuel(content, x, y, nx, ny));
  return { scoreBp: matrixBpOf(rec).ab, counts: [rec.countA, rec.countB] };
}

/** The default rows (see the module doc) for the drop's ages. */
export function defaultDuels(content: CompiledContent, ages: readonly AgeId[] = signatureAges(content)): DuelSpec[] {
  const out: DuelSpec[] = [];
  const base = baselinePlan(content);
  for (const age of ages) {
    const us = unitsOfAge(content, age);
    const legion = us.find(isTestudo);
    if (legion) {
      for (const r of us.filter((u) => (u.group === 'ranged' && u.rarity !== 'legendary') || u.attacks.some((a) => a.aim === true))) {
        out.push({ id: `duel.legion.vs.${r.id}`, label: `${legion.id} vs ${r.id} (item 45: ≥ 65)`, a: legion.id, b: r.id, lo: 6500, hi: 10000 });
      }
      for (const h of us.filter((u) => u.role === 'heavy' && u.rarity !== 'legendary')) {
        out.push({ id: `duel.legion.${h.id}`, label: `${h.id} vs ${legion.id} (item 45: ≥ 65)`, a: h.id, b: legion.id, lo: 6500, hi: 10000 });
      }
      const inf = base[age]?.units[0];
      if (inf) out.push({ id: `duel.legion.${inf}`, label: `${inf} vs ${legion.id} (item 45: 40-60)`, a: inf, b: legion.id, lo: 4000, hi: 6000 });
    }
    const starter = base[age]?.units ?? [];
    const infantry = starter[0];
    const anti = starter[3];
    const heavies = us.filter((u) => u.group === 'heavy' && u.rarity === 'common').map((u) => u.id);
    for (const h of heavies) {
      if (infantry) out.push({ id: `duel.heavyInfantry.${age}.${h}`, label: `${h} vs ${infantry} (${age}; G8: ≥ 65)`, a: h, b: infantry, lo: 6500, hi: 10000 });
      if (anti) out.push({ id: `duel.antiHeavy.${age}.${h}`, label: `${anti} vs ${h} (${age}; A2.14: 65-85)`, a: anti, b: h, lo: 6500, hi: 8500 });
    }
    if (infantry && anti) out.push({ id: `duel.infantryAnti.${age}`, label: `${infantry} vs ${anti} (${age}; A2.14: ≥ 65)`, a: infantry, b: anti, lo: 6500, hi: 10000 });
  }
  return out;
}

export interface DuelsData {
  rows: DuelRow[];
}

export function runDuels(content: CompiledContent, specs: readonly DuelSpec[], reference?: { name: string; content: CompiledContent }): Report<DuelsData> {
  const rep = startReport<DuelsData>('duels', 'Equal-gold duels on the drop\'s sim (the matrix harness)', { pairs: specs.length, contentHash: content.hash });
  const rows: DuelRow[] = [];
  const checks: Check[] = [];
  for (const s of specs) {
    const { scoreBp, counts } = duelScore(content, s.a, s.b);
    // the reference content may lack a card (a drop's new card): no reference row then
    const ref = reference && reference.content.units[s.a] && reference.content.units[s.b] ? { name: reference.name, ...duelScore(reference.content, s.a, s.b) } : null;
    rows.push({ ...s, scoreBp, counts, ...(ref ? { ref } : {}) });
    const show = (v: number): string => `${(v / 100).toFixed(1)}% (${counts[0]} v ${counts[1]})`;
    const target = s.hi >= 10000 ? `≥ ${(s.lo / 100).toFixed(0)}%` : `${(s.lo / 100).toFixed(0)}-${(s.hi / 100).toFixed(0)}%`;
    const refNote = ref ? `${ref.name}: ${(ref.scoreBp / 100).toFixed(1)}% (${ref.counts[0]} v ${ref.counts[1]})${ref.scoreBp < s.lo || ref.scoreBp > s.hi ? ', outside the band there too' : ''}` : undefined;
    checks.push(rangeCheck(s.id, s.label, scoreBp, s.lo, s.hi, { target, show, ...(refNote ? { note: refNote } : {}) }));
  }
  if (rows.length === 0) checks.push(infoCheck('info.duels.none', 'Duels', 'no pair to play'));
  return rep.finish(checks, { rows });
}

export function duelsSections(r: Report<DuelsData>): string[] {
  return [
    '## Duels',
    '',
    markdownTable(
      ['Row', 'A', 'B', 'Counts', 'A scores', ...(r.data.rows.some((x) => x.ref) ? ['Reference'] : [])],
      r.data.rows.map((x) => [
        x.label,
        x.a,
        x.b,
        `${x.counts[0]} v ${x.counts[1]}`,
        `${(x.scoreBp / 100).toFixed(1)}%`,
        ...(r.data.rows.some((y) => y.ref) ? [x.ref ? `${x.ref.name}: ${(x.ref.scoreBp / 100).toFixed(1)}% (${x.ref.counts[0]} v ${x.ref.counts[1]})` : '-'] : []),
      ]),
    ),
  ];
}
