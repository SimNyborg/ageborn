/**
 * The counter term f_counter(c) (DESIGN A7.2):
 *
 *   f_counter(c) = Σ M[c][e] · V(e) / Σ V(e)
 *
 * over enemy units within 500 lu of the bot's front (all enemies if none), limited to the first
 * *counter depth* enemies by p (nearest the bot's gate first). M is the compile-time counter matrix
 * (B4). With no enemies it is 0.5, unless the tier remembers composition (A7.3), in which case the
 * enemy cards seen recently stand in. A tier that predicts the next enemy age blends in the Commons of
 * the foe's next age once the foe is close to evolving.
 *
 * The First Cut (item 15 4.8, `firstCut.ts`): against a ready enemy Draw troop, a big hitter's cell M[c][e] is divided
 * by 1.5, so ready samurai lower its score; the sample's weight V(e) is unchanged.
 *
 * Enemy forts (A16.14.7 "answering forts") join the sample at 2 × their price with the structure row
 * of the card book (Heavy, siege, artillery and Legendary ×2; other range ≥ 100 ×0.5; air flies over
 * walls and camps), because the equal-gold counter matrix cannot value them. Levies never enter it.
 *
 * Every value is in bp (10,000 = 1).
 */
import type { CardId } from '@/contracts';
import { BP, MILLI } from '@/core';
import { counterBp, type CardBook, type UnitCard } from './book';
import { threatValue } from './estimate';
import { drawCell, readyDraw } from './firstCut';
import type { RememberedCard } from './memory';
import { sig3Cell, sig3SampleFlags } from './sig3';
import type { SeenUnit } from './view';

/** "within 500 lu of the bot's front". */
export const COUNTER_RADIUS = 500 * MILLI;
/** Foe XP (bp of threshold) from which a predicting bot starts planning for the foe's next age. */
export const PREDICT_FROM_XP_BP = 8500;
/** Weight of the predicted next age in the blended counter term, bp. */
export const PREDICT_BLEND_BP = 3000;
/**
 * Breaking formations (A18.17.11 "Answering", tiers V+): against an enemy observed in a formation, a card whose
 * attack splashes, arcs, shatters or shoves, or that dives, scores ×1.25 in its counter cell (capped at 1).
 */
export const FORMATION_BREAK_BP = 12500;

/**
 * A value-weighted enemy sample: card and weight (V × copies, a seen unit at its threat value). A fort card reads
 * the structure row. `formed`: the unit was seen in a link formation (A18.17.5; never on live content).
 */
export interface CounterSample {
  card: CardId;
  weight: number;
  formed?: boolean;
  /** Drop 3 (A18.17.18, `sig3.ts`): the card dives (anti-air answers it) or holds a hardlight wall (the EMP switch does). */
  diver?: true;
  hardlight?: true;
  /** The First Cut (item 15 4.8, `firstCut.ts`): a ready enemy Draw troop; a big hitter's cell against it is ÷1.5. */
  ready?: true;
}

/** A fort counts as an enemy worth 2 × its price in the counter term (A16.14.7). */
export const FORT_COUNTER_WEIGHT = 2;

/** M[c][e] in bp, or the structure row when `e` is a fort card (A16.14.7). */
function counterCell(book: CardBook, card: CardId, target: CardId): number {
  const fort = book.forts[target];
  if (fort) {
    const u = book.units[card];
    return u ? (fort.kind === 'tower' ? u.vsTowerBp : u.vsStructureBp) : BP / 2;
  }
  return counterBp(book, card, target);
}

/**
 * The enemies the counter term considers (A7.2): within 500 lu of the bot's front (the bot's own gate
 * when it has no ground units), else all enemies; sorted by p, nearest the bot's gate first, and cut
 * to `depth` units.
 */
export function counterTargets(foes: readonly SeenUnit[], myFront: number | null, depth: number): SeenUnit[] {
  const front = myFront ?? 0;
  // Summons are never counter targets (A16.14.3): a free levy, drop or rider says nothing about the
  // enemy's plan.
  const real = foes.filter((u) => !u.summoned && !u.levy);
  let near = real.filter((u) => (u.p > front ? u.p - front : front - u.p) <= COUNTER_RADIUS);
  if (near.length === 0) near = [...real];
  near.sort((a, b) => a.p - b.p || a.id - b.id);
  return depth > 0 ? near.slice(0, depth) : near;
}

/**
 * f_counter over a weighted sample, bp; 5,000 for an empty sample. With `breakFormations` (tiers V+), a formation
 * breaker's cell against a sampled unit seen in a formation is ×1.25 ({@link FORMATION_BREAK_BP}, capped at 1). A big
 * hitter's cell against a ready Draw troop is divided by 1.5 (item 15 4.8, `drawCell`); the weights stay.
 */
export function counterScore(book: CardBook, card: CardId, sample: readonly CounterSample[], breakFormations = false, sig3 = false): number {
  const breaker = breakFormations && book.units[card]?.formationBreaker === true;
  const def = book.units[card];
  let num = 0;
  let den = 0;
  for (const s of sample) {
    if (s.weight <= 0) continue;
    const weight = s.weight;
    let cell = counterCell(book, card, s.card);
    // the First Cut (item 15 4.8): a ready Draw troop counts ×1.5 as strong against a big hitter
    if (s.ready === true) cell = drawCell(cell, true, def);
    if (breaker && s.formed === true) cell = Math.min(BP, Math.trunc((cell * FORMATION_BREAK_BP) / BP));
    // Drop 3 (III+, A18.17.18): anti-air against a scouted diver, the EMP switch against a hardlight wall, ×1.25 each.
    if (sig3 && (s.diver === true || s.hardlight === true)) cell = sig3Cell(book, card, s, cell);
    num += cell * weight;
    den += weight;
  }
  return den > 0 ? Math.trunc(num / den) : BP / 2;
}

/**
 * Seen enemies as a counter sample: each at its threat value (A18.17.11 "Threats": a charging troop ×2, a closed
 * testudo facing ranged-only answers ×1.5; `estimate.ts`), flagged when it stands in a link formation (the
 * testudo is the Legion's own shell, answered by its own rules). Live content: card values, no flags.
 */
export function sampleOfUnits(units: readonly SeenUnit[], mine: readonly SeenUnit[] = []): CounterSample[] {
  return units.map((u) => {
    const s: CounterSample = { card: u.card, weight: Math.max(1, threatValue(u, mine)), ...sig3SampleFlags(u.def) };
    if (readyDraw(u)) s.ready = true;
    if (u.formation !== null && u.formation !== 'testudo') s.formed = true;
    return s;
  });
}

/** Enemy forts as counter samples: 2 × price each (A16.14.7). */
export function sampleOfForts(forts: readonly { card: CardId; value: number }[]): CounterSample[] {
  return forts.map((f) => ({ card: f.card, weight: Math.max(1, f.value * FORT_COUNTER_WEIGHT) }));
}

export function sampleOfMemory(mem: readonly RememberedCard[], book: CardBook): CounterSample[] {
  return mem.map((r) => ({ card: r.card, weight: Math.max(1, (book.units[r.card]?.value ?? 0) * r.count), ...sig3SampleFlags(book.units[r.card]) }));
}

/** The Commons of an age, equally weighted by value: what a foe typically fields right after evolving. */
export function sampleOfAge(pool: readonly UnitCard[]): CounterSample[] {
  return pool.filter((u) => !u.legendary && u.group !== 'epic').map((u) => ({ card: u.id, weight: u.value }));
}

export interface CounterContext {
  book: CardBook;
  /** The current-situation sample (visible enemies, or memory). Empty = unknown. */
  now: CounterSample[];
  /** The predicted next-age sample, or null. */
  next: CounterSample[] | null;
  /** Formation breakers score ×1.25 against formed enemies (A18.17.11, tiers V+). */
  breakFormations?: boolean;
  /** Drop 3's answers (III+ on drop-3 content, `sig3.ts`): anti-air against divers, the EMP switch against hardlight. */
  sig3?: boolean;
}

/** f_counter(c) in bp for the context. */
export function fCounter(ctx: CounterContext, card: CardId): number {
  const cur = counterScore(ctx.book, card, ctx.now, ctx.breakFormations === true, ctx.sig3 === true);
  if (!ctx.next || ctx.next.length === 0) return cur;
  const nxt = counterScore(ctx.book, card, ctx.next);
  return Math.trunc((cur * (BP - PREDICT_BLEND_BP) + nxt * PREDICT_BLEND_BP) / BP);
}
