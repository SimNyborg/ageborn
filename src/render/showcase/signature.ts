/**
 * The Info preview's signature beat (DESIGN A18.17.9, queue items 51 and 52; ui-plan 4.4): the card detail's showcase
 * stages each troop's mechanic as one move, `signature`, with scripted actors and no sim:
 *
 * | Family | The beat |
 * |---|---|
 * | Momentum | a run-up from the left and a charge into the dummy: double blow, knockback (with a second charger: the Wedge) |
 * | Cover | straight shots glance off the shield, a friendly dummy behind it under the cover arc |
 * | Hardened | small hits clink off the hide or plate, then it answers |
 * | Shatter | a shield troop walks in; one blow shatters its shield |
 * | Stagger (`shove`) | three swings while the dummy winds up its own; the third staggers it and spoils its swing |
 * | Aimed Shot | the long aim with its sight line and reticle, then the shot |
 * | Raider | it runs past a shooter (the duck-and-weave) and is stopped by the melee dummy |
 * | War Cry | the horn, tune or fanfare with its ring over two allies, who flash |
 * | Testudo | the Legion closes under shots, the shots glance off, and it opens when the dummy comes close |
 * | A formation role | two of the card (or the pair a Phalanx needs, three for a Pack) lock into their formation |
 *
 * Every beat emits the same `SimEvent` shapes a battle does (`charged`, `glanced`, `formed`, `testudo`, ...), so the
 * stage runs them through the battle's event mapper and the signature overlay: VIEW's effects, sounds and poses, and
 * ART's clips with their fallbacks. With Reduce motion a beat shows the pose and the chip only (the stance, the charge
 * pip, the aim, the formation's band and glyph, the closed shell), with no runs, shots or knockbacks.
 *
 * Pure and deterministic over the compiled content (presentation only; nothing reaches the sim). Only content whose
 * cards carry a `signature` or a formation role (drop-1 content until the switch-on, A18.17.13) gets a beat.
 *
 * This module and `script.ts` import each other; neither uses the other's bindings at module evaluation.
 */
import type { AbilityDef, CardId, CompiledContent, DmgType, FormationKind, FormationRole, SignatureFamily, StatusApply, UnitDef, VisualId } from '@/contracts';
import { attackBeats, ENTER_LU, flightMs, foeBeats, memberIds, memberSpot, type AttackShow, type Beat, type MoveContext, type MoveScript, type SigEvent, type TroopPlan } from './script';

// ---------------------------------------------------------------------------------------------
// Actors (the values of `script.ts`'s HERO, DUMMY, SHOOTER, HELPER and ALLY; a test proves they agree)

const HERO_ID = 1;
const DUMMY_ID = 11;
/** The beat's own foe: a shield troop to shatter, a shooter a raider runs past. */
export const SIG_FOE = 12;
const SHOOTER_ID = 15;
/** Formation partners (the summon's ids; no summon is on stage during this move). */
export const PARTNER = 21;
/** War Cry allies, and the friendly dummy a Cover troop shields (the buff powers' ids). */
export const SIG_ALLY = 25;
const DUMMY_CARD_ID = 'training_dummy';

/** The families with a beat of their own (A18.17.9); the UI's caption reads the same list (`keyword.ts`). */
export const BEAT_FAMILIES: readonly SignatureFamily[] = ['momentum', 'cover', 'hardened', 'shatter', 'shove', 'aimedShot', 'raider', 'warCry', 'testudo'];

/** The link formations each role joins, first first (A18.17.5, the content's `FORMATIONS_OF_ROLE`). */
const ROLE_FORMATIONS: Readonly<Record<FormationRole, readonly FormationKind[]>> = {
  cover: ['shieldWall', 'phalanx'],
  shove: ['phalanx'],
  reach: ['phalanx'],
  charger: ['wedge'],
  beast: ['pack'],
  line: ['firingLine', 'square'],
};

// ---------------------------------------------------------------------------------------------
// The plan

/** A straight shot the beat fires (Cover, the testudo): the age's marksman's. */
export interface SigShot {
  card: CardId;
  visualId: VisualId;
  speed: number;
  dmgType: DmgType;
}

export type SigBeat =
  | { k: 'momentum'; knockback: number; chargeSpeedBp: number }
  | { k: 'cover'; shot: SigShot | null; behindLu: number }
  | { k: 'hardened' }
  | { k: 'shatter'; target: CardId | null }
  | { k: 'shove'; every: number; knockback: number }
  | { k: 'aimedShot' }
  | { k: 'raider'; shooter: CardId | null }
  | { k: 'warCry'; ally: CardId | null; statuses: readonly StatusApply[]; shield: boolean }
  | { k: 'testudo'; shot: SigShot | null; closeMs: number; openMs: number };

/** A formation the beat locks into (after the family beat; the Wedge plays inside the Momentum beat). */
export interface SigFormationShow {
  kind: FormationKind;
  /** The partners' card and how many join the hero. */
  partner: CardId;
  partners: number;
  /** Where they stand: a second of the card beside it, a shield in front of a spear, a spear behind a shield. */
  place: 'beside' | 'front' | 'behind';
}

export interface SigShow {
  family: SignatureFamily | null;
  beat: SigBeat | null;
  formation: SigFormationShow | null;
  /** The caption's parts, in order: the family (when it has a beat), then the formation. */
  parts: readonly ({ family: SignatureFamily } | { formation: FormationKind })[];
  /** Cards the beat draws besides the hero and the dummy (the stage leases their sheets with the plan). */
  cards: CardId[];
  /** The world span the beat needs (lu), for the stage's framing while it plays. */
  extent: { minX: number; maxX: number };
}

type Ability<K extends AbilityDef['kind']> = Extract<AbilityDef, { kind: K }>;

function abilityOf<K extends AbilityDef['kind']>(def: UnitDef, kind: K): Ability<K> | undefined {
  for (const a of def.abilities) if (a.kind === kind) return a as Ability<K>;
  return undefined;
}

/** The troops a player can field in an age, in the content's order. */
function ageTroops(content: CompiledContent, age: string): UnitDef[] {
  return Object.values(content.units).filter((u) => u.age === age && !u.hidden && !u.summon && !u.levy && !u.fort && u.released !== false);
}

/** The age's first straight shooter whose shot a shield stops (a ranged Common first), for the glances. */
function straightShot(content: CompiledContent, age: string, stops: readonly DmgType[] | null): SigShot | null {
  const shooters = ageTroops(content, age).filter((u) => {
    const a = u.attacks[0];
    const p = a?.projectile;
    return a !== undefined && p !== undefined && !('instant' in p) && p.arc !== true && (stops === null || stops.includes(a.dmgType));
  });
  const pick = shooters.find((u) => u.role === 'ranged' && u.rarity === 'common') ?? shooters[0];
  const a = pick?.attacks[0];
  const p = a?.projectile;
  if (!pick || !a || !p || 'instant' in p) return null;
  return { card: pick.id, visualId: p.visualId, speed: Math.max(160, p.speed), dmgType: a.dmgType };
}

/** The age's first troop of a formation role (not the hero). */
function roleTroop(content: CompiledContent, age: string, role: FormationRole, not: CardId): UnitDef | undefined {
  return ageTroops(content, age).find((u) => u.formation === role && u.id !== not && !u.squad);
}

/** The formations a content switches on (its `economy.formation.links`, the testudo by its ability). */
function linksOn(content: CompiledContent): Set<FormationKind> {
  const links = content.economy.formation?.links as Partial<Record<FormationKind, unknown>> | undefined;
  const on = new Set<FormationKind>();
  if (links) for (const k of ['square', 'shieldWall', 'phalanx', 'firingLine', 'wedge', 'pack'] as const) if (links[k] !== undefined) on.add(k);
  return on;
}

/** The formation part of a card (the first formation its role joins in this content), or null. */
function formationShow(content: CompiledContent, def: UnitDef, members: number): SigFormationShow | null {
  const role = def.formation;
  if (!role) return null;
  const on = linksOn(content);
  const kind = ROLE_FORMATIONS[role].find((k) => on.has(k));
  if (!kind) return null;
  const links = content.economy.formation?.links;
  if (kind === 'shieldWall') return { kind, partner: def.id, partners: Math.max(1, (links?.shieldWall?.min ?? 2) - members), place: 'beside' };
  if (kind === 'pack') return { kind, partner: def.id, partners: Math.max(0, (links?.pack?.min ?? 3) - members), place: 'beside' };
  if (kind === 'wedge') return { kind, partner: def.id, partners: 1, place: 'beside' };
  if (kind === 'phalanx') {
    // a Reach troop is the spear behind a shield; a Cover or Shove troop is the shield in front of a spear
    if (role === 'reach') {
      const front = roleTroop(content, def.age, 'cover', def.id) ?? roleTroop(content, def.age, 'shove', def.id);
      return front ? { kind, partner: front.id, partners: 1, place: 'front' } : null;
    }
    const spear = roleTroop(content, def.age, 'reach', def.id);
    return spear ? { kind, partner: spear.id, partners: 1, place: 'behind' } : null;
  }
  return null;
}

/** The family beat of a card, from its signature and its own fields. */
function familyBeat(content: CompiledContent, def: UnitDef, family: SignatureFamily): SigBeat | null {
  if (!BEAT_FAMILIES.includes(family)) return null;
  const a0 = def.attacks[0];
  switch (family) {
    case 'momentum': {
      const m = abilityOf(def, 'firstHitBonus');
      return { k: 'momentum', knockback: Math.min(40, Math.max(16, m?.knockback ?? 30)), chargeSpeedBp: m?.chargeSpeedBp ?? 5000 };
    }
    case 'cover': {
      const c = abilityOf(def, 'cover');
      return { k: 'cover', shot: straightShot(content, def.age, c?.stops ?? null), behindLu: c?.behindLu ?? 60 };
    }
    case 'hardened':
      return { k: 'hardened' };
    case 'shatter': {
      // a shield to shatter: the age's Cover troop, else the dummy behind a shield bubble
      const shield = ageTroops(content, def.age).find((u) => u.id !== def.id && abilityOf(u, 'cover') !== undefined && !u.squad);
      return { k: 'shatter', target: shield?.id ?? null };
    }
    case 'shove':
      // the content's own push (drop 1's staggers push 0, F1): the beat shows the stagger, and a push only if there is one
      return { k: 'shove', every: Math.min(4, Math.max(2, a0?.shove?.every ?? 3)), knockback: Math.min(30, Math.max(0, a0?.shove?.knockback ?? 0)) };
    case 'aimedShot':
      return a0 ? { k: 'aimedShot' } : null;
    case 'raider': {
      const shot = straightShot(content, def.age, null);
      return { k: 'raider', shooter: shot?.card ?? null };
    }
    case 'warCry': {
      const w = abilityOf(def, 'periodicShieldAura');
      const ally = ageTroops(content, def.age).find((u) => u.id !== def.id && u.role === 'infantry' && u.rarity === 'common' && !u.squad);
      return { k: 'warCry', ally: ally?.id ?? null, statuses: w?.statuses ?? [], shield: (w?.shield ?? 0) > 0 };
    }
    case 'testudo': {
      const t = abilityOf(def, 'testudo');
      return { k: 'testudo', shot: straightShot(content, def.age, t?.stops ?? null), closeMs: Math.min(600, Math.max(200, t?.closeMs ?? 400)), openMs: Math.min(500, Math.max(150, t?.openMs ?? 300)) };
    }
    default:
      return null;
  }
}

/**
 * The signature show of a troop, or null when its content carries neither a signature with a beat nor a formation
 * role (every live card). `p` is the plan so far (its layout and members).
 */
export function signatureShow(content: CompiledContent, def: UnitDef, p: Pick<TroopPlan, 'layout' | 'members' | 'sizeLu' | 'air'>): SigShow | null {
  if (p.air) return null;
  const family = def.signature?.family ?? null;
  const beat = family ? familyBeat(content, def, family) : null;
  const formation = formationShow(content, def, p.members);
  if (!beat && !formation) return null;
  const parts: SigShow['parts'] = [...(beat && family ? [{ family }] : []), ...(formation ? [{ formation: formation.kind }] : [])];
  const cards = new Set<CardId>();
  if (formation && formation.partners > 0) cards.add(formation.partner);
  if (beat?.k === 'shatter' && beat.target) cards.add(beat.target);
  if (beat?.k === 'raider' && beat.shooter) cards.add(beat.shooter);
  if (beat?.k === 'warCry' && beat.ally) cards.add(beat.ally);
  cards.delete(def.id);
  const L = p.layout;
  // the span a beat needs beyond the usual framing, kept small so the troop stays big on a phone's stage: a run-up is
  // in view right of the card (F1: a keyword beat never draws over the card, and the running start is what Momentum
  // teaches), and a knockback or a raider's dummy adds only its own reach
  let minX = L.heroX;
  let maxX = L.dummyX;
  if (beat?.k === 'momentum') minX = runStart(p) - (formation?.kind === 'wedge' ? PARTNER_GAP_LU : 0) - p.sizeLu * 0.5;
  if (beat?.k === 'momentum') maxX = L.dummyX + beat.knockback;
  if (beat?.k === 'shove') maxX = L.dummyX + beat.knockback;
  if (beat?.k === 'raider') maxX = raidSpots(p).meet;
  if (beat?.k === 'testudo') maxX = L.dummyX + SHELL_CLEAR_LU;
  if (beat?.k === 'cover') minX = L.heroX - COVER_BEHIND_LU - 16;
  if (beat?.k === 'warCry') minX = L.heroX - p.sizeLu * 0.6 - 28;
  if (formation) minX = Math.min(minX, L.heroX - PARTNER_GAP_LU * Math.max(1, formation.partners) - p.sizeLu * 0.6);
  return { family: beat ? family : null, beat, formation, parts, cards: [...cards], extent: { minX: Math.round(minX), maxX: Math.round(maxX) } };
}

// ---------------------------------------------------------------------------------------------
// The beats

/** How far behind its shield the friendly dummy stands (inside the 60 lu a lone shield covers). */
const COVER_BEHIND_LU = 22;
/** Where the dummy waits while a shell closes, right of its spot (lu). */
const SHELL_CLEAR_LU = 34;
/** A formation partner stands this far from the hero (inside the 48 lu link; close, so the stage stays tight). */
const PARTNER_GAP_LU = 20;
/** A charger's charge starts this far before its spot (its run-up builds before it). */
const CHARGE_SHOW_LU = 30;
/** The raider's scene: the shooter stands just right of the raider's spot, the raider stops just past it. */
const RAID_SHOOTER_DX = 10;
const RAID_PAST_LU = 18;
/** Reduce motion holds each pose this long, ms. */
const HOLD_MS = 1700;
/** A vanished actor is gone this long after its fade starts (the stage's 260 ms, and a frame). */
const VANISH_GAP_MS = 300;

const ev = (e: string, body: Record<string, unknown>): SigEvent => ({ e, ...body });

/** Where a charger starts its run-up on the stage, far enough back to build it, in view right of the card (lu). */
const RUN_LU = 76;
function runStart(p: Pick<TroopPlan, 'layout'>): number {
  return p.layout.heroX - Math.min(RUN_LU, p.layout.heroX - p.layout.spawnX);
}

/**
 * The raider's scene, compact: the shooter stands just right of the raider's spot, the raider stops just past it, and
 * the melee dummy waits at the raider's reach from there (its usual distance), so the stage widens by a few lu only.
 */
function raidSpots(p: Pick<TroopPlan, 'layout'>): { shooterX: number; stop: number; meet: number } {
  const L = p.layout;
  const shooterX = L.heroX + RAID_SHOOTER_DX;
  const stop = shooterX + RAID_PAST_LU;
  return { shooterX, stop, meet: stop + Math.abs(L.dummyX - L.heroX) };
}

/** The signature move of a plan: its family beat, then its formation (the caption follows with a `part` beat). */
export function signatureMove(p: TroopPlan, ctx: MoveContext): MoveScript {
  const s = p.sig;
  const beats: Beat[] = [];
  if (!s) return { move: 'signature', beats, ms: 400 };
  const reduce = ctx.reduce === true;
  let t = 0;
  const wedgeInCharge = s.beat?.k === 'momentum' && s.formation?.kind === 'wedge';
  if (s.beat) t = familyBeats(p, s.beat, beats, 0, reduce, wedgeInCharge ? s.formation : null);
  if (s.formation && !wedgeInCharge) {
    if (s.beat) beats.push({ at: t, k: 'part', index: 2 });
    t = formationBeats(p, s.formation, beats, t, reduce);
  }
  return { move: 'signature', beats, ms: t };
}

function familyBeats(p: TroopPlan, b: SigBeat, beats: Beat[], t0: number, reduce: boolean, wedge: SigFormationShow | null): number {
  switch (b.k) {
    case 'momentum':
      return momentum(p, b, beats, t0, reduce, wedge);
    case 'cover':
      return reduce ? t0 + HOLD_MS : cover(p, b, beats, t0);
    case 'hardened':
      return reduce ? t0 + HOLD_MS : hardened(p, beats, t0);
    case 'shatter':
      return reduce ? t0 + HOLD_MS : shatter(p, b, beats, t0);
    case 'shove':
      return reduce ? t0 + HOLD_MS : shove(p, b, beats, t0);
    case 'aimedShot':
      return aimed(p, beats, t0, reduce);
    case 'raider':
      return reduce ? t0 + HOLD_MS : raider(p, b, beats, t0);
    case 'warCry':
      return reduce ? t0 + HOLD_MS : warCry(p, b, beats, t0);
    case 'testudo':
      return testudo(p, b, beats, t0, reduce);
  }
}

function dist(p: TroopPlan): number {
  return Math.abs(p.layout.dummyX - p.layout.heroX);
}

/** The training dummy leaves (a fade) and another marches in from beyond the right edge to `x`; returns its arrival. */
function dummyBack(p: TroopPlan, beats: Beat[], at: number, x: number = p.layout.dummyX, speed = 62): number {
  beats.push({ at, k: 'spawn', id: DUMMY_ID, card: DUMMY_CARD_ID, side: 1, x: x + ENTER_LU, pop: false });
  beats.push({ at: at + 60, k: 'walk', id: DUMMY_ID, toX: x, speed });
  return at + 60 + flightMs(ENTER_LU, speed);
}

/**
 * Momentum: the hero comes again from the left, builds its run-up at its march pace, charges (the burst, the trail,
 * the pip, the charge pose; half again as fast) and lands the charge swing: double damage and a knockback. With a
 * second charger beside it the two form a Wedge while they charge.
 */
function momentum(p: TroopPlan, b: Extract<SigBeat, { k: 'momentum' }>, beats: Beat[], t0: number, reduce: boolean, wedge: SigFormationShow | null): number {
  const L = p.layout;
  const mate = PARTNER;
  if (reduce) {
    beats.push({ at: t0, k: 'events', evs: [ev('charged', { id: HERO_ID, on: true })] });
    let t = t0 + HOLD_MS;
    if (wedge) {
      beats.push({ at: t, k: 'part', index: 2 });
      beats.push({ at: t, k: 'spawn', id: mate, card: wedge.partner, side: 0, x: L.heroX - PARTNER_GAP_LU, y: 12, pop: false });
      beats.push({ at: t + 200, k: 'events', evs: [ev('charged', { id: mate, on: true }), ev('formed', { side: 0, kind: 'wedge', ids: [HERO_ID, mate] })] });
      t += 200 + HOLD_MS;
      beats.push({ at: t, k: 'events', evs: [ev('unformed', { side: 0, kind: 'wedge', ids: [HERO_ID, mate] }), ev('charged', { id: mate, on: false })] });
      beats.push({ at: t, k: 'vanish', id: mate });
    }
    beats.push({ at: t, k: 'events', evs: [ev('charged', { id: HERO_ID, on: false })] });
    return t + 300;
  }
  const a = p.attack;
  const start = runStart(p);
  const runTo = Math.max(start + 8, L.heroX - CHARGE_SHOW_LU);
  const pace = p.groundSpeed;
  const charge = Math.round((pace * (10000 + b.chargeSpeedBp)) / 10000);
  beats.push({ at: t0, k: 'vanish', id: HERO_ID });
  let t = t0 + 300;
  beats.push({ at: t, k: 'spawn', id: HERO_ID, card: p.card, side: 0, x: start, pop: true });
  if (wedge) beats.push({ at: t + 90, k: 'spawn', id: mate, card: wedge.partner, side: 0, x: start - PARTNER_GAP_LU, y: 12, pop: true });
  t += 180;
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: runTo, speed: pace });
  if (wedge) beats.push({ at: t, k: 'walk', id: mate, toX: runTo - PARTNER_GAP_LU, speed: pace });
  t += flightMs(runTo - start, pace);
  // the run-up is full: the charge (and, two chargers linked, the Wedge)
  beats.push({
    at: t,
    k: 'events',
    evs: [ev('charged', { id: HERO_ID, on: true }), ...(wedge ? [ev('charged', { id: mate, on: true }), ev('formed', { side: 0, kind: 'wedge', ids: [HERO_ID, mate] })] : [])],
  });
  if (wedge) beats.push({ at: t, k: 'part', index: 2 });
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: L.heroX, speed: charge });
  if (wedge) beats.push({ at: t, k: 'walk', id: mate, toX: L.heroX - PARTNER_GAP_LU, speed: charge });
  t += flightMs(L.heroX - runTo, charge);
  if (!a) {
    beats.push({ at: t, k: 'events', evs: [ev('charged', { id: HERO_ID, on: false })] });
    return t + 600;
  }
  const r = attackBeats({ ...a, heavy: true }, HERO_ID, DUMMY_ID, p.card, dist(p), t, { charge: true });
  beats.push(...r.beats);
  const dx = L.dummyX;
  beats.push({
    at: r.impact,
    k: 'events',
    evs: [
      ev('knockback', { id: DUMMY_ID, fromX: dx * 1000, toX: (dx + b.knockback) * 1000 }),
      ev('charged', { id: HERO_ID, on: false }),
      ...(wedge ? [ev('charged', { id: mate, on: false }), ev('unformed', { side: 0, kind: 'wedge', ids: [HERO_ID, mate] })] : []),
    ],
  });
  if (wedge) beats.push({ at: r.impact + 700, k: 'vanish', id: mate });
  const back = r.impact + 650;
  beats.push({ at: back, k: 'walk', id: DUMMY_ID, toX: dx, speed: 45 });
  return Math.max(r.end, back + flightMs(b.knockback, 45)) + 250;
}

/**
 * Cover: the training dummy steps off and a friendly one stands behind the shield; three straight shots glance off
 * the shield, and the faint arc shows the dummy it covers (the coverage rule, A18.17.4).
 */
function cover(p: TroopPlan, b: Extract<SigBeat, { k: 'cover' }>, beats: Beat[], t0: number): number {
  const L = p.layout;
  const shot = b.shot;
  if (!shot) return t0 + HOLD_MS;
  const behind = Math.min(COVER_BEHIND_LU, Math.max(20, b.behindLu - 20));
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  beats.push({ at: t0, k: 'spawn', id: SIG_ALLY, card: DUMMY_CARD_ID, side: 0, x: L.heroX - behind, y: -10, pop: false });
  const travel = flightMs(ENTER_LU + Math.abs(L.heroX) + 40, shot.speed);
  let last = t0;
  for (let i = 0; i < 3; i++) {
    const at = t0 + 420 + i * 380;
    beats.push({ at, k: 'shot', from: SHOOTER_ID, target: HERO_ID, index: 0, visualId: shot.visualId, travelMs: travel, arc: false });
    // the shield takes it; from the second shot on it also says whom it covers (the arc over the friendly dummy)
    beats.push({ at: at + travel, k: 'hit', target: HERO_ID, source: SHOOTER_ID, card: shot.card, dmgType: shot.dmgType, heavy: false, by: 'unit', glance: { by: HERO_ID, kind: 'cover', ...(i > 0 ? { covered: SIG_ALLY } : {}) } });
    last = at + travel;
  }
  const end = last + 650;
  beats.push({ at: end, k: 'vanish', id: SIG_ALLY });
  return dummyBack(p, beats, end) + 250;
}

/** Hardened: three small hits clink off (no flinch, the dull tink), then it answers with a blow of its own. */
function hardened(p: TroopPlan, beats: Beat[], t0: number): number {
  let t = t0;
  for (let i = 0; i < 3; i++) {
    const f = foeBeats(p, HERO_ID, false, t);
    beats.push(...f.beats);
    t = f.impact + 420;
  }
  const a = p.attack;
  if (!a) return t + 300;
  const r = attackBeats(a, HERO_ID, DUMMY_ID, p.card, dist(p), t);
  beats.push(...r.beats);
  return r.end + 250;
}

/** Shatter: a shield troop of the age marches in and holds its shield up; one blow shatters it. */
function shatter(p: TroopPlan, b: Extract<SigBeat, { k: 'shatter' }>, beats: Beat[], t0: number): number {
  const L = p.layout;
  const a = p.attack;
  if (!a) return t0 + HOLD_MS;
  let t = t0;
  let victim = DUMMY_ID;
  if (b.target) {
    victim = SIG_FOE;
    beats.push({ at: t, k: 'vanish', id: DUMMY_ID });
    beats.push({ at: t, k: 'spawn', id: SIG_FOE, card: b.target, side: 1, x: L.dummyX + ENTER_LU, pop: false });
    beats.push({ at: t + 60, k: 'walk', id: SIG_FOE, toX: L.dummyX, speed: 70 });
    t += 60 + flightMs(ENTER_LU, 70) + 350;
  } else {
    beats.push({ at: t, k: 'shield', id: DUMMY_ID, bp: 10000 });
    t += 450;
  }
  const r = attackBeats({ ...a, heavy: true }, HERO_ID, victim, p.card, dist(p), t);
  beats.push(...r.beats);
  if (!b.target) {
    beats.push({ at: r.impact, k: 'shield', id: DUMMY_ID, bp: 0 });
    return r.end + 300;
  }
  const end = r.end + 350;
  beats.push({ at: end, k: 'vanish', id: SIG_FOE });
  return dummyBack(p, beats, end) + 250;
}

/** The flinch of the blow before the stagger is over before the dummy winds up its own swing, ms. */
const STAGGER_CLEAR_MS = 220;
/** The dummy's swing starts at least this long before the stagger lands, or the beat leaves it out, ms. */
const STAGGER_MIN_LEAD_MS = 120;
/** The hold after a stagger that pushes nobody, ms. */
const STAGGER_HOLD_MS = 950;

/**
 * Stagger (the `shove` family, A18.17.3, F1): swings at its real rhythm while the dummy winds up a swing of its own;
 * the third blow (its `every`) lands inside that windup, the dummy reels, its swing is cut short and its blow never
 * comes. The blow's `knockback` event follows its hit in one batch, as the sim's does, so the battle's mapper reads the
 * pair as a stagger (F1-VIEW's `unitStagger`); it carries the content's push (0 in drop 1: the dummy stays where it
 * stands) and `spoiled` (F1-SIM). A push the content gives slides the dummy, which walks back.
 */
function shove(p: TroopPlan, b: Extract<SigBeat, { k: 'shove' }>, beats: Beat[], t0: number): number {
  const a = p.attack;
  if (!a) return t0 + HOLD_MS;
  const swings = Array.from({ length: b.every }, (_, i) => {
    const last = i === b.every - 1;
    return attackBeats(last ? { ...a, heavy: true } : a, HERO_ID, DUMMY_ID, p.card, dist(p), t0 + i * a.intervalMs, last ? { shove: true } : {});
  });
  const impact = swings[swings.length - 1]!.impact;
  const before = swings.length > 1 ? swings[swings.length - 2]!.impact : t0;
  // the dummy's own swing, started so the stagger lands a little past halfway into its windup
  const foe = p.foe.by === 'dummy' && p.foe.attack.windupMs > 0 ? p.foe.attack : null;
  const lead = foe ? Math.min(Math.round(foe.windupMs * 0.55), impact - before - STAGGER_CLEAR_MS) : 0;
  const spoiled = foe !== null && lead >= STAGGER_MIN_LEAD_MS;
  const dx = p.layout.dummyX;
  const knock = ev('knockback', { id: DUMMY_ID, fromX: dx * 1000, toX: (dx + b.knockback) * 1000, ...(spoiled ? { spoiled: true } : {}) });
  for (const x of swings[swings.length - 1]!.beats) if (x.k === 'hit') x.then = [knock];
  for (const s of swings) beats.push(...s.beats);
  if (foe && spoiled) beats.push({ at: impact - lead, k: 'attack', id: DUMMY_ID, target: HERO_ID, windupMs: foe.windupMs, index: foe.index });
  if (b.knockback <= 0) return impact + STAGGER_HOLD_MS;
  const back = impact + 650;
  beats.push({ at: back, k: 'walk', id: DUMMY_ID, toX: dx, speed: 45 });
  return back + flightMs(b.knockback, 45) + 300;
}

/** Aimed Shot: the long aim (the sight line, the reticle, the aim tone), then the shot. Reduce motion: the aim alone. */
function aimed(p: TroopPlan, beats: Beat[], t0: number, reduce: boolean): number {
  const a: AttackShow | null = p.attack;
  if (!a) return t0 + HOLD_MS;
  if (reduce) {
    const ms = Math.max(1400, a.windupMs);
    beats.push({ at: t0, k: 'aim', id: HERO_ID, target: DUMMY_ID, ms });
    return t0 + ms + 400;
  }
  const r = attackBeats(a, HERO_ID, DUMMY_ID, p.card, dist(p), t0 + 150);
  beats.push(...r.beats);
  return r.end + 300;
}

/**
 * Raider: a shooter stands where the dummy stood and the dummy waits further on; the raider comes from the left, runs
 * past the shooter (it never stops for one: the duck-and-weave and the trail) and is stopped by the melee dummy.
 */
function raider(p: TroopPlan, b: Extract<SigBeat, { k: 'raider' }>, beats: Beat[], t0: number): number {
  const L = p.layout;
  const a = p.attack;
  const { shooterX, stop, meet } = raidSpots(p);
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  beats.push({ at: t0, k: 'vanish', id: HERO_ID });
  if (b.shooter) {
    beats.push({ at: t0 + 80, k: 'spawn', id: SIG_FOE, card: b.shooter, side: 1, x: shooterX + ENTER_LU, y: -10, pop: false });
    beats.push({ at: t0 + 140, k: 'walk', id: SIG_FOE, toX: shooterX, speed: 75 });
  }
  // (the new dummy comes once the old one's fade has ended: a dummy still on stage is never replaced)
  const ready = Math.max(dummyBack(p, beats, t0 + VANISH_GAP_MS, meet, 75), t0 + 140 + flightMs(ENTER_LU, 75));
  const start = L.spawnX;
  const pace = Math.max(60, p.groundSpeed);
  let t = ready - 520;
  beats.push({ at: t, k: 'spawn', id: HERO_ID, card: p.card, side: 0, x: start, pop: true });
  t += 160;
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: stop, speed: pace });
  if (b.shooter) beats.push({ at: t + flightMs(shooterX - start, pace), k: 'events', evs: [ev('raidPast', { id: HERO_ID, pastId: SIG_FOE })] });
  t += flightMs(stop - start, pace) + 120;
  if (a) {
    const r = attackBeats(a, HERO_ID, DUMMY_ID, p.card, dist(p), t);
    beats.push(...r.beats);
    t = r.end;
  }
  // the scene clears: the shooter leaves, the raider steps back to its spot and the dummy to its own
  beats.push({ at: t + 150, k: 'vanish', id: SIG_FOE });
  beats.push({ at: t + 150, k: 'walk', id: DUMMY_ID, toX: L.dummyX, speed: 70 });
  beats.push({ at: t + 150, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  return t + 150 + Math.max(flightMs(meet - L.dummyX, 70), flightMs(stop - L.heroX, pace)) + 250;
}

/** War Cry: two allies take their places; the horn (tune, fanfare) sounds with its ring, and they flash with the boons. */
function warCry(p: TroopPlan, b: Extract<SigBeat, { k: 'warCry' }>, beats: Beat[], t0: number): number {
  const L = p.layout;
  const ids = b.ally ? [SIG_ALLY, SIG_ALLY + 1] : [];
  const spots = [
    { x: L.heroX + Math.round(p.sizeLu * 0.55) + 8, y: 14 },
    { x: L.heroX - Math.round(p.sizeLu * 0.6) - 12, y: -12 },
  ];
  let t = t0 + 150;
  if (b.ally) {
    ids.forEach((id, i) => {
      const s = spots[i]!;
      beats.push({ at: t0 + i * 120, k: 'spawn', id, card: b.ally!, side: 0, x: s.x - 70, y: s.y, pop: true });
      beats.push({ at: t0 + i * 120 + 160, k: 'walk', id, toX: s.x, speed: 90 });
    });
    t = t0 + 120 + 160 + flightMs(70, 90) + 250;
  }
  const all = [HERO_ID, ...ids];
  const boons: SigEvent[] = [];
  for (const id of all) for (const s of b.statuses) boons.push(ev('statusApplied', { id, kind: s.kind, ms: Math.min(2400, s.durationMs), frozen: false }));
  if (b.shield) for (const id of all) boons.push(ev('statusApplied', { id, kind: 'shield', ms: 1600, frozen: false }));
  beats.push({ at: t, k: 'events', evs: [ev('abilityUsed', { id: HERO_ID, ability: 'periodicShieldAura' }), ...boons] });
  if (b.shield) {
    for (const id of all) beats.push({ at: t + 60, k: 'shield', id, bp: 10000 }, { at: t + 1700, k: 'shield', id, bp: 0 });
  }
  t += 1900;
  ids.forEach((id, i) => beats.push({ at: t + i * 90, k: 'vanish', id }));
  return t + 500;
}

/**
 * The testudo (A18.17.6): the dummy waits out of reach; shots come in, the Legion locks its shields (the ripple), the
 * shots glance off the shell (some stick), then the dummy walks up and the shell opens at contact and the legionaries
 * strike. Reduce motion: the closed shell, held, then open.
 */
function testudo(p: TroopPlan, b: Extract<SigBeat, { k: 'testudo' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const ids = memberIds(p);
  const phase = (ph: string): SigEvent[] => ids.map((id) => ev('testudo', { id, phase: ph }));
  if (reduce) {
    beats.push({ at: t0, k: 'events', evs: phase('closing') });
    beats.push({ at: t0 + b.closeMs, k: 'events', evs: [...phase('closed'), ev('formed', { side: 0, kind: 'testudo', ids })] });
    const t = t0 + b.closeMs + HOLD_MS;
    beats.push({ at: t, k: 'events', evs: phase('opening') });
    beats.push({ at: t + b.openMs, k: 'events', evs: [...phase('open'), ev('unformed', { side: 0, kind: 'testudo', ids })] });
    return t + b.openMs + 300;
  }
  const L = p.layout;
  const clear = L.dummyX + SHELL_CLEAR_LU;
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  dummyBack(p, beats, t0 + VANISH_GAP_MS, clear, 80);
  // a shot is aimed at it: the shell closes (the lock ripples from the front)
  const close = t0 + 250;
  beats.push({ at: close, k: 'events', evs: phase('closing') });
  beats.push({ at: close + b.closeMs, k: 'events', evs: [...phase('closed'), ev('formed', { side: 0, kind: 'testudo', ids })] });
  let last = close + b.closeMs;
  const shot = b.shot;
  if (shot) {
    const travel = flightMs(ENTER_LU + Math.abs(L.heroX) + 40, shot.speed);
    for (let i = 0; i < 4; i++) {
      const at = Math.max(close + 120, close + b.closeMs + 60 - travel) + i * 260;
      const target = ids[i % ids.length] ?? HERO_ID;
      beats.push({ at, k: 'shot', from: SHOOTER_ID, target, index: 0, visualId: shot.visualId, travelMs: travel, arc: false });
      beats.push({ at: at + travel, k: 'hit', target, source: SHOOTER_ID, card: shot.card, dmgType: shot.dmgType, heavy: false, by: 'unit', glance: { by: target, kind: 'testudo' } });
      last = Math.max(last, at + travel);
    }
  }
  // the dummy walks up; within reach the shell opens, and the legionaries strike
  const walk = last + 600;
  beats.push({ at: walk, k: 'walk', id: DUMMY_ID, toX: L.dummyX, speed: 62 });
  const open = walk + flightMs(Math.round(SHELL_CLEAR_LU * 0.6), 62);
  beats.push({ at: open, k: 'events', evs: phase('opening') });
  beats.push({ at: open + b.openMs, k: 'events', evs: [...phase('open'), ev('unformed', { side: 0, kind: 'testudo', ids })] });
  let end = open + b.openMs + flightMs(46, 62);
  const a = p.attack;
  if (a) {
    ids.forEach((id, i) => {
      const r = attackBeats(a, id, DUMMY_ID, p.card, dist(p) - (p.layout.members[i]?.dx ?? 0), open + b.openMs + 260 + i * 110);
      beats.push(...r.beats);
      end = Math.max(end, r.end);
    });
  }
  return end + 200;
}

/**
 * A formation: its partners take their places beside, in front of or behind the hero; linked, they lock into the
 * formation's pose (the clack, the band under them and the glyph over the front), hold, and step away.
 */
function formationBeats(p: TroopPlan, f: SigFormationShow, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const partners = Array.from({ length: f.partners }, (_, i) => PARTNER + i);
  const spot = (i: number): { x: number; y: number } =>
    f.place === 'front' ? { x: L.heroX + PARTNER_GAP_LU, y: 12 } : f.place === 'behind' ? { x: L.heroX - PARTNER_GAP_LU, y: -10 } : { x: L.heroX - PARTNER_GAP_LU * (i + 1), y: i % 2 === 0 ? 12 : -10 };
  // the members front first: the hero leads unless a shield stands before its spear
  const squad = memberIds(p);
  const ids = f.place === 'front' ? [...partners, ...squad] : [...squad, ...partners];
  let t = t0;
  if (reduce) {
    partners.forEach((id, i) => beats.push({ at: t0, k: 'spawn', id, card: f.partner, side: 0, x: spot(i).x, y: spot(i).y, pop: false }));
    t = t0 + (partners.length > 0 ? 300 : 0);
  } else if (partners.length > 0) {
    partners.forEach((id, i) => {
      const s = spot(i);
      beats.push({ at: t0 + i * 110, k: 'spawn', id, card: f.partner, side: 0, x: s.x - 64, y: s.y, pop: true });
      beats.push({ at: t0 + i * 110 + 160, k: 'walk', id, toX: s.x, speed: 85 });
    });
    t = t0 + (partners.length - 1) * 110 + 160 + flightMs(64, 85) + 180;
  } else {
    // a squad that is a formation by itself (a pack of beasts) closes up where it stands
    squad.forEach((id, i) => {
      const at = memberSpot(p, i);
      beats.push({ at: t0, k: 'walk', id, toX: at.x, speed: 60 });
    });
    t = t0 + 250;
  }
  beats.push({ at: t, k: 'events', evs: [ev('formed', { side: 0, kind: f.kind, ids })] });
  t += reduce ? HOLD_MS : 1700;
  beats.push({ at: t, k: 'events', evs: [ev('unformed', { side: 0, kind: f.kind, ids })] });
  partners.forEach((id, i) => beats.push({ at: t + 150 + i * 90, k: 'vanish', id }));
  return t + 150 + partners.length * 90 + 350;
}
