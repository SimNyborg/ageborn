/**
 * Drop 2's family scenarios (DESIGN A18.17.17: "G2 scenarios add Focus against chaff and summons, Backstep against
 * fast melee and leapers, Tunnel against gate defenders and gate turrets, Overrun against braced and large troops,
 * Spotting with and without its marker, the Square against a charge, the Firing Line against artillery and lobs, Burn
 * against heals"; PLAN-2 6.7). `sim-cli kinds --signatures 2` writes the `kinds` report; the gate table reads its rows
 * into G2.
 *
 * Named counters are judged by `static.ts` (the matrix, else a scenario); these rows judge each new family against
 * the answers A18.17.17 names for it, picked from the age by their fields (never card ids), whatever the roster's
 * named counters are, so a family whose promised answers do not work shows up before tuning. Every row plays the
 * family's lane scenario (`scenarios.ts`, L1, equal gold, 5 seeds) and reports the answer's score with the family
 * switched off on the same seeds. Pass lines as the scenarios: the answer scores ≥ 60 (the tunnel: the defended run
 * keeps ≤ 25% of the open run's base damage).
 *
 * Two rows are not counter scenarios but checks that the kind does what it says:
 * - **Spotting with and without its marker**: the marker and two Spotting shooters (Long range or siege range) hold
 *   behind a front of two Infantry Commons; the same shooters and front attack on Charge. Played with Spotting on,
 *   with `spotting.off` (no extra reach) and with `marks.off.<marker>` (no marker). Pass: Spotting shots fire with
 *   the marker and none without it; the score gain is reported.
 * - **Burn against heals**: the Burn troop charges a group of the age's Heavy Commons with the age's healer behind
 *   them, Burn on and off (`burn.off.<card>`), and the same against Heavy Commons without the healer. Pass: Burn
 *   ticks land and the healer's healing falls with Burn on; Burn's value against the healed group (on minus off) is
 *   reported beside its value against the unhealed group.
 *
 * Until K1, K2 and C2 are merged the kinds do nothing in the sim, so these rows read "not judged" where the kind's
 * own event never fires (no hop, no tunnel, no trample, no Square, no Spotting shot, no Burn tick).
 */
import type { AgeId, CardId, CompiledContent, UnitDef } from '../../src/contracts';
import { unitsOfAge } from '../lib/plans';
import { fmtNum, infoCheck, markdownTable, startReport, type Check, type Report } from '../report';
import { canSpot, isBackstep, isBraced, isBurn, isChaff, isFocus, isHealer, isLarge, isLeaper, isLine, isMarker, isMelee, isMomentum, isOverrun, isRaider, isSupport, isTunneler, signatureAges, summonOf } from './roles';
import { FAST_SPEED, isLobOrArtillery, KIND_TAKE_MAX_BP, kindTake, runLane, runScenario, SCENARIO_SEEDS, type LaneRun, type LaneSetup, type ScenarioKind, type ScenarioResult } from './scenarios';
import { contentVariant } from './variants';

/** A family row: one drop-2 card (the threat) against one answer, or a kind check. */
export interface KindRow {
  /** The family (A18.17.16): `focus`, `backstep`, `tunnel`, `overrun`, `square`, `firingLine`, `spotting`, `burn`. */
  family: string;
  age: AgeId;
  threat: CardId;
  /** The answer's card (the marker for Spotting, the healer for Burn). */
  answer: CardId;
  /** What the answer is (A18.17.17's wording). */
  what: string;
  /** The scenario played (counter rows) or null (the Spotting and Burn checks). */
  scenario: ScenarioResult | null;
  pass: boolean | null;
  shown: string;
  target: string;
  note: string;
  /** Rows reported beside it, not gated (`info.kind.<family>.<threat>.<answer>.<key>`): Spotting's own share. */
  infos?: { key: string; metric: string; value: string; note?: string }[];
}

const nonLegendary = (us: readonly UnitDef[]): UnitDef[] => us.filter((u) => u.rarity !== 'legendary' && u.released !== false);
const firstOf = (us: readonly UnitDef[], f: (u: UnitDef) => boolean): UnitDef | undefined => nonLegendary(us).find(f);
/** The fastest melee troop (raiders left out: they run past a holding troop; leapers are the other answer). */
const fastestMelee = (us: readonly UnitDef[]): UnitDef | undefined =>
  nonLegendary(us)
    .filter((u) => isMelee(u) && !isSupport(u) && !isRaider(u) && !isLeaper(u) && u.speed >= FAST_SPEED && !u.tags.includes('air'))
    .sort((a, b) => b.speed - a.speed)[0];

/** The answers A18.17.17 names for a drop-2 card, picked from its age by field. */
export function answersFor(content: CompiledContent, u: UnitDef): { kind: ScenarioKind; family: string; what: string; answer: UnitDef }[] {
  const us = unitsOfAge(content, u.age).filter((x) => x.id !== u.id);
  const out: { kind: ScenarioKind; family: string; what: string; answer: UnitDef }[] = [];
  const add = (kind: ScenarioKind, family: string, what: string, a: UnitDef | undefined): void => {
    if (a && !out.some((o) => o.kind === kind && o.answer.id === a.id)) out.push({ kind, family, what, answer: a });
  };
  if (isFocus(u)) {
    add('focus', 'focus', 'chaff', firstOf(us, isChaff));
    add('focus', 'focus', 'a summoner', firstOf(us, (x) => summonOf(x) !== null));
  }
  if (isBackstep(u)) {
    add('backstep', 'backstep', 'fast melee', fastestMelee(us));
    add('backstep', 'backstep', 'a leaper', firstOf(us, isLeaper));
  }
  if (isTunneler(u)) {
    add('tunnel', 'tunnel', 'a gate defender (Infantry)', us.find((x) => x.group === 'infantry' && x.rarity === 'common' && isMelee(x)));
    add('tunnel', 'tunnel', 'a gate defender (Heavy)', us.find((x) => x.group === 'heavy' && x.rarity === 'common' && isMelee(x)));
  }
  if (isOverrun(u)) {
    add('overrun', 'overrun', 'braced', firstOf(us, isBraced));
    add('overrun', 'overrun', 'large', firstOf(us, (x) => isLarge(x) && !x.tags.includes('air')));
  }
  if (isLine(u)) {
    add('line', 'firingLine', 'artillery', firstOf(us, (x) => isLobOrArtillery(x) && (x.attacks[0]?.minRange ?? 0) > 0));
    add('line', 'firingLine', 'a lob', firstOf(us, (x) => isLobOrArtillery(x) && (x.attacks[0]?.minRange ?? 0) === 0));
    add('square', 'square', 'a charger', firstOf(us, isMomentum));
    add('square', 'square', 'a leaper', firstOf(us, isLeaper));
  }
  return out;
}

/** One counter row (see the module doc). */
function counterRow(content: CompiledContent, u: UnitDef, a: { kind: ScenarioKind; family: string; what: string; answer: UnitDef }, seeds: number): KindRow {
  // the Square's scenario reads the other way round: the charger is the threat and the line its counter
  const sc = a.kind === 'square' ? runScenario(content, 'square', a.answer.id, u.id, seeds) : runScenario(content, a.kind, u.id, a.answer.id, seeds);
  // Focus against a summoner (PLAN-2 8.1 item 11): a summon that dies to one hit resets Focus, which is the counter
  // working, so the row passes when Focus adds at most 2 points against the summons (the counter's score off minus on)
  if (a.kind === 'focus' && a.what === 'a summoner') {
    const take = kindTake(sc);
    return {
      family: a.family,
      age: u.age,
      threat: u.id,
      answer: a.answer.id,
      what: a.what,
      scenario: sc,
      pass: take === null ? null : take <= KIND_TAKE_MAX_BP,
      shown: take === null ? sc.shown : `${sc.shown} with Focus, ${((sc.offValue ?? 0) / 100).toFixed(1)}% without (Focus adds ${(take / 100).toFixed(1)} points)`,
      target: `Focus adds ≤ ${KIND_TAKE_MAX_BP / 100} points against the summons (on against off)`,
      note: sc.note,
    };
  }
  // a drop-2 scenario whose kind never fired judges nothing yet (the square scenario says so itself: pass null);
  // Overrun's answers judge what Overrun takes from them, and no trample is their right outcome
  const on = sc.fired !== false || a.kind === 'overrun';
  return {
    family: a.family,
    age: u.age,
    threat: u.id,
    answer: a.answer.id,
    what: a.what,
    scenario: sc,
    pass: on ? sc.pass : null,
    shown: sc.shown,
    target: sc.target,
    note: on ? sc.note : `${sc.note}; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it)`,
  };
}

const mean = (xs: readonly number[]): number => (xs.length > 0 ? xs.reduce((a, b) => a + b, 0) / xs.length : Number.NaN);
const pctOf = (bp: number): string => `${(bp / 100).toFixed(1)}%`;
const playAll = (content: CompiledContent, seeds: number, setup: (seed: number) => LaneSetup): LaneRun[] => Array.from({ length: seeds }, (_, k) => runLane(content, setup(1 + k)));

/** Spotting with and without its marker (see the module doc). Null when the age lacks a marker, a shooter or a front. */
/**
 * G2's Spotting row (PLAN-2 8.1 item 9, the lead's ruling of 2026-12-25): a mark draws a spotter's fire, so the row is
 * judged on the marker's value: the score with the marker minus without it, at least this many points. Spotting shots
 * beyond the guns' own range are reported, not gated: in a compact fight a marked enemy is almost never past a gun's
 * range (0.10 spotted shots a match in real games), and pinning the guns further back made none fire either. The
 * set-up is f76657f's: the marker starts at the flag, the guns 150 lu behind it; the side's Hold walks them up to it
 * (the marker started at 420 before, where it added 0.0 points in both ages at 20 seeds).
 */
export const SPOT_MARKER_MIN_POINTS = 2;

export function spottingRow(content: CompiledContent, age: AgeId, seeds: number = SCENARIO_SEEDS): KindRow | null {
  const us = unitsOfAge(content, age);
  const marker = firstOf(us, (u) => isMarker(u) && isSupport(u)) ?? firstOf(us, isMarker);
  const shooter = firstOf(us, canSpot);
  const front = us.find((u) => u.group === 'infantry' && u.rarity === 'common' && isMelee(u));
  if (!marker || !shooter || !front || !content.economy.spotting) return null;
  const setup = (seed: number): LaneSetup => ({
    groups: [
      [{ card: shooter.id, count: 2, p: 300 }, { card: marker.id, count: 1, p: 450 }, { card: front.id, count: 2, p: 480 }],
      [{ card: shooter.id, count: 2, p: 350 }, { card: front.id, count: 2, p: 480 }],
    ],
    hold: [450, null],
    seconds: 90,
    seed,
  });
  const on = playAll(content, seeds, setup);
  const noReach = playAll(contentVariant(content, 'spotting.off'), seeds, setup);
  const noMarker = playAll(contentVariant(content, `marks.off.${marker.id}`), seeds, setup);
  const shots = (rs: readonly LaneRun[]): number => rs.reduce((a, r) => a + r.spotted, 0);
  const score = (rs: readonly LaneRun[]): number => mean(rs.map((r) => r.scoreBp));
  const markerGain = (score(on) - score(noMarker)) / 100;
  const sign = (x: number): string => `${x >= 0 ? '+' : ''}${fmtNum(x, 1)}`;
  return {
    family: 'spotting',
    age,
    threat: shooter.id,
    answer: marker.id,
    what: 'with and without its marker',
    scenario: null,
    pass: Number.isFinite(markerGain) ? markerGain >= SPOT_MARKER_MIN_POINTS : null,
    shown: `the marker ${sign(markerGain)} points; ${shots(on)} Spotting shots (reported)`,
    target: `the marker adds ≥ ${SPOT_MARKER_MIN_POINTS} points (the score with it minus without it)`,
    note: `2 × ${shooter.id} (from p 300) and 1 × ${marker.id} (from p 450) holding at 450 behind 2 × ${front.id}, against the same shooters and front on Charge; scores ${pctOf(score(on))} with Spotting, ${pctOf(score(noMarker))} without the marker (${shots(noMarker)} shots), ${pctOf(score(noReach))} without Spotting (${shots(noReach)} shots; the extra reach ${sign((score(on) - score(noReach)) / 100)} points)`,
    // the lead, 2026-12-25: Spotting's own share (its extra reach and the marked-first rule), reported beside the
    // marker's value, which also counts the mark's own effect
    infos: [
      {
        key: 'share',
        metric: `spotting: ${shooter.id}, Spotting's own share (with Spotting minus spotting.off, ${marker.id} marking)`,
        value: `${sign((score(on) - score(noReach)) / 100)} points (${shots(on)} Spotting shots)`,
        note: `${pctOf(score(on))} with Spotting, ${pctOf(score(noReach))} without (no extra reach, no marked-first rule)`,
      },
    ],
  };
}

/** Burn against heals (see the module doc). Null when the card's age lacks a healer or a Heavy Common. */
export function burnRow(content: CompiledContent, u: UnitDef, seeds: number = SCENARIO_SEEDS): KindRow | null {
  const us = unitsOfAge(content, u.age);
  const healer = firstOf(us, isHealer);
  const heavy = us.find((x) => x.group === 'heavy' && x.rarity === 'common' && isMelee(x));
  if (!healer || !heavy) return null;
  const nHeavy = Math.max(1, Math.round((u.cost - healer.cost) / heavy.cost));
  const nPlain = Math.max(1, Math.round(u.cost / heavy.cost));
  const setup = (healed: boolean) => (seed: number): LaneSetup => ({
    groups: [[{ card: u.id, count: 1, p: 300 }], healed ? [{ card: heavy.id, count: nHeavy, p: 450 }, { card: healer.id, count: 1, p: 400 }] : [{ card: heavy.id, count: nPlain, p: 450 }]],
    hold: [null, 450],
    seconds: 60,
    seed,
  });
  const off = contentVariant(content, `burn.off.${u.id}`);
  const healedOn = playAll(content, seeds, setup(true));
  const healedOff = playAll(off, seeds, setup(true));
  const plainOn = playAll(content, seeds, setup(false));
  const plainOff = playAll(off, seeds, setup(false));
  const score = (rs: readonly LaneRun[]): number => mean(rs.map((r) => r.scoreBp));
  const heals = (rs: readonly LaneRun[]): number => rs.reduce((a, r) => a + r.healed[1], 0);
  const ticks = healedOn.reduce((a, r) => a + r.burnTicks, 0);
  const vsHealed = (score(healedOn) - score(healedOff)) / 100;
  const vsPlain = (score(plainOn) - score(plainOff)) / 100;
  const pass = ticks > 0 ? heals(healedOn) < heals(healedOff) : null;
  const hp = (centi: number): string => `${Math.round(centi / 100 / seeds)}`;
  return {
    family: 'burn',
    age: u.age,
    threat: u.id,
    answer: healer.id,
    what: 'against heals',
    scenario: null,
    pass,
    shown: `heals ${hp(heals(healedOn))} with Burn, ${hp(heals(healedOff))} without (HP per run)`,
    target: 'Burn ticks land and the healing falls',
    note: `1 × ${u.id} charging ${nHeavy} × ${heavy.id} with 1 × ${healer.id} behind (holding at 450); ${ticks} Burn ticks over ${seeds} runs; Burn's value ${vsHealed >= 0 ? '+' : ''}${fmtNum(vsHealed, 1)} points against the healed group, ${vsPlain >= 0 ? '+' : ''}${fmtNum(vsPlain, 1)} against ${nPlain} × ${heavy.id} without a healer${pass === null ? '; not judged: no Burn tick landed (the sim rule is not merged yet)' : ''}`,
  };
}

export interface KindsOptions {
  /** Ages to play (null: the drop's own ages and the ages of its Burn, Overrun and Rampage cards). */
  ages: AgeId[] | null;
  seeds: number;
}

export interface KindsData {
  rows: KindRow[];
}

/** The ages a drop's family rows play: every age with a drop-2 kind card (Legendary showpieces included). */
export function kindAges(content: CompiledContent): AgeId[] {
  const has = (u: UnitDef): boolean => isFocus(u) || isBackstep(u) || isTunneler(u) || isOverrun(u) || isLine(u) || isBurn(u) || (isMarker(u) && content.economy.spotting !== undefined);
  return signatureAges(content).filter((age) => unitsOfAge(content, age).some(has));
}

/** Plays every family row of the given ages (see the module doc). */
export function runKinds(o: KindsOptions, content: CompiledContent): Report<KindsData> {
  const ages = o.ages ?? kindAges(content);
  const rep = startReport<KindsData>('kinds', 'Drop 2 family scenarios (DESIGN A18.17.17 G2)', { ages, seeds: o.seeds, contentHash: content.hash });
  const rows: KindRow[] = [];
  for (const age of ages) {
    for (const u of unitsOfAge(content, age)) {
      for (const a of answersFor(content, u)) rows.push(counterRow(content, u, a, o.seeds));
      if (isBurn(u)) {
        const r = burnRow(content, u, o.seeds);
        if (r) rows.push(r);
      }
    }
    const sp = spottingRow(content, age, o.seeds);
    if (sp) rows.push(sp);
  }
  const checks: Check[] = rows.flatMap((r) => {
    const id = `kind.${r.family}.${r.threat}.${r.answer}`;
    const metric = `${r.family}: ${r.threat} ${r.scenario ? `vs ${r.answer} (${r.what})` : `${r.what} (${r.answer})`}`;
    const infos = (r.infos ?? []).map((x) => infoCheck(`info.${id}.${x.key}`, x.metric, x.value, x.note));
    if (r.pass === null) return [{ ...infoCheck(id, metric, r.shown, r.note), target: r.target, verdict: 'skipped' as const }, ...infos];
    return [{ id, metric, target: r.target, value: r.shown, verdict: r.pass ? ('pass' as const) : ('fail' as const), note: r.note }, ...infos];
  });
  return rep.finish(checks, { rows }, rows.length === 0 ? ['No drop-2 kind card in the content (the drop-2 overlay, C2, is not loaded).'] : []);
}

export function kindsSections(r: Report<KindsData>): string[] {
  return [
    '## Family scenarios',
    '',
    markdownTable(
      ['Family', 'Age', 'Card', 'Answer', 'As', 'Result', 'Target', 'Verdict', 'Note'],
      r.data.rows.map((x) => [x.family, x.age, x.threat, x.answer, x.what, x.shown, x.target, x.pass === null ? 'NOT JUDGED' : x.pass ? 'PASS' : 'FAIL', x.note]),
    ),
  ];
}
