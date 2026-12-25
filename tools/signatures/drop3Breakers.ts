/**
 * Drop 3's G6 breaker rows (DESIGN A18.17.18 G6, the lead's ruling in PLAN-3 14.1 REVIEW-D3S 1): Dive (both shapes)
 * must cut a held formation's value to ≤ 0 or by ≥ 5 points, and the EMP switch the same on a hardlight wall.
 *
 * The scenario is G6's forced row on Hold, the one the ruling names: a whole match in which one seat trains the wall's
 * Cover card in threes (F2's `TrainGroup`, `FORCED_GROUP`) on Hold, and the other trains the age's straight Ranged
 * Common in threes on Charge (straight-shooting pressure), both over the Balanced reference player. The formation's
 * value is the wall seat's win share with its links on minus off (`links.off.shieldWall`, F2's variant) on the same seeds,
 * both seat orders; the breaker row trains one breaker before each three of shooters (`TrainGroup.lead`) and reads
 * the value again. Beside the win share it reads the base margin (0.5 plus half the wall seat's base HP lead at the
 * end, in bp), which does not saturate when the held ball wins nearly every match; G6 judges the win share, the margin
 * is reported. The wall seat is a held ball (`flagBall`: it holds at the flag and pushes at the pop cap or in Siege);
 * on plain Hold every match runs to the bell as a draw. The match is `w1.<age>`; a breaker of the fixture's Cosmic against a Future wall plays `w2.future`
 * (the merged Future, until item 15's overlay). A row's status:
 * - `invalid`: a Dive row whose diver never locked (no `dive` telegraph): the scenario is wrong, neither pass nor fail;
 * - `fail`: the breaker kind fired 0 times (lesson 19; an EMP that switched no wall off), or the cut missed;
 * - `report`: the formation reads under {@link BREAKER3_FLOOR_BP} without the breaker, so it is not a readable layer
 *   and the row is reported, not gated (if no scenario lifts the wall to +2, the wall fails G6's +2 row itself, a
 *   CONTENT-3 lever, and the Dive row waits for it);
 * - `pass`: the cut holds on a formation worth at least the floor.
 */
import type { AgeId, CardId, CompiledContent, FormatId, Loadout, Side, SimEvent, UnitDef } from '../../src/contracts';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { matchTickCap } from '../lib/jobs';
import { baselinePlan, clonePlan, type Plan, sideConfig, unitsOfAge } from '../lib/plans';
import { ScriptedPlayer, STRATEGIES, type Strategy, type TrainGroup } from '../proxies';
import { Drop3Tally } from './drop3Events';
import { diveShape, isDiver, isEmpSwitch, isHardlight } from './drop3Kinds';
import { DROP3_AGES } from './drop3Scenarios';
import { FORCED_GROUP } from './formations';
import { hasCover, isArc, isChaff, isRaiderCard } from './roles';
import { contentVariant } from './variants';

/** G6's cut: the breaker takes the value to ≤ 0, or by at least this much (bp). */
export const BREAKER3_CUT_BP = 500;
/** G6's own floor: a formation reading less than this without the breaker is reported, not gated (bp). */
export const BREAKER3_FLOOR_BP = 200;
/** Seeds a row plays by default (each seed in both seat orders, links on and off: four matches a seed). */
export const BREAKER3_SEEDS = 20;

export type Breaker3Status = 'pass' | 'fail' | 'report' | 'invalid';

export interface Breaker3Row {
  /** `dive.bomb`, `dive.strafe` or `emp`. */
  breaker: string;
  card: CardId;
  wall: CardId;
  age: AgeId;
  format: FormatId;
  /** The formation's value without and with the breaker (bp of the wall seat's win share, links on − off). */
  value: number;
  valueWith: number;
  /** The same on the base margin (bp; reported). */
  margin: number;
  marginWith: number;
  /** True only for status `pass`. */
  pass: boolean;
  status: Breaker3Status;
  /** Strikes (Dive) or walls switched off (EMP) with the breaker in, links on. */
  fired: number;
  /** Dive locks (telegraphs) with the breaker in, links on; 0 for an EMP row. */
  locks: number;
  note: string;
}

const BP = 10_000;
const plain = (u: UnitDef): boolean => u.hidden !== true && u.group !== 'fort' && u.rarity === 'common' && !hasCover(u) && !isRaiderCard(u) && !isChaff(u) && !u.tags.includes('air');

/** The seats' strategies: the Balanced reference player, the wall on Hold, the pressure on Charge. */
const holding: Strategy = { ...STRATEGIES.balanced, stance: 'flagBall' };
const pressing: Strategy = { ...STRATEGIES.balanced, stance: 'charge' };

/** Puts `card` in the first empty unit slot of `plan[age]` (in place; a card already in stays put). */
function addTo(plan: Plan, age: AgeId, card: CardId): void {
  const l = plan[age] as Loadout | undefined;
  if (!l || l.units.includes(card)) return;
  const i = l.units.indexOf(null);
  if (i >= 0) l.units[i] = card;
}

/** The baseline plan with `card` in an empty slot of `age`. */
function planWith(content: CompiledContent, age: AgeId, card: CardId): Plan {
  const plan = clonePlan(baselinePlan(content));
  addTo(plan, age, card);
  return plan;
}

interface Played { scoreBp: number; marginBp: number; strikes: number; locks: number; empOff: number }

/** One match: the wall seat's score and the breaker's events. */
function playOne(content: CompiledContent, format: FormatId, seed: number, wallSide: Side, wall: { plan: Plan; group: TrainGroup }, press: { plan: Plan; group: TrainGroup }): Played {
  const foe: Side = wallSide === 0 ? 1 : 0;
  const plans: [Plan, Plan] = wallSide === 0 ? [wall.plan, press.plan] : [press.plan, wall.plan];
  const sim = createSim({
    seed,
    format,
    content,
    sides: [sideConfig(content, plans[0], { level: 7, label: 'G6 A', isBot: true }), sideConfig(content, plans[1], { level: 7, label: 'G6 B', isBot: true })],
  });
  const tally = new Drop3Tally(content);
  const outcome = new HeadlessMatch(sim, [
    { side: wallSide, controller: new ScriptedPlayer(holding, content, wallSide, seed, format, wall.group) },
    { side: foe, controller: new ScriptedPlayer(pressing, content, foe, seed, format, press.group) },
  ]).run({ maxTicks: matchTickCap(content, format), onEvents: (ev: readonly SimEvent[]) => tally.push(ev) });
  const c = tally.finish();
  const w = outcome?.winner ?? null;
  return {
    scoreBp: w === null ? BP / 2 : w === wallSide ? BP : 0,
    marginBp: outcome ? BP / 2 + Math.trunc((outcome.baseHpBp[wallSide] - outcome.baseHpBp[foe]) / 2) : BP / 2,
    strikes: c.diveStrike.bomb + c.diveStrike.strafe,
    locks: c.diveLock.bomb + c.diveLock.strafe,
    empOff: c.hardlightOff,
  };
}

/** The wall seat's mean score over `seeds` seeds, both seat orders, and the breaker's events summed. */
function playRow(content: CompiledContent, format: FormatId, seeds: number, wall: { plan: Plan; group: TrainGroup }, press: { plan: Plan; group: TrainGroup }): Played {
  const out: Played = { scoreBp: 0, marginBp: 0, strikes: 0, locks: 0, empOff: 0 };
  let n = 0;
  for (let seed = 1; seed <= seeds; seed += 1) {
    for (const side of [0, 1] as const) {
      const r = playOne(content, format, seed, side, wall, press);
      out.scoreBp += r.scoreBp;
      out.marginBp += r.marginBp;
      out.strikes += r.strikes;
      out.locks += r.locks;
      out.empOff += r.empOff;
      n += 1;
    }
  }
  out.scoreBp = n > 0 ? Math.round(out.scoreBp / n) : 0;
  out.marginBp = n > 0 ? Math.round(out.marginBp / n) : 0;
  return out;
}

/** The breaker rows of `content`'s drop-3 ages, `seeds` seeds a row (default {@link BREAKER3_SEEDS}). */
export function drop3Breakers(content: CompiledContent, seeds: number = BREAKER3_SEEDS): Breaker3Row[] {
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
      const breakers: { what: string; card: UnitDef }[] = [];
      for (const d of pool.filter(isDiver)) breakers.push({ what: `dive.${diveShape(d) ?? '?'}`, card: d });
      if (isHardlight(w)) for (const e of pool.filter(isEmpSwitch)) breakers.push({ what: 'emp', card: e });
      const values = new Map<FormatId, { win: number; margin: number }>();
      for (const b of breakers) {
        const format = (b.card.age === age ? `w1.${age}` : `w2.${age}`) as FormatId;
        const wallSeat = { plan: planWith(content, age, w.id), group: { card: w.id, n: FORCED_GROUP } };
        const pressSeat = { plan: planWith(content, age, shooter.id), group: { card: shooter.id, n: FORCED_GROUP } };
        let v = values.get(format);
        if (v === undefined) {
          const a = playRow(content, format, seeds, wallSeat, pressSeat);
          const z = playRow(off, format, seeds, wallSeat, pressSeat);
          v = { win: a.scoreBp - z.scoreBp, margin: a.marginBp - z.marginBp };
          values.set(format, v);
        }
        const base = v.win;
        const withB = { plan: planWith(content, age, shooter.id), group: { card: shooter.id, n: FORCED_GROUP, lead: { card: b.card.id, n: 1 } } };
        addTo(withB.plan, b.card.age as AgeId, b.card.id);
        const on = playRow(content, format, seeds, wallSeat, withB);
        const offB = playRow(off, format, seeds, wallSeat, withB);
        const value = on.scoreBp - offB.scoreBp;
        const isDive = b.what !== 'emp';
        const fired = isDive ? on.strikes : on.empOff;
        const locks = isDive ? on.locks : 0;
        const cut = value <= 0 || base - value >= BREAKER3_CUT_BP;
        const status: Breaker3Status =
          isDive && locks === 0 ? 'invalid' : fired === 0 ? 'fail' : base < BREAKER3_FLOOR_BP ? 'report' : cut ? 'pass' : 'fail';
        const note =
          status === 'invalid'
            ? 'the diver never locked: the scenario is wrong (invalid, neither pass nor fail)'
            : fired === 0
              ? 'the breaker fired 0 times (lesson 19: fails)'
              : status === 'report'
                ? `the formation reads under +${BREAKER3_FLOOR_BP / 100} points: reported, not gated${cut ? '' : ' (the cut would miss)'}`
                : '';
        rows.push({ breaker: b.what, card: b.card.id, wall: w.id, age, format, value: base, valueWith: value, margin: v.margin, marginWith: on.marginBp - offB.marginBp, pass: status === 'pass', status, fired, locks, note });
      }
    }
  }
  return rows;
}
