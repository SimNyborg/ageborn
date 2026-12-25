/**
 * Drop 3's G6 breaker rows (DESIGN A18.17.18 G6): Dive (both shapes) must cut a held formation's value to ≤ 0 or by
 * ≥ 5 points, and the EMP switch the same on a hardlight wall.
 *
 * A row plays a held wall (three of the age's Cover troops with three straight shooters behind, side 1 holding at the
 * flag) against equal gold of the age's straight Ranged Common, on the lane of {@link runLane3}. The formation's value
 * is the wall's score with its links on minus with them off (`links.off.shieldWall`, F2's variant) on the same seeds;
 * the breaker row adds one breaker to the opponent and reads the value again. A row whose breaker kind fired 0 times
 * fails (lesson 19).
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { unitsOfAge } from '../lib/plans';
import { type Group3, type Lane3, runLane3 } from './drop3Lane';
import { diveShape, isDiver, isEmpSwitch, isHardlight } from './drop3Kinds';
import { DROP3_AGES } from './drop3Scenarios';
import { hasCover, isArc, isChaff, isRaiderCard } from './roles';
import { SCENARIO_SEEDS } from './scenarios';
import { contentVariant } from './variants';

/** G6's cut: the breaker takes the value to ≤ 0, or by at least this much (bp). */
export const BREAKER3_CUT_BP = 500;

export interface Breaker3Row {
  /** `dive.bomb`, `dive.strafe` or `emp`. */
  breaker: string;
  card: CardId;
  wall: CardId;
  age: AgeId;
  /** The formation's value without and with the breaker (bp of the wall's score, links on − off). */
  value: number;
  valueWith: number;
  pass: boolean;
  fired: number;
  note: string;
}

const BP = 10_000;
const mean = (xs: readonly number[]): number => (xs.length > 0 ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const plain = (u: UnitDef): boolean => u.hidden !== true && u.group !== 'fort' && u.rarity === 'common' && !hasCover(u) && !isRaiderCard(u) && !isChaff(u) && !u.tags.includes('air');

/** The wall's score (bp) over the seeds on `content`, and the breaker's events. */
function play(content: CompiledContent, wall: readonly Group3[], opp: readonly Group3[]): { scoreBp: number; fired: { dive: number; emp: number } } {
  const scores: number[] = [];
  let dive = 0;
  let emp = 0;
  for (let seed = 1; seed <= SCENARIO_SEEDS; seed += 1) {
    const lane: Lane3 = { groups: [opp, wall], hold: [null, 800], counted: [[0], null], seconds: 60, seed };
    const r = runLane3(content, lane);
    scores.push(BP - r.scoreBp);
    dive += r.counts.diveStrike.bomb + r.counts.diveStrike.strafe;
    emp += r.counts.hardlightOff;
  }
  return { scoreBp: mean(scores), fired: { dive, emp } };
}

/** The breaker rows of `content`'s drop-3 ages. */
export function drop3Breakers(content: CompiledContent): Breaker3Row[] {
  const rows: Breaker3Row[] = [];
  const off = contentVariant(content, 'links.off.shieldWall');
  for (const age of DROP3_AGES) {
    const us = unitsOfAge(content, age);
    const shooter = us.find((u) => plain(u) && u.group === 'ranged' && !isArc(u));
    if (!shooter) continue;
    // the merged Future: the breakers of the fixture's Future and Cosmic both reach its walls
    const pool = DROP3_AGES.filter((a) => (age === 'modern' ? a === 'modern' : a !== 'modern')).flatMap((a) => unitsOfAge(content, a));
    const walls = us.filter((u) => u.hidden !== true && hasCover(u) && u.formation === 'cover');
    for (const w of walls) {
      const wall: Group3[] = [{ card: w.id, count: 3, p: 800 }, { card: shooter.id, count: 3, p: 760 }];
      const gold = 3 * w.cost + 3 * shooter.cost;
      const opp: Group3[] = [{ card: shooter.id, count: Math.max(1, Math.round(gold / Math.max(1, shooter.cost))), p: 500 }];
      const base = play(content, wall, opp).scoreBp - play(off, wall, opp).scoreBp;
      const breakers: { what: string; card: UnitDef }[] = [];
      for (const d of pool.filter(isDiver)) breakers.push({ what: `dive.${diveShape(d) ?? '?'}`, card: d });
      if (isHardlight(w)) for (const e of pool.filter(isEmpSwitch)) breakers.push({ what: 'emp', card: e });
      for (const b of breakers) {
        const withB = [...opp, { card: b.card.id, count: 1, p: 450 }];
        const on = play(content, wall, withB);
        const offRun = play(off, wall, withB);
        const value = on.scoreBp - offRun.scoreBp;
        const fired = b.what === 'emp' ? on.fired.emp : on.fired.dive;
        const ok = value <= 0 || base - value >= BREAKER3_CUT_BP;
        rows.push({
          breaker: b.what,
          card: b.card.id,
          wall: w.id,
          age,
          value: base,
          valueWith: value,
          pass: fired > 0 && ok,
          fired,
          note: fired === 0 ? 'the breaker fired 0 times (lesson 19: fails)' : '',
        });
      }
    }
  }
  return rows;
}
