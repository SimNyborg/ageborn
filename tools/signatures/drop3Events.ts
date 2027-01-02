/**
 * Drop 3's event counts (PLAN-3 6.10 "The event counts", lesson 14: a kind that rarely fires is a rule or AI question,
 * not a number question): charges stuck, blasts, duds, dives (locks, strikes, spoils, per shape), switches, splash
 * staggers and Momentum charges per match, per kind, read from the sim's event stream (DESIGN A18.17.18's events:
 * `fuse`, `dive`, `hardlight`, `primed`, and the built `charged`, `knockback`, `abilityUsed`, `statusApplied`).
 *
 * {@link Drop3Tally} reads one match's events in order (it learns each unit's card from `unitSpawned`; a scripted lane
 * that dev-spawns units outside a step must tell it with {@link Drop3Tally.learn}, or their casts and hits count as
 * nobody's), so it works on a match the tools play and on a scripted lane alike. Where an event names no source, the
 * tally ties it to its cause:
 * - an **EMP stun** or a **pulse mark** is a `statusApplied` (`stun`, `mark`) in the run of events the sim emits right
 *   after the cycle's `abilityUsed` (per enemy: `hardlight`, then `statusApplied`, then `testudo` on a shell drop); the
 *   run ends at the first event outside those three, so a Daze, Concussion Shells, a stun field or a Spotting mark in
 *   the same tick is not credited to the cycle;
 * - a **splash stagger** is a `knockback` that moves nobody (`fromX === toX`: drop 3's splash shovers stagger with
 *   knockback 0) on a unit a splash-stagger attack (`isSplashStagger`) hit in that tick. What is left: another
 *   knockback-0 knock on the same unit in the same tick (a drop-3 shover's, such as the Deckhand's) is still counted;
 * - a cycle is **spent on decoys** (`decoy_bait`) when every unit it touched is a decoy card: an EMP's or a pulse's
 *   statuses in its run, a dive's hits at its landing tick.
 */
import type { CardId, CompiledContent, SimEvent } from '../../src/contracts';
import { isPulseStatus, isRangedCharger, isSplashStagger } from './drop3Kinds';

/** One match's drop-3 counts. */
export interface Drop3Counts {
  /** Fuse: charges stuck, blasts, duds. */
  fuseStuck: number;
  fuseBlast: number;
  fuseDud: number;
  /** Dive: points locked, landings and spoils, per shape. */
  diveLock: { bomb: number; strafe: number };
  diveStrike: { bomb: number; strafe: number };
  diveSpoiled: { bomb: number; strafe: number };
  /** The EMP switch: hardlight troops switched off, and back on. */
  hardlightOff: number;
  hardlightOn: number;
  /** EMP pulses (`abilityUsed` `emp`) and the stuns in their ticks. */
  empPulses: number;
  empStuns: number;
  /** The pulse status: pulses by a pulse-status card and the marks in their ticks. */
  pulses: number;
  pulseMarks: number;
  /** Splash staggers (see the module doc). */
  splashStaggers: number;
  /** Momentum charges (`charged { on: true }`) by card, for the ranged chargers (the Tankette, the Hover Tank). */
  charges: Record<CardId, number>;
  /** Primed flips: cycles that became ready and that were spent. */
  primedOn: number;
  primedOff: number;
  /** Cycles (EMP, Time Stop or pulse, dive), how many of them touched decoys only, and how many touched any decoy. */
  cycles: number;
  cyclesOnDecoys: number;
  cyclesTouchingDecoys: number;
}

export const emptyDrop3Counts = (): Drop3Counts => ({
  fuseStuck: 0,
  fuseBlast: 0,
  fuseDud: 0,
  diveLock: { bomb: 0, strafe: 0 },
  diveStrike: { bomb: 0, strafe: 0 },
  diveSpoiled: { bomb: 0, strafe: 0 },
  hardlightOff: 0,
  hardlightOn: 0,
  empPulses: 0,
  empStuns: 0,
  pulses: 0,
  pulseMarks: 0,
  splashStaggers: 0,
  charges: {},
  primedOn: 0,
  primedOff: 0,
  cycles: 0,
  cyclesOnDecoys: 0,
  cyclesTouchingDecoys: 0,
});

/** A cycle waiting for its touches: an EMP or a pulse (this tick) or a dive (its landing tick). */
interface OpenCycle {
  tick: number;
  kind: 'emp' | 'pulse' | 'timeStop' | 'dive';
  /** The diver (dives only): its hits at `tick` are its touches. */
  by: number | null;
  touched: number;
  decoys: number;
}

/** Reads one match's events (see the module doc). */
export class Drop3Tally {
  readonly counts: Drop3Counts = emptyDrop3Counts();
  private readonly cardOf = new Map<number, CardId>();
  private readonly splashStaggerCards: ReadonlySet<CardId>;
  private readonly pulseCards: ReadonlySet<CardId>;
  private readonly chargerCards: ReadonlySet<CardId>;
  private readonly decoyCards: ReadonlySet<CardId>;
  /** Units a splash-stagger attack hit in the current tick. */
  private splashHit = new Set<number>();
  private tick = -1;
  private open: OpenCycle[] = [];
  /** The cycle whose status run is open (right after its `abilityUsed`), or null. */
  private run: OpenCycle | null = null;

  /**
   * @param decoys the cards whose bodies count as decoys for `cyclesOnDecoys` (the Projectionist's Stand-In; empty by
   *   default, so the share is 0 where nobody asked).
   */
  constructor(content: CompiledContent, decoys: readonly CardId[] = []) {
    const units = Object.values(content.units);
    this.splashStaggerCards = new Set(units.filter(isSplashStagger).map((u) => u.id));
    this.pulseCards = new Set(units.filter(isPulseStatus).map((u) => u.id));
    this.chargerCards = new Set(units.filter(isRangedCharger).map((u) => u.id));
    this.decoyCards = new Set(decoys);
  }

  /** Known units on the lane so far (those spawned before the tally started can be told with {@link learn}). */
  learn(id: number, card: CardId): void {
    this.cardOf.set(id, card);
  }

  private newTick(tick: number): void {
    if (tick === this.tick) return;
    this.tick = tick;
    this.splashHit = new Set();
    this.run = null;
    // Cycles whose touch tick has passed are closed.
    const still: OpenCycle[] = [];
    for (const c of this.open) {
      if (c.tick < tick) this.close(c);
      else still.push(c);
    }
    this.open = still;
  }

  private close(c: OpenCycle): void {
    this.counts.cycles += 1;
    if (c.touched > 0 && c.decoys === c.touched) this.counts.cyclesOnDecoys += 1;
    if (c.decoys > 0) this.counts.cyclesTouchingDecoys += 1;
  }

  private touch(c: OpenCycle, id: number): void {
    c.touched += 1;
    if (this.decoyCards.has(this.cardOf.get(id) ?? '')) c.decoys += 1;
  }

  /** Reads a batch of events (one sim step, or a whole match in order). */
  push(events: readonly SimEvent[]): void {
    const k = this.counts;
    for (const e of events) {
      this.newTick(e.tick);
      // A cycle's status run: its `abilityUsed`, then only `hardlight`, `statusApplied` and `testudo` events.
      if (e.e !== 'statusApplied' && e.e !== 'hardlight' && e.e !== 'testudo') this.run = null;
      switch (e.e) {
        case 'unitSpawned':
          this.cardOf.set(e.id, e.card);
          break;
        case 'fuse':
          if (e.phase === 'stuck') k.fuseStuck += 1;
          else if (e.phase === 'blast') k.fuseBlast += 1;
          else k.fuseDud += 1;
          break;
        case 'dive': {
          const tbl = e.phase === 'telegraph' ? k.diveLock : e.phase === 'strike' ? k.diveStrike : k.diveSpoiled;
          tbl[e.shape] += 1;
          if (e.phase === 'telegraph') this.open.push({ tick: e.impactTick, kind: 'dive', by: e.id, touched: 0, decoys: 0 });
          break;
        }
        case 'hardlight':
          if (e.on) k.hardlightOn += 1;
          else k.hardlightOff += 1;
          break;
        case 'primed':
          if (e.on) k.primedOn += 1;
          else k.primedOff += 1;
          break;
        case 'charged': {
          const card = this.cardOf.get(e.id);
          if (e.on && card !== undefined && this.chargerCards.has(card)) k.charges[card] = (k.charges[card] ?? 0) + 1;
          break;
        }
        case 'abilityUsed': {
          const card = this.cardOf.get(e.id) ?? '';
          if (e.ability === 'emp') {
            k.empPulses += 1;
            this.castNow('emp');
          } else if (e.ability === 'timeStop') {
            if (this.pulseCards.has(card)) {
              k.pulses += 1;
              this.castNow('pulse');
            } else this.castNow('timeStop');
          }
          break;
        }
        case 'statusApplied': {
          const c = this.run;
          if (c === null) break;
          if ((c.kind === 'emp' || c.kind === 'timeStop') && e.kind === 'stun') {
            if (c.kind === 'emp') k.empStuns += 1;
            this.touch(c, e.id);
          } else if (c.kind === 'pulse' && e.kind === 'mark') {
            k.pulseMarks += 1;
            this.touch(c, e.id);
          }
          break;
        }
        case 'hit':
          if (this.splashStaggerCards.has(e.sourceCard)) this.splashHit.add(e.targetId);
          for (const c of this.open) if (c.kind === 'dive' && c.by === e.sourceId && c.tick === e.tick) this.touch(c, e.targetId);
          break;
        case 'knockback':
          if (this.splashHit.has(e.id) && e.fromX === e.toX) k.splashStaggers += 1;
          break;
        default:
          break;
      }
    }
  }

  private castNow(kind: OpenCycle['kind']): void {
    const c: OpenCycle = { tick: this.tick, kind, by: null, touched: 0, decoys: 0 };
    this.run = c;
    this.open.push(c);
  }

  /** Closes every open cycle (call once at the end of the match) and returns the counts. */
  finish(): Drop3Counts {
    for (const c of this.open) this.close(c);
    this.open = [];
    return this.counts;
  }
}

/** The counts of one finished match from its whole event stream. */
export function drop3Counts(content: CompiledContent, events: readonly SimEvent[], decoys: readonly CardId[] = []): Drop3Counts {
  const t = new Drop3Tally(content, decoys);
  t.push(events);
  return t.finish();
}

/** Sums several matches' counts. */
export function sumDrop3Counts(all: readonly Drop3Counts[]): Drop3Counts {
  const s = emptyDrop3Counts();
  for (const c of all) {
    s.fuseStuck += c.fuseStuck;
    s.fuseBlast += c.fuseBlast;
    s.fuseDud += c.fuseDud;
    for (const sh of ['bomb', 'strafe'] as const) {
      s.diveLock[sh] += c.diveLock[sh];
      s.diveStrike[sh] += c.diveStrike[sh];
      s.diveSpoiled[sh] += c.diveSpoiled[sh];
    }
    s.hardlightOff += c.hardlightOff;
    s.hardlightOn += c.hardlightOn;
    s.empPulses += c.empPulses;
    s.empStuns += c.empStuns;
    s.pulses += c.pulses;
    s.pulseMarks += c.pulseMarks;
    s.splashStaggers += c.splashStaggers;
    for (const [card, n] of Object.entries(c.charges)) s.charges[card] = (s.charges[card] ?? 0) + n;
    s.primedOn += c.primedOn;
    s.primedOff += c.primedOff;
    s.cycles += c.cycles;
    s.cyclesOnDecoys += c.cyclesOnDecoys;
    s.cyclesTouchingDecoys += c.cyclesTouchingDecoys;
  }
  return s;
}

/** One row of the smoke table's event counts: a kind's name, its count per match, and whether it fired at all. */
export interface EventRow {
  kind: string;
  perMatch: number;
  total: number;
}

/** The smoke table's event rows for `matches` matches (lesson 14: reported before any number is tuned). */
export function eventRows(sum: Drop3Counts, matches: number): EventRow[] {
  const per = (n: number): number => (matches > 0 ? n / matches : 0);
  const rows: [string, number][] = [
    ['fuse: charges stuck', sum.fuseStuck],
    ['fuse: blasts', sum.fuseBlast],
    ['fuse: duds', sum.fuseDud],
    ['dive (bomb): locks', sum.diveLock.bomb],
    ['dive (bomb): strikes', sum.diveStrike.bomb],
    ['dive (bomb): spoiled', sum.diveSpoiled.bomb],
    ['dive (strafe): locks', sum.diveLock.strafe],
    ['dive (strafe): strikes', sum.diveStrike.strafe],
    ['dive (strafe): spoiled', sum.diveSpoiled.strafe],
    ['EMP: pulses', sum.empPulses],
    ['EMP switch: hardlight off', sum.hardlightOff],
    ['pulse status: pulses', sum.pulses],
    ['pulse status: marks', sum.pulseMarks],
    ['splash stagger', sum.splashStaggers],
    ...Object.entries(sum.charges)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([card, n]): [string, number] => [`charges: ${card}`, n]),
    ['primed: ready', sum.primedOn],
    ['cycles on decoys only', sum.cyclesOnDecoys],
  ];
  return rows.map(([kind, total]) => ({ kind, total, perMatch: per(total) }));
}

/** The dud share of the stuck charges (`fuse_window`), in bp; null with no charge. */
export const dudShareBp = (c: Pick<Drop3Counts, 'fuseBlast' | 'fuseDud'>): number | null => {
  const n = c.fuseBlast + c.fuseDud;
  return n > 0 ? Math.trunc((c.fuseDud * 10_000) / n) : null;
};

/** The spoiled share of a shape's dives (`dive_aa`), in bp; null with no landing tick. */
export const spoiledShareBp = (c: Pick<Drop3Counts, 'diveStrike' | 'diveSpoiled'>, shape: 'bomb' | 'strafe'): number | null => {
  const n = c.diveStrike[shape] + c.diveSpoiled[shape];
  return n > 0 ? Math.trunc((c.diveSpoiled[shape] * 10_000) / n) : null;
};
