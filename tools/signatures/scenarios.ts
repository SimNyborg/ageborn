/**
 * Scripted lane scenarios for gate G2 (DESIGN A18.17.14: "each card's `signature.counters` score ≥ 60 against it in
 * the drop's matrix, or pass a scripted scenario where duels cannot show it"). A duel puts two equal-gold groups
 * 300 lu apart at mid-lane, so it cannot show a counter that works through position: a raider runs past shooters
 * to the base, a shield covers the shooters behind it, artillery stands behind its front, an aim is spoiled by the
 * troop on it, a shell closes only under arrows. Each scenario below is a small, deterministic lane set-up on the
 * real sim (the `devSpawn` helpers, as `lib/scenarios.ts` does for the base time to kill) with a pass line.
 *
 * Every scenario plays at L1 with equal gold (the counter matrix's terms, `duelCounts`), no clock, no Last Stand,
 * no training and no turrets, over {@link SCENARIO_SEEDS} seeds, and scores like the duels:
 * `M = 0.5 + (hpLeft(counter side) − hpLeft(threat side)) / 2` over the counted units, in bp. A summon counts with
 * its counted summoner from its spawn (its HP joins the HP fielded), and a rider with its counted carrier (the
 * fighters that jump off a fallen Wooden Horse or Siege Belfry); a side is down only when its counted units, their
 * summons and riders all are (A18.17.14's G2 readings, 2026-12-21: a Kennel Master's hounds kill the archers after
 * the archers have shot the masters).
 *
 * - `raider` (a raider against a blocker): the threat raids from p 700 on Charge; the counter holds its gate at the
 *   flag (380). Pass: the raid's base damage with the counter defending is at most 25% of the same raid on an empty
 *   lane (the counter stops at least three quarters of it). It plays the raider's own age (`w1.<age>`), so the open
 *   raid hits that age's base, not the Stone one (2026-12-25, as the `tunnel` scenario).
 * - `cover` (cover against arcs): the threat is a wall with shooters behind it (3 of the card, 3 of the age's
 *   straight Ranged Common) behind a screen of 3 Infantry Commons; the counter attacks with the wall's gold behind
 *   the same screen; both sides on Charge (a held wall's shooters stand out of range behind the flag, so any shooter
 *   beats it: probe 2026-12-15). Counted: the wall and the counter. Pass: the counter scores ≥ 60. A straight shooter
 *   of the same gold is played as the control (it should lose: the wall holds against straight shots).
 * - `artillery` (artillery against a leap): the threat (siege range or Long range) stands behind a screen of two
 *   Infantry Commons (Hold at 520); the counter attacks behind the same screen. Counted: the threat and the counter.
 *   Pass: the counter scores ≥ 60.
 * - `aim` (Aimed Shot against a shove): the counter starts on the aimer (30 lu in front), so its swings land on it.
 *   Pass: the counter scores ≥ 60; the spoiled aims are reported.
 * - `testudo` (the testudo against siege bolts and melee): both sides get the same uncounted escort (two Infantry
 *   Commons as a screen, two Ranged Commons whose shots the shell stops, so it closes); the Legion attacks, the
 *   counter holds at 460. Counted: the Legion and the counter. Pass: the counter scores ≥ 60.
 * - `square` (the Square against a charge; drop 2's rule, built now): the counter gets the `line` role with the
 *   Firing Line and the Square on (`variants.ts`), three of it hold at 450, the charger runs in from p 250. Pass:
 *   the counter scores ≥ 60 with a Square formed; not judged (skipped) while the sim forms no Square.
 * - `charge` (a slow or chaff against a charger): the charger starts at full run-up at p 250 and charges in; the
 *   counter holds at its flag (450). Pass: the counter scores ≥ 60; the charge swings are reported.
 * - `front` (a shooter that wins from behind a front): both sides behind a front of two of the age's Infantry
 *   Commons, both on Charge; counted: the counter and the threat. Pass: the counter scores ≥ 60.
 *
 * Drop 2's kinds (A18.17.17: "G2 scenarios add Focus against chaff and summons, Backstep against fast melee and
 * leapers, Tunnel against gate defenders and gate turrets, Overrun against braced and large troops, the Firing Line
 * against artillery and lobs"). Each reports the counter's score with the kind switched off on the same seeds
 * (`<kind>.off.<threat>`, `variants.ts`), so a pass shows the counter beating the kind, not only the card:
 * - `focus`: the counter (chaff or a summoner) attacks from p 400; the Focus troop holds at 450. Pass ≥ 60.
 * - `backstep`: the counter (fast melee or a leaper) runs in from p 300; the Backstep troop holds at 450. Pass ≥ 60;
 *   the hops are reported.
 * - `tunnel` (item 8 3.4, 2026-12-25): one tunneler starts on Charge at p 80 (it digs in at its spawn) against one
 *   counter standing at its gate, at p 20: between the surfacing point (40 lu out) and the gate, since a guard held
 *   further out is no guard. It plays in the tunneler's own age (`w1.<age>`), so the open run hits that age's base.
 *   Pass: the defended run keeps at most 25% of the open run's base damage (as the raid). Reported beside it: the same
 *   run against the age's two baseline turrets alone ("gate turrets"), and the stack (item 8 section 5): three
 *   tunnelers at once against one, two and three guards.
 * - `overrun`: the Overrun troop charges from p 250; the counter (braced or large) holds at 450. Pass ≥ 60; the
 *   tramples are reported.
 * - `line`: three of the `line` card hold at 450 behind two Infantry Commons (a Firing Line forms); the counter
 *   (artillery or a lob) attacks behind the same screen with the line's gold. Pass ≥ 60; the Firing Lines formed
 *   and the score with the Firing Line off are reported.
 *
 * Item 15's First Cut kinds (`item15-samurai-age.md` 4.10 G2), each reporting the counter's score with the First Cut
 * off (`draw.off`) on the same seeds; the kind fires when a cut starts (`attackStarted.draw`), so while the sim builds
 * the cut inert the rows are not judged (`fired: false`), like drop 2's kinds before their rules merged:
 * - `draw_reach`: a melee counter that outreaches the First Cut troop (the Pike Pair), both on Charge from p 850 (300 lu
 *   apart, the counter duel's distance) at equal gold. Pass ≥ 60.
 * - `cut_shoot`: a shooter against the First Cut troop, the `front` set-up behind a screen without the cut, so only
 *   the threat's side cuts. Pass ≥ 60.
 * In both only the threat's side has First Cut troops, and the cut only strengthens them: a counter that loses while no
 * cut fires would lose with it too, so G2 fails such a row (`static.ts`); a win waits for the cut to fire.
 * The tell scenarios `cut_charge`, `cut_bait` and `cut_brace` are reported, not counter rows (`firstCut.ts`).
 */
import type { AgeId, CardId, CompiledContent, FormatId, FormationKind, Side, UnitDef } from '../../src/contracts';
import { duelCounts } from '../../src/content/counters/duel';
import { BP, LANE_MLU, MILLI } from '../../src/core';
import { createSim } from '../../src/sim';
import { devPlaceTurret, devSpawn, simCtx } from '../../src/sim/debug';
import { edgeDist, pOf } from '../../src/sim/geometry';
import { canHit, rangeOf } from '../../src/sim/systems/targeting';
import { baselinePlan, sideConfig, unitsOfAge } from '../lib/plans';
import { isLongRange } from '../proxies';
import { hasCover, isAimed, isAir, isArc, isBackstep, isBraced, isChaff, isDraw, isFocus, isLarge, isLeaper, isLine, isMelee, isMomentum, isOverrun, isRaider, isShooter, isSiegeRange, isSlow, isTestudo, isTunneler, summonOf } from './roles';
import { contentVariant } from './variants';

/** Seeds per scenario (the sim's jitter and target choice vary by seed; the result is their mean). */
export const SCENARIO_SEEDS = 5;
/** The G2 bar for a scenario score, as for the matrix (bp). */
export const SCENARIO_PASS_BP = 6000;
/** `raider`: the defended raid may keep at most this share of the open raid's base damage (percent). */
export const RAID_KEPT_MAX = 25;

const TICKS_PER_SEC = 20;
/** `LaneRun.idle`: the idle stretch that counts (2 s). */
export const IDLE_TICKS = 2 * TICKS_PER_SEC;
const LANE_LU = LANE_MLU / MILLI;

/** A group of one card: `count` cards (a squad card spawns its members each), at own-side p (whole lu). */
export interface LaneGroup {
  card: CardId;
  count: number;
  p: number;
  /** A Momentum card starts with its run-up full (the `charge` scenario). */
  charged?: boolean;
  /**
   * Spawned this long after the start (ms), as a card trained after another (item 15's bait check, 4.10); 0 or unset
   * spawns it at the start. The group spawns at its own `p` on the tick the delay ends, wherever the fight has moved by
   * then, so with a long delay it can spawn behind enemies that have walked past `p` (it then walks on, the way it
   * faces, and may never meet them). A side is not counted as wiped while one of its groups is still to come; a group
   * still to come when the run ends (the other side wiped, or the time up) counts with its full HP, fielded and untouched.
   */
  delayMs?: number;
  /**
   * Item 15's held-line set-ups (the orchestrator's rulings 2 and 3 on push 34's review): spawned on the tick a condition
   * first holds, instead of after `delayMs`. `held`: every group of the other side has spawned and none of its units
   * moved on the last tick (the line stands). `met`: the other side has started its first attack (with the First Cut
   * live, that is the first cut; with `draw.off`, the swing that would have been one). `{ engaged }`: a unit of this
   * side's group `engaged` has started an attack or been attacked. A group whose condition never holds counts as a group
   * still to come (see `delayMs`).
   */
  when?: 'held' | 'met' | { engaged: number };
  /** With `when`: spawn `lu` behind the frontmost live unit of this side's group `group` (own-side p), else at `p`. */
  behind?: { group: number; lu: number };
}

export interface LaneSetup {
  groups: [readonly LaneGroup[], readonly LaneGroup[]];
  /** The Hold flag per side (whole lu), or null for Charge. */
  hold: [number | null, number | null];
  /** The group indexes whose HP counts per side (default: all of the side's groups). */
  counted?: [readonly number[] | null, readonly number[] | null];
  seconds: number;
  seed: number;
  /** Card level (default 1, the counter matrix's). */
  level?: number;
  /** Stop when either side's counted units are all dead (`wiped`, the duel rule) or only side 0's (`side0`). */
  until?: 'wiped' | 'side0';
  /** Turrets per side, on mounts 0, 1, ... (the `tunnel` scenario's gate turrets); none by default. */
  turrets?: [readonly CardId[], readonly CardId[]];
  /** The match format (default `full`, which starts in the Stone age with its base); the `tunnel` scenario plays the
   *  tunneler's one-age window, so its base is its own age's. */
  format?: FormatId;
}

export interface LaneRun {
  /** Counted units' HP left per side, bp of their start HP. */
  hpLeftBp: [number, number];
  /** Side 0's score against side 1, the duel formula (bp). */
  scoreBp: number;
  /** Damage dealt to each side's base by units (centi-HP). */
  baseDamage: [number, number];
  ticks: number;
  glanced: number;
  raidPast: number;
  /** Aims (windups of an `aim` attack) spoiled by a knockback or a stun before they fired. */
  spoiledAims: number;
  charges: number;
  /** Charge swings started (`attackStarted.charge`). */
  chargeHits: number;
  /**
   * Charge swings whose windup a spoiling hit cancelled before it landed (a `knockback { spoiled }` on the charger
   * inside the windup): item 15's `cut_charge`, where a First Cut spoils the charge swing (4.2).
   */
  chargeSpoiled: number;
  /** Summons and riders counted with their summoner or carrier (A18.17.14's G2 readings: from their spawn), per side. */
  summons: [number, number];
  /** `formed` events per side and kind. */
  formed: [Partial<Record<FormationKind, number>>, Partial<Record<FormationKind, number>>];
  /** Testudo phase changes into `closed`. */
  closed: number;
  /** Drop 2 (A18.17.17): Backstep hops; tunnelers that surfaced; tramples; Rampage stacks gained; the largest Focus step. */
  backsteps: number;
  surfaced: number;
  trampled: number;
  rampages: number;
  focusMax: number;
  /** Item 15 (4.2): First Cuts started (`attackStarted.draw`), cuts caught by a sheathe-window hit, sheathes begun. */
  cuts: number;
  /**
   * Item 15 (ruling 5 on push 34's review): units that stood idle in contact for at least {@link IDLE_TICKS}: attack 0
   * aims at a live enemy troop beyond its reach, no windup is pending, and the unit did not move (A2.7's sticky target
   * holds a blocked troop that neither swings nor retargets; `docs/requests/wp2-sticky-target-out-of-reach.md`). Each
   * unit counts once. Split (ruling 6 on push 35's review) by what stood in reach when it crossed 2 s:
   * {@link LaneRun.idleAlt} another live enemy troop within attack 0's reach (`canHit`, `minRange` to `rangeOf`; the case
   * the A2.7 amendment switches), {@link LaneRun.idleNone} nothing in reach; `idle` is their sum.
   */
  idle: number;
  idleAlt: number;
  idleNone: number;
  cutsCaught: number;
  sheathes: number;
  /** Spotting shots (`projectileFired.spotted`), Burn ticks and their damage (centi-HP), and HP healed, per side healed. */
  spotted: number;
  burnTicks: number;
  burnDamage: number;
  healed: [number, number];
  /**
   * The card of the target of each side's first attack (null if the side never attacked), and per side how many of its
   * units opened on each target card (each unit's first `attackStarted`): the bait check's "who meets whom first".
   */
  firstTarget: [CardId | null, CardId | null];
  openedOn: [Partial<Record<CardId, number>>, Partial<Record<CardId, number>>];
  /** The same openings by attacker card: `openedBy[side][attacker][target]` units (see {@link engagement}). */
  openedBy: [Partial<Record<CardId, Partial<Record<CardId, number>>>>, Partial<Record<CardId, Partial<Record<CardId, number>>>>];
  /** Units spawned per side and card (a squad card counts its members; a delayed group once it spawns). */
  fielded: [Partial<Record<CardId, number>>, Partial<Record<CardId, number>>];
}

/** How a side's units of one card engaged: how many were fielded, how many attacked at all, and their first targets. */
export interface Engagement {
  fielded: number;
  opened: number;
  on: Partial<Record<CardId, number>>;
}

/**
 * The engagement of `side`'s `attacker` units in a run (from `fielded` and `openedBy`). The scenario tests pin it, so a
 * set-up in which the troop under test never meets the unit the scenario is about fails its test (item 15: three set-ups
 * held the samurai where they could not fight, push 19, push 21 and push 25). Pure.
 */
export function engagement(run: Pick<LaneRun, 'fielded' | 'openedBy'>, side: Side, attacker: CardId): Engagement {
  const on = { ...(run.openedBy[side][attacker] ?? {}) };
  const opened = Object.values(on).reduce<number>((a, n) => a + (n ?? 0), 0);
  return { fielded: run.fielded[side][attacker] ?? 0, opened, on };
}

/**
 * Whether an engagement meets a scenario's pin: at least `minOpenedBp` of the fielded units attacked, and at least
 * `minOnBp` of those that attacked opened on one of `targets`. Integer bp; false when none was fielded. Pure.
 */
export function engages(e: Engagement, targets: readonly CardId[], minOpenedBp: number, minOnBp: number): boolean {
  if (e.fielded <= 0) return false;
  const on = targets.reduce((a, t) => a + (e.on[t] ?? 0), 0);
  return e.opened * BP >= minOpenedBp * e.fielded && on * BP >= minOnBp * Math.max(1, e.opened) && e.opened > 0;
}

/** Fills a Momentum unit's run-up, so it starts charging (the `charge` scenario); other units are left alone. */
function fillRunUp(ctx: ReturnType<typeof simCtx>, id: number): void {
  const u = ctx.s.units.find((x) => x.id === id);
  const m = u ? ctx.rules.unitList[u.ci]?.sig?.momentum : undefined;
  if (u && m && u.runUp !== undefined) u.runUp = m.runUp;
}

/** Plays one lane set-up on the real sim (see the module doc). */
export function runLane(content: CompiledContent, s: LaneSetup): LaneRun {
  const level = s.level ?? 1;
  const plan = baselinePlan(content);
  const sim = createSim({
    seed: s.seed,
    format: s.format ?? 'full',
    content,
    sides: [sideConfig(content, plan, { level, label: 'Scenario A', isBot: false }), sideConfig(content, plan, { level, label: 'Scenario B', isBot: false })],
    training: { noClock: true },
  });
  const ctx = simCtx(sim);
  const counted: [Set<number>, Set<number>] = [new Set(), new Set()];
  const start: [number, number] = [0, 0];
  const fielded: LaneRun['fielded'] = [{}, {}];
  const spawnGroup = (side: Side, g: LaneGroup, gi: number): void => {
    const want = s.counted?.[side] ?? null;
    const members = g.count * (content.units[g.card]?.squad?.count ?? 1);
    let p = g.p;
    if (g.behind !== undefined) {
      let front = -1;
      for (const x of ctx.s.units) if (x.hp > 0 && groupOf.get(x.id) === `${side}:${g.behind.group}`) front = Math.max(front, pOf(x.x, side));
      if (front >= 0) p = Math.max(0, Math.trunc(front / MILLI) - g.behind.lu);
    }
    for (let i = 0; i < members; i += 1) {
      const u = devSpawn(sim, side, g.card, { p, level });
      groupOf.set(u.id, `${side}:${gi}`);
      fielded[side][u.card] = (fielded[side][u.card] ?? 0) + 1;
      if (g.charged === true) fillRunUp(ctx, u.id);
      if (want === null || want.includes(gi)) {
        counted[side].add(u.id);
        start[side] += u.maxHp;
      }
    }
  };
  /** The groups still to come (a `delayMs` or a `when`), by side, with the tick they spawn at (`when`: never by time). */
  const pending: { side: Side; g: LaneGroup; gi: number; tick: number }[] = [];
  for (const side of [0, 1] as const) {
    s.groups[side].forEach((g, gi) => {
      if (g.when !== undefined) pending.push({ side, g, gi, tick: Number.MAX_SAFE_INTEGER });
      else if ((g.delayMs ?? 0) > 0) pending.push({ side, g, gi, tick: Math.ceil(((g.delayMs ?? 0) * TICKS_PER_SEC) / 1000) });
    });
  }
  /** The `when` conditions seen so far: the sides that attacked; the groups engaged, as `side:group`; the lines standing. */
  const struck: [boolean, boolean] = [false, false];
  const engagedGroups = new Set<string>();
  const standing: [boolean, boolean] = [false, false];
  const groupOf = new Map<number, string>();
  const lastX = new Map<number, number>();
  const idleRun = new Map<number, number>();
  const idled = new Set<number>();
  for (const side of [0, 1] as const) {
    const st = ctx.s.sides[side];
    st.lastStand = 'used';
    const flag = s.hold[side];
    if (flag !== null) {
      st.stance = 'hold';
      st.holdP = flag * MILLI;
    }
    (s.turrets?.[side] ?? []).forEach((card, mount) => devPlaceTurret(sim, side, mount, card, level));
    s.groups[side].forEach((g, gi) => {
      if ((g.delayMs ?? 0) <= 0 && g.when === undefined) spawnGroup(side, g, gi);
    });
  }
  const aimer = new Set<CardId>(Object.values(content.units).filter(isAimed).map((u) => u.id));
  const cardOf = new Map<number, CardId>(ctx.s.units.map((u) => [u.id, u.card]));
  const aiming = new Map<number, number>();
  /** A charger's pending charge swing: the tick its windup ends. */
  const charging = new Map<number, number>();
  const run: LaneRun = {
    hpLeftBp: [BP, BP],
    scoreBp: BP / 2,
    baseDamage: [0, 0],
    ticks: 0,
    glanced: 0,
    raidPast: 0,
    spoiledAims: 0,
    charges: 0,
    chargeHits: 0,
    chargeSpoiled: 0,
    summons: [0, 0],
    formed: [{}, {}],
    closed: 0,
    backsteps: 0,
    surfaced: 0,
    trampled: 0,
    rampages: 0,
    focusMax: 0,
    cuts: 0,
    idle: 0,
    idleAlt: 0,
    idleNone: 0,
    cutsCaught: 0,
    sheathes: 0,
    spotted: 0,
    burnTicks: 0,
    burnDamage: 0,
    healed: [0, 0],
    firstTarget: [null, null],
    openedOn: [{}, {}],
    openedBy: [{}, {}],
    fielded,
  };
  const opened = new Set<number>();
  const sideOf = new Map<number, Side>(ctx.s.units.map((u) => [u.id, u.side]));
  const left: [number, number] = [start[0], start[1]];
  /** The riders of a counted carrier that just fell, still to spawn. */
  let riders: { side: Side; card: CardId; left: number } | null = null;
  const max = s.seconds * TICKS_PER_SEC;
  while (sim.state.tick < max && !sim.state.outcome) {
    const due = (q: { side: Side; g: LaneGroup; tick: number }): boolean => {
      const w = q.g.when;
      if (w === undefined) return sim.state.tick >= q.tick;
      if (w === 'held') return standing[q.side === 0 ? 1 : 0];
      if (w === 'met') return struck[q.side === 0 ? 1 : 0];
      return engagedGroups.has(`${q.side}:${w.engaged}`);
    };
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      const q = pending[i];
      if (q && due(q)) {
        spawnGroup(q.side, q.g, q.gi);
        pending.splice(i, 1);
      }
    }
    for (const e of sim.step([])) {
      switch (e.e) {
        case 'died': {
          // A counted carrier's riders spawn right after its death (the sim's death pass), before any other death.
          riders = null;
          const ab = counted[e.side].has(e.id) ? content.units[e.card]?.abilities.find((a) => a.kind === 'riders') : undefined;
          if (ab?.kind === 'riders') riders = { side: e.side, card: ab.onDeathSpawn, left: ab.count };
          break;
        }
        case 'unitSpawned': {
          cardOf.set(e.id, e.card);
          sideOf.set(e.id, e.side);
          // A summon counts with its counted summoner, and a rider with its counted carrier, from its spawn: its HP
          // joins the HP fielded (A18.17.14's G2 readings, 2026-12-21).
          const summon = e.summoner !== undefined && counted[e.side].has(e.summoner);
          const rider = e.summoner === undefined && e.from === undefined && riders !== null && riders.side === e.side && riders.card === e.card && riders.left > 0;
          if (summon || rider) {
            const su = ctx.s.units.find((x) => x.id === e.id);
            if (su) {
              counted[e.side].add(su.id);
              start[e.side] += su.maxHp;
              run.summons[e.side] += 1;
            }
            if (rider && riders) riders.left -= 1;
          }
          break;
        }
        case 'attackStarted': {
          // a delayed group's units may not be in the maps yet: read them off the state
          const side = sideOf.get(e.id) ?? ctx.s.units.find((x) => x.id === e.id)?.side;
          const tc = cardOf.get(e.targetId) ?? ctx.s.units.find((x) => x.id === e.targetId)?.card;
          if (side !== undefined && tc !== undefined && !opened.has(e.id)) {
            opened.add(e.id);
            if (run.firstTarget[side] === null) run.firstTarget[side] = tc;
            run.openedOn[side][tc] = (run.openedOn[side][tc] ?? 0) + 1;
            const ac = cardOf.get(e.id) ?? ctx.s.units.find((x) => x.id === e.id)?.card;
            if (ac !== undefined) {
              const by = (run.openedBy[side][ac] ??= {});
              by[tc] = (by[tc] ?? 0) + 1;
            }
          }
          if (aimer.has(cardOf.get(e.id) ?? '')) aiming.set(e.id, e.tick + e.windupTicks);
          if (e.charge === true) {
            run.chargeHits += 1;
            charging.set(e.id, e.tick + e.windupTicks);
          }
          if (e.focus !== undefined && e.focus > run.focusMax) run.focusMax = e.focus;
          if (e.draw === true) run.cuts += 1;
          if (side !== undefined) struck[side] = true;
          for (const id of [e.id, e.targetId]) {
            const gk = groupOf.get(id);
            if (gk !== undefined) engagedGroups.add(gk);
          }
          break;
        }
        case 'drawCaught':
          run.cutsCaught += 1;
          break;
        case 'drawSheathe':
          run.sheathes += 1;
          break;
        case 'projectileFired':
          aiming.delete(e.from);
          if (e.spotted === true) run.spotted += 1;
          break;
        case 'hit':
          aiming.delete(e.sourceId);
          charging.delete(e.sourceId);
          if (e.burn === true) {
            run.burnTicks += 1;
            run.burnDamage += e.damage;
          }
          break;
        case 'healed': {
          const hs = sideOf.get(e.id);
          if (hs !== undefined) run.healed[hs] += e.amount;
          break;
        }
        case 'backstep':
          run.backsteps += 1;
          break;
        case 'tunnel':
          if (e.phase === 'surfacing') run.surfaced += 1;
          break;
        case 'trampled':
          run.trampled += 1;
          break;
        case 'rampage':
          run.rampages += 1;
          break;
        case 'knockback':
        case 'statusApplied': {
          if (e.e === 'statusApplied' && e.kind !== 'stun') break;
          // a knock or a stun inside a charge windup ends that swing; only a spoiling hit's knock counts as spoiled
          const end = charging.get(e.id);
          if (end !== undefined && e.tick <= end && e.e === 'knockback' && e.spoiled === true) run.chargeSpoiled += 1;
          if (end !== undefined && e.tick <= end) charging.delete(e.id);
          const due = aiming.get(e.id);
          if (due !== undefined && e.tick <= due) {
            run.spoiledAims += 1;
            aiming.delete(e.id);
          }
          break;
        }
        case 'baseDamaged':
          if (e.sourceId !== null) run.baseDamage[e.side] += e.damage;
          break;
        case 'glanced':
          run.glanced += 1;
          break;
        case 'raidPast':
          run.raidPast += 1;
          break;
        case 'charged':
          if (e.on) run.charges += 1;
          break;
        case 'formed':
          run.formed[e.side][e.kind] = (run.formed[e.side][e.kind] ?? 0) + 1;
          break;
        case 'testudo':
          if (e.phase === 'closed') run.closed += 1;
          break;
        default:
          break;
      }
    }
    // the lines that stand (every group spawned, nobody moved) and the units idle in contact (ruling 5)
    for (const side of [0, 1] as const) {
      let moved = false;
      let any = false;
      for (const u of ctx.s.units) {
        if (u.side !== side || u.hp <= 0 || u.fort) continue;
        any = true;
        if (lastX.get(u.id) !== u.x) moved = true;
      }
      standing[side] = any && !moved && !pending.some((q) => q.side === side);
    }
    /** Another live enemy troop within attack 0's reach of `u` (the A2.7 amendment's case). */
    const altInReach = (u: (typeof ctx.s.units)[number], half: number, a: NonNullable<(typeof ctx.rules.unitList)[number]>['attacks'][number]): boolean => {
      const range = rangeOf(ctx, u, a);
      for (const e of ctx.s.units) {
        if (e.side === u.side || e.hp <= 0 || e.fort || !canHit(a, e)) continue;
        const d = edgeDist(u.x, half, e.x, ctx.rules.unitList[e.ci]?.half ?? 0);
        if (d <= range && d >= a.minRange) return true;
      }
      return false;
    };
    for (const u of ctx.s.units) {
      if (u.hp <= 0 || u.fort) continue;
      const st = u.attacks[0];
      const r = ctx.rules.unitList[u.ci];
      const t = st !== undefined && st.targetId > 0 ? ctx.s.units.find((x) => x.id === st.targetId) : undefined;
      const a = r?.attacks[0];
      const out = r !== undefined && a !== undefined && t !== undefined && t.hp > 0 && !t.fort && st?.impactTick === 0 && edgeDist(u.x, r.half, t.x, ctx.rules.unitList[t.ci]?.half ?? 0) > rangeOf(ctx, u, a);
      const n = out && lastX.get(u.id) === u.x ? (idleRun.get(u.id) ?? 0) + 1 : 0;
      idleRun.set(u.id, n);
      if (n >= IDLE_TICKS && !idled.has(u.id)) {
        idled.add(u.id);
        run.idle += 1;
        if (a !== undefined && r !== undefined && altInReach(u, r.half, a)) run.idleAlt += 1;
        else run.idleNone += 1;
      }
    }
    for (const u of ctx.s.units) lastX.set(u.id, u.x);
    left[0] = 0;
    left[1] = 0;
    for (const u of ctx.s.units) {
      if (u.hp > 0 && counted[u.side].has(u.id)) left[u.side] += u.hp;
    }
    // a side with a group still to come is not wiped yet
    const gone = (side: Side): boolean => left[side] === 0 && !pending.some((q) => q.side === side);
    if ((s.until ?? 'wiped') === 'wiped' ? gone(0) || gone(1) : gone(0)) break;
  }
  // a counted group still to come when the run ends is fielded untouched: its HP joins both the start and what is left
  for (const q of pending) {
    const before = start[q.side];
    spawnGroup(q.side, q.g, q.gi);
    left[q.side] += start[q.side] - before;
  }
  const bp = (side: Side): number => (start[side] > 0 ? Math.trunc((left[side] * BP) / start[side]) : 0);
  run.hpLeftBp = [bp(0), bp(1)];
  run.scoreBp = Math.max(0, Math.min(BP, BP / 2 + Math.trunc((run.hpLeftBp[0] - run.hpLeftBp[1]) / 2)));
  run.ticks = sim.state.tick;
  return run;
}

export type ScenarioKind = 'raider' | 'cover' | 'artillery' | 'aim' | 'testudo' | 'square' | 'front' | 'charge' | 'focus' | 'backstep' | 'tunnel' | 'overrun' | 'line' | 'draw_reach' | 'cut_shoot';

/** Drop 2's scenario kinds (A18.17.17), each played with its kind on and off. */
export const DROP2_SCENARIOS: readonly ScenarioKind[] = ['focus', 'backstep', 'tunnel', 'overrun', 'line'];

/** Item 15's First Cut kinds (4.10 G2), each played with the cut on and off (`draw.off`). */
export const DRAW_SCENARIOS: readonly ScenarioKind[] = ['draw_reach', 'cut_shoot'];

/** A fast troop (Backstep's counter "fast melee", A18.17.17): speed at least this (lu/s, the content's `speed`). */
export const FAST_SPEED = 70;

export interface ScenarioResult {
  kind: ScenarioKind;
  /** The card under test (the threat) and its named counter. */
  threat: CardId;
  counter: CardId;
  /** True or false when judged; null when the scenario cannot judge yet (see `note`). */
  pass: boolean | null;
  /** The gated number: the counter's score in bp, or (`raider`) the share of the raid kept, percent. */
  value: number;
  shown: string;
  target: string;
  note: string;
  seeds: number;
  /** Drop 2's scenarios: whether the kind's own event fired at all (a hop, a surfacing, a trample, a Focus step, a Firing Line). */
  fired?: boolean;
  /** Drop 2's on-and-off scenarios: the counter's score (bp) over the same set-ups with the kind switched off. */
  offValue?: number;
  /** The `tunnel` scenario's stack (reported, item 8 section 5): the share of the open stack's raid kept per guard count. */
  stack?: { tunnelers: number; guards: number; kept: number }[];
}

/** PLAN-2 8.1 item 11: a kind may take at most this much (bp) from an answer whose rows are judged on against off. */
export const KIND_TAKE_MAX_BP = 200;

/** The points (signed) the kind takes from the counter: its score with the kind off minus with it on. */
export function kindTake(sc: Pick<ScenarioResult, 'value' | 'offValue'>): number | null {
  return sc.offValue === undefined || !Number.isFinite(sc.offValue) || !Number.isFinite(sc.value) ? null : sc.offValue - sc.value;
}

/** The scenario that can show `counter` beating `threat` where a duel cannot, from the threat's fields (null: none). */
export function scenarioKind(threat: UnitDef, counter: UnitDef): ScenarioKind | null {
  // Drop 2's kinds first (A18.17.17); drop 1's cards carry none of their fields, so drop 1's choice is unchanged.
  const d2 = drop2Kind(threat, counter);
  if (d2) return d2;
  // Item 15's First Cut (4.10 G2); no card without the age has the `draw` ability, so nothing else moves
  const dk = drawKind(threat, counter);
  if (dk) return dk;
  if (isTestudo(threat)) return 'testudo';
  if (isRaider(threat)) return 'raider';
  if (hasCover(threat)) return 'cover';
  if (isSiegeRange(threat) || isLongRange(threat)) return 'artillery';
  if (isAimed(threat)) return 'aim';
  if (isMomentum(threat) && counter.formation === 'line') return 'square';
  if (isMomentum(threat) && (isSlow(counter) || isChaff(counter))) return 'charge';
  if (isShooter(counter) && isMelee(threat) && !isAir(threat)) return 'front';
  return null;
}

/**
 * Item 15's scenario for `counter` against a First Cut troop (4.10 G2), or null: `draw_reach` for a melee troop that
 * outreaches it (the Pike Pair: it strikes before the samurai is in reach), `cut_shoot` for a shooter (the Whistle
 * Archer, from behind a front: the `front` set-up).
 */
export function drawKind(threat: UnitDef, counter: UnitDef): ScenarioKind | null {
  if (!isDraw(threat)) return null;
  if (isMelee(counter) && !isAir(counter) && (counter.attacks[0]?.range ?? 0) > (threat.attacks[0]?.range ?? 0)) return 'draw_reach';
  if (isShooter(counter)) return 'cut_shoot';
  return null;
}

/** A summoner (its summons count with it, A18.17.14's readings). */
const summons = (u: UnitDef): boolean => summonOf(u) !== null;

/** A lob or artillery: the Firing Line's counters (A18.17.5: "Artillery and lobs"). */
export const isLobOrArtillery = (u: UnitDef): boolean => isArc(u) || isSiegeRange(u) || isLongRange(u);

/** Drop 2's scenario for `counter` against `threat`, from their fields (A18.17.17), or null. */
export function drop2Kind(threat: UnitDef, counter: UnitDef): ScenarioKind | null {
  if (isTunneler(threat)) return 'tunnel';
  if (isFocus(threat) && (isChaff(counter) || summons(counter))) return 'focus';
  if (isBackstep(threat) && ((isMelee(counter) && counter.speed >= FAST_SPEED) || isLeaper(counter))) return 'backstep';
  if (isOverrun(threat) && (isBraced(counter) || isLarge(counter))) return 'overrun';
  if (isLine(threat) && isLobOrArtillery(counter)) return 'line';
  return null;
}

/** The age's first Common of a group (in table order) that has no Cover (the straight shooter, the screen). */
function ageCommon(content: CompiledContent, age: AgeId, group: UnitDef['group']): UnitDef {
  const u = unitsOfAge(content, age).find((x) => x.group === group && x.rarity === 'common' && !hasCover(x) && !isRaider(x));
  if (!u) throw new Error(`scenarios: ${age} has no ${group} Common`);
  return u;
}

/** The number of `card` closest to `gold` (at least 1). */
function countFor(card: UnitDef, gold: number): number {
  return Math.max(1, Math.round(gold / Math.max(1, card.cost)));
}

/**
 * Equal-gold counts for a scenario with a formation of line troops (PLAN-2 8.1 item 12: the sides must cost the same,
 * so a row that fails with the family on and off alike is the named counter losing, not a short side): at least
 * `minLine` of the line card, the other side the count nearest the same gold, the smallest relative gap first, then the
 * fewest units. The line side never goes above 12.
 */
export function lineCounts(lineCost: number, otherCost: number, minLine = 3): { line: number; other: number; gold: [number, number] } {
  let best = { line: minLine, other: Math.max(1, Math.round((minLine * lineCost) / Math.max(1, otherCost))) };
  let bestGap = Number.POSITIVE_INFINITY;
  for (let n = minLine; n <= 12; n += 1) {
    const o = Math.max(1, Math.round((n * lineCost) / Math.max(1, otherCost)));
    const gap = Math.abs(n * lineCost - o * otherCost) / Math.max(n * lineCost, o * otherCost);
    if (gap < bestGap - 1e-9) {
      best = { line: n, other: o };
      bestGap = gap;
    }
  }
  return { ...best, gold: [best.line * lineCost, best.other * otherCost] };
}

const mean = (xs: readonly number[]): number => (xs.length > 0 ? xs.reduce((a, b) => a + b, 0) / xs.length : Number.NaN);
const pctOf = (bp: number): string => `${(bp / 100).toFixed(1)}%`;

/** Plays `setup(seed)` on every seed. */
function seeded(content: CompiledContent, seeds: number, setup: (seed: number) => LaneSetup): LaneRun[] {
  return Array.from({ length: seeds }, (_, k) => runLane(content, setup(1 + k)));
}

/** The counter's mean score over the runs (`counterSide` is the side the counter plays), truncated to whole bp. */
function counterScore(runs: readonly LaneRun[], counterSide: Side): number {
  const m = mean(runs.map((r) => (counterSide === 0 ? r.scoreBp : BP - r.scoreBp)));
  return Number.isFinite(m) ? Math.trunc(m) : m;
}

function judged(kind: ScenarioKind, threat: UnitDef, counter: UnitDef, scoreBp: number, seeds: number, note: string): ScenarioResult {
  return {
    kind,
    threat: threat.id,
    counter: counter.id,
    pass: Number.isFinite(scoreBp) && scoreBp >= SCENARIO_PASS_BP,
    value: scoreBp,
    shown: pctOf(scoreBp),
    target: `counter scores ≥ ${pctOf(SCENARIO_PASS_BP)}`,
    note,
    seeds,
  };
}

function raider(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  // the raider's own one-age window and base (the lead's 2026-12-25 call, as the tunnel scenario's): "kept" must read
  // a live base, and the Stone base is not the one a late raider meets
  const format = ageFormat(content, x.age);
  const raid = (defended: boolean) => (seed: number): LaneSetup => ({
    groups: [[{ card: x.id, count: nx, p: 700 }], defended ? [{ card: c.id, count: nc, p: 380 }] : []],
    hold: [null, 380],
    seconds: 40,
    seed,
    until: 'side0',
    format,
  });
  const held = seeded(content, seeds, raid(true));
  const open = seeded(content, seeds, raid(false));
  const kept = held.reduce((a, r) => a + r.baseDamage[1], 0);
  const full = open.reduce((a, r) => a + r.baseDamage[1], 0);
  const keptPct = full > 0 ? (kept * 100) / full : Number.NaN;
  const note = `${nx} × ${x.id} vs ${nc} × ${c.id} holding its gate, ${format}; raid ${Math.round(kept / 100 / seeds)} of ${Math.round(full / 100 / seeds)} base HP per run (the ${x.age} base has ${content.ages[x.age]?.baseHp ?? 0}); counter scores ${pctOf(counterScore(held, 1))}; ${held.reduce((a, r) => a + r.raidPast, 0)} run-pasts`;
  return {
    kind: 'raider',
    threat: x.id,
    counter: c.id,
    pass: full > 0 ? keptPct <= RAID_KEPT_MAX : null,
    value: keptPct,
    shown: Number.isFinite(keptPct) ? `raid kept ${keptPct.toFixed(0)}%` : 'the open raid dealt nothing',
    target: `≤ ${RAID_KEPT_MAX}% of the open raid`,
    note,
    seeds,
  };
}

function cover(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const shooter = ageCommon(content, x.age, 'ranged');
  const screen = ageCommon(content, x.age, 'infantry');
  const gold = 3 * x.cost + 3 * shooter.cost;
  const setup = (attacker: UnitDef, n: number) => (seed: number): LaneSetup => ({
    groups: [
      [{ card: attacker.id, count: n, p: 500 }, { card: screen.id, count: 3, p: 560 }],
      [{ card: x.id, count: 3, p: 500 }, { card: shooter.id, count: 3, p: 460 }, { card: screen.id, count: 3, p: 540 }],
    ],
    hold: [null, null],
    counted: [[0], [0, 1]],
    seconds: 90,
    seed,
  });
  const nc = countFor(c, gold);
  const runs = seeded(content, seeds, setup(c, nc));
  const control = counterScore(seeded(content, seeds, setup(shooter, countFor(shooter, gold))), 0);
  const glanced = runs.reduce((a, r) => a + r.glanced, 0);
  return judged('cover', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} vs a wall of 3 × ${x.id} with 3 × ${shooter.id} behind (${gold} gold), both behind 3 × ${screen.id}; ${glanced} glances; a straight shooter (${shooter.id}) of the same gold scores ${pctOf(control)}`);
}

function artillery(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const screen = ageCommon(content, x.age, 'infantry');
  const runs = seeded(content, seeds, (seed) => ({
    groups: [
      [{ card: c.id, count: nc, p: 400 }, { card: screen.id, count: 2, p: 480 }],
      [{ card: x.id, count: nx, p: 300 }, { card: screen.id, count: 2, p: 520 }],
    ],
    hold: [null, 520],
    counted: [[0], [0]],
    seconds: 60,
    seed,
  }));
  return judged('artillery', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} vs ${nx} × ${x.id} behind a screen of 2 × ${screen.id} (both sides screened)`);
}

function aim(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const runs = seeded(content, seeds, (seed) => ({
    groups: [[{ card: c.id, count: nc, p: LANE_LU - 400 - 30 }], [{ card: x.id, count: nx, p: 400 }]],
    hold: [null, 400],
    seconds: 40,
    seed,
  }));
  const spoiled = runs.reduce((a, r) => a + r.spoiledAims, 0);
  return judged('aim', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} starting on ${nx} × ${x.id}; ${spoiled} aims spoiled over ${seeds} runs`);
}

function testudo(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const screen = ageCommon(content, x.age, 'infantry');
  const arrows = ageCommon(content, x.age, 'ranged');
  const setup = (defender: UnitDef, n: number) => (seed: number): LaneSetup => ({
    groups: [
      [{ card: x.id, count: nx, p: 480 }, { card: screen.id, count: 2, p: 500 }, { card: arrows.id, count: 2, p: 440 }],
      [{ card: defender.id, count: n, p: 460 }, { card: screen.id, count: 2, p: 480 }, { card: arrows.id, count: 2, p: 420 }],
    ],
    hold: [null, 460],
    counted: [[0], [0]],
    seconds: 60,
    seed,
  });
  const runs = seeded(content, seeds, setup(c, nc));
  const closed = runs.reduce((a, r) => a + r.closed, 0);
  return judged('testudo', x, c, counterScore(runs, 1), seeds, `${nc} × ${c.id} holding vs ${nx} × ${x.id}, both sides escorted by 2 × ${screen.id} and 2 × ${arrows.id}; the shell closed ${closed} times over ${seeds} runs`);
}

function square(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const on = contentVariant(content, `line.${c.id}`);
  const off = contentVariant(on, 'links.off.square');
  const counts = lineCounts(c.cost, x.cost);
  const nx = counts.other;
  const setup = (seed: number): LaneSetup => ({
    groups: [[{ card: x.id, count: nx, p: 250 }], [{ card: c.id, count: counts.line, p: 450 }]],
    hold: [null, 450],
    seconds: 45,
    seed,
  });
  const withSquare = seeded(on, seeds, setup);
  const without = seeded(off, seeds, setup);
  const squares = withSquare.reduce((a, r) => a + (r.formed[1].square ?? 0), 0);
  const score = counterScore(withSquare, 1);
  const note = `${counts.line} × ${c.id} (line) holding vs ${nx} × ${x.id} charging from p 250 (${counts.gold[0]} against ${counts.gold[1]} gold); ${squares} Squares formed; without the Square the line scores ${pctOf(counterScore(without, 1))}`;
  if (squares === 0) return { ...judged('square', x, c, score, seeds, note), pass: null, note: `${note}; not judged: the sim formed no Square (the rule lands with SIM M2)` };
  return judged('square', x, c, score, seeds, note);
}

function front(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const screen = ageCommon(content, x.age, 'infantry');
  const runs = seeded(content, seeds, (seed) => ({
    groups: [
      [{ card: c.id, count: nc, p: 440 }, { card: screen.id, count: 2, p: 500 }],
      [{ card: x.id, count: nx, p: 440 }, { card: screen.id, count: 2, p: 500 }],
    ],
    hold: [null, null],
    counted: [[0], [0]],
    seconds: 90,
    seed,
  }));
  return judged('front', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} vs ${nx} × ${x.id}, both behind a front of 2 × ${screen.id}, both on Charge`);
}

function charge(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const runs = seeded(content, seeds, (seed) => ({
    groups: [[{ card: x.id, count: nx, p: 250, charged: true }], [{ card: c.id, count: nc, p: 450 }]],
    hold: [null, 450],
    seconds: 60,
    seed,
  }));
  const hits = runs.reduce((a, r) => a + r.chargeHits, 0);
  return judged('charge', x, c, counterScore(runs, 1), seeds, `${nc} × ${c.id} holding at 450 vs ${nx} × ${x.id} charging in from p 250 at full run-up; ${hits} charge swings over ${seeds} runs`);
}

/** The counter's mean score on `variant` of the content over the same set-ups (the kind switched off). */
function offScore(content: CompiledContent, variant: string, seeds: number, setup: (seed: number) => LaneSetup, counterSide: Side): number {
  return counterScore(seeded(contentVariant(content, variant), seeds, setup), counterSide);
}

function focusScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const setup = (seed: number): LaneSetup => ({
    groups: [[{ card: c.id, count: nc, p: 400 }], [{ card: x.id, count: nx, p: 450 }]],
    hold: [null, 450],
    seconds: 60,
    seed,
  });
  const runs = seeded(content, seeds, setup);
  const top = Math.max(0, ...runs.map((r) => r.focusMax));
  const off = offScore(content, `focus.off.${x.id}`, seeds, setup, 0);
  return { ...judged('focus', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} attacking ${nx} × ${x.id} holding at 450; largest Focus step ${top}; with Focus off the counter scores ${pctOf(off)}`), fired: top > 1, offValue: off };
}

function backstepScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const setup = (seed: number): LaneSetup => ({
    groups: [[{ card: c.id, count: nc, p: 300 }], [{ card: x.id, count: nx, p: 450 }]],
    hold: [null, 450],
    seconds: 60,
    seed,
  });
  const runs = seeded(content, seeds, setup);
  const hops = runs.reduce((a, r) => a + r.backsteps, 0);
  const off = offScore(content, `backstep.off.${x.id}`, seeds, setup, 0);
  return { ...judged('backstep', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} running in from p 300 at ${nx} × ${x.id} holding at 450; ${hops} hops over ${seeds} runs; with Backstep off the counter scores ${pctOf(off)}`), fired: hops > 0 };
}

/**
 * A First Cut row (`draw_reach`, `cut_shoot`) whose counter lost while no cut fired: only the threat's side has First
 * Cut troops there and the cut only strengthens them, so the loss stands and G2 fails the row. Pure.
 */
export function lostWhileInert(sc: Pick<ScenarioResult, 'kind' | 'pass' | 'fired'>): boolean {
  return sc.fired === false && sc.pass === false && DRAW_SCENARIOS.includes(sc.kind);
}

/** The cuts over the runs (`attackStarted.draw`): the First Cut kinds fire when this is above 0. */
const cutsOf = (runs: readonly LaneRun[]): number => runs.reduce((a, r) => a + r.cuts, 0);

/** `draw_reach`: where each side starts (own-side p, whole lu): 300 lu apart at mid-lane, the counter duel's distance. */
export const DRAW_REACH_P = 850;

/**
 * `draw_reach` (item 15 4.10 G2: Pike Pairs against Foot Samurai at equal gold, ≥ 60): both sides on Charge from
 * {@link DRAW_REACH_P}, 300 lu apart, as the counter duel; reported beside it, the score with the First Cut off
 * (`draw.off`) and the cuts. The pikes start swinging first (about tick 24 against 35), but their first blows fall on
 * one samurai, and 13 or 14 of the 14 start their first swing untouched (inert trace, seeds 1-5), so once the cut fires
 * most samurai will cut: the row measures whether the reach still wins, not that it pre-empts the cut. The distance matters: the
 * squads string out on a long walk, and from p 440 (1,120 lu apart) the Pike Pair scores about 52% where it scores
 * about 80% from 300 lu, the matrix's reading (2026-12-27, 10 seeds).
 */
export function drawReachSetup(x: UnitDef, c: UnitDef, seed: number): LaneSetup {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  return {
    groups: [[{ card: c.id, count: nc, p: DRAW_REACH_P }], [{ card: x.id, count: nx, p: DRAW_REACH_P }]],
    hold: [null, null],
    seconds: 60,
    seed,
  };
}

function drawReachScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const setup = (seed: number): LaneSetup => drawReachSetup(x, c, seed);
  const runs = seeded(content, seeds, setup);
  const cuts = cutsOf(runs);
  const off = offScore(content, 'draw.off', seeds, setup, 0);
  return { ...judged('draw_reach', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} vs ${nx} × ${x.id}, both on Charge from p ${DRAW_REACH_P} (300 lu apart); ${cuts} First Cuts over ${seeds} runs; with the First Cut off the counter scores ${pctOf(off)}`), fired: cuts > 0, offValue: off };
}

/**
 * `cut_shoot` (item 15 4.10 G2, a reported tell since the ruling on push 28, not a counter row: Whistle Archers against
 * Foot Samurai behind a screen; `tools/exploits.ts` `cutShoot` reads it): the `front` set-up, with
 * the First Cut off (`draw.off`) and the cuts reported. Its screen is the age's first Infantry Common without the cut
 * (in the Samurai Age the first Infantry Common is the Foot Samurai itself, whose cuts would help the counter's side
 * too), so only the threat's side cuts.
 */
/** `cut_shoot`'s screen: the age's first Infantry Common without the First Cut (the Pike Pair in the Samurai Age). */
export function cutShootScreen(content: CompiledContent, age: AgeId): UnitDef {
  const screen = unitsOfAge(content, age).find((u) => u.group === 'infantry' && u.rarity === 'common' && !hasCover(u) && !isRaider(u) && !isDraw(u));
  if (!screen) throw new Error(`scenarios: ${age} has no Infantry Common without the First Cut`);
  return screen;
}

export function cutShootSetup(content: CompiledContent, x: UnitDef, c: UnitDef, seed: number): LaneSetup {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const screen = cutShootScreen(content, x.age);
  return {
    groups: [
      [{ card: c.id, count: nc, p: 440 }, { card: screen.id, count: 2, p: 500 }],
      [{ card: x.id, count: nx, p: 440 }, { card: screen.id, count: 2, p: 500 }],
    ],
    hold: [null, null],
    counted: [[0], [0]],
    seconds: 90,
    seed,
  };
}

function cutShootScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const screen = cutShootScreen(content, x.age);
  const setup = (seed: number): LaneSetup => cutShootSetup(content, x, c, seed);
  const runs = seeded(content, seeds, setup);
  const cuts = cutsOf(runs);
  const off = offScore(content, 'draw.off', seeds, setup, 0);
  return { ...judged('cut_shoot', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} vs ${nx} × ${x.id}, both behind a front of 2 × ${screen.id}, both on Charge; ${cuts} First Cuts over ${seeds} runs; with the First Cut off the counter scores ${pctOf(off)}`), fired: cuts > 0, offValue: off };
}

/** The age's baseline turrets (A2.14's two), the `tunnel` scenario's gate turrets. */
function turretsOf(content: CompiledContent, age: AgeId): CardId[] {
  return (baselinePlan(content)[age]?.turrets ?? []).filter((t): t is CardId => t !== null);
}

/** Where the `tunnel` scenario's tunnelers start (own-side p, whole lu): near their own gate, where they dig in. */
export const GATE_HOLD = 80;

/**
 * Where the `tunnel` scenario's guard stands (own-side p, whole lu): between the surfacing point, 40 lu before its
 * gate, and the gate (item 8 3.4: a guard held further out lets the tunneler come up behind it).
 */
export const GATE_GUARD = 20;

/** The stack the `tunnel` scenario reports beside the single tunneler (item 8 section 5), against 1 to this many guards. */
export const TUNNEL_STACK = 3;

/** The one-age window of an age (`w1.<age>`), so a scenario fights in front of that age's base; `full` if none. */
function ageFormat(content: CompiledContent, age: AgeId): FormatId {
  const f = `w1.${age}` as FormatId;
  return content.formats[f] ? f : ('full' as FormatId);
}

/** `seeds` runs of `n` tunnelers `x` against `guards` × `guard` standing at the gate, or the gate turrets `guns` alone. */
function tunnelRun(content: CompiledContent, x: UnitDef, n: number, guard: CardId | null, guards: number, guns: readonly CardId[], seeds: number): LaneRun[] {
  const format = ageFormat(content, x.age);
  return seeded(content, seeds, (seed) => ({
    groups: [[{ card: x.id, count: n, p: GATE_HOLD }], guard !== null && guards > 0 ? [{ card: guard, count: guards, p: GATE_GUARD }] : []],
    hold: [null, GATE_GUARD],
    seconds: 60,
    seed,
    until: 'side0',
    turrets: [[], guns],
    format,
  }));
}

const raidSum = (rs: readonly LaneRun[]): number => rs.reduce((a, r) => a + r.baseDamage[1], 0);
const keptShare = (rs: readonly LaneRun[], open: number): number => (open > 0 ? (raidSum(rs) * 100) / open : Number.NaN);
const pctText = (v: number): string => (Number.isFinite(v) ? `${v.toFixed(0)}%` : '-');

/** The base damage (centi-HP, summed over `seeds` runs) one tunneler `x` deals on an open lane: `tunnelKept`'s base. */
export function tunnelOpen(content: CompiledContent, x: UnitDef, seeds: number = SCENARIO_SEEDS): number {
  return raidSum(tunnelRun(content, x, 1, null, 0, [], seeds));
}

/**
 * The raid one tunneler `x` keeps against one `guard` at its gate, percent of the open run (the `tunnel` scenario's
 * gated number; G3 reads it for a tunneler's answers). `open` (`tunnelOpen`, same seeds) saves replaying the open run.
 */
export function tunnelKept(content: CompiledContent, x: UnitDef, guard: CardId, seeds: number = SCENARIO_SEEDS, open?: number): number {
  return keptShare(tunnelRun(content, x, 1, guard, 1, [], seeds), open ?? tunnelOpen(content, x, seeds));
}

function tunnelScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const turrets = turretsOf(content, x.age);
  const openRuns = tunnelRun(content, x, 1, null, 0, [], seeds);
  const full = raidSum(openRuns);
  const held = tunnelRun(content, x, 1, c.id, 1, [], seeds);
  const kept = keptShare(held, full);
  const gunned = keptShare(tunnelRun(content, x, 1, null, 0, turrets, seeds), full);
  const surfaced = openRuns.reduce((a, r) => a + r.surfaced, 0);
  // the stack (reported): three tunnelers at once against one, two and three guards
  const fullStack = raidSum(tunnelRun(content, x, TUNNEL_STACK, null, 0, [], seeds));
  const stack = Array.from({ length: TUNNEL_STACK }, (_, i) => ({ tunnelers: TUNNEL_STACK, guards: i + 1, kept: keptShare(tunnelRun(content, x, TUNNEL_STACK, c.id, i + 1, [], seeds), fullStack) }));
  const baseHp = content.ages[x.age]?.baseHp ?? 0;
  const perRun = (v: number): number => Math.round(v / 100 / seeds);
  const note = [
    `1 × ${x.id} on Charge from p ${GATE_HOLD} vs 1 × ${c.id} standing at its gate (p ${GATE_GUARD}), ${ageFormat(content, x.age)}`,
    `raid ${perRun(raidSum(held))} of ${perRun(full)} base HP per run (the ${x.age} base has ${baseHp})`,
    `${surfaced} surfaced on the open lane over ${seeds} runs`,
    `against the gate turrets alone (${turrets.join(', ') || 'none'}) it keeps ${pctText(gunned)}`,
    `the stack (reported): ${TUNNEL_STACK} × ${x.id} keep ${stack.map((r) => `${pctText(r.kept)} against ${r.guards}`).join(', ')} × ${c.id} (open: ${perRun(fullStack)} base HP per run)`,
  ].join('; ');
  return {
    kind: 'tunnel',
    threat: x.id,
    counter: c.id,
    pass: full > 0 ? kept <= RAID_KEPT_MAX : null,
    value: kept,
    shown: Number.isFinite(kept) ? `raid kept ${kept.toFixed(0)}%` : 'the open run dealt nothing',
    target: `≤ ${RAID_KEPT_MAX}% of the open run`,
    note,
    seeds,
    fired: surfaced > 0,
    stack,
  };
}

function overrunScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const [nx, nc] = duelCounts(x.cost, c.cost);
  const setup = (seed: number): LaneSetup => ({
    groups: [[{ card: x.id, count: nx, p: 250 }], [{ card: c.id, count: nc, p: 450 }]],
    hold: [null, 450],
    seconds: 60,
    seed,
  });
  const runs = seeded(content, seeds, setup);
  const tramples = runs.reduce((a, r) => a + r.trampled, 0);
  const off = offScore(content, `overrun.off.${x.id}`, seeds, setup, 1);
  // PLAN-2 8.1 item 11: the answers are braced and large troops, which Overrun cannot pass, so no trample is the
  // answer working. The row reads what Overrun takes from the answer (its score with Overrun off minus on), at most
  // 2 points; the Matriarch's plain strength is G2's matrix row (static.ts)
  const on = counterScore(runs, 1);
  const take = off - on;
  return {
    ...judged('overrun', x, c, on, seeds, `${nc} × ${c.id} holding at 450 vs ${nx} × ${x.id} charging from p 250; ${tramples} tramples over ${seeds} runs; with Overrun off the counter scores ${pctOf(off)}`),
    pass: Number.isFinite(take) ? take <= KIND_TAKE_MAX_BP : null,
    shown: `${pctOf(on)} with Overrun, ${pctOf(off)} without (Overrun takes ${(take / 100).toFixed(1)} points)`,
    target: `Overrun takes ≤ ${KIND_TAKE_MAX_BP / 100} points from the answer (on against off)`,
    offValue: off,
    // reported only: no trample is the answer working, so the kinds rows and G2 judge this row either way
    fired: tramples > 0,
  };
}

function lineScenario(content: CompiledContent, x: UnitDef, c: UnitDef, seeds: number): ScenarioResult {
  const screen = ageCommon(content, x.age, 'infantry');
  const counts = lineCounts(x.cost, c.cost);
  const nc = counts.other;
  const setup = (seed: number): LaneSetup => ({
    groups: [
      [{ card: c.id, count: nc, p: 400 }, { card: screen.id, count: 2, p: 480 }],
      [{ card: x.id, count: counts.line, p: 450 }, { card: screen.id, count: 2, p: 500 }],
    ],
    hold: [null, 450],
    counted: [[0], [0]],
    seconds: 60,
    seed,
  });
  const runs = seeded(content, seeds, setup);
  const lines = runs.reduce((a, r) => a + (r.formed[1].firingLine ?? 0), 0);
  const off = offScore(content, 'links.off.firingLine', seeds, setup, 0);
  return { ...judged('line', x, c, counterScore(runs, 0), seeds, `${nc} × ${c.id} vs ${counts.line} × ${x.id} (line) holding at 450, both behind 2 × ${screen.id} (${counts.gold[1]} against ${counts.gold[0]} gold); ${lines} Firing Lines formed; with the Firing Line off the counter scores ${pctOf(off)}`), fired: lines > 0 };
}

/** Runs the scenario of `kind` for `counter` against `threat` (see the module doc). */
export function runScenario(content: CompiledContent, kind: ScenarioKind, threat: CardId, counter: CardId, seeds: number = SCENARIO_SEEDS): ScenarioResult {
  const x = content.units[threat];
  const c = content.units[counter];
  if (!x || !c) throw new Error(`scenario ${kind}: unknown card ${x ? counter : threat}`);
  switch (kind) {
    case 'raider':
      return raider(content, x, c, seeds);
    case 'cover':
      return cover(content, x, c, seeds);
    case 'artillery':
      return artillery(content, x, c, seeds);
    case 'aim':
      return aim(content, x, c, seeds);
    case 'testudo':
      return testudo(content, x, c, seeds);
    case 'square':
      return square(content, x, c, seeds);
    case 'front':
      return front(content, x, c, seeds);
    case 'charge':
      return charge(content, x, c, seeds);
    case 'focus':
      return focusScenario(content, x, c, seeds);
    case 'backstep':
      return backstepScenario(content, x, c, seeds);
    case 'tunnel':
      return tunnelScenario(content, x, c, seeds);
    case 'overrun':
      return overrunScenario(content, x, c, seeds);
    case 'line':
      return lineScenario(content, x, c, seeds);
    case 'draw_reach':
      return drawReachScenario(content, x, c, seeds);
    case 'cut_shoot':
      return cutShootScenario(content, x, c, seeds);
  }
}
