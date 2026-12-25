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
 * | Fuse (drop 3) | a charge sticks to the age's tank, its fuse burns down and it blows; then a stunned thrower's charge fizzles |
 * | Dive (drop 3) | a held clump under the shadow (or the dotted strip of a strafe), the plane dives to it, the bomb (the strafe) |
 * | Hardlight Cover (drop 3) | the Cover beat, then the EMP ring: the wall flickers off, shots pass, and it comes back on |
 * | A Heal variant (drop 3) | two hurt allies; the healer passes the one its tags skip and mends the one they fit |
 * | Primed (drop 3) | the glint, a lone bait walks in and the cycle is spent on it; the wave behind it walks in safe |
 *
 * Every beat emits the same `SimEvent` shapes a battle does (`charged`, `glanced`, `formed`, `testudo`, ...), so the
 * stage runs them through the battle's event mapper and the signature overlay: VIEW's effects, sounds and poses, and
 * ART's clips with their fallbacks. Drop 3's events (`fuse`, `dive`, `hardlight`, `primed`) reach the mapper the same way and
 * show nothing until VIEW-3's cases land; a `…Tick` field of a scripted event is an offset in ms from its beat, which
 * the stage turns into its own tick. With Reduce motion a beat shows the pose and the chip only (the stance, the charge
 * pip, the aim, the formation's band and glyph, the closed shell), with no runs, shots or knockbacks.
 *
 * Pure and deterministic over the compiled content (presentation only; nothing reaches the sim). Only content whose
 * cards carry a `signature` or a formation role (drop-1 content until the switch-on, A18.17.13) gets a beat.
 *
 * This module and `script.ts` import each other; neither uses the other's bindings at module evaluation.
 */
import type { AbilityDef, CardId, CompiledContent, DiveShape, DmgType, FormationKind, FormationRole, SignatureFamily, StatusApply, UnitDef, VisualId } from '@/contracts';
import { attackBeats, attackShow, ENTER_LU, flightMs, foeBeats, memberIds, memberSpot, type AttackShow, type Beat, type MoveContext, type MoveScript, type SigEvent, type TroopPlan } from './script';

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
export const BEAT_FAMILIES: readonly SignatureFamily[] = [
  'momentum',
  'cover',
  'hardened',
  'shatter',
  'shove',
  'aimedShot',
  'raider',
  'warCry',
  'testudo',
  // drop 2 (A18.17.17)
  'burn',
  'focus',
  'backstep',
  'tunnel',
  'overrun',
  'rampage',
  'spotting',
  'firingLine',
  // drop 3 (A18.17.18)
  'fuse',
  'dive',
];

/**
 * The families a flyer's beat can stage (drop 3): the dive, and a drone's Heal variant. Every other flyer has none
 * (the UI's `signatureParts` reads the same list).
 */
export const AIR_BEAT_FAMILIES: readonly SignatureFamily[] = ['dive', 'heal'];

/** The cycles a primed card's own beat spends on a bait (drop 3), when its family has no beat of its own. */
export const PRIMED_ABILITIES: readonly AbilityDef['kind'][] = ['emp', 'timeStop', 'dive'];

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
  | { k: 'cover'; shot: SigShot | null; behindLu: number; hardlight: SigHardlight | null }
  | { k: 'hardened' }
  | { k: 'shatter'; target: CardId | null }
  | { k: 'shove'; every: number; knockback: number }
  | { k: 'aimedShot' }
  | { k: 'raider'; shooter: CardId | null }
  | { k: 'warCry'; ally: CardId | null; statuses: readonly StatusApply[]; shield: boolean }
  | { k: 'testudo'; shot: SigShot | null; closeMs: number; openMs: number }
  // drop 2 (A18.17.17)
  | { k: 'burn'; ms: number }
  | { k: 'focus'; steps: number }
  | { k: 'backstep'; hopLu: number; hopMs: number }
  | { k: 'tunnel'; digMs: number; telegraphMs: number; surfaceLu: number }
  | { k: 'overrun'; foe: CardId | null }
  | { k: 'rampage'; foe: CardId | null; stacks: number }
  | { k: 'spotting'; gun: SigTroop | null }
  | { k: 'firingLine' }
  // drop 3 (A18.17.18)
  | { k: 'fuse'; delayMs: number; tank: SigTroop | null }
  | { k: 'dive'; shape: DiveShape; halfLu: number; telegraphMs: number; dmgType: DmgType; primed: boolean }
  | { k: 'healVariant'; variant: string; fits: CardId | null; other: CardId | null; pulseMs: number }
  | { k: 'primed'; ability: 'emp' | 'timeStop' | 'dive'; status: StatusApply | null };

/** A hardlight wall's EMP scene (drop 3): the age's EMP troop with the switch, and how long the wall stays off (shown). */
export interface SigHardlight {
  emp: CardId;
  offMs: number;
}

/** Another troop a beat brings on (drop 2: the gun that fires on a Spotting mark, the charger a Square meets). */
export interface SigTroop {
  card: CardId;
  sizeLu: number;
  /** Its march pace, and its charge pace for a charger (lu/s). */
  pace: number;
  /** Its melee reach on the stage (lu). */
  reach: number;
  attack: AttackShow | null;
}

/** A formation the beat locks into (after the family beat; the Wedge plays inside the Momentum beat). */
export interface SigFormationShow {
  kind: FormationKind;
  /** The partners' card and how many join the hero. */
  partner: CardId;
  partners: number;
  /** Where they stand: a second of the card beside it, a shield in front of a spear, a spear behind a shield. */
  place: 'beside' | 'front' | 'behind';
  /** The Square's charger (drop 2): the age's charger that runs at the line and finds it braced, or null. */
  charger?: SigTroop | null;
}

export interface SigShow {
  family: SignatureFamily | null;
  beat: SigBeat | null;
  formation: SigFormationShow | null;
  /** The caption's parts, in order: the family (when it has a beat), then the formation. */
  parts: readonly ({ family: SignatureFamily; variant?: string } | { formation: FormationKind })[];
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

/** The age's first small infantry troop without Brace (an Overrun or Rampage beat's small foe), not the hero. */
function smallFoe(content: CompiledContent, age: string, not: CardId): CardId | null {
  const u = ageTroops(content, age).find((x) => x.id !== not && x.size === 'small' && x.role === 'infantry' && !x.squad && abilityOf(x, 'brace') === undefined && x.attacks[0] !== undefined && x.attacks[0].projectile === undefined);
  return u?.id ?? null;
}

/** Another troop as a beat shows it: its body, its pace (at the charge for a charger) and its first attack. */
function sigTroop(content: CompiledContent, u: UnitDef, charging: boolean): SigTroop {
  const march = Math.max(30, Math.round((u.speed * (content.economy.marchSpeedBp ?? 10000)) / 10000));
  const run = charging ? Math.round((march * (10000 + (abilityOf(u, 'firstHitBonus')?.chargeSpeedBp ?? 5000))) / 10000) : march;
  const a0 = u.attacks[0];
  return { card: u.id, sizeLu: content.economy.sizes[u.size] ?? 24, pace: run, reach: a0 && !a0.projectile ? Math.min(30, Math.max(10, a0.range)) : 16, attack: a0 ? attackShow(a0, 0) : null };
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
  // a formation its family beat already shows comes next to nothing (the Firing Line's family is the Firing Line)
  const kind = ROLE_FORMATIONS[role].find((k) => on.has(k) && k !== def.signature?.family);
  if (!kind) return null;
  const links = content.economy.formation?.links;
  // drop 2: the line role's Firing Line (two of the card side by side), and its Square against the age's charger
  if (kind === 'firingLine') return { kind, partner: def.id, partners: Math.max(1, (links?.firingLine?.min ?? 2) - members), place: 'beside' };
  if (kind === 'square') {
    const charger = ageTroops(content, def.age).find((u) => u.formation === 'charger' && !u.squad);
    return { kind, partner: def.id, partners: Math.max(1, (links?.square?.min ?? 2) - members), place: 'beside', charger: charger ? sigTroop(content, charger, true) : null };
  }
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
      return { k: 'cover', shot: straightShot(content, def.age, c?.stops ?? null), behindLu: c?.behindLu ?? 60, hardlight: c?.hardlight ? hardlightShow(content, def) : null };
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
    case 'burn': {
      const s = a0?.onHit?.find((x) => x.kind === 'burn');
      return a0 ? { k: 'burn', ms: Math.min(3000, Math.max(1500, s?.durationMs ?? 3000)) } : null;
    }
    case 'focus':
      // three hits in a row: a plain one, then two that bite hotter (the steps the view shows from the second on)
      return a0?.focus ? { k: 'focus', steps: 3 } : null;
    case 'backstep': {
      const b = abilityOf(def, 'backstep');
      return { k: 'backstep', hopLu: Math.min(80, Math.max(30, b?.hopLu ?? 60)), hopMs: Math.min(500, Math.max(200, b?.hopMs ?? 300)) };
    }
    case 'tunnel': {
      const tn = abilityOf(def, 'tunnel');
      return {
        k: 'tunnel',
        digMs: Math.min(1200, Math.max(600, tn?.digMs ?? 1000)),
        telegraphMs: Math.min(1600, Math.max(900, tn?.telegraphMs ?? 1500)),
        surfaceLu: Math.min(60, Math.max(20, tn?.surfaceLu ?? 40)),
      };
    }
    case 'overrun':
      return { k: 'overrun', foe: smallFoe(content, def.age, def.id) };
    case 'rampage': {
      const r = abilityOf(def, 'rampage');
      return { k: 'rampage', foe: smallFoe(content, def.age, def.id), stacks: Math.min(2, Math.max(1, r?.maxStacks ?? 2)) };
    }
    case 'spotting': {
      // the age's long gun (Long range, else siege range: the families a mark lets fire further, A18.17.17)
      const guns = ageTroops(content, def.age).filter((u) => u.id !== def.id && !u.squad && u.attacks[0]?.projectile !== undefined && !('instant' in u.attacks[0].projectile));
      const gun = guns.find((u) => u.signature?.family === 'longRange') ?? guns.find((u) => u.signature?.family === 'siegeRange') ?? guns.find((u) => u.attacks[0]?.minRange !== undefined);
      return { k: 'spotting', gun: gun ? sigTroop(content, gun, false) : null };
    }
    case 'firingLine':
      return a0 ? { k: 'firingLine' } : null;
    case 'fuse': {
      const f = a0?.fuse;
      if (!a0 || !f) return null;
      // the charge sticks best to the age's tank (an armored or mech ground troop), else to the dummy
      const tank = ageTroops(content, def.age).find((u) => u.id !== def.id && !u.squad && !u.tags.includes('air') && u.tags.includes('armored') && u.tags.includes('mech') && u.size !== 'huge');
      return { k: 'fuse', delayMs: Math.min(2500, Math.max(1500, f.delayMs)), tank: tank ? sigTroop(content, tank, false) : null };
    }
    case 'dive': {
      const d = abilityOf(def, 'dive');
      if (!d) return null;
      return { k: 'dive', shape: d.shape, halfLu: Math.min(34, Math.max(22, d.halfLu)), telegraphMs: Math.min(2200, Math.max(1200, d.telegraphMs)), dmgType: d.dmgType, primed: def.signature?.primed === true };
    }
    default:
      return null;
  }
}

/**
 * A drop-3 beat a card gets beside its family's (A18.17.18): a Heal variant's tag scene, or a primed card's bait,
 * when its family has no beat of its own. The UI's `signatureParts` applies the same two rules.
 */
function variantBeat(content: CompiledContent, def: UnitDef, family: SignatureFamily): SigBeat | null {
  const sig = def.signature;
  if (family === 'heal' && sig?.variant) {
    const h = abilityOf(def, 'heal');
    const tags = h?.tags ?? [];
    const allies = ageTroops(content, def.age).filter((u) => u.id !== def.id && !u.squad && !u.tags.includes('air') && u.attacks[0] !== undefined);
    const fits = tags.length > 0 ? allies.find((u) => u.tags.some((t) => tags.includes(t))) : allies[0];
    const other = tags.length > 0 ? allies.find((u) => !u.tags.some((t) => tags.includes(t))) : undefined;
    return { k: 'healVariant', variant: sig.variant, fits: fits?.id ?? null, other: other?.id ?? null, pulseMs: Math.min(900, Math.max(500, h?.pulseMs ?? 700)) };
  }
  if (sig?.primed) {
    const a = def.abilities.find((x) => PRIMED_ABILITIES.includes(x.kind));
    if (a?.kind === 'emp' || a?.kind === 'timeStop' || a?.kind === 'dive') {
      const status = a.kind === 'timeStop' ? (a.statuses?.[0] ?? null) : null;
      return { k: 'primed', ability: a.kind, status };
    }
  }
  return null;
}

/**
 * A hardlight wall's EMP scene: the age's EMP troop whose pulse switches hardlight off (drop 3), or null (the plain
 * Cover beat). The wall's time off is shown shorter than the sim's (3 s), like the stage's ranges.
 */
function hardlightShow(content: CompiledContent, def: UnitDef): SigHardlight | null {
  const emp = ageTroops(content, def.age).find((u) => u.id !== def.id && !u.squad && !u.tags.includes('air') && (abilityOf(u, 'emp')?.hardlightOffMs ?? 0) > 0);
  if (!emp) return null;
  const off = abilityOf(emp, 'emp')?.hardlightOffMs ?? 3000;
  return { emp: emp.id, offMs: Math.min(2000, Math.max(1500, Math.round(off * 0.6))) };
}

/**
 * The signature show of a troop, or null when its content carries neither a signature with a beat nor a formation
 * role (every live card). `p` is the plan so far (its layout and members).
 */
export function signatureShow(content: CompiledContent, def: UnitDef, p: Pick<TroopPlan, 'layout' | 'members' | 'sizeLu' | 'air'>): SigShow | null {
  const family = def.signature?.family ?? null;
  // a flyer stages only a dive or a drone's Heal variant (drop 3), and never a formation
  if (p.air && !(family && AIR_BEAT_FAMILIES.includes(family))) return null;
  const beat = family ? (BEAT_FAMILIES.includes(family) ? familyBeat(content, def, family) : variantBeat(content, def, family)) : null;
  const formation = p.air ? null : formationShow(content, def, p.members);
  if (!beat && !formation) return null;
  const variant = beat?.k === 'healVariant' ? beat.variant : undefined;
  const parts: SigShow['parts'] = [...(beat && family ? [variant ? { family, variant } : { family }] : []), ...(formation ? [{ formation: formation.kind }] : [])];
  const cards = new Set<CardId>();
  if (formation && formation.partners > 0) cards.add(formation.partner);
  if (beat?.k === 'shatter' && beat.target) cards.add(beat.target);
  if (beat?.k === 'raider' && beat.shooter) cards.add(beat.shooter);
  if (beat?.k === 'warCry' && beat.ally) cards.add(beat.ally);
  if ((beat?.k === 'overrun' || beat?.k === 'rampage') && beat.foe) cards.add(beat.foe);
  if (beat?.k === 'spotting' && beat.gun) cards.add(beat.gun.card);
  if (formation?.charger) cards.add(formation.charger.card);
  if (beat?.k === 'fuse' && beat.tank) cards.add(beat.tank.card);
  if (beat?.k === 'cover' && beat.hardlight?.emp) cards.add(beat.hardlight.emp);
  if (beat?.k === 'healVariant') for (const c of [beat.fits, beat.other]) if (c) cards.add(c);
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
  // drop 2: a hop back, a tunneler's or a giant's start further left, the gun behind the spotter, a line's second
  const back = Math.min(0, ...p.layout.members.map((m) => m.dx));
  if (beat?.k === 'backstep') minX = L.heroX + back - backstepHop(beat) - p.sizeLu * 0.5;
  if (beat?.k === 'tunnel') minX = L.heroX - TUNNEL_RUN_LU - p.sizeLu * 0.5;
  if (beat?.k === 'overrun') minX = L.heroX - OVERRUN_RUN_LU - p.sizeLu * 0.5;
  if (beat?.k === 'spotting' && beat.gun) minX = gunX(p) - beat.gun.sizeLu * 0.6;
  if (beat?.k === 'firingLine') minX = L.heroX - PARTNER_GAP_LU - p.sizeLu * 0.6;
  // drop 3: a tank stands a little further right, a clump spreads about the dummy's spot, the bait's wave behind it
  if (beat?.k === 'fuse' && beat.tank) maxX = L.dummyX + tankSpan(beat.tank);
  if (beat?.k === 'dive') maxX = L.dummyX + (beat.shape === 'strafe' ? beat.halfLu + STRAFE_PAST_LU : CLUMP_DX);
  if (beat?.k === 'primed') maxX = L.dummyX + WAVE_DX[1];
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
/** Reduce motion: how long a fizzled charge stays on screen before the beat moves on (the dud's own fade is short). */
const REDUCE_DUD_HOLD_MS = 1100;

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
  // a Firing Line that a Square follows stays formed for it: the threat turns the line into the Square (drop 2)
  const lineToSquare = s.beat?.k === 'firingLine' && s.formation?.kind === 'square';
  if (s.beat) t = familyBeats(p, s.beat, beats, 0, reduce, wedgeInCharge ? s.formation : null, lineToSquare);
  if (s.formation?.kind === 'square') {
    t = square(p, s.formation, beats, t, reduce, { line: lineToSquare, part: s.beat !== null });
  } else if (s.formation && !wedgeInCharge) {
    if (s.beat) beats.push({ at: t, k: 'part', index: 2 });
    t = formationBeats(p, s.formation, beats, t, reduce);
  }
  return { move: 'signature', beats, ms: t };
}

function familyBeats(p: TroopPlan, b: SigBeat, beats: Beat[], t0: number, reduce: boolean, wedge: SigFormationShow | null, keepLine = false): number {
  switch (b.k) {
    case 'momentum':
      return momentum(p, b, beats, t0, reduce, wedge);
    case 'cover':
      if (reduce) return b.hardlight ? hardlightHold(b.hardlight, beats, t0) : t0 + HOLD_MS;
      return cover(p, b, beats, t0);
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
    case 'burn':
      return burn(p, b, beats, t0, reduce);
    case 'focus':
      return reduce ? t0 + HOLD_MS : focus(p, b, beats, t0);
    case 'backstep':
      return reduce ? t0 + HOLD_MS : backstep(p, b, beats, t0);
    case 'tunnel':
      return tunnel(p, b, beats, t0, reduce);
    case 'overrun':
      return reduce ? t0 + HOLD_MS : overrun(p, b, beats, t0);
    case 'rampage':
      return rampage(p, b, beats, t0, reduce);
    case 'spotting':
      return spotting(p, b, beats, t0, reduce);
    case 'firingLine':
      return firingLine(p, beats, t0, reduce, keepLine);
    case 'fuse':
      return fuse(p, b, beats, t0, reduce);
    case 'dive':
      return dive(p, b, beats, t0, reduce);
    case 'healVariant':
      return healVariant(p, b, beats, t0, reduce);
    case 'primed':
      return primedBait(p, b, beats, t0, reduce);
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
  const end = b.hardlight ? hardlightScene(p, shot, b.hardlight, beats, last + 450) : last + 650;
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

// ---------------------------------------------------------------------------------------------
// Drop 2 (A18.17.17): Burn, Focus, Backstep, Tunnel, Overrun, Rampage, Spotting, the Firing Line and the Square

/** A burn ticks on the sim's half-second pulse grid (`healPulseTicks`): six flares for a 3 s burn. */
const BURN_TICK_MS = 500;
/** The tunneler digs in this far left of its spot and comes up at it (lu). */
const TUNNEL_RUN_LU = 40;
/** The giant starts this far left of its spot and walks through the small foes in its way (lu). */
const OVERRUN_RUN_LU = 48;
/** The dummy stops this far in front of a skirmisher, inside its Backstep trigger (lu, past the hero's half width). */
const BACKSTEP_CLOSE_LU = 26;
/** Where the spotter's gun stands: behind the spotter, a step back in depth, clear of its body (lu). */
const GUN_GAP_LU = 22;
/** Rampage's foes walk up to stand this far in front of the dummy (lu). */
const RAMPAGE_FOE_DX = 14;
/** The beat's quickest bite rhythm for a slow biter (ms): two kills and the raging bite stay in one beat. */
const RAMPAGE_BITE_MS = 1400;
/** A spotted gun's wind-up is shown at most this long (a mortar aims for 1.7 s; the mark is the point), ms. */
const GUN_WINDUP_MS = 600;
/** The Firing Line's second walks in from this far left of its place (lu). */
const LINE_IN_LU = 44;
/** The Square's charger runs in from this far right of the dummy's spot: just past the stage's edge (lu). */
const CHARGE_IN_LU = 56;
/**
 * A charger's drawn front past its centre, by its body size (a horse's head reaches well past it), and the gap it stops
 * at from the front man: the bayonets' reach (lu).
 */
const CHARGER_FRONT_K = 1.1;
const CHARGER_GAP_LU = 12;
/** The charger's row: a step back in depth, so the line draws over the horse's head. */
const CHARGER_ROW = -8;

/** The Backstep's hop as shown: the real one (60 lu) compressed like the stage's ranges. */
function backstepHop(b: Extract<SigBeat, { k: 'backstep' }>): number {
  return Math.min(44, Math.max(30, Math.round(b.hopLu * 0.7)));
}

/** Where the spotter's gun stands (x, lu). */
function gunX(p: Pick<TroopPlan, 'layout' | 'sizeLu'>): number {
  return p.layout.heroX - Math.round(p.sizeLu * 0.5) - GUN_GAP_LU;
}

/**
 * Burn: the breath (or blow) sets the dummy alight; the flames lick over it for the whole burn and flare on each
 * half-second tick (the sim's grid). Reduce motion: the burning dummy, held (no blow and no flares).
 */
function burn(p: TroopPlan, b: Extract<SigBeat, { k: 'burn' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const ignite = ev('statusApplied', { id: DUMMY_ID, kind: 'burn', ms: b.ms, frozen: false });
  const a = p.attack;
  if (reduce || !a) {
    beats.push({ at: t0, k: 'events', evs: [ignite] });
    return t0 + HOLD_MS + 300;
  }
  const r = attackBeats({ ...a, heavy: true }, HERO_ID, DUMMY_ID, p.card, dist(p), t0 + 150);
  // the flames catch with the blow, in its batch (the sim's step 13)
  for (const x of r.beats) if (x.k === 'hit') x.then = [ignite];
  beats.push(...r.beats);
  const ticks = Math.floor(b.ms / BURN_TICK_MS);
  for (let i = 1; i <= ticks; i++) beats.push({ at: r.impact + i * BURN_TICK_MS, k: 'hit', target: DUMMY_ID, source: HERO_ID, card: p.card, dmgType: a.dmgType, heavy: false, by: 'unit', burn: true });
  return Math.max(r.end, r.impact + b.ms) + 450;
}

/** Focus: hits in a row on the dummy at its rhythm, each bite hotter than the last (from the second on); the last is heavy. */
function focus(p: TroopPlan, b: Extract<SigBeat, { k: 'focus' }>, beats: Beat[], t0: number): number {
  const a = p.attack;
  if (!a) return t0 + HOLD_MS;
  let end = t0;
  for (let i = 0; i < b.steps; i++) {
    const last = i === b.steps - 1;
    const r = attackBeats(last ? { ...a, heavy: true } : a, HERO_ID, DUMMY_ID, p.card, dist(p), t0 + i * a.intervalMs, { focus: i + 1 });
    beats.push(...r.beats);
    end = r.end;
  }
  return end + 300;
}

/**
 * Backstep: the dummy closes in on the skirmishers; within a step of them they hop back (the arc, the dust, the
 * thump) and shoot again from where they land; then the dummy and they walk back to their places.
 */
function backstep(p: TroopPlan, b: Extract<SigBeat, { k: 'backstep' }>, beats: Beat[], t0: number): number {
  const L = p.layout;
  const ids = memberIds(p);
  const hop = backstepHop(b);
  const close = L.heroX + Math.round(p.sizeLu * 0.5) + BACKSTEP_CLOSE_LU;
  const step = 70;
  beats.push({ at: t0, k: 'walk', id: DUMMY_ID, toX: close, speed: step });
  const arrive = t0 + flightMs(L.dummyX - close, step);
  // the front one hops as the dummy steps into reach, the rest a beat after (each hop is its own, A18.17.17)
  ids.forEach((id, i) => {
    const s = memberSpot(p, i);
    const at = arrive - 100 + i * 70;
    beats.push({ at, k: 'events', evs: [ev('backstep', { id, fromX: s.x * 1000, toX: (s.x - hop) * 1000 })] });
    beats.push({ at, k: 'dash', id, toX: s.x - hop, ms: b.hopMs, lift: 12 });
  });
  const landed = arrive - 100 + (ids.length - 1) * 70 + b.hopMs + 140;
  let end = landed;
  const a = p.attack;
  if (a) {
    ids.forEach((id, i) => {
      const s = memberSpot(p, i);
      const r = attackBeats(a, id, DUMMY_ID, p.card, Math.abs(close - (s.x - hop)), landed + i * 110);
      beats.push(...r.beats);
      end = Math.max(end, r.end);
    });
  }
  // the scene settles: the dummy goes back to its spot, the skirmishers to theirs
  const back = end + 200;
  const pace = Math.max(45, p.groundSpeed);
  beats.push({ at: back, k: 'walk', id: DUMMY_ID, toX: L.dummyX, speed: 62 });
  ids.forEach((id, i) => beats.push({ at: back, k: 'walk', id, toX: memberSpot(p, i).x, speed: pace }));
  return back + Math.max(flightMs(L.dummyX - close, 62), flightMs(hop, pace)) + 250;
}

/**
 * Tunnel: the tunneler steps in left of its spot and digs in (the dirt, the sink); its mound rolls along the lane
 * with a furrow behind it, the cracks open where it will come up for the whole telegraph (the warning a player can
 * answer), and it breaks out and strikes the dummy. Reduce motion: the same phases where it stands.
 */
function tunnel(p: TroopPlan, b: Extract<SigBeat, { k: 'tunnel' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const phase = (ph: string): SigEvent[] => [ev('tunnel', { id: HERO_ID, phase: ph })];
  if (reduce) {
    beats.push({ at: t0, k: 'events', evs: phase('digging') });
    beats.push({ at: t0 + b.digMs, k: 'events', evs: phase('under') });
    const surf = t0 + b.digMs + 500;
    beats.push({ at: surf, k: 'events', evs: phase('surfacing') });
    beats.push({ at: surf + b.telegraphMs, k: 'events', evs: phase('up') });
    return surf + b.telegraphMs + 500;
  }
  const L = p.layout;
  const start = L.heroX - TUNNEL_RUN_LU;
  const pace = Math.max(50, p.groundSpeed);
  beats.push({ at: t0, k: 'vanish', id: HERO_ID });
  let t = t0 + VANISH_GAP_MS;
  beats.push({ at: t, k: 'spawn', id: HERO_ID, card: p.card, side: 0, x: start, pop: true });
  t += 420;
  beats.push({ at: t, k: 'events', evs: phase('digging') });
  t += b.digMs;
  beats.push({ at: t, k: 'events', evs: phase('under') });
  beats.push({ at: t + 80, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  t += 80 + flightMs(TUNNEL_RUN_LU, pace) + 60;
  beats.push({ at: t, k: 'events', evs: phase('surfacing') });
  t += b.telegraphMs;
  beats.push({ at: t, k: 'events', evs: phase('up') });
  const a = p.attack;
  if (!a) return t + 600;
  const r = attackBeats({ ...a, heavy: true }, HERO_ID, DUMMY_ID, p.card, dist(p), t + 200);
  beats.push(...r.beats);
  return r.end + 300;
}

/**
 * Overrun: the giant steps in left of its spot with two small foes of the age in its way; it walks through them
 * (they tumble aside in its dust: they never block it, A18.17.17) and stomps the dummy beyond.
 */
function overrun(p: TroopPlan, b: Extract<SigBeat, { k: 'overrun' }>, beats: Beat[], t0: number): number {
  const L = p.layout;
  const start = L.heroX - OVERRUN_RUN_LU;
  const pace = Math.max(36, p.groundSpeed);
  const front = start + Math.round(p.sizeLu * 0.5);
  const spots = [
    { x: front + 12, y: 10 },
    { x: front + 12 + Math.round(OVERRUN_RUN_LU * 0.45), y: -9 },
  ];
  const foes = b.foe ? [SIG_FOE, SIG_FOE + 1] : [];
  beats.push({ at: t0, k: 'vanish', id: HERO_ID });
  foes.forEach((id, i) => beats.push({ at: t0 + 120 + i * 110, k: 'spawn', id, card: b.foe!, side: 1, x: spots[i]!.x, y: spots[i]!.y, pop: false }));
  let t = t0 + VANISH_GAP_MS;
  beats.push({ at: t, k: 'spawn', id: HERO_ID, card: p.card, side: 0, x: start, pop: true });
  t += 520;
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  // each foe is run over as the giant's front reaches it: the tumble, its dust and the trample's blow
  foes.forEach((id, i) => {
    const at = t + flightMs(Math.max(0, spots[i]!.x - front - 4), pace);
    beats.push({ at, k: 'events', evs: [ev('trampled', { id, by: HERO_ID })] });
    beats.push({ at, k: 'hit', target: id, source: HERO_ID, card: p.card, dmgType: p.attack?.dmgType ?? 'blunt', heavy: false, by: 'unit' });
  });
  t += flightMs(OVERRUN_RUN_LU, pace) + 120;
  const a = p.attack;
  let end = t + 300;
  if (a) {
    const r = attackBeats({ ...a, heavy: true }, HERO_ID, DUMMY_ID, p.card, dist(p), t);
    beats.push(...r.beats);
    end = r.end;
  }
  foes.forEach((id, i) => beats.push({ at: end + 100 + i * 90, k: 'vanish', id }));
  return end + 100 + foes.length * 90 + 350;
}

/**
 * Rampage: two small foes of the age step up in front of the dummy and fall to its bites in turn; each kill is a
 * stack (it grows a little and roars, the pip counts), and it turns on the dummy raging. Reduce motion: the two
 * stacks, held.
 */
function rampage(p: TroopPlan, b: Extract<SigBeat, { k: 'rampage' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const stack = (n: number): SigEvent[] => [ev('rampage', { id: HERO_ID, stacks: n })];
  if (reduce) {
    for (let n = 1; n <= b.stacks; n++) beats.push({ at: t0 + (n - 1) * 700, k: 'events', evs: stack(n) });
    return t0 + (b.stacks - 1) * 700 + HOLD_MS;
  }
  const L = p.layout;
  const a = p.attack;
  if (!a) return t0 + HOLD_MS;
  const bite = { ...a, intervalMs: Math.min(a.intervalMs, RAMPAGE_BITE_MS) };
  const foes = b.foe ? [SIG_FOE, SIG_FOE + 1].slice(0, b.stacks) : [];
  const spots = [
    { x: L.dummyX - RAMPAGE_FOE_DX, y: 9 },
    { x: L.dummyX - RAMPAGE_FOE_DX + 10, y: -8 },
  ];
  foes.forEach((id, i) => {
    const s = spots[i]!;
    beats.push({ at: t0 + i * 160, k: 'spawn', id, card: b.foe!, side: 1, x: s.x + ENTER_LU, y: s.y, pop: false });
    beats.push({ at: t0 + i * 160 + 60, k: 'walk', id, toX: s.x, speed: 100 });
  });
  let t = foes.length > 0 ? t0 + (foes.length - 1) * 160 + 60 + flightMs(ENTER_LU, 100) + 200 : t0;
  foes.forEach((id, i) => {
    const s = spots[i]!;
    const r = attackBeats(bite, HERO_ID, id, p.card, Math.abs(s.x - L.heroX), t);
    beats.push(...r.beats);
    beats.push({ at: r.impact + 1, k: 'die', id, killer: HERO_ID });
    beats.push({ at: r.impact + 1, k: 'events', evs: stack(i + 1) });
    t += bite.intervalMs;
  });
  // raging: a heavier bite on the dummy
  const r = attackBeats({ ...bite, heavy: true }, HERO_ID, DUMMY_ID, p.card, dist(p), t);
  beats.push(...r.beats);
  return r.end + 600;
}

/**
 * Spotting: the age's long gun stands behind the spotter; the flare marks the dummy (the brackets), and the gun lobs
 * its shell at the mark along the dotted arc of a spotted shot. Reduce motion: the marked dummy, held.
 */
function spotting(p: TroopPlan, b: Extract<SigBeat, { k: 'spotting' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const mark = (ms: number): SigEvent => ev('statusApplied', { id: DUMMY_ID, kind: 'mark', ms, frozen: false });
  const a = p.attack;
  if (reduce || !a) {
    beats.push({ at: t0, k: 'events', evs: [mark(HOLD_MS + 300)] });
    return t0 + HOLD_MS + 300;
  }
  const L = p.layout;
  const gun = b.gun;
  const gx = gunX(p);
  if (gun) beats.push({ at: t0, k: 'spawn', id: SIG_ALLY, card: gun.card, side: 0, x: gx, y: -12, pop: true });
  // the flare: the mark lands with it
  const f = attackBeats(a, HERO_ID, DUMMY_ID, p.card, dist(p), t0 + 350);
  for (const x of f.beats) if (x.k === 'hit') x.then = [mark(3000)];
  beats.push(...f.beats);
  if (!gun?.attack) return f.end + 400;
  // the gun fires on the mark: a spotted shot, its arc dotted from the gun to the dummy
  const g = { ...gun.attack, windupMs: Math.min(GUN_WINDUP_MS, gun.attack.windupMs) };
  const r = attackBeats(g, SIG_ALLY, DUMMY_ID, gun.card, Math.abs(L.dummyX - gx), f.impact + 200, { spotted: true });
  beats.push(...r.beats);
  const end = r.impact + 600;
  beats.push({ at: end, k: 'vanish', id: SIG_ALLY });
  return end + 400;
}

/**
 * The Firing Line: a second of the card steps in behind the hero; side by side they link, the front one kneels (the
 * band, the musket glyph) and both fire, the second over the first. With a Square to follow, the line stays for it.
 */
function firingLine(p: TroopPlan, beats: Beat[], t0: number, reduce: boolean, keep: boolean): number {
  const L = p.layout;
  const spot = { x: L.heroX - PARTNER_GAP_LU, y: -10 };
  const ids = [...memberIds(p), PARTNER];
  const formed = ev('formed', { side: 0, kind: 'firingLine', ids });
  let t = t0;
  if (reduce) {
    beats.push({ at: t, k: 'spawn', id: PARTNER, card: p.card, side: 0, x: spot.x, y: spot.y, pop: false });
    t += 300;
    beats.push({ at: t, k: 'events', evs: [formed] });
    t += HOLD_MS;
  } else {
    beats.push({ at: t, k: 'spawn', id: PARTNER, card: p.card, side: 0, x: spot.x - LINE_IN_LU, y: spot.y, pop: true });
    beats.push({ at: t + 160, k: 'walk', id: PARTNER, toX: spot.x, speed: 85 });
    t += 160 + flightMs(LINE_IN_LU, 85) + 140;
    beats.push({ at: t, k: 'events', evs: [formed] });
    const a = p.attack;
    let end = t + 500;
    if (a) {
      ids.forEach((id, i) => {
        const r = attackBeats(a, id, DUMMY_ID, p.card, dist(p) + (id === PARTNER ? PARTNER_GAP_LU : 0), t + 250 + i * 140);
        beats.push(...r.beats);
        end = Math.max(end, r.end);
      });
    }
    t = end + 150;
  }
  if (keep) return t;
  beats.push({ at: t, k: 'events', evs: [ev('unformed', { side: 0, kind: 'firingLine', ids })] });
  beats.push({ at: t + 150, k: 'vanish', id: PARTNER });
  return t + 500;
}

/**
 * The Square (A18.17.5): the age's charger comes in at the charge; the line closes ranks (the bayonets levelled, the
 * band and the glyph), fires into it, and the charge breaks on the braced front: a plain blow, no knockback. Then
 * the charger is gone and the Square opens. `line`: the Firing Line before it is still formed (its partner stays);
 * `part`: the caption moves on to the Square as it forms. Reduce motion: the charger at the line with its charge pip,
 * the Square held.
 */
function square(p: TroopPlan, f: SigFormationShow, beats: Beat[], t0: number, reduce: boolean, o: { line: boolean; part: boolean }): number {
  const L = p.layout;
  const partners = o.line ? [PARTNER] : Array.from({ length: f.partners }, (_, i) => PARTNER + i);
  const ids = [...memberIds(p), ...partners];
  const c = f.charger ?? null;
  // where the charge meets the front: a rider's drawn body reaches well past its collision half (the horse's head), so
  // it stops with its front at the front man, a row back in depth so the braced line stays in view over it
  const meet = L.heroX + Math.round(p.sizeLu * 0.5) + (c ? Math.round(c.sizeLu * CHARGER_FRONT_K) + CHARGER_GAP_LU : 24);
  let t = t0;
  if (!o.line) {
    partners.forEach((id, i) => {
      const x = L.heroX - PARTNER_GAP_LU * (i + 1);
      const y = i % 2 === 0 ? -10 : 12;
      if (reduce) beats.push({ at: t0, k: 'spawn', id, card: f.partner, side: 0, x, y, pop: false });
      else {
        beats.push({ at: t0 + i * 110, k: 'spawn', id, card: f.partner, side: 0, x: x - 64, y, pop: true });
        beats.push({ at: t0 + i * 110 + 160, k: 'walk', id, toX: x, speed: 85 });
      }
    });
    t = t0 + (reduce ? 300 : (partners.length - 1) * 110 + 160 + flightMs(64, 85) + 160);
  }
  const close = (at: number): void => {
    if (o.part) beats.push({ at, k: 'part', index: 2 });
    beats.push({ at, k: 'events', evs: [...(o.line ? [ev('unformed', { side: 0, kind: 'firingLine', ids })] : []), ev('formed', { side: 0, kind: 'square', ids })] });
  };
  const open = (at: number): number => {
    beats.push({ at, k: 'events', evs: [ev('unformed', { side: 0, kind: 'square', ids })] });
    partners.forEach((id, i) => beats.push({ at: at + 150 + i * 90, k: 'vanish', id }));
    return at + 150 + partners.length * 90 + 300;
  };
  if (reduce) {
    // the dummy fades out for the charger (the next move fades it back in, Reduce motion's way)
    if (c) beats.push({ at: t, k: 'vanish', id: DUMMY_ID });
    if (c) beats.push({ at: t + VANISH_GAP_MS, k: 'spawn', id: SIG_FOE, card: c.card, side: 1, x: meet, y: CHARGER_ROW, pop: false });
    if (c) beats.push({ at: t + VANISH_GAP_MS + 200, k: 'events', evs: [ev('charged', { id: SIG_FOE, on: true })] });
    close(t + VANISH_GAP_MS + 200);
    t += VANISH_GAP_MS + 200 + HOLD_MS;
    if (c) {
      beats.push({ at: t, k: 'events', evs: [ev('charged', { id: SIG_FOE, on: false })] });
      beats.push({ at: t + 100, k: 'vanish', id: SIG_FOE });
    }
    return open(t + 100);
  }
  if (!c) {
    close(t);
    return open(t + 1700);
  }
  // the charger comes in at the charge from just past the edge, where the dummy stood
  beats.push({ at: t, k: 'vanish', id: DUMMY_ID });
  const from = L.dummyX + CHARGE_IN_LU;
  const go = t + VANISH_GAP_MS;
  beats.push({ at: go, k: 'spawn', id: SIG_FOE, card: c.card, side: 1, x: from, y: CHARGER_ROW, pop: false });
  beats.push({ at: go + 40, k: 'events', evs: [ev('charged', { id: SIG_FOE, on: true })] });
  beats.push({ at: go + 40, k: 'walk', id: SIG_FOE, toX: meet, speed: c.pace });
  const arrive = go + 40 + flightMs(from - meet, c.pace);
  // a charge in reach is the threat: the line closes ranks into the Square at once
  close(go + 240);
  // the Square fires into the charge (a hit with its bonus on a charging troop) just before it arrives
  const a = p.attack;
  let end = arrive + 400;
  if (a) {
    ids.forEach((id, i) => {
      const x = id === HERO_ID ? L.heroX : L.heroX - PARTNER_GAP_LU * Math.max(1, partners.indexOf(id) + 1);
      const fire = Math.max(go + 400, arrive - a.windupMs - 140) + i * 120;
      const r = attackBeats({ ...a, heavy: true }, id, SIG_FOE, p.card, Math.abs(meet - x), fire);
      beats.push(...r.beats);
      end = Math.max(end, r.end);
    });
  }
  // the charge breaks on the braced front: the run-up is spent, a plain blow, no knockback
  beats.push({ at: arrive, k: 'events', evs: [ev('charged', { id: SIG_FOE, on: false })] });
  if (c.attack) {
    const r = attackBeats(c.attack, SIG_FOE, HERO_ID, c.card, Math.abs(meet - L.heroX), arrive + 80);
    beats.push(...r.beats);
    end = Math.max(end, r.end);
  }
  // the charge is beaten: the charger is gone and the dummy marches back in while the Square holds a moment and opens
  beats.push({ at: end + 200, k: 'vanish', id: SIG_FOE });
  const back = dummyBack(p, beats, end + 200);
  return Math.max(open(end + 650), back) + 250;
}

// ---------------------------------------------------------------------------------------------
// Drop 3 (A18.17.18): Fuse, Dive, the hardlight wall, the Heal variants and the primed glint

/** A dive's clump: two more dummies stand this far either side of the dummy's spot (lu), each readable on its own. */
const CLUMP_DX = 24;
/** A strafing plane flies on this far past the strip's end (lu). */
const STRAFE_PAST_LU = 16;
/** A strafe crosses its strip in this long, ms. */
const STRAFE_RUN_MS = 420;
/** A primed card's wave stands this far right of the bait (lu). */
const WAVE_DX = [20, 38] as const;
/** The hurt allies of a Heal variant stand this far right of the healer (lu): the passed one first. */
const HEAL_SPOTS: readonly { dx: number; y: number }[] = [
  { dx: 30, y: 10 },
  { dx: 60, y: -8 },
];

/**
 * A tank's drawn half length by its body (a hull reaches about 1.2 times its collision half past its centre), and
 * the dummy's own drawn front (lu).
 */
const TANK_DRAWN_K = 1.2;
const DUMMY_FRONT_LU = 14;
/** The tank's row: a step back in depth, so the bomber draws over its hull. */
const TANK_ROW = -8;

/** How far right of the dummy's spot a tank stands, so its drawn front is where the dummy's was (lu). */
function tankShift(t: SigTroop): number {
  return Math.max(0, Math.round(t.sizeLu * TANK_DRAWN_K) - DUMMY_FRONT_LU);
}

/** The span a tank needs right of the dummy's spot, less the stage's own margin for the dummy's back (lu). */
function tankSpan(t: SigTroop): number {
  return tankShift(t) + Math.round(t.sizeLu * TANK_DRAWN_K) - 14;
}

/** A `fuse` event (its `blastTick` an offset in ms from the beat, which the stage turns into its tick). */
function fuseEv(id: number, x: number, phase: 'stuck' | 'blast' | 'dud', inMs: number): SigEvent {
  return ev('fuse', { id, by: HERO_ID, phase, x: x * 1000, blastTick: inMs });
}

/**
 * Fuse: the age's tank rolls up where the dummy stood; the bomber's swing sticks a charge to it, the fuse burns for
 * its delay and the charge blows (a heavy blast). The second charge sticks too, but the thrower is stunned before it
 * blows, and it fizzles (a dud): the answer the caption teaches. Reduce motion: the tank stands in place (no roll), the
 * stuck charge, held, then the dud, held.
 */
function fuse(p: TroopPlan, b: Extract<SigBeat, { k: 'fuse' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const a = p.attack;
  if (reduce || !a) {
    // a still needs no motion, so the tank stands where it would roll to: the beat still says "on hulls" (REVIEW-D3V
    // N1). The charge sticks, is held for the fuse, fizzles, and the dud is held long enough to be seen.
    const still = b.tank;
    const vid = still ? SIG_FOE : DUMMY_ID;
    const vx = still ? L.dummyX + tankShift(still) : L.dummyX;
    if (still) {
      beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
      beats.push({ at: t0, k: 'spawn', id: SIG_FOE, card: still.card, side: 1, x: vx, y: TANK_ROW, pop: false });
    }
    const stick = t0 + (still ? VANISH_GAP_MS : 0);
    beats.push({ at: stick, k: 'events', evs: [fuseEv(vid, vx, 'stuck', HOLD_MS)] });
    beats.push({ at: stick + HOLD_MS, k: 'events', evs: [fuseEv(vid, vx, 'dud', 0)] });
    const end = stick + HOLD_MS + REDUCE_DUD_HOLD_MS;
    if (!still) return end;
    beats.push({ at: end, k: 'vanish', id: SIG_FOE });
    beats.push({ at: end + VANISH_GAP_MS, k: 'spawn', id: DUMMY_ID, card: DUMMY_CARD_ID, side: 1, x: L.dummyX, pop: false });
    return end + VANISH_GAP_MS + 300;
  }
  let t = t0;
  let victim = DUMMY_ID;
  let vx = L.dummyX;
  const tank = b.tank;
  if (tank) {
    victim = SIG_FOE;
    vx = L.dummyX + tankShift(tank);
    const pace = Math.max(120, tank.pace);
    beats.push({ at: t, k: 'vanish', id: DUMMY_ID });
    beats.push({ at: t, k: 'spawn', id: SIG_FOE, card: tank.card, side: 1, x: vx + ENTER_LU, y: TANK_ROW, pop: false });
    beats.push({ at: t + 60, k: 'walk', id: SIG_FOE, toX: vx, speed: pace });
    t += 60 + flightMs(ENTER_LU, pace) + 250;
  }
  const reach = Math.abs(vx - L.heroX);
  // the throw that blows: the charge sticks with the swing's hit (its batch), and blows after the delay
  const r1 = attackBeats(a, HERO_ID, victim, p.card, reach, t);
  for (const x of r1.beats) if (x.k === 'hit') x.then = [fuseEv(victim, vx, 'stuck', b.delayMs)];
  beats.push(...r1.beats);
  const blast = r1.impact + b.delayMs;
  beats.push({ at: blast, k: 'events', evs: [fuseEv(victim, vx, 'blast', 0)] });
  beats.push({ at: blast, k: 'hit', target: victim, source: HERO_ID, card: p.card, dmgType: 'blast', heavy: true, by: 'ability' });
  // the second throw (wound up as the first blows) sticks too; the thrower is stunned before it blows, and it fizzles
  const r2 = attackBeats(a, HERO_ID, victim, p.card, reach, Math.max(r1.end, blast + 300 - a.windupMs));
  for (const x of r2.beats) if (x.k === 'hit') x.then = [fuseEv(victim, vx, 'stuck', b.delayMs)];
  beats.push(...r2.beats);
  const stun = r2.impact + Math.round(b.delayMs * 0.35);
  const dud = r2.impact + b.delayMs;
  beats.push({ at: stun, k: 'status', id: HERO_ID, status: 'stun', ms: dud - stun + 400, frozen: false });
  beats.push({ at: dud, k: 'events', evs: [fuseEv(victim, vx, 'dud', 0)] });
  const end = Math.max(r2.end, dud + 450);
  if (!tank) return end + 300;
  beats.push({ at: end, k: 'vanish', id: SIG_FOE });
  return dummyBack(p, beats, end, L.dummyX, 90) + 250;
}

/**
 * Dive: two more dummies join the dummy in a held clump; the shadow marks them (the strip for a strafe), the plane
 * dives to the point over its telegraph and the bomb lands on all three (the strafe runs through the strip, left to
 * right), then it climbs back to its place. A primed diver glints first and goes dark as it locks on (its cycle is
 * spent). Reduce motion: the clump under the shadow, held, and the strike, where it stands.
 */
function dive(p: TroopPlan, b: Extract<SigBeat, { k: 'dive' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const px = L.dummyX;
  const spread = Math.min(b.halfLu - 6, CLUMP_DX);
  const extra = [
    { id: SIG_FOE, x: px - spread, y: 7 },
    { id: SIG_FOE + 1, x: px + spread, y: -7 },
  ];
  const glint = (on: boolean): SigEvent => ev('primed', { id: HERO_ID, on });
  const mark = (phase: 'telegraph' | 'strike', inMs: number): SigEvent => ev('dive', { id: HERO_ID, phase, shape: b.shape, x: px * 1000, halfLu: b.halfLu, impactTick: inMs });
  if (b.primed) beats.push({ at: t0, k: 'events', evs: [glint(true)] });
  let t = t0;
  if (reduce) {
    for (const d of extra) beats.push({ at: t, k: 'spawn', id: d.id, card: DUMMY_CARD_ID, side: 1, x: d.x, y: d.y, pop: false });
    t += 400;
    beats.push({ at: t, k: 'events', evs: [mark('telegraph', HOLD_MS), ...(b.primed ? [glint(false)] : [])] });
    t += HOLD_MS;
    beats.push({ at: t, k: 'events', evs: [mark('strike', 0)] });
    for (const d of extra) beats.push({ at: t + 500, k: 'vanish', id: d.id });
    return t + 800;
  }
  extra.forEach((d, i) => {
    beats.push({ at: t + i * 140, k: 'spawn', id: d.id, card: DUMMY_CARD_ID, side: 1, x: d.x + ENTER_LU, y: d.y, pop: false });
    beats.push({ at: t + i * 140 + 60, k: 'walk', id: d.id, toX: d.x, speed: 110 });
  });
  t += 140 + 60 + flightMs(ENTER_LU + spread, 110) + 250;
  if (b.primed) t += 250;
  // the lock: the shadow (or strip) on the clump, and the plane's dive to the point over the telegraph
  beats.push({ at: t, k: 'events', evs: [mark('telegraph', b.telegraphMs), ...(b.primed ? [glint(false)] : [])] });
  const ids = [{ id: DUMMY_ID, x: px }, ...extra];
  const impact = t + b.telegraphMs;
  const strafe = b.shape === 'strafe';
  const from = strafe ? px - b.halfLu : px;
  beats.push({ at: t + 200, k: 'walk', id: HERO_ID, toX: from, speed: Math.max(40, Math.round(((from - L.heroX) * 1000) / Math.max(1, b.telegraphMs - 200))) });
  beats.push({ at: impact, k: 'events', evs: [mark('strike', 0)] });
  let after = impact;
  if (strafe) {
    // the strafe runs left to right through the strip and hits each in its path as it passes
    const speed = Math.round((2 * b.halfLu * 1000) / STRAFE_RUN_MS);
    beats.push({ at: impact, k: 'walk', id: HERO_ID, toX: px + b.halfLu + STRAFE_PAST_LU, speed });
    for (const d of [...ids].sort((x, y) => x.x - y.x)) beats.push({ at: impact + flightMs(d.x - from, speed), k: 'hit', target: d.id, source: HERO_ID, card: p.card, dmgType: b.dmgType, heavy: false, by: 'ability' });
    after = impact + flightMs(2 * b.halfLu + STRAFE_PAST_LU, speed);
  } else {
    for (const d of ids) beats.push({ at: impact, k: 'hit', target: d.id, source: HERO_ID, card: p.card, dmgType: b.dmgType, heavy: true, by: 'ability' });
  }
  // the plane climbs back to its place, and the clump breaks up
  const back = after + 450;
  const home = Math.abs((strafe ? px + b.halfLu + STRAFE_PAST_LU : px) - L.heroX);
  const pace = Math.max(70, p.groundSpeed);
  beats.push({ at: back, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  extra.forEach((d, i) => beats.push({ at: back + 150 + i * 90, k: 'vanish', id: d.id }));
  return Math.max(back + flightMs(home, pace), back + 150 + extra.length * 90 + VANISH_GAP_MS) + 250;
}

/**
 * The hardlight wall's EMP scene, after the Cover beat's glances: the age's EMP troop walks up and pulses (its ring);
 * the wall flickers off, two shots pass it and hit the dummy it covered, and when its time is up it comes back on and
 * the next shot glances again. Returns when the scene is over.
 */
function hardlightScene(p: TroopPlan, shot: SigShot, h: SigHardlight, beats: Beat[], t0: number): number {
  const L = p.layout;
  const ex = L.dummyX;
  let t = t0;
  beats.push({ at: t, k: 'spawn', id: SIG_FOE, card: h.emp, side: 1, x: ex + ENTER_LU, pop: false });
  beats.push({ at: t + 60, k: 'walk', id: SIG_FOE, toX: ex, speed: 120 });
  t += 60 + flightMs(ENTER_LU, 120) + 150;
  beats.push({ at: t, k: 'events', evs: [ev('abilityUsed', { id: SIG_FOE, ability: 'emp' }), ev('hardlight', { id: HERO_ID, on: false, by: SIG_FOE, untilTick: h.offMs })] });
  const travel = flightMs(ENTER_LU + Math.abs(L.heroX) + 40 + COVER_BEHIND_LU, shot.speed);
  // the shots pass the dark wall and hit the dummy behind it (as many as land before it is back on)
  const passes = [t + 120, t + 120 + 320].filter((at) => at + travel < t + h.offMs - 60);
  for (const at of passes) {
    beats.push({ at, k: 'shot', from: SHOOTER_ID, target: SIG_ALLY, index: 0, visualId: shot.visualId, travelMs: travel, arc: false });
    beats.push({ at: at + travel, k: 'hit', target: SIG_ALLY, source: SHOOTER_ID, card: shot.card, dmgType: shot.dmgType, heavy: false, by: 'unit' });
  }
  const on = t + h.offMs;
  beats.push({ at: on, k: 'events', evs: [ev('hardlight', { id: HERO_ID, on: true })] });
  beats.push({ at: on + 150, k: 'vanish', id: SIG_FOE });
  const fire = on + 120;
  beats.push({ at: fire, k: 'shot', from: SHOOTER_ID, target: HERO_ID, index: 0, visualId: shot.visualId, travelMs: travel, arc: false });
  beats.push({ at: fire + travel, k: 'hit', target: HERO_ID, source: SHOOTER_ID, card: shot.card, dmgType: shot.dmgType, heavy: false, by: 'unit', glance: { by: HERO_ID, kind: 'cover', covered: SIG_ALLY } });
  return fire + travel + 500;
}

/** The hardlight wall in Reduce motion: off (the EMP's switch), held, and on again. */
function hardlightHold(h: SigHardlight, beats: Beat[], t0: number): number {
  beats.push({ at: t0, k: 'events', evs: [ev('hardlight', { id: HERO_ID, on: false, untilTick: h.offMs + HOLD_MS })] });
  beats.push({ at: t0 + HOLD_MS, k: 'events', evs: [ev('hardlight', { id: HERO_ID, on: true })] });
  return t0 + HOLD_MS + 300;
}

/**
 * A Heal variant (the Repair Drone's `repair`, the Bio-Weaver's `mend`): the dummy steps off and two hurt allies
 * stand ahead of the healer, one its tags skip and one they fit; it moves past the first and mends the second, pulse
 * by pulse. Reduce motion: the allies in place and one pulse on the one it fits.
 */
function healVariant(p: TroopPlan, b: Extract<SigBeat, { k: 'healVariant' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const cast = [b.other, b.fits].map((card, i) => (card ? { id: SIG_ALLY + i, card, x: L.heroX + HEAL_SPOTS[i]!.dx, y: HEAL_SPOTS[i]!.y } : null)).filter((x): x is { id: number; card: CardId; x: number; y: number } => x !== null);
  const fits = b.fits ? SIG_ALLY + 1 : null;
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  let t = t0 + VANISH_GAP_MS;
  if (reduce) {
    for (const c of cast) beats.push({ at: t, k: 'spawn', id: c.id, card: c.card, side: 0, x: c.x, y: c.y, pop: false });
    if (fits !== null) beats.push({ at: t + 400, k: 'heal', id: fits });
    t += 400 + HOLD_MS;
    for (const c of cast) beats.push({ at: t, k: 'vanish', id: c.id });
    return t + 300;
  }
  cast.forEach((c, i) => {
    beats.push({ at: t + i * 120, k: 'spawn', id: c.id, card: c.card, side: 0, x: c.x + 50, y: c.y, pop: true });
    beats.push({ at: t + i * 120 + 160, k: 'walk', id: c.id, toX: c.x, speed: 90 });
  });
  t += 120 + 160 + flightMs(50, 90) + 150;
  // both are hurt: a shot of the unseen marksman each
  if (p.foe.by === 'shot') {
    for (const c of cast) {
      const r = attackBeats(p.foe.attack, SHOOTER_ID, c.id, p.foe.card, ENTER_LU + 40, t, { skipStart: true });
      beats.push(...r.beats);
      t = Math.max(t, r.impact);
    }
  }
  t += 300;
  if (fits === null) return t + HOLD_MS;
  // the healer moves past the one its tags skip and stops at the one they fit
  const stop = L.heroX + HEAL_SPOTS[1]!.dx - Math.round(p.sizeLu * 0.6) - 4;
  const pace = Math.max(60, p.groundSpeed);
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: stop, speed: pace });
  t += flightMs(stop - L.heroX, pace) + 150;
  for (let i = 0; i < 3; i++) beats.push({ at: t + i * b.pulseMs, k: 'heal', id: fits });
  t += 2 * b.pulseMs + 600;
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  cast.forEach((c, i) => beats.push({ at: t + 100 + i * 90, k: 'vanish', id: c.id }));
  const home = t + flightMs(stop - L.heroX, pace);
  return Math.max(dummyBack(p, beats, t + 100 + cast.length * 90 + VANISH_GAP_MS), home) + 250;
}

/**
 * Primed (A18.17.18): the glint says the cycle is ready; a lone bait walks in and the cycle (the EMP's ring, the
 * pulse) is spent on it, and the glint goes dark; the wave behind it walks in safe while the card is spent, and the
 * card's own blow takes the bait. Reduce motion: the glint, held, then dark.
 */
function primedBait(p: TroopPlan, b: Extract<SigBeat, { k: 'primed' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const glint = (on: boolean): SigEvent => ev('primed', { id: HERO_ID, on });
  beats.push({ at: t0, k: 'events', evs: [glint(true)] });
  if (reduce) {
    beats.push({ at: t0 + HOLD_MS, k: 'events', evs: [glint(false)] });
    return t0 + HOLD_MS + 300;
  }
  const bait = SIG_FOE;
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  const go = t0 + VANISH_GAP_MS;
  beats.push({ at: go, k: 'spawn', id: bait, card: DUMMY_CARD_ID, side: 1, x: L.dummyX + ENTER_LU, pop: false });
  beats.push({ at: go + 60, k: 'walk', id: bait, toX: L.dummyX, speed: 100 });
  const cycle = go + 60 + flightMs(ENTER_LU, 100) + 200;
  const hit: SigEvent[] = b.status ? [ev('statusApplied', { id: bait, kind: b.status.kind, ms: Math.min(2400, b.status.durationMs), frozen: false })] : [];
  beats.push({ at: cycle, k: 'ability', id: HERO_ID, ability: b.ability });
  beats.push({ at: cycle, k: 'events', evs: [glint(false), ...hit] });
  // the wave walks in behind the bait while the card is spent
  const wave = cycle + 300;
  const back = dummyBack(p, beats, wave, L.dummyX + WAVE_DX[0], 80);
  beats.push({ at: wave + 90, k: 'spawn', id: SIG_FOE + 1, card: DUMMY_CARD_ID, side: 1, x: L.dummyX + WAVE_DX[1] + ENTER_LU, y: -9, pop: false });
  beats.push({ at: wave + 150, k: 'walk', id: SIG_FOE + 1, toX: L.dummyX + WAVE_DX[1], speed: 80 });
  let end = Math.max(back, wave + 150 + flightMs(ENTER_LU, 80));
  const a = p.attack;
  if (a) {
    const r = attackBeats(a, HERO_ID, bait, p.card, dist(p), cycle + 450);
    beats.push(...r.beats);
    beats.push({ at: r.impact + 1, k: 'die', id: bait, killer: HERO_ID });
    // (its KO plays out before the scene clears)
    end = Math.max(end, r.end, r.impact + 1400);
  } else {
    beats.push({ at: end, k: 'vanish', id: bait });
  }
  // the scene clears: the wave's second leaves and the dummy steps up to its spot
  beats.push({ at: end + 250, k: 'vanish', id: SIG_FOE + 1 });
  if (a) beats.push({ at: end + 250, k: 'vanish', id: bait });
  beats.push({ at: end + 250, k: 'walk', id: DUMMY_ID, toX: L.dummyX, speed: 62 });
  return end + 250 + flightMs(WAVE_DX[0], 62) + 300;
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
