/**
 * DEPTH-B-RECHECK: the ranks P0 criterion 3 with the stored level-step table played against a new measurement.
 *
 * `rating --mode full` already runs criterion 3 with its own refit as both the truth and the rule. This script asks
 * the question the switch-on needs: if the game keeps the numbers stored in `src/content/levelStep.ts` (fitted on
 * SIM 10.0.0) while the bots now play as the new run measured them (SIM 10.1.0), does criterion 3 still pass?
 *
 * - truth: the new run's refitted anchors and its level edge at the measured level nearest each bot level;
 * - rule: `LEVEL_STEP_LADDER` (anchors, levelPoints by arena level, ±2, lift cost 30), as `meta/levelStep.ts` reads it;
 * - the same model, cases, seeds and targets as `tools/rating.ts` (200 players of 1,300, 600 battles, L3/L5/L8 × card
 *   edge −1..+2, K 48 while settling and K 32 throughout; the strength sweep 900-1,700 at L5, edge 0).
 *
 *   npx tsx tools/depthBRecheck/criterion3.ts [truth.json] [rule.json ...]
 *
 * With rule files (the orchestrator's push 1 feedback), each file's refit and rounded level edges are played as a rule
 * against the truth, after the stored table; without them, the truth's own refit is the second rule.
 */
import { readFileSync } from 'node:fs';
import { LEVEL_STEP_LADDER } from '../../src/content/levelStep';
import { MODEL_RULES, RATING_TARGETS, ratingModel, type ModelResult } from '../rating';

interface EdgeFit {
  level: number;
  value: number;
}
interface RatingJson {
  params?: Record<string, unknown>;
  data: { edges: EdgeFit[]; anchors: { refit: number[] } };
}

const file = process.argv[2] ?? 'reports/dbr/rating/rating.json';
const run = JSON.parse(readFileSync(file, 'utf8')) as RatingJson;
const seed = Number(run.params?.['seed'] ?? 1);
const trueAnchors = run.data.anchors.refit;
const edges = run.data.edges.filter((e) => e.level > 0 && Number.isFinite(e.value));
const edgeAt = (level: number): number => {
  let best = edges[0] as EdgeFit;
  for (const e of edges) if (Math.abs(e.level - level) < Math.abs(best.level - level)) best = e;
  return best.value;
};
const T = RATING_TARGETS;
const strength = 1300;

type Rule = { name: string; anchors: readonly number[]; points: (botLevel: number) => number };
/** A rule table from a rating-shaped file: its refit anchors and its level edge nearest each level, rounded to 10. */
const ruleFrom = (name: string, r: RatingJson): Rule => {
  const es = r.data.edges.filter((e) => e.level > 0 && Number.isFinite(e.value));
  const at = (level: number): number => {
    let best = es[0] as EdgeFit;
    for (const e of es) if (Math.abs(e.level - level) < Math.abs(best.level - level)) best = e;
    return Math.round(best.value / 10) * 10;
  };
  return { name, anchors: r.data.anchors.refit, points: at };
};
const ruleFiles = process.argv.slice(3);
const rules: Rule[] = [
  { name: 'stored table (SIM 10.0.0 fit)', anchors: LEVEL_STEP_LADDER.anchors, points: (l) => LEVEL_STEP_LADDER.levelPoints[l] as number },
  ...(ruleFiles.length > 0
    ? ruleFiles.map((rf) => ruleFrom(`table from ${rf}`, JSON.parse(readFileSync(rf, 'utf8')) as RatingJson))
    : [{ name: 'new refit (SIM 10.1.0)', anchors: trueAnchors, points: (l: number) => Math.round(edgeAt(l) / 10) * 10 }]),
];

const passes = (m: ModelResult): boolean => Math.abs(m.meanFinal - strength) <= T.modelTolerance && Math.abs(m.winPct - T.modelWinPct) <= T.modelWinTolPct;
const f = (x: number, d = 1): string => x.toFixed(d);

console.log(`Truth: ${file}; anchors ${trueAnchors.join(', ')}; edges ${edges.map((e) => `L${e.level} ${f(e.value, 0)}`).join(', ')}.`);
console.log(`Stored: anchors ${LEVEL_STEP_LADDER.anchors.join(', ')}; levelPoints ${LEVEL_STEP_LADDER.levelPoints.slice(1).join(', ')} (L1-L10).\n`);
for (const rule of rules) {
  for (const k of [48, MODEL_RULES.k]) {
    const rows: string[] = [];
    let pass = 0;
    let lo = Infinity;
    let hi = -Infinity;
    let fLo = Infinity;
    let fHi = -Infinity;
    let lift = 0;
    let lift2 = 0;
    let up = 0;
    for (const botLevel of [3, 5, 8]) {
      for (const cardEdge of [-1, 0, 1, 2]) {
        const m = ratingModel({
          strength,
          cardEdge,
          trueEdge: edgeAt(botLevel),
          rulePoints: rule.points(botLevel),
          trueAnchors,
          ruleAnchors: rule.anchors,
          players: 200,
          battles: 600,
          seed: `rating-fallback:${seed}:${botLevel}:${cardEdge}:${strength}`,
          tierChoice: 'nearest',
          kSettling: k,
          levelRange: LEVEL_STEP_LADDER.range,
          botLevel,
          liftCost: LEVEL_STEP_LADDER.liftCost,
        });
        if (passes(m)) pass += 1;
        lo = Math.min(lo, m.winPct);
        hi = Math.max(hi, m.winPct);
        fLo = Math.min(fLo, m.meanFinal);
        fHi = Math.max(fHi, m.meanFinal);
        lift += m.liftShare / 12;
        lift2 += m.lift2Share / 12;
        up += m.liftUpShare / 12;
        rows.push(`| L${botLevel} | ${cardEdge} | ${f(edgeAt(botLevel), 0)} | ${rule.points(botLevel)} | ${f(m.meanFinal, 0)} | ${f(m.winPct)}% | ${f(m.liftShare * 100, 0)}% | ${passes(m) ? 'pass' : 'FAIL'} |`);
      }
    }
    const sweep = [900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700].map((s) => {
      const m = ratingModel({ strength: s, cardEdge: 0, trueEdge: edgeAt(5), rulePoints: rule.points(5), trueAnchors, ruleAnchors: rule.anchors, players: 100, battles: 600, seed: `rating-fallback:${seed}:5:0:${s}`, tierChoice: 'nearest', kSettling: k, levelRange: LEVEL_STEP_LADDER.range, botLevel: 5, liftCost: LEVEL_STEP_LADDER.liftCost });
      return m;
    });
    console.log(`### Rule: ${rule.name}, K ${k} while settling: ${pass} of 12 cases pass`);
    console.log(`Win rates ${f(lo)}-${f(hi)}%, finals ${f(fLo, 0)}-${f(fHi, 0)}; the bot steps in ${f(lift * 100, 0)}% of battles, by two in ${f(lift2 * 100, 1)}%, up in ${f(up * 100, 0)}%.`);
    console.log(`Sweep 900-1,700 (L5, edge 0): win rates ${f(Math.min(...sweep.map((m) => m.winPct)))}-${f(Math.max(...sweep.map((m) => m.winPct)))}%.\n`);
    console.log('| Bot level | Card edge | True edge | Rule edge | Mean final | Win rate | Stepped | |');
    console.log('|---|---|---|---|---|---|---|---|');
    console.log(rows.join('\n'), '\n');
  }
}
