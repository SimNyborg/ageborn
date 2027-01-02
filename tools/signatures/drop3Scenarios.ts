/**
 * Drop 3's G2 scenarios (DESIGN A18.17.18 "Gates", G2; PLAN-3 6.10): scripted lanes where a duel cannot show a
 * counter, or where a kind's rule must be seen working. Each row plays {@link SCENARIO_SEEDS} seeds on
 * {@link runLane3} (L1, equal gold where two sides fight) and judges one number.
 *
 * **Lesson 19:** a scenario whose kind fires 0 times **fails** (never "not judged"): a kind that never fires is a
 * broken rule, set-up or datum, and the row says so. Each row names the events that count as its kind firing.
 *
 * The cards are found from the data (`drop3Kinds.ts`, `roles.ts`), never by id, so the same code runs on the fixture,
 * on C3a and on C3b. The merged Future is one age; until item 15's overlay lands its ex-Cosmic cards sit in the
 * Cosmic age, so a Future scenario looks for its answers in both (`ageGroup`).
 *
 * | Scenario | Set-up | Pass | Fires |
 * |---|---|---|---|
 * | `fuse_window` | 2 bombers on Charge against a hull with the age's light Infantry in front, held | the light troops' side ≥ 60; the dud share reported | charges stuck |
 * | `fuse_dud` | 2 bombers against 2 hulls, with and without a stun on each planter 1 s after it sticks; and with the hulls' side casting a harmful ground power of the age at each planter as it sticks | ≥ 90% duds with the stun, and more than without; the same for the best power (each reported) | charges stuck |
 * | `dive_ball` | each diver over a held ball of 6 shooters behind 2 Infantry, against a front out of range | the dive takes ≥ 5 points from the ball (its score off minus on) | locks |
 * | `dive_spread` | the bomb diver over the same troops on Charge | the dive takes less than from the held ball | locks |
 * | `dive_aa` | each diver against the age's anti-air (equal gold, held); and over `dive_ball`'s held ball with the ball's side casting an air-hitting power of the age at each diver as it locks | the anti-air side ≥ 60, the spoiled share reported; ≥ 90% spoiled for the best power, and more than without (each reported) | locks |
 * | `dive_bait` | each diver against 2 cheap troops standing at the flag while the army walks up | ≥ 50% of the cycles land on the bait alone | locks |
 * | `decoy_bait` | the decoy summoner held against each primed caster and diver of its age | reported: the share of cycles spent on decoys alone | cycles |
 * | `hardlight_wall` | 3 walls and 3 straight shooters held; the attacker with equal gold: straight lasers (the control), arcs, Shatter, the EMP switch with shooters | arcs and Shatter ≥ 60; the switch ≥ 60 or ≥ 5 points over the switch off; the control reported | glances; the switch: hardlight off |
 * | `heal_tags` | each tagged healer behind 2 mech and 2 living troops under fire | it heals its tag only, and the field off heals both | heals of its tag |
 * | `death_blast` | 4 guards against melee squads, against shooters, and a mirror | the guards ≥ 60 against squads, the shooters ≥ 60, a chain kill in the mirror | blast kills (squads, mirror); guard deaths (shooters) |
 * | `overrun` | 3 overrunners against blockers above their size behind a small screen | the blockers ≥ 60 | tramples |
 * | `volley_row` | 2 row mortars against a held column, and against a Hardened front | the row gains ≥ 2 points over one point on the column; the Hardened front reported | shells fired |
 * | `pulse_window` | the pulse card and 3 shooters held against 4 Infantry on Charge | the pulse side scores more with the pulse on | marks |
 * | `splash_stagger` | 2 splash staggerers against an aimer and a charger | more windups spoiled with the stagger on | splash staggers |
 * | `charge` | each ranged charger at full run-up against a slow, chaff and a braced troop (equal gold, held) | each answer ≥ 60; charges reported | charges |
 *
 * The power rows (`fuse_dud` "power", `dive_aa` "power") use {@link runLane3}'s `castAt`: the age's harmful powers that
 * can hit the source (ground for a planter, air for a diver; A18.17.18 judges the catch at the cast, the lead's ruling
 * 14.1.1) are each tried on every seed, cast at once (as the charge sticks or the dive locks) and late (inside the
 * last second, {@link LATE_CAST_TICKS} before the blast or the impact: the player's timing), and the best try judges
 * the row; every try shows in the note. A cast at once can find a diver still over its own half, out of a `home`
 * power's reach (the catch is judged at the cast's start, ruling 14.1.1); the late try meets it at the point.
 */
import type { AgeId, CardId, CompiledContent, PowerDef, UnitDef } from '../../src/contracts';
import { agesOf, unitsOfAge } from '../lib/plans';
import { drop3Variant, type Drop3Kind, diveShape, isDiver, isEmpSwitch, isFuse, isHardlight, isPrimed, isPulseStatus, isRangedCharger, isSplashStagger, isTaggedHealer, isVolleyRow, healTags } from './drop3Kinds';
import { dudShareBp, spoiledShareBp, type Drop3Counts } from './drop3Events';
import { runLane3, type Group3, type Lane3, type Lane3Run } from './drop3Lane';
import { hasCover, isAimed, isAir, isArc, isBraced, isChaff, isHardened, isLarge, isMelee, isOverrun, isRaider, isShatter, isSlow, isSupport, summonOf } from './roles';
import { SCENARIO_PASS_BP, SCENARIO_SEEDS } from './scenarios';

export const DROP3_SCENARIOS = [
  'fuse_window', 'fuse_dud', 'dive_ball', 'dive_spread', 'dive_aa', 'dive_bait', 'decoy_bait', 'hardlight_wall',
  'heal_tags', 'death_blast', 'overrun', 'volley_row', 'pulse_window', 'splash_stagger', 'charge',
] as const;
export type Drop3Scenario = (typeof DROP3_SCENARIOS)[number];

/** `fuse_dud`: the dud share with a stun on every planter (bp). */
export const DUD_STUN_MIN_BP = 9000;
/** `fuse_dud` and `dive_aa` power rows: the least share a power on the source must spoil (bp). */
export const POWER_CATCH_MIN_BP = 9000;
/** `dive_ball`: the least the dive must take from a held ball (bp of score). */
export const DIVE_TAKE_MIN_BP = 500;
/** `dive_bait`: the least share of cycles that must land on the bait alone (bp). */
export const BAIT_SHARE_MIN_BP = 5000;
/** `hardlight_wall`: the switch's least gain over the switch off when its side does not reach 60 (bp). */
export const SWITCH_GAIN_MIN_BP = 500;
/** `volley_row`: the row's least gain on a column over one point (bp). */
export const ROW_GAIN_MIN_BP = 200;

export interface Scenario3Row {
  scenario: Drop3Scenario;
  /** The answer or the set-up variant (`vs arcs`, `stunned`, `bomb`). */
  sub: string;
  threat: CardId;
  answer: string;
  /** Judged: true or false; a row that only reports is `null` (it still fails when its kind fires 0 times). */
  pass: boolean | null;
  /** The judged or reported number (bp unless the note says otherwise). */
  value: number;
  /** The number with the kind switched off on the same seeds, where the row compares. */
  offValue?: number;
  target: string;
  /** The kind's own events over the seeds (0 = the row fails, lesson 19). */
  fired: number;
  note: string;
}

const BP = 10_000;
const mean = (xs: readonly number[]): number => (xs.length > 0 ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const pct = (bp: number): string => `${(bp / 100).toFixed(1)}%`;

/** The ages that make one drop-3 age: the merged Future is one age on drop 3 and the fixture's Future and Cosmic on the fixture. */
export function ageGroup(content: CompiledContent, age: AgeId): AgeId[] {
  const ages = agesOf(content);
  if (age === 'future' || age === 'cosmic') return ages.filter((a) => a === 'future' || a === 'cosmic');
  return [age];
}

/** The collectable troops of an age group, in table order. */
function troops(content: CompiledContent, age: AgeId): UnitDef[] {
  return ageGroup(content, age).flatMap((a) => unitsOfAge(content, a).filter((u) => u.hidden !== true && u.group !== 'fort'));
}

/** The first troop of the age group that `has`, or null. */
const first = (content: CompiledContent, age: AgeId, has: (u: UnitDef) => boolean): UnitDef | null => troops(content, age).find(has) ?? null;

/** A plain front-line Common of a group: no cover, raid, overrun or squad. */
const plainCommon = (group: UnitDef['group']) => (u: UnitDef): boolean =>
  u.group === group && u.rarity === 'common' && !hasCover(u) && !isRaider(u) && !isOverrun(u) && !isChaff(u) && !isAir(u);

/**
 * The age group's harmful powers whose effect can hit a ground (or an air) source, as the sim screens a catch
 * (`delayedImpact.ts` `powerHits`): starters first, then by cost and id.
 */
export function catchPowers(content: CompiledContent, age: AgeId, air: boolean): PowerDef[] {
  const ages = ageGroup(content, age);
  const hits = (p: PowerDef): boolean => {
    const fx = p.effect;
    switch (fx.kind) {
      case 'barrage':
        return air ? fx.hitsAir : fx.hitsGround !== false;
      case 'sweep':
      case 'field':
      case 'strike':
        return air ? fx.hitsAir : true;
      case 'stampede':
        return !air;
      default:
        return false;
    }
  };
  const rank = (p: PowerDef): number => (p.source === 'starter' ? 0 : 1);
  return Object.values(content.powers)
    .filter((p) => ages.includes(p.age) && p.released !== false && hits(p))
    .sort((a, b) => rank(a) - rank(b) || a.cost - b.cost || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** `castAt`'s late try: the cast this many ticks before the blast or the impact, inside the last second (A18.17.18). */
export const LATE_CAST_TICKS = 10;

/** A power row's tries: each power, cast at once and late, with its share (bp, null with nothing resolved), casts and rejections, best first. */
interface PowerTry {
  power: CardId;
  late: boolean;
  share: number | null;
  casts: number;
  rejected: number;
  fired: number;
}

function powerTries(powers: readonly PowerDef[], play: (power: CardId, late: number | undefined) => Lane3Run[], share: (runs: Lane3Run[]) => number | null, fired: (runs: Lane3Run[]) => number): PowerTry[] {
  return powers
    .flatMap((p) => [false, true].map((late) => ({ p, late })))
    .map(({ p, late }) => {
      const runs = play(p.id, late ? LATE_CAST_TICKS : undefined);
      return {
        power: p.id,
        late,
        share: share(runs),
        casts: runs.reduce((n, r) => n + r.casts, 0),
        rejected: runs.reduce((n, r) => n + Object.values(r.castRejected).reduce((a, b) => a + b, 0), 0),
        fired: fired(runs),
      };
    })
    .sort((a, b) => (b.share ?? -1) - (a.share ?? -1));
}

const when = (t: PowerTry): string => (t.late ? 'late' : 'at once');

const triesNote = (tries: readonly PowerTry[]): string =>
  tries.map((t) => `${t.power} ${when(t)} ${t.share === null ? 'n/a' : pct(t.share)} (${t.casts} casts${t.rejected > 0 ? `, ${t.rejected} rejected` : ''})`).join('; ');

/** The number of `card` closest to `gold` (at least 1). */
const countFor = (u: UnitDef, gold: number): number => Math.max(1, Math.round(gold / Math.max(1, u.cost)));

/** Plays `lane(seed)` on every seed. */
function seeded(content: CompiledContent, lane: (seed: number) => Lane3): Lane3Run[] {
  const out: Lane3Run[] = [];
  for (let seed = 1; seed <= SCENARIO_SEEDS; seed += 1) out.push(runLane3(content, lane(seed)));
  return out;
}

/** Sums a count over runs. */
const total = (runs: readonly Lane3Run[], f: (c: Drop3Counts, r: Lane3Run) => number): number => runs.reduce((s, r) => s + f(r.counts, r), 0);

/** The judged row, with lesson 19's rule applied: no firing fails whatever the number. */
/** The note of a row whose kind fired but that reads the same on and off (see {@link judged}). */
export const NO_SIGNAL = 'no signal: the kind fired but the row reads the same with it off (a tool read, not the card)';

export function judged(r: Omit<Scenario3Row, 'pass'> & { ok: boolean | null }): Scenario3Row {
  const { ok, ...rest } = r;
  if (r.fired === 0) return { ...rest, pass: false, note: `the kind fired 0 times (lesson 19: fails). ${r.note}`.trim() };
  // The kind fired, but the row reads the same with it switched off: the set-up cannot see it. A tool read, never a
  // card fail (REVIEW-DEPTH-B round 6, S2-1), so it is reported (null), not passed or failed.
  if (r.offValue !== undefined && r.value === r.offValue) return { ...rest, pass: null, note: `${NO_SIGNAL}. ${r.note}`.trim() };
  return { ...rest, pass: ok };
}

const G = (card: CardId, count: number, p: number, charged?: boolean): Group3 => ({ card, count, p, ...(charged ? { charged: true } : {}) });
const missing = (scenario: Drop3Scenario, sub: string, threat: CardId, what: string): Scenario3Row => ({
  scenario, sub, threat, answer: '-', pass: false, value: 0, target: '-', fired: 0, note: `no ${what} in the age: the row cannot be set up (fails)`,
});

/** The variant id that switches `kind` off on `card`, played on `content`. */
const off = (content: CompiledContent, kind: Drop3Kind, card: CardId): CompiledContent => drop3Variant(content, `${kind}.off.${card}`) as CompiledContent;

function fuseRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const hull = first(content, t.age, (u) => u.group === 'heavy' && u.tags.includes('armored') && !isAir(u));
  const light = first(content, t.age, plainCommon('infantry'));
  if (!hull || !light) return [missing('fuse_window', 'light troops', t.id, 'armored Heavy or light Infantry')];
  const window = seeded(content, (seed) => ({ groups: [[G(light.id, 2, 470), G(hull.id, 1, 450)], [G(t.id, 2, 300)]], hold: [480, null], seconds: 40, seed }));
  const stuck = total(window, (c) => c.fuseStuck);
  const sum = (runs: Lane3Run[]) => ({ fuseBlast: total(runs, (c) => c.fuseBlast), fuseDud: total(runs, (c) => c.fuseDud) });
  const share = dudShareBp(sum(window));
  const score = mean(window.map((r) => r.scoreBp));
  const plain = seeded(content, (seed) => ({ groups: [[G(hull.id, 2, 450)], [G(t.id, 2, 300)]], hold: [480, null], seconds: 40, seed }));
  const stunned = seeded(content, (seed) => ({ groups: [[G(hull.id, 2, 450)], [G(t.id, 2, 300)]], hold: [480, null], seconds: 40, seed, stunPlanters: { afterTicks: 20, ticks: 30 } }));
  const plainShare = dudShareBp(sum(plain)) ?? 0;
  const stunShare = dudShareBp(sum(stunned)) ?? 0;
  return [
    judged({
      scenario: 'fuse_window', sub: 'light troops', threat: t.id, answer: `${light.id} ×2 before ${hull.id}`, ok: score >= SCENARIO_PASS_BP, value: score,
      target: `≥ ${pct(SCENARIO_PASS_BP)}`, fired: stuck, note: `dud share ${share === null ? 'n/a' : pct(share)} of ${stuck} charges`,
    }),
    judged({
      scenario: 'fuse_dud', sub: 'stunned 1 s after sticking', threat: t.id, answer: `${hull.id} ×2`, ok: stunShare >= DUD_STUN_MIN_BP && stunShare > plainShare,
      value: stunShare, offValue: plainShare, target: `≥ ${pct(DUD_STUN_MIN_BP)} duds, more than unstunned`, fired: total(stunned, (c) => c.fuseStuck),
      note: `duds unstunned ${pct(plainShare)}`,
    }),
    fusePowerRow(content, t, hull, plainShare, sum),
  ];
}

/** `fuse_dud` with a power: the hulls' side casts each harmful ground power of the age at each planter as it sticks. */
function fusePowerRow(content: CompiledContent, t: UnitDef, hull: UnitDef, plainShare: number, sum: (runs: Lane3Run[]) => { fuseBlast: number; fuseDud: number }): Scenario3Row {
  const powers = catchPowers(content, t.age, isAir(t));
  if (powers.length === 0) return missing('fuse_dud', 'a power on the planter', t.id, 'harmful power that hits the planter');
  const tries = powerTries(
    powers,
    (power, late) => seeded(content, (seed) => ({ groups: [[G(hull.id, 2, 450)], [G(t.id, 2, 300)]], hold: [480, null], seconds: 40, seed, castAt: { side: 0, power, on: 'fuse', ...(late !== undefined ? { late } : {}) } })),
    (runs) => dudShareBp(sum(runs)),
    (runs) => total(runs, (c) => c.fuseStuck),
  );
  const best = tries[0] as PowerTry;
  const share = best.share ?? 0;
  return judged({
    scenario: 'fuse_dud', sub: 'a power on the planter', threat: t.id, answer: `${hull.id} ×2 casting ${best.power} ${when(best)}`, ok: share >= POWER_CATCH_MIN_BP && share > plainShare,
    value: share, offValue: plainShare, target: `≥ ${pct(POWER_CATCH_MIN_BP)} duds for the best power, more than unstunned`, fired: best.fired,
    note: triesNote(tries),
  });
}

function diveRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const shape = diveShape(t) ?? 'bomb';
  const shooter = first(content, t.age, plainCommon('ranged'));
  const inf = first(content, t.age, plainCommon('infantry'));
  if (!shooter || !inf) return [missing('dive_ball', shape, t.id, 'Ranged or Infantry Common')];
  // The diver's side: held at 900 for a bomber. A strafer on its own never locks from there (no escort, and the
  // fronts stand 400 lu or more apart, past its search), so its side is on Charge, as it is in play (orchestrator
  // 2027-01-01, from REVIEW-D3S's C3b finding 2).
  const diverHold: number | null = shape === 'strafe' ? null : 900;
  const front = (seed: number, onCharge: boolean): Lane3 => ({
    groups: [[G(inf.id, 2, 820), G(shooter.id, 6, 760)], [G(inf.id, 2, 900), G(t.id, 1, 860)]],
    hold: [onCharge ? null : 800, diverHold],
    counted: [null, [1]],
    seconds: 30,
    seed,
    until: 'time',
  });
  const ballOn = seeded(content, (s) => front(s, false));
  const ballOff = seeded(off(content, 'dive', t.id), (s) => front(s, false));
  const take = mean(ballOff.map((r) => r.scoreBp)) - mean(ballOn.map((r) => r.scoreBp));
  const rows: Scenario3Row[] = [
    judged({
      scenario: 'dive_ball', sub: shape, threat: t.id, answer: `${shooter.id} ×6 held behind ${inf.id} ×2`, ok: take >= DIVE_TAKE_MIN_BP, value: take,
      offValue: mean(ballOff.map((r) => r.scoreBp)), target: `the dive takes ≥ ${pct(DIVE_TAKE_MIN_BP)}`, fired: total(ballOn, (c) => c.diveLock[shape]),
      note: `${total(ballOn, (c) => c.diveStrike[shape])} strikes, ${total(ballOn, (c) => c.diveSpoiled[shape])} spoiled`,
    }),
  ];
  if (shape === 'bomb') {
    const runOn = seeded(content, (s) => front(s, true));
    const runOff = seeded(off(content, 'dive', t.id), (s) => front(s, true));
    const spreadTake = mean(runOff.map((r) => r.scoreBp)) - mean(runOn.map((r) => r.scoreBp));
    rows.push(
      judged({
        scenario: 'dive_spread', sub: shape, threat: t.id, answer: 'the same troops on Charge', ok: spreadTake < take, value: spreadTake,
        target: `takes less than from the held ball (${pct(take)})`, fired: total(runOn, (c) => c.diveLock[shape]), note: '',
      }),
    );
  }
  // anti-air at equal gold, held
  const aa = troops(content, t.age).filter((u) => !isAir(u) && !isSupport(u) && u.attacks.some((a) => a.hitsAir) && u.rarity !== 'legendary');
  if (aa.length === 0) rows.push(missing('dive_aa', shape, t.id, 'ground anti-air'));
  for (const a of aa.slice(0, 2)) {
    const n = countFor(a, t.cost + 2 * inf.cost);
    const runs = seeded(content, (seed) => ({ groups: [[G(a.id, n, 800)], [G(inf.id, 2, 900), G(t.id, 1, 860)]], hold: [800, diverHold], counted: [null, [1]], seconds: 40, seed }));
    const score = mean(runs.map((r) => r.scoreBp));
    const sum = { diveStrike: { bomb: total(runs, (c) => c.diveStrike.bomb), strafe: total(runs, (c) => c.diveStrike.strafe) }, diveSpoiled: { bomb: total(runs, (c) => c.diveSpoiled.bomb), strafe: total(runs, (c) => c.diveSpoiled.strafe) } };
    const sp = spoiledShareBp(sum, shape);
    rows.push(
      judged({
        scenario: 'dive_aa', sub: `${shape}, ${a.id}`, threat: t.id, answer: `${a.id} ×${n}`, ok: score >= SCENARIO_PASS_BP, value: score, target: `≥ ${pct(SCENARIO_PASS_BP)}`,
        fired: total(runs, (c) => c.diveLock[shape]), note: `spoiled share ${sp === null ? 'n/a' : pct(sp)}`,
      }),
    );
  }
  // an air-hitting power on the diver: the held ball's side casts at each diver as it locks
  const airPowers = catchPowers(content, t.age, true);
  if (airPowers.length === 0) rows.push(missing('dive_aa', `${shape}, a power on the diver`, t.id, 'air-hitting harmful power'));
  else {
    const spoiled = (runs: Lane3Run[]) =>
      spoiledShareBp({ diveStrike: { bomb: total(runs, (c) => c.diveStrike.bomb), strafe: total(runs, (c) => c.diveStrike.strafe) }, diveSpoiled: { bomb: total(runs, (c) => c.diveSpoiled.bomb), strafe: total(runs, (c) => c.diveSpoiled.strafe) } }, shape);
    const without = spoiled(ballOn) ?? 0;
    const tries = powerTries(airPowers, (power, late) => seeded(content, (s) => ({ ...front(s, false), castAt: { side: 0, power, on: 'dive', ...(late !== undefined ? { late } : {}) } })), spoiled, (runs) => total(runs, (c) => c.diveLock[shape]));
    const best = tries[0] as PowerTry;
    const share = best.share ?? 0;
    rows.push(
      judged({
        scenario: 'dive_aa', sub: `${shape}, a power on the diver`, threat: t.id, answer: `${shooter.id} ×6 held, casting ${best.power} ${when(best)}`, ok: share >= POWER_CATCH_MIN_BP && share > without,
        value: share, offValue: without, target: `≥ ${pct(POWER_CATCH_MIN_BP)} spoiled for the best power, more than without`, fired: best.fired, note: triesNote(tries),
      }),
    );
  }
  // bait: two cheap troops stand at the flag while the army walks up from the gate
  const bait = troops(content, t.age).filter((u) => !isAir(u) && u.group === 'infantry' && u.cost > 0).sort((a, b) => a.cost - b.cost)[0] ?? inf;
  const baited = seeded(content, (seed) => ({
    groups: [[G(bait.id, 2, 800), G(shooter.id, 6, 150)], [G(inf.id, 2, 900), G(t.id, 1, 860)]], hold: [800, diverHold], seconds: 12, seed, until: 'time', decoys: [bait.id],
  }));
  const cycles = total(baited, (c) => c.cycles);
  const onBait = total(baited, (c) => c.cyclesOnDecoys);
  const share = cycles > 0 ? Math.trunc((onBait * 10_000) / cycles) : 0;
  rows.push(
    judged({
      scenario: 'dive_bait', sub: shape, threat: t.id, answer: `${bait.id} ×2 at the flag`, ok: share >= BAIT_SHARE_MIN_BP, value: share, target: `≥ ${pct(BAIT_SHARE_MIN_BP)} of the cycles`,
      fired: total(baited, (c) => c.diveLock[shape]), note: `${onBait} of ${cycles} cycles on the bait`,
    }),
  );
  return rows;
}

function decoyRows(content: CompiledContent, summoner: UnitDef): Scenario3Row[] {
  const decoy = summonOf(summoner);
  const inf = first(content, summoner.age, plainCommon('infantry'));
  if (!decoy || !inf) return [];
  const casters = troops(content, summoner.age).filter((u) => isPrimed(u) || isDiver(u));
  return casters.map((c) => {
    const runs = seeded(content, (seed) => ({
      groups: [[G(inf.id, 2, 820), G(summoner.id, 1, 760)], [G(inf.id, 2, 700), G(c.id, 1, 650)]], hold: [800, null], seconds: 40, seed, until: 'time', decoys: [decoy],
    }));
    const cycles = total(runs, (x) => x.cycles);
    const spent = total(runs, (x) => x.cyclesOnDecoys);
    const touching = total(runs, (x) => x.cyclesTouchingDecoys);
    return judged({
      scenario: 'decoy_bait', sub: c.id, threat: c.id, answer: `${summoner.id} (${decoy})`, ok: null, value: cycles > 0 ? Math.trunc((spent * 10_000) / cycles) : 0,
      target: 'reported: cycles spent on decoys alone', fired: cycles, note: `${spent} of ${cycles} cycles on decoys alone (${(spent / SCENARIO_SEEDS).toFixed(1)} a match); ${touching} touched a decoy`,
    });
  });
}

function hardlightRows(content: CompiledContent, wall: UnitDef): Scenario3Row[] {
  const rows: Scenario3Row[] = [];
  const straight = troops(content, wall.age).filter((u) => u.group === 'ranged' && !isArc(u) && !isShatter(u) && !isChaff(u) && u.rarity !== 'legendary');
  const shooter = straight.find((u) => u.attacks[0]?.dmgType === 'laser') ?? straight[0];
  if (!shooter) return [missing('hardlight_wall', 'shooters', wall.id, 'straight shooter')];
  const gold = 3 * wall.cost + 3 * shooter.cost;
  const held = (seed: number, attacker: readonly Group3[]): Lane3 => ({ groups: [[G(wall.id, 3, 800), G(shooter.id, 3, 740)], attacker], hold: [800, null], seconds: 60, seed });
  const answers: [string, UnitDef | undefined][] = [
    ['straight lasers (control)', shooter],
    ['arcs', troops(content, wall.age).find((u) => isArc(u) && !isSupport(u) && u.rarity !== 'legendary')],
    ['Shatter', troops(content, wall.age).find((u) => isShatter(u) && !isMelee(u))],
  ];
  for (const [sub, a] of answers) {
    if (!a) {
      rows.push(missing('hardlight_wall', sub, wall.id, sub));
      continue;
    }
    const runs = seeded(content, (seed) => held(seed, [G(a.id, countFor(a, gold), 500)]));
    const score = BP - mean(runs.map((r) => r.scoreBp));
    const control = sub.endsWith('(control)');
    rows.push(
      judged({
        scenario: 'hardlight_wall', sub, threat: wall.id, answer: `${a.id} ×${countFor(a, gold)}`, ok: control ? null : score >= SCENARIO_PASS_BP, value: score,
        target: control ? 'reported (the wall should hold)' : `≥ ${pct(SCENARIO_PASS_BP)}`, fired: total(runs, (_c, r) => r.glanced) + (control ? 0 : total(runs, (_c, r) => r.shells[a.id] ?? 0)),
        note: `${total(runs, (_c, r) => r.glanced)} glances`,
      }),
    );
  }
  const emp = troops(content, wall.age).find(isEmpSwitch);
  if (!emp) rows.push(missing('hardlight_wall', 'the EMP switch', wall.id, 'EMP switch'));
  else {
    const n = Math.max(1, Math.round((gold - emp.cost) / Math.max(1, shooter.cost)));
    // The Saboteur walks in behind its shooters, as a player sends it, so it lives to pulse more than once; the row
    // judges the switch on what it does (REVIEW-DEPTH-B round 6, S2-1): the damage the attackers deal to the held side
    // inside the switch's windows, against the same ticks of the same seed with the switch off. The held side, not
    // only its shooters: the attackers fight the front, and the walls in the column cover each other too.
    // The end score only moves when the switch flips who is left, so it is shown, not judged.
    const attacker = [G(emp.id, 1, 440), G(shooter.id, n, 480)];
    const lane = (seed: number): Lane3 => ({ ...held(seed, attacker), watch: { side: 0, groups: [0, 1] } });
    const on = seeded(content, lane);
    const offRuns = seeded(off(content, 'hardlight', emp.id), lane);
    const inWindows = (r: Lane3Run, windows: readonly [number, number][]): number =>
      r.watchedDamage.reduce((sum, [tick, d]) => sum + (windows.some(([from, until]) => tick >= from && tick < until) ? d : 0), 0);
    const dmgOn = on.reduce((sum, r) => sum + inWindows(r, r.switchWindows), 0);
    const dmgOff = offRuns.reduce((sum, r, i) => sum + inWindows(r, (on[i] as Lane3Run).switchWindows), 0);
    const sOn = BP - mean(on.map((r) => r.scoreBp));
    const sOff = BP - mean(offRuns.map((r) => r.scoreBp));
    const gainBp = dmgOff > 0 ? Math.trunc(((dmgOn - dmgOff) * BP) / dmgOff) : dmgOn > 0 ? BP : 0;
    rows.push(
      judged({
        scenario: 'hardlight_wall', sub: 'the EMP switch', threat: wall.id, answer: `${emp.id} behind ${shooter.id} ×${n}`, ok: dmgOn > dmgOff && gainBp >= SWITCH_GAIN_MIN_BP,
        value: dmgOn, offValue: dmgOff, target: `≥ ${pct(SWITCH_GAIN_MIN_BP)} more damage to the held side in the switch's windows than with it off (HP × 100)`,
        fired: total(on, (c) => c.hardlightOff),
        note: `${gainBp >= 0 ? '+' : ''}${pct(gainBp)} in ${on.reduce((k, r) => k + r.switchWindows.length, 0)} windows; ${total(on, (c) => c.empPulses)} pulses; glances ${total(on, (_c, r) => r.glanced)} (off ${total(offRuns, (_c, r) => r.glanced)}); end score ${pct(sOn)} (off ${pct(sOff)})`,
      }),
    );
  }
  return rows;
}


function healRows(content: CompiledContent, healer: UnitDef): Scenario3Row[] {
  const tag = healTags(healer)[0] as 'mech' | 'bio';
  const other = tag === 'mech' ? 'bio' : 'mech';
  const mech = first(content, healer.age, (u) => u.group === 'heavy' && u.tags.includes('mech') && u.rarity === 'common' && !isAir(u));
  // a living troop with no shield of its own (an innate shield soaks the hits a healer would treat)
  const bio = first(content, healer.age, (u) => (plainCommon('ranged')(u) || plainCommon('infantry')(u)) && u.tags.includes('bio') && !u.abilities.some((a) => a.kind === 'innateShield'));
  const foe = first(content, healer.age, plainCommon('ranged'));
  if (!mech || !bio || !foe) return [missing('heal_tags', tag, healer.id, 'mech Heavy, living Infantry or Ranged Common')];
  // Two lanes, each with one kind of troop beside the healer (with both, the Hold line bunches them and the foe hits
  // only the nearest): the wrong-tag troops (they must get nothing) and the own-tag troops (proof that it heals at
  // all: lesson 19).
  const ownId = tag === 'mech' ? mech.id : bio.id;
  const otherId = tag === 'mech' ? bio.id : mech.id;
  const lane = (front: readonly Group3[]) => (seed: number): Lane3 => ({ groups: [[...front, G(healer.id, 1, 700)], [G(foe.id, 6, 500)]], hold: [800, null], seconds: 30, seed, until: 'time' });
  const tempt = lane([G(otherId, 2, 800)]);
  const on = seeded(content, tempt);
  const offRuns = seeded(off(content, 'healTags', healer.id), tempt);
  const proof = seeded(content, lane([G(ownId, 2, 800)]));
  const own = total(proof, (_c, r) => r.healedByTag[tag] ?? 0);
  const wrong = total(on, (_c, r) => r.healedByTag[other] ?? 0);
  const offWrong = total(offRuns, (_c, r) => r.healedByTag[other] ?? 0);
  return [
    judged({
      scenario: 'heal_tags', sub: tag, threat: healer.id, answer: `${otherId} ×2, then ${ownId} ×2, under ${foe.id} ×6`, ok: wrong === 0 && offWrong > 0, value: wrong, offValue: offWrong,
      target: `heals no ${other} troop; with the tags off it does`, fired: own, note: `healed ${tag} ${own}, ${other} ${wrong} (tags off: ${offWrong}); HP × 100`,
    }),
  ];
}

export function deathBlastRows(content: CompiledContent, guard: UnitDef): Scenario3Row[] {
  const rows: Scenario3Row[] = [];
  const squad = first(content, guard.age, (u) => isChaff(u) && isMelee(u) && !isAir(u));
  const gold = 4 * guard.cost;
  if (!squad) rows.push(missing('death_blast', 'melee squads', guard.id, 'melee squad'));
  else {
    const runs = seeded(content, (seed) => ({ groups: [[G(guard.id, 4, 700)], [G(squad.id, countFor(squad, gold), 700)]], hold: [null, null], seconds: 40, seed }));
    const score = mean(runs.map((r) => r.scoreBp));
    rows.push(judged({ scenario: 'death_blast', sub: 'melee squads', threat: guard.id, answer: `${squad.id} ×${countFor(squad, gold)}`, ok: score >= SCENARIO_PASS_BP, value: score, target: `the guards ≥ ${pct(SCENARIO_PASS_BP)}`, fired: total(runs, (_c, r) => r.blastKills), note: '' }));
  }
  const shooters = troops(content, guard.age).filter((u) => u.group === 'ranged' && !isArc(u) && !isChaff(u) && u.rarity === 'common').slice(0, 2);
  if (shooters.length === 0) rows.push(missing('death_blast', 'shooters', guard.id, 'straight Ranged Common'));
  for (const s of shooters) {
    const runs = seeded(content, (seed) => ({ groups: [[G(s.id, countFor(s, gold), 500)], [G(guard.id, 4, 700)]], hold: [500, null], seconds: 40, seed }));
    const score = mean(runs.map((r) => r.scoreBp));
    const deaths = total(runs, (_c, r) => r.deaths[guard.id] ?? 0);
    rows.push(judged({ scenario: 'death_blast', sub: `shooters, ${s.id}`, threat: guard.id, answer: `${s.id} ×${countFor(s, gold)}`, ok: score >= SCENARIO_PASS_BP, value: score, target: `≥ ${pct(SCENARIO_PASS_BP)}`, fired: deaths, note: '' }));
  }
  // The card's own "Weak:" line: each named counter at equal gold, unless it is one of the shooters above
  const named = (guard.signature?.counters ?? []).map((id) => content.units[id]).filter((u): u is UnitDef => u !== undefined && !shooters.includes(u));
  for (const s of named) {
    // exactly equal gold, at least the four guards of the other rows
    let guards = 4;
    while ((guards * guard.cost) % s.cost !== 0) guards += 1;
    const n = (guards * guard.cost) / s.cost;
    const runs = seeded(content, (seed) => ({ groups: [[G(s.id, n, 700)], [G(guard.id, guards, 700)]], hold: [null, null], seconds: 60, seed }));
    const score = mean(runs.map((r) => r.scoreBp));
    rows.push(judged({ scenario: 'death_blast', sub: `named counter, ${s.id}`, threat: guard.id, answer: `${s.id} ×${n} against ${guards}`, ok: score >= SCENARIO_PASS_BP, value: score, target: `≥ ${pct(SCENARIO_PASS_BP)}`, fired: total(runs, (_c, r) => r.deaths[guard.id] ?? 0), note: '' }));
  }
  const mirror = seeded(content, (seed) => ({ groups: [[G(guard.id, 4, 760)], [G(guard.id, 4, 760)]], hold: [null, null], seconds: 40, seed }));
  const chains = total(mirror, (_c, r) => r.chainKills);
  rows.push(judged({ scenario: 'death_blast', sub: 'mirror', threat: guard.id, answer: guard.id, ok: chains > 0, value: chains, target: 'a chain kill (a blast kills a guard that bursts)', fired: total(mirror, (_c, r) => r.blastKills), note: `${chains} chain kills over ${SCENARIO_SEEDS} seeds (a count, not bp)` }));
  return rows;
}

const SIZES: readonly UnitDef['size'][] = ['small', 'medium', 'large', 'huge'];

function overrunRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const ab = t.abilities.find((a) => a.kind === 'overrun');
  if (ab?.kind !== 'overrun') return [];
  const above = (u: UnitDef): boolean => SIZES.indexOf(u.size) > SIZES.indexOf(ab.maxSize) || isBraced(u) || isLarge(u);
  const blocker = first(content, t.age, (u) => above(u) && !isAir(u) && !isSupport(u) && u.rarity !== 'legendary' && !isOverrun(u));
  const screen = first(content, t.age, (u) => u.size === 'small' && !isAir(u) && u.group === 'infantry' && u.rarity === 'common' && !isOverrun(u) && !isRaider(u));
  if (!blocker || !screen) return [missing('overrun', ab.maxSize, t.id, 'blocker above its size or small screen')];
  const gold = 3 * t.cost;
  const n = countFor(blocker, gold - screen.cost);
  // both on Charge: the overrunners meet the screen first (they trample it), then the blockers
  const runs = seeded(content, (seed) => ({ groups: [[G(screen.id, 1, 560), G(blocker.id, n, 450)], [G(t.id, 3, 500)]], hold: [null, null], counted: [[1], null], seconds: 40, seed }));
  const score = mean(runs.map((r) => r.scoreBp));
  return [judged({ scenario: 'overrun', sub: `${ab.maxSize}, ${blocker.id}`, threat: t.id, answer: `${blocker.id} ×${n} behind ${screen.id}`, ok: score >= SCENARIO_PASS_BP, value: score, target: `≥ ${pct(SCENARIO_PASS_BP)}`, fired: total(runs, (_c, r) => r.trampled), note: `${total(runs, (_c, r) => r.trampled)} tramples` })];
}

function volleyRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const inf = first(content, t.age, plainCommon('infantry'));
  const hard = first(content, t.age, (u) => isHardened(u) && !isAir(u));
  const rows: Scenario3Row[] = [];
  // the mortars hold at 300 (x 300); the target holds at own-side p 1350 (x 650): 350 lu away, inside the mortar's
  // range and outside its minimum
  const play = (c: CompiledContent, groups: readonly Group3[]) => seeded(c, (seed) => ({ groups: [[G(t.id, 2, 300)], groups], hold: [300, 1350], seconds: 30, seed, until: 'time' as const }));
  const cases: [string, UnitDef | null, readonly Group3[]][] = [
    ['a held column', inf, inf ? [G(inf.id, 5, 1350)] : []],
    ['a Hardened front', hard, hard ? [G(hard.id, 2, 1350)] : []],
  ];
  for (const [sub, u, groups] of cases) {
    if (!u) {
      rows.push(missing('volley_row', sub, t.id, sub));
      continue;
    }
    const on = play(content, groups);
    const offRuns = play(off(content, 'volleyRow', t.id), groups);
    const gain = mean(on.map((r) => r.scoreBp)) - mean(offRuns.map((r) => r.scoreBp));
    const column = sub === 'a held column';
    rows.push(judged({ scenario: 'volley_row', sub, threat: t.id, answer: `${u.id}`, ok: column ? gain >= ROW_GAIN_MIN_BP : null, value: gain, target: column ? `the row gains ≥ ${pct(ROW_GAIN_MIN_BP)}` : 'reported', fired: total(on, (_c, r) => r.shells[t.id] ?? 0), note: '' }));
  }
  return rows;
}

function pulseRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const shooter = first(content, t.age, plainCommon('ranged'));
  const inf = first(content, t.age, plainCommon('infantry'));
  if (!shooter || !inf) return [missing('pulse_window', 'shooters', t.id, 'Ranged or Infantry Common')];
  const lane = (seed: number): Lane3 => ({ groups: [[G(t.id, 1, 760), G(shooter.id, 3, 780)], [G(inf.id, 4, 500)]], hold: [800, null], seconds: 40, seed });
  const on = seeded(content, lane);
  const offRuns = seeded(off(content, 'pulse', t.id), lane);
  const sOn = mean(on.map((r) => r.scoreBp));
  const sOff = mean(offRuns.map((r) => r.scoreBp));
  return [judged({ scenario: 'pulse_window', sub: 'shooters', threat: t.id, answer: `${inf.id} ×4 on Charge`, ok: sOn > sOff, value: sOn, offValue: sOff, target: 'scores more with the pulse on', fired: total(on, (c) => c.pulseMarks), note: `${total(on, (_c, r) => r.raisedHits[1])} raised hits; a power inside and outside the window waits for powers in the lane kit` })];
}

function splashStaggerRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const rows: Scenario3Row[] = [];
  const aimer = first(content, t.age, isAimed);
  const charger = first(content, t.age, isRangedCharger);
  const cases: [string, UnitDef | null, boolean][] = [
    ['into an aim', aimer, false],
    ['into a charge', charger, true],
  ];
  for (const [sub, u, charged] of cases) {
    if (!u) {
      rows.push(missing('splash_stagger', sub, t.id, sub));
      continue;
    }
    // Into an aim: the aimer holds at its flag and the staggerers walk into its range (a short splash gun held 600 lu
    // away never reaches a 360-range sniper); three of them, so one reaches its own range under fire. Into a charge:
    // the staggerers hold and the charger runs at them.
    const lane = (seed: number): Lane3 =>
      charged
        ? { groups: [[G(t.id, 2, 700)], [G(u.id, 1, 500, true)]], hold: [700, null], seconds: 30, seed }
        : { groups: [[G(t.id, 3, 500)], [G(u.id, 1, 700)]], hold: [null, 700], seconds: 30, seed };
    const on = seeded(content, lane);
    const offRuns = seeded(off(content, 'splashStagger', t.id), lane);
    const sp = total(on, (_c, r) => r.spoiled);
    const spOff = total(offRuns, (_c, r) => r.spoiled);
    rows.push(judged({ scenario: 'splash_stagger', sub, threat: t.id, answer: u.id, ok: sp > spOff, value: sp, offValue: spOff, target: 'more windups spoiled with the stagger on (a count)', fired: total(on, (c) => c.splashStaggers), note: `${u.id} left at ${pct(mean(on.map((r) => r.hpLeftBp[1])))} hp` }));
  }
  return rows;
}

function chargeRows(content: CompiledContent, t: UnitDef): Scenario3Row[] {
  const rows: Scenario3Row[] = [];
  const answers: [string, UnitDef | null][] = [
    ['a slow', first(content, t.age, (u) => isSlow(u) && !isAir(u) && !isSupport(u))],
    ['chaff', first(content, t.age, (u) => isChaff(u) && !isAir(u))],
    ['Brace', first(content, t.age, (u) => isBraced(u) && !isAir(u))],
  ];
  for (const [sub, a] of answers) {
    if (!a) {
      rows.push(missing('charge', sub, t.id, sub));
      continue;
    }
    const n = countFor(a, 2 * t.cost);
    const runs = seeded(content, (seed) => ({ groups: [[G(a.id, n, 450)], [G(t.id, 2, 250, true)]], hold: [450, null], seconds: 40, seed }));
    const score = mean(runs.map((r) => r.scoreBp));
    rows.push(judged({ scenario: 'charge', sub, threat: t.id, answer: `${a.id} ×${n}`, ok: score >= SCENARIO_PASS_BP, value: score, target: `≥ ${pct(SCENARIO_PASS_BP)}`, fired: total(runs, (_c, r) => r.chargeHits), note: `${total(runs, (_c, r) => r.chargeHits)} charge swings, ${total(runs, (c) => c.charges[t.id] ?? 0)} charges begun on the lane (the charger starts charged, so 0 begun is expected, not a broken Momentum)` }));
  }
  return rows;
}

/** Every drop-3 scenario row on `content` (only `only`'s scenarios when given), in the table's order. */
export function drop3Scenarios(content: CompiledContent, only?: readonly Drop3Scenario[]): Scenario3Row[] {
  const want = (s: Drop3Scenario): boolean => only === undefined || only.includes(s);
  const units = Object.values(content.units).filter((u) => u.hidden !== true && inDrop3Age(u));
  const rows: Scenario3Row[] = [];
  if (want('fuse_window') || want('fuse_dud')) for (const u of units.filter(isFuse)) rows.push(...fuseRows(content, u));
  if (['dive_ball', 'dive_spread', 'dive_aa', 'dive_bait'].some((s) => want(s as Drop3Scenario))) for (const u of units.filter(isDiver)) rows.push(...diveRows(content, u));
  if (want('decoy_bait')) for (const u of units.filter((x) => x.signature?.variant === 'decoys' || (summonOf(x) !== null && x.signature?.family === 'summon' && x.signature.variant === 'decoys'))) rows.push(...decoyRows(content, u));
  if (want('hardlight_wall')) for (const u of units.filter(isHardlight)) rows.push(...hardlightRows(content, u));
  if (want('heal_tags')) for (const u of units.filter(isTaggedHealer)) rows.push(...healRows(content, u));
  if (want('death_blast')) for (const u of units.filter((x) => x.signature?.family === 'deathBlast')) rows.push(...deathBlastRows(content, u));
  if (want('overrun')) for (const u of units.filter(isOverrun)) rows.push(...overrunRows(content, u));
  if (want('volley_row')) for (const u of units.filter(isVolleyRow)) rows.push(...volleyRows(content, u));
  if (want('pulse_window')) for (const u of units.filter(isPulseStatus)) rows.push(...pulseRows(content, u));
  if (want('splash_stagger')) for (const u of units.filter(isSplashStagger)) rows.push(...splashStaggerRows(content, u));
  if (want('charge')) for (const u of units.filter(isRangedCharger)) rows.push(...chargeRows(content, u));
  const order = new Map<string, number>(DROP3_SCENARIOS.map((s, i) => [s, i]));
  return rows.map((r, i) => ({ r, i })).sort((a, b) => (order.get(a.r.scenario) ?? 0) - (order.get(b.r.scenario) ?? 0) || a.i - b.i).map(({ r }) => r);
}

/** Drop 3's ages (Modern and the merged Future; on the fixture also its Cosmic, which stands for half of the merged Future). */
export const DROP3_AGES: readonly AgeId[] = ['modern', 'future', 'cosmic'];
const inDrop3Age = (u: UnitDef): boolean => DROP3_AGES.includes(u.age);

/** Scenarios with no row on `content` (a kind with no card), listed so a missing card is seen, never silent. */
export function scenariosWithoutRows(rows: readonly Scenario3Row[]): Drop3Scenario[] {
  const have = new Set(rows.map((r) => r.scenario));
  return DROP3_SCENARIOS.filter((s) => !have.has(s));
}
