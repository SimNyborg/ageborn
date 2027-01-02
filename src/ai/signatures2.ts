/**
 * The bots' drop-2 signature rules (DESIGN A18.17.17, item51 4.2 and 5.5, docs/signatures/PLAN-2.md 6.6): Tunnel
 * (defend the gate when an enemy trail is seen, tunnel against turtles and forts), Burn against healers (the
 * `vsHeal` hint), a marker kept alive for Spotting, Firing Lines formed like walls and no charge into a Square.
 * Focus, Overrun, Rampage and Backstep have no rule: the drop's counter matrix answers them (the bot throws chaff
 * and summons at a scouted Focus card only when counter scoring prefers them).
 *
 * Same commands and public information as a player (A7.1): every rule reads a card's drop-2 facts (`SigCard.burn`,
 * `.tunnel`, `.marker`, `.spotter`, `.role` `line` with `economy.formation.links.firingLine` or `.square`), the
 * sim's drop-2 report on the lane (`SeenUnit.burrowed`) or formations the sim reports (`SeenUnit.formation`). Live
 * and drop-1 content carry none of them, so no rule here moves a score or a decision there (A18.17.13;
 * `test/signatures.live.test.ts` and drop 1's AI tests stay unchanged).
 *
 * Money in milli-gold, distances in milli-lu (the bot's frame: 0 at its own gate), scores in bp, time in ticks.
 */
import type { CardId } from '@/contracts';
import { BP, MILLI, TICKS_PER_SECOND } from '@/core';
import type { CardBook, TurretCard, UnitCard } from './book';
import { raiderUnblocked } from './estimate';
import type { SeenUnit, View } from './view';

// ---------------------------------------------------------------------------------------------
// Tunnel (A18.17.17; item51 4.2 "Tunnel: AI": defend when an enemy tunnel trail is seen, use it against turtles
// and forts)

/** An enemy tunneler on its way: digging in, underground or surfacing (the sim's public `burrowed`). */
export function tunnelers(v: Pick<View, 'foes'>): SeenUnit[] {
  return v.foes.filter((u) => u.burrowed === true);
}

/**
 * Tunnelers are base threats (III+): each counts at its card value wherever it is, as an unblocked raider does
 * (`estimate.ts` `raidThreat`), because its trip ends at the gate and nothing on the lane can stop it. The brain reads
 * it for the base's own defence (the turret and mount scores), not as urgency. 0 without a burrowed foe.
 */
export function tunnelThreat(v: Pick<View, 'foes'>): number {
  let sum = 0;
  for (const u of v.foes) if (u.burrowed === true) sum += u.value;
  return sum;
}

/** Ticks until a burrowed enemy reaches its surfacing point (0 once there), at its card's walking speed. */
export function surfaceEta(u: SeenUnit): number {
  const t = u.def?.sig?.tunnel;
  const left = u.p - (t?.surface ?? 0);
  if (left <= 0) return 0;
  const perSec = Math.max(1, (u.def?.speed ?? 0) * MILLI);
  return Math.trunc((left * TICKS_PER_SECOND + perSec - 1) / perSec);
}

/**
 * A gate guard is trained this long before an enemy tunneler surfaces (3 s: a Common's train and the command's
 * delay). Earlier is worse: a fresh troop walks out of the gate on Charge and Hold and would be gone when it surfaces.
 */
export const TUNNEL_GUARD_LEAD_TICKS = 60;
/** An own melee troop this close to the own gate is the gate's guard; a surfaced tunneler this close is at the gate. */
export const TUNNEL_GUARD_NEAR = 150 * MILLI;
/** Melee cards score this much more while a guard is wanted (V+). */
export const TUNNEL_GUARD_BONUS = 6000;

/** A card that can guard the gate: a ground melee troop that fights (no siege-only troop, no tunneler, no air). */
export function guardCard(c: UnitCard | undefined): boolean {
  return c !== undefined && c.melee && !c.siegeOnly && !c.air && !c.sig?.tunnel;
}

/** An own ground melee troop stands at the gate, or a melee card waits in the queue (it spawns at the gate). */
export function gateGuarded(v: Pick<View, 'mine' | 'queue'>, book: CardBook): boolean {
  for (const m of v.mine) if (guardCard(m.def) && m.p <= TUNNEL_GUARD_NEAR) return true;
  return v.queue.some((c) => guardCard(book.units[c]));
}

/**
 * Keep or send one melee troop to the gate (V+; item51 4.2): an enemy tunneler surfaces within
 * {@link TUNNEL_GUARD_LEAD_TICKS}, or one has surfaced at the gate, and no own melee troop is at the gate or
 * queued. The bot has no command for one troop, so it trains one: it spawns at the gate as the tunneler comes up
 * and fights it there. One troop: once it is queued or standing at the gate, the rule is quiet.
 */
export function tunnelGuardWanted(v: Pick<View, 'foes' | 'mine' | 'queue'>, book: CardBook): boolean {
  const due = v.foes.some((u) => (u.burrowed === true ? surfaceEta(u) <= TUNNEL_GUARD_LEAD_TICKS : u.def?.sig?.tunnel != null && !u.air && u.p <= TUNNEL_GUARD_NEAR));
  return due && !gateGuarded(v, book);
}

/**
 * The same gate guard against a raid (F2, PLAN-2 8.1 item 5; V+, drop-2 content only, `CardBook.sig2Active`): an
 * enemy raider that no own melee troop or fort stops before the gate (`raiderUnblocked`), and no guard at the gate or
 * queued. Drop 2's late raiders run past shooter armies, and the bots answered a raider-only rush with turrets alone
 * (36% of `short.medieval` games against tier VII at today's HP, 16% on drop 1). One troop at a time, as for tunnels:
 * a raid column stops at the first melee troop it meets.
 */
export function raidGuardWanted(v: Pick<View, 'foes' | 'mine' | 'myForts' | 'queue'>, book: CardBook): boolean {
  if (!book.sig2Active || gateGuarded(v, book)) return false;
  return v.foes.some((u) => raiderUnblocked(u, v));
}

/** A turret that hits the gate itself (the gate zone: the Steam Hammer) scores this much more against tunnelers. */
export const TUNNEL_GATE_TURRET_BP = 5000;

/**
 * A turret's value against the enemy tunnelers on their way (III+, "use a gate turret"): one whose minimum range
 * lies beyond the nearest surfacing point cannot touch them (a mortar), so it drops to a last resort; a gate-zone
 * turret scores {@link TUNNEL_GATE_TURRET_BP} more. `value` unchanged without a burrowed foe.
 */
export function tunnelTurretValue(value: number, turret: TurretCard, foes: readonly SeenUnit[]): number {
  let surface: number | null = null;
  for (const u of foes) {
    const s = u.burrowed === true ? (u.def?.sig?.tunnel?.surface ?? 0) : null;
    if (s !== null && (surface === null || s < surface)) surface = s;
  }
  if (surface === null) return value;
  if (turret.minRange > surface) return Math.trunc(value / 1000);
  return turret.shot.area === 'gateZone' ? Math.trunc((value * (BP + TUNNEL_GATE_TURRET_BP)) / BP) : value;
}

/** A tunneler scores this much more against a turtle or a fort (V+) ... */
export const TUNNEL_USE_BONUS = 5000;
/** ... and this much less off Charge, where it would walk the lane instead (V+). */
export const TUNNEL_OFF_CHARGE_PENALTY = 6000;
/** Two built enemy turrets or more make a turtle for the Tunnel rule. */
const TUNNEL_TURRETS = 2;

/**
 * Tunnel against turtles and forts (item51 4.2): the enemy Holds its line, has two turrets or more, or has a built
 * fort. A tunneler passes under them all to the gate.
 */
export function tunnelOpen(v: Pick<View, 'obs' | 'foeForts'>): boolean {
  if (v.obs.foe.stance === 'hold') return true;
  if (v.foeForts.some((f) => !f.scaffold)) return true;
  return v.obs.foe.turrets.filter((t) => t !== null).length >= TUNNEL_TURRETS;
}

/**
 * A tunneler's train score (V+): it digs in only when spawned on Charge (A18.17.17), so off Charge it scores
 * {@link TUNNEL_OFF_CHARGE_PENALTY} less; on Charge against a turtle or a fort {@link TUNNEL_USE_BONUS} more.
 */
export function tunnelTrainBonus(c: UnitCard, v: Pick<View, 'obs' | 'foeForts' | 'stance'>): number {
  if (!c.sig?.tunnel) return 0;
  if (v.stance !== 'charge') return -TUNNEL_OFF_CHARGE_PENALTY;
  return tunnelOpen(v) ? TUNNEL_USE_BONUS : 0;
}

/** DROP2-BOTS: a tunneler's worth per built enemy turret, and for an enemy Hold or a built fort (bp of train score). */
export const TUNNEL_WORTH_TURRET = 1500;
export const TUNNEL_WORTH_WALL = 2000;

/**
 * A tunneler's worth (DROP2-BOTS, every tier on drop-2 content): the duel matrix cannot measure a tunnel, so a
 * tunneler's counter cells are all neutral. What a tunnel is worth is what it passes under, as {@link tunnelOpen} sees
 * it: each built enemy turret, and an enemy Hold or a built fort. The off-Charge penalty of {@link tunnelTrainBonus}
 * stays.
 */
export function tunnelWorth(c: UnitCard, v: Pick<View, 'obs' | 'foeForts'>): number {
  if (!c.sig?.tunnel) return 0;
  const turrets = v.obs.foe.turrets.filter((t) => t !== null).length;
  const wall = v.obs.foe.stance === 'hold' || v.foeForts.some((f) => !f.scaffold);
  return turrets * TUNNEL_WORTH_TURRET + (wall ? TUNNEL_WORTH_WALL : 0);
}

// ---------------------------------------------------------------------------------------------
// The near-tie rule (DROP2-BOTS): between two cards of one group, a slightly higher matrix cell won every train, so
// the Steam Driller (46 bp behind the Harpoon Gunner) and the Steam Tractor (239 bp behind the Steam Golem) were almost
// never fielded.

/** Two train candidates of one group within this many bp of each other are a near tie (DROP2-BOTS measured 250-400; 400 chosen). */
export const NEAR_TIE_BP = 400;

/**
 * The near-tie rule (drop-2 content only, every tier): when another card of the best train candidate's group scores
 * within `bandBp` of it and was trained less recently (or never), that card wins instead (its score becomes the
 * best's plus one). `lastAt` is a card's last train number, −1 if never trained. Deterministic and integer; reads no
 * random numbers. Mutates `scored`.
 */
export function nearTieOrder(scored: { action: { kind: string; card?: CardId }; score: number }[], book: CardBook, lastAt: (card: CardId) => number, bandBp: number): void {
  if (!book.sig2Active || bandBp <= 0) return;
  let best: (typeof scored)[number] | null = null;
  for (const x of scored) if (x.action.kind === 'train' && (!best || x.score > best.score)) best = x;
  const card = best?.action.card;
  if (!best || card === undefined) return;
  const at = lastAt(card);
  const group = book.units[card]?.group;
  if (at < 0 || group === undefined) return;
  let rival: (typeof scored)[number] | null = null;
  for (const x of scored) {
    const c = x.action.card;
    if (x.action.kind !== 'train' || c === undefined || c === card || book.units[c]?.group !== group) continue;
    if (x.score >= best.score - bandBp && lastAt(c) < at && (!rival || x.score > rival.score)) rival = x;
  }
  if (rival) rival.score = best.score + 1;
}

// ---------------------------------------------------------------------------------------------
// Burn (item51 4.2 "Burn: AI": the `vsHeal` hint)

/** A Burn card scores this much more while the enemy fields a healer (III+): a burning troop gets half healing. */
export const BURN_VS_HEAL_BONUS = 3000;

/** The enemy fields a healer: one on the lane, or one on its public Scouted list. */
export function foeHeals(v: Pick<View, 'foes' | 'obs'>, book: CardBook): boolean {
  if (v.foes.some((u) => u.def?.healer === true)) return true;
  return (v.obs.foe.scouted ?? []).some((id) => book.units[id]?.healer === true);
}

// ---------------------------------------------------------------------------------------------
// Spotting (item51 4.2, 5.3 "Mark plus artillery": kill the marker; the bot keeps its own alive)

/** A marker card scores this much more while own Spotting guns have none (V+). */
export const MARKER_BONUS = 4000;

/**
 * Keep a marker alive for Spotting (V+): the bot fields Spotting guns (Long range or siege range troops on the lane
 * or queued, `SigCard.spotter`) and no marker (`SigCard.marker`) is alive or queued, so its guns would fire only to
 * their own range.
 */
export function markerWanted(v: Pick<View, 'mine' | 'queue'>, book: CardBook): boolean {
  if (!book.spotting) return false;
  let guns = false;
  for (const m of v.mine) {
    if (m.def?.sig?.marker) return false;
    if (m.def?.sig?.spotter) guns = true;
  }
  for (const c of v.queue) {
    const s = book.units[c]?.sig;
    if (s?.marker) return false;
    if (s?.spotter) guns = true;
  }
  return guns;
}

// ---------------------------------------------------------------------------------------------
// The Firing Line and the Square (A18.17.5, A18.17.17; item51 5.5 "AI": build them, never charge into a Square)

/** A `line` card forms a Firing Line on this content (`economy.formation.links.firingLine`). */
export function lineCard(book: CardBook, c: UnitCard | undefined): boolean {
  return c?.sig?.role === 'line' && book.links?.firingLine !== undefined;
}

/**
 * Hold to form a Firing Line (V+), as drop 1's bots hold to form walls: a Firing Line forms only between troops of
 * one `line` card standing side by side, so the bot waits at the flag while fewer than `min` of a line card are
 * gathered there and another of that card is still on its way (walking up behind the flag or queued). Once they
 * stand together the line forms by itself when they shoot.
 */
export function lineGathering(gathered: readonly SeenUnit[], v: Pick<View, 'mine' | 'queue' | 'holdP'>, book: CardBook, near: number): boolean {
  const fl = book.links?.firingLine;
  if (!fl) return false;
  const at = new Map<CardId, number>();
  for (const u of gathered) if (lineCard(book, u.def)) at.set(u.card, (at.get(u.card) ?? 0) + 1);
  for (const [card, n] of [...at].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (n >= fl.min) continue;
    const coming = v.mine.some((m) => m.card === card && !m.air && m.p < v.holdP - near) || v.queue.includes(card);
    if (coming) return true;
  }
  return false;
}

/**
 * An enemy troop in a Square, or in a Firing Line that squares the moment a charger or leaper comes near (the
 * content's `links.square`): the A18.17.5 triangle's wall against cavalry.
 */
export function squareReady(u: SeenUnit, book: CardBook): boolean {
  if (u.formation === 'square') return true;
  return u.formation === 'firingLine' && book.links?.square !== undefined && u.def?.sig?.role === 'line';
}

/** The enemy shows a Square or a line that would form one (see {@link squareReady}). */
export function foeSquare(v: Pick<View, 'foes'>, book: CardBook): boolean {
  return v.foes.some((u) => squareReady(u, book));
}

/** Chargers and leapers score this much less while the enemy shows a Square (V+): they are its prey ... */
export const SQUARE_CHARGE_PENALTY = 4000;
/** ... and guns (splash, arcs, siege range) this much more: the Square is their best target ("guns before cavalry"). */
export const SQUARE_GUN_BONUS = 3000;

/** A card's train bonus against an enemy Square (V+): guns up, chargers and leapers down. */
export function squareTrainBonus(c: UnitCard): number {
  if (c.sig?.momentum || c.diver) return -SQUARE_CHARGE_PENALTY;
  const shot = c.shot;
  if (c.sig?.siegeRange || (shot !== null && (shot.area === 'splash' || shot.arc))) return SQUARE_GUN_BONUS;
  return 0;
}

/**
 * Held chargers do not ride into a Square (V+): the nearest enemy ground troop ahead of the lead charger, within its
 * run-up, its reach and the Square's trigger, stands in a Square or a line that would form one. The caller keeps
 * the Hold (bounded by drop 1's form-up wait, 8 s) instead of releasing them.
 */
export function squareAhead(gathered: readonly SeenUnit[], foes: readonly SeenUnit[], book: CardBook): boolean {
  const sq = book.links?.square;
  if (!sq) return false;
  let lead: SeenUnit | null = null;
  for (const u of gathered) if ((u.def?.sig?.momentum || u.def?.diver) && (lead === null || u.p > lead.p)) lead = u;
  if (!lead) return false;
  const reach = (lead.def?.sig?.momentum?.runUp ?? 0) + (lead.def?.range ?? 0) + sq.triggerLu * MILLI;
  for (const f of foes) if (!f.air && f.p >= lead.p && f.p - lead.p <= reach && squareReady(f, book)) return true;
  return false;
}
