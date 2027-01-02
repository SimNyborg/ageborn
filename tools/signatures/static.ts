/**
 * The static signature gates (DESIGN A18.17.14), read from a drop's content and its counter matrix
 * (`content.counters`, `generated/counters.sig<n>.json`) plus the G2 scenarios (`scenarios.ts`):
 *
 * - **G2 named counter:** every named counter (`signature.counters`) of every card of the drop's ages scores ≥ 60
 *   against the card in the matrix, or passes the scripted scenario of the card's family where a duel cannot show
 *   it. Hidden cards have no matrix row (the War Hound): reported, not judged (CONTENT's note). The lead's readings
 *   (A18.17.14, 2026-12-21): a raider's counters are judged by the raider scenario only (a duel has no base to
 *   raid), and a breaker of Cover, the Shield Wall or the testudo (arcs, lobs, Shatter, call-ins, siege bolts) that
 *   the matrix does not pass passes by G6's cut (`formations.ts` `breakerCut`), its equal-gold share reported.
 * - **G3 two answers:** every card has at least two same-age answers scoring ≥ 55 against it, at least one costing
 *   no more than it (turrets and powers answer through scenarios and are not in the matrix: not counted here).
 * - **G4 distinctness:** no pair of same-age fighting cards (supports, summoners and air left out) whose duel
 *   profiles correlate at ≥ 0.92. A card's profile is its row (its scores against every other same-age card) and
 *   its column (their scores against it), the pair itself left out; Pearson's r (`item51-signatures.md` appendix:
 *   this reproduces the 46 pairs at ≥ 0.95 of the live matrix, supports included).
 * - **Distinct signatures:** every collectable card of a drop's age has a signature, no two share a family (Flying
 *   excepted, A18.17.1), and the age uses at least 20 families (A18.17.2; also `tests/integrity`).
 *
 * The drop's ages are the ages whose cards carry signatures.
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { unitsOfAge } from '../lib/plans';
import { breakerCut, type BreakerCut } from './formations';
import { familyOf, hasCover, isAir, isCoverBreaker, isRaider, isSupport, isTestudo, isTunneler, signatureAges, summonOf } from './roles';
import { GATE_GUARD, lostWhileInert, RAID_KEPT_MAX, runScenario, SCENARIO_SEEDS, scenarioKind, tunnelKept, tunnelOpen, type ScenarioResult } from './scenarios';

/** G2: a named counter scores at least this against its card (bp). */
export const G2_MIN_BP = 6000;
/** G3: an answer scores at least this (bp); two answers, one costing no more. */
export const G3_MIN_BP = 5500;
export const G3_ANSWERS = 2;
/** G4: no fighting pair correlates at this or more. */
export const G4_MAX_R = 0.92;
/** A18.17.2: every age uses at least this many distinct families. */
export const MIN_FAMILIES_PER_AGE = 20;
/** A18.17.1: the one family that may appear more than once in an age (its variants are separate signatures). */
export const REPEATABLE_FAMILIES: readonly string[] = ['flying'];

export type Verdict = 'pass' | 'fail' | 'skipped';

export { signatureAges };

/** M[a][b] in bp (a's score against b) from the compiled matrix, or null when the pair is not in it. */
export function matrixBp(content: CompiledContent, a: CardId, b: CardId): number | null {
  const m = content.counters[a]?.[b];
  return m === undefined ? null : Math.round(m * 10_000);
}

export interface G2Row {
  card: CardId;
  age: AgeId;
  family: string;
  counter: CardId;
  /** The counter's score against the card in the matrix (bp), or null when the pair is not in the matrix. */
  matrixBp: number | null;
  /** The scenario played when the matrix does not show it (null: none played or none exists). */
  scenario: ScenarioResult | null;
  /** A breaker of Cover or the testudo: G6's cut on the threat's scenario (null otherwise). */
  breaker?: BreakerCut | null;
  verdict: Verdict;
  note: string;
}

/**
 * The G2 verdict of a scenario row (the general branch of {@link g2Rows}) and the note's tail. A kind that never fired
 * is not judged (drop 2's rule, its sim rule not merged yet), except item 15's First Cut kinds: there the cut only
 * strengthens the threat, so a counter that lost while no cut fired fails ({@link lostWhileInert}). Pure.
 */
export function scenarioRowVerdict(sc: Pick<ScenarioResult, 'kind' | 'pass' | 'fired'>): { verdict: Verdict; suffix: string } {
  if (lostWhileInert(sc)) return { verdict: 'fail', suffix: '; no First Cut fired (the sim builds it inert), and the cut only strengthens the threat, so the loss stands' };
  if (sc.fired === false) return { verdict: 'skipped', suffix: '; not judged: the kind never fired (its sim rule is not merged yet, or the set-up never triggers it)' };
  if (sc.pass === null) return { verdict: 'skipped', suffix: '' };
  return { verdict: sc.pass ? 'pass' : 'fail', suffix: '' };
}

/**
 * G2 rows for every named counter of every card of the drop's ages. `scenarios` plays the scenario of each pair the
 * matrix does not show (off: those pairs fail on the matrix alone, noted).
 */
export function g2Rows(content: CompiledContent, o: { scenarios: boolean; seeds?: number; ages?: readonly AgeId[] } = { scenarios: true }): G2Row[] {
  const rows: G2Row[] = [];
  for (const age of o.ages ?? signatureAges(content)) {
    const cards = Object.values(content.units).filter((u) => u.age === age && u.signature !== undefined);
    for (const u of cards) {
      const family = familyOf(u) ?? '-';
      for (const counter of u.signature?.counters ?? []) {
        const c = content.units[counter];
        const m = matrixBp(content, counter, u.id);
        const row: G2Row = { card: u.id, age, family, counter, matrixBp: m, scenario: null, verdict: 'fail', note: '' };
        if (u.hidden === true) {
          row.verdict = 'skipped';
          row.note = 'hidden card: no matrix row (its summoner is judged)';
        } else if (!c) {
          row.note = `unknown counter "${counter}"`;
        } else if (isRaider(u) || isTunneler(u)) {
          // A raider's counters are judged by the raider scenario only: a duel has no base to raid (A18.17.14); a
          // tunneler's by the tunnel scenario only, the same way (it fights nothing on the way, A18.17.17).
          const kind = isRaider(u) ? 'raider' : 'tunnel';
          if (!o.scenarios) row.note = `${kind === 'raider' ? 'raider' : 'tunneler'}: judged by the ${kind} scenario only (not played: --no-scenarios)`;
          else {
            const sc = runScenario(content, kind, u.id, counter, o.seeds);
            row.scenario = sc;
            row.verdict = sc.pass === null || sc.fired === false ? 'skipped' : sc.pass ? 'pass' : 'fail';
            row.note = `${kind} scenario (the matrix does not judge ${kind === 'raider' ? 'raiders' : 'tunnelers'}): ${sc.shown} (${sc.target}); ${sc.note}`;
          }
        } else if (m !== null && m >= G2_MIN_BP) {
          row.verdict = 'pass';
        } else if ((hasCover(u) || isTestudo(u)) && isCoverBreaker(c)) {
          // A breaker of Cover, the Shield Wall or the testudo passes by G6's cut; its equal-gold share is reported.
          if (!o.scenarios) row.note = 'breaker: judged by G6\'s cut (not played: --no-scenarios)';
          else {
            const cut = breakerCut(content, u, c, o.seeds);
            const kind = scenarioKind(u, c);
            const sc = kind ? runScenario(content, kind, u.id, counter, o.seeds) : null;
            row.breaker = cut;
            row.scenario = sc;
            row.verdict = cut === null ? 'fail' : cut.pass ? 'pass' : 'fail';
            const f = (v: number): string => v.toFixed(1);
            row.note = cut
              ? `breaker (G6's cut, ${cut.off}): value ${f(cut.breaker.value)} against it, ${f(cut.neutral.value)} against ${cut.neutral.opponent} (cut ${f(cut.breaker.cut ?? Number.NaN)}; passes at ≤ 0 or a cut ≥ 5)${sc ? `; at equal gold (scenario ${sc.kind}): ${sc.shown}` : ''}`
              : 'breaker: no scenario for this protection';
          }
        } else {
          const kind = scenarioKind(u, c);
          if (kind === null) {
            row.note = m === null ? 'pair not in the matrix; no scenario fits' : 'below 60 in the matrix; no scenario fits this family';
          } else if (!o.scenarios) {
            row.note = `below 60 in the matrix; scenario "${kind}" not played (--no-scenarios)`;
          } else {
            const sc = runScenario(content, kind, u.id, counter, o.seeds);
            row.scenario = sc;
            if (kind === 'overrun') {
              // PLAN-2 8.1 item 11: the Overrun scenario reads what Overrun takes from the answer; the plain matchup stays
              // the matrix's (the Matriarch has no Stone answer on live content either: reported)
              // A named counter may win by its family's rule (item 15 4.1, the ruling on push 48's question 3): where the
              // answer wins the Overrun scenario (≥ 60, and Overrun takes no more than its bar), it passes by it, as `front`
              // passes a shooter; the card's Weak line then says it cannot ride through the answer.
              const byRule = sc.pass === true && (sc.value ?? 0) >= G2_MIN_BP;
              row.verdict = m === null ? 'skipped' : byRule ? 'pass' : 'fail';
              row.note = `below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: ${sc.shown} (${sc.target}: ${sc.pass ? 'not Overrun\'s doing' : 'Overrun\'s doing'})${byRule ? '; passes by the scenario' : ''}; ${sc.note}`;
            } else {
              const v = scenarioRowVerdict(sc);
              row.verdict = v.verdict;
              row.note = `scenario ${kind}: ${sc.shown} (${sc.target}); ${sc.note}${v.suffix}`;
            }
          }
        }
        rows.push(row);
      }
    }
  }
  return rows;
}

export interface G3Row {
  card: CardId;
  age: AgeId;
  cost: number;
  /**
   * Same-age answers, best first: scoring ≥ 55 against the card in the matrix, or (a tunneler, `basis: 'tunnel'`)
   * keeping at most 25% of its raid in the tunnel scenario (`kept`, percent; `scoreBp` is the share stopped).
   */
  answers: { card: CardId; scoreBp: number; cost: number; kept?: number }[];
  /** What the answers come from: the matrix, or (a tunneler) the tunnel scenario, which it fights nothing on the way to. */
  basis?: 'matrix' | 'tunnel';
  verdict: Verdict;
  note?: string;
}

/** Whether a unit can stand at its gate as a tunneler's guard (G3's candidates): a visible ground troop. */
const canGuard = (u: UnitDef): boolean => u.hidden !== true && !isAir(u);

/** G3's price step for a card at its age's lowest price (gold): its answers may cost this much more. */
export const G3_PRICE_STEP = 25;

/**
 * G3 for every collectable card of the drop's ages. A tunneler's answers come from the tunnel scenario (item 8 3.4:
 * the matrix's duels cannot judge a troop that fights nothing on the way, its rows read 50.0), as G2 reads a raider's
 * and a tunneler's named counters: each same-age ground troop stands at the gate against one tunneler and answers it
 * when the raid kept is at most 25%. `scenarios: false` skips those rows (not judged).
 */
export function g3Rows(content: CompiledContent, ages: readonly AgeId[] = signatureAges(content), o: { scenarios?: boolean; seeds?: number } = {}): G3Row[] {
  const rows: G3Row[] = [];
  for (const age of ages) {
    const cards = unitsOfAge(content, age);
    // A card at the age's lowest price has nothing cheaper to be answered by, so G3 reads "within one price step"
    // there (item 15 4.1 and 4.10, the ruling on push 48's question 4): an answer may cost up to 25 gold more.
    const lowest = Math.min(...cards.filter((y) => y.cost > 0).map((y) => y.cost));
    const capOf = (u: UnitDef): number => (u.cost <= lowest ? u.cost + G3_PRICE_STEP : u.cost);
    for (const u of cards) {
      if (isTunneler(u)) {
        if (o.scenarios === false) {
          rows.push({ card: u.id, age, cost: u.cost, answers: [], basis: 'tunnel', verdict: 'skipped', note: 'tunneler: its answers come from the tunnel scenario (not played: --no-scenarios)' });
          continue;
        }
        const seeds = o.seeds ?? SCENARIO_SEEDS;
        const open = tunnelOpen(content, u, seeds);
        const tried = cards
          .filter((y) => y.id !== u.id && canGuard(y) && !isTunneler(y))
          .map((y) => ({ card: y.id, cost: y.cost, kept: tunnelKept(content, u, y.id, seeds, open) }));
        const answers = tried
          .filter((a) => Number.isFinite(a.kept) && a.kept <= RAID_KEPT_MAX)
          .sort((a, b) => a.kept - b.kept || a.cost - b.cost)
          .map((a) => ({ card: a.card, scoreBp: Math.round((100 - a.kept) * 100), cost: a.cost, kept: a.kept }));
        const ok = answers.length >= G3_ANSWERS && answers.some((a) => a.cost <= capOf(u));
        const rest = tried.filter((a) => !answers.some((x) => x.card === a.card)).map((a) => `${a.card} ${Number.isFinite(a.kept) ? `${a.kept.toFixed(0)}%` : '-'}`);
        rows.push({
          card: u.id,
          age,
          cost: u.cost,
          answers,
          basis: 'tunnel',
          verdict: open > 0 ? (ok ? 'pass' : 'fail') : 'skipped',
          note: `tunnel scenario: one ${u.id} against one guard at the gate (p ${GATE_GUARD}), ${seeds} seeds; not answers (raid kept): ${rest.join(', ') || 'none'}`,
        });
        continue;
      }
      const answers = cards
        .filter((y) => y.id !== u.id)
        .map((y) => ({ card: y.id, scoreBp: matrixBp(content, y.id, u.id) ?? 0, cost: y.cost }))
        .filter((a) => a.scoreBp >= G3_MIN_BP)
        .sort((a, b) => b.scoreBp - a.scoreBp || a.cost - b.cost);
      const ok = answers.length >= G3_ANSWERS && answers.some((a) => a.cost <= capOf(u));
      rows.push({ card: u.id, age, cost: u.cost, answers, verdict: ok ? 'pass' : 'fail' });
    }
  }
  return rows;
}

/** A fighting card for G4: not a support, not a summoner, not air. */
export function isFighter(u: UnitDef): boolean {
  return !isSupport(u) && summonOf(u) === null && !isAir(u);
}

/** Pearson's correlation of two equal-length series (NaN when either is constant). */
export function pearson(x: readonly number[], y: readonly number[]): number {
  const n = x.length;
  if (n === 0 || n !== y.length) return Number.NaN;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = (x[i] as number) - mx;
    const dy = (y[i] as number) - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : Number.NaN;
}

export interface G4Pair {
  age: AgeId;
  a: CardId;
  b: CardId;
  r: number;
}

/**
 * Every same-age pair's duel-profile correlation (method in the module doc). `fighters` restricts the pairs to
 * fighting cards (G4); the profiles always run over every same-age card in the matrix.
 */
export function profilePairs(content: CompiledContent, ages: readonly AgeId[], o: { fighters: boolean }): G4Pair[] {
  const out: G4Pair[] = [];
  for (const age of ages) {
    const all = unitsOfAge(content, age).filter((u) => content.counters[u.id] !== undefined);
    const pool = o.fighters ? all.filter(isFighter) : all;
    for (let i = 0; i < pool.length; i += 1) {
      for (let j = i + 1; j < pool.length; j += 1) {
        const a = (pool[i] as UnitDef).id;
        const b = (pool[j] as UnitDef).id;
        const others = all.map((u) => u.id).filter((c) => c !== a && c !== b);
        const m = (p: CardId, q: CardId): number => matrixBp(content, p, q) ?? 5000;
        const pa = [...others.map((c) => m(a, c)), ...others.map((c) => m(c, a))];
        const pb = [...others.map((c) => m(b, c)), ...others.map((c) => m(c, b))];
        out.push({ age, a, b, r: pearson(pa, pb) });
      }
    }
  }
  return out;
}

/** G4: the fighting pairs of the drop's ages at or above the threshold (none passes the gate). */
export function g4Failures(content: CompiledContent, ages: readonly AgeId[] = signatureAges(content)): G4Pair[] {
  return profilePairs(content, ages, { fighters: true })
    .filter((p) => p.r >= G4_MAX_R)
    .sort((x, y) => y.r - x.r);
}

export interface FamilyCheck {
  age: AgeId;
  families: number;
  /** Collectable cards without a signature. */
  missing: CardId[];
  /** Families two or more cards share (Flying excepted). */
  shared: { family: string; cards: CardId[] }[];
  verdict: Verdict;
}

/** A18.17.1-A18.17.2: one signature per collectable card, distinct within the age, at least 20 per age. */
export function familyChecks(content: CompiledContent, ages: readonly AgeId[] = signatureAges(content)): FamilyCheck[] {
  return ages.map((age) => {
    const cards = unitsOfAge(content, age);
    const by = new Map<string, CardId[]>();
    const missing: CardId[] = [];
    for (const u of cards) {
      const f = familyOf(u);
      if (f === null) {
        missing.push(u.id);
        continue;
      }
      by.set(f, [...(by.get(f) ?? []), u.id]);
    }
    const shared = [...by.entries()].filter(([f, cs]) => cs.length > 1 && !REPEATABLE_FAMILIES.includes(f)).map(([family, cs]) => ({ family, cards: cs }));
    const ok = missing.length === 0 && shared.length === 0 && by.size >= MIN_FAMILIES_PER_AGE;
    return { age, families: by.size, missing, shared, verdict: ok ? 'pass' : 'fail' };
  });
}
