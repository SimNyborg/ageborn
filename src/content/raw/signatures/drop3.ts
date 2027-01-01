/**
 * Signature drop 3 (DESIGN A18.17.18, queue items 51 and 52; docs/signatures/PLAN-3.md): Modern and the merged Future
 * Age, behind its own release switch (`index.ts`, A18.17.13). It applies on top of drops 1 and 2
 * (`contentFor({ signatures: 3 })` plays drops 1 to 3).
 *
 * The drop has two parts, so the switch-on can ship one age alone if a kind fails its gates late (PLAN-3 11):
 * - {@link drop3Modern} (milestone C3a, this module): every Modern card's signature (A18.17.18 "The roster: Modern"):
 *   its family, its "Strong:" and "Weak:" keys and its named counters; a changed card's new mechanic as a patch over
 *   today's row (only what changes) and its new card text (`card.<id>.sig.desc`); the Sandbag Carrier's `cover` role.
 * - {@link drop3Future} (milestone C3b): the 40 cards of the merged Future and two of its hidden summons, each patch a
 *   delta over item 15's merged row (`mergedFutureRows`; PLAN-3 7a, `docs/requests/sig3-item15-interface-answer.md` 4):
 *   {@link futurePatches} builds them from the rows it is given, so a retune of the merge flows through and nothing it
 *   writes is a copied absolute, except the fields drop 3 sets on purpose (`MERGE15_DROP3_FIELDS`) and the numbers of
 *   kinds the merged row does not have. It needs merged tables (`mergedRows`): on others the overlay throws.
 *
 * {@link drop3} is both halves, the drop `contentFor({ signatures: 3 })` plays.
 *
 * No economy change: drop 3 adds no formation, no link rule and no bonus (A18.17.18 "Formations"). In the Future two
 * Generals swap one troop ({@link drop3Future}'s `planSwaps`). No General's Modern War Plan needs a swap: every card A18.17.18 names for a General (Boomsworth the Dive Bomber, Rook the Sticky Bomber,
 * Moss the Sandbag Carrier, Kettle the Commando and the Tankette) is in that General's Modern plan today
 * (`src/content/generals.ts`; `signatures.drop3.test.ts` checks it).
 *
 * Numbers are starting values (A18.17.18); drop 3's per-card rows (gate G1) tune them on its own matrix (X3). Where the
 * design leaves a choice, the value chosen is noted on its row and in `docs/signatures/reports/d3-content.md`.
 *
 * THE RAIDER HOLD-BACK (A18.17.12, owner-approved; A18.17.18 "Raider and overrun safeguards"): drop 3's raiders follow
 * drops 1 and 2 (1 Torch Runner, 2 Thracian Raider, 3 Brigand, 4 Powder Monkey, 5 Dispatch Rider): 6. Commando
 * (Modern), 7. Hover Biker (the Future). A held-back raider is a one-line change in this file: add its id to
 * `HELD_BACK` (search "HOLD-BACK"); the card then keeps today's behaviour and text under its Raider chip.
 */
import type { AbilityDef, AttackDef, SignatureDef, SignatureFamily, UnitDef } from '@/contracts/content';
import type { CardId } from '@/contracts/ids';
import { cloneData } from '../../util';
import { mergedFutureRows } from '../merge15';
import { modern } from '../modern';
import { BURN } from './drop2';
import type { SignatureOverlay, UnitPatch } from './index';

/** A card's signature (A18.17.1): its family, its "Strong:" and "Weak:" keys and its named counters. */
function sig(id: CardId, family: SignatureFamily, counters: CardId[], extra: Pick<SignatureDef, 'variant' | 'primed'> = {}): SignatureDef {
  return { family, strongKey: `card.${id}.strong`, weakKey: `card.${id}.weak`, counters, ...extra };
}

/** The drop's card text of a card whose text changes (A18.17.9). */
const text = (id: CardId): string => `card.${id}.sig.desc`;

/** Today's row of a Modern unit (the raw table: drops 1 and 2 touch no Modern row), so a patch builds on today's values. */
function today(id: CardId): UnitDef {
  const u = modern.units.find((x) => x.id === id);
  if (!u) throw new Error(`Signature drop 3: no Modern unit "${id}"`);
  return u;
}

/** Today's abilities of a unit, copied, with `extra` appended. */
function plus(id: CardId, ...extra: AbilityDef[]): AbilityDef[] {
  return [...cloneData(today(id).abilities), ...extra];
}

/**
 * Momentum (A18.17.3, A18.17.18), the Tankette's and the Hover Tank's: ×2 on the first shell after a 120 lu run-up on Charge, +50% charge pace. Knockback 0:
 * a ranged charger never pushes its target out of its own 90 lu (lesson 5). `idleResetMs` is unused under a run-up
 * (A18.17.3); it keeps drops 1 and 2's 2,000 (the design's table says 0, which the schema's positive check refuses and
 * which no rule reads).
 */
const TRACKED_RUSH: AbilityDef = { kind: 'firstHitBonus', multBp: 20000, knockback: 0, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 };

/** Fuse (A18.17.18): 30% of the slap at once, the charge blows 2 s later for 70%, a 40 lu point splash; a dud if the planter is stopped. */
const FUSE = { delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true } as const;

/** Dive, bomb (A18.17.18): every 6 s, a 2 s telegraph, a 50 lu splash for 170 at most 6 troops, one dive per side per 2 s. */
const DIVE_BOMB: AbilityDef = {
  kind: 'dive', everyMs: 6000, searchLu: 300, minTargets: 2, telegraphMs: 2000, shape: 'bomb', halfLu: 50, damage: 170,
  dmgType: 'blast', maxTargets: 6, sideLockoutMs: 2000, escortLu: 60,
};

/** What a sandbag stops (A18.17.3): bullets and pierce; the steel shield's materials, 2,500 bp (the design's start). */
const SANDBAG_COVER: AbilityDef = { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] };

/**
 * HOLD-BACK (A18.17.12, owner-approved): add a raider's id here to hold its raid back. Drop 3's order follows drops 1
 * and 2's: 6. `commando`, 7. `hover_bike` (the Hover Biker). Its patch then loses the `raider` ability, its base
 * damage change and its new card text, so it keeps today's behaviour and text (fast, double damage to bases, fights
 * what it meets) under its Raider chip; its `card.<id>.sig.desc` string goes unused (the content strings test names
 * it for deletion).
 */
const HELD_BACK: ReadonlySet<CardId> = new Set<CardId>([]);

/**
 * A raider's patch (A18.17.3), or a held-back raider's (see {@link HELD_BACK}). Its named counters are melee troops
 * that stop it: a raider runs past shooters and supports, so only the raider scenario judges them.
 */
function raider(id: CardId, counters: CardId[], attackPatches?: UnitPatch['attackPatches'], row: UnitDef = today(id)): UnitPatch {
  const signature = sig(id, 'raider', counters);
  if (HELD_BACK.has(id)) return { signature };
  return { abilities: [{ kind: 'raider' }, ...cloneData(row.abilities)], ...(attackPatches ? { attackPatches } : {}), descKey: text(id), signature };
}

const modernPatches: Record<CardId, UnitPatch> = {
  // Cleave "Trench Shovel": two enemies a swing, the second within 25 lu behind the first; damage 49 → 48 keeps the
  // 5-hit Rifleman and 8-hit Commando breakpoints. Its levy (the Conscript) stays plain (`plainLevy` strips the cleave)
  trench_raider: {
    attackPatches: { 0: { cleave: { count: 2, reach: 25 }, damage: 48 } }, descKey: text('trench_raider'),
    signature: sig('trench_raider', 'cleave', ['tankette', 'assault_gun', 'rifle_grenadier']),
  },
  // Snag "Suppressing Fire": text only (today's slow, 15% for 1 s; a starter change moves its whole slot, PLAN 10.6)
  rifleman: { descKey: text('rifleman'), signature: sig('rifleman', 'snag', ['sandbag_carrier', 'trench_raider', 'mortar_team']) },
  // Momentum "Tracked Rush"; no formation role (both drop-3 chargers are ranged, A18.17.18 "Formations")
  tankette: { abilities: [TRACKED_RUSH], descKey: text('tankette'), signature: sig('tankette', 'momentum', ['bazooka_trooper', 'sticky_bomber', 'smg_squad']) },
  // Shatter on its rockets; the Anti-heavy class kit (×3, Brace, priority armored) stays
  bazooka_trooper: {
    attackPatches: { 0: { shatter: true } }, descKey: text('bazooka_trooper'),
    signature: sig('bazooka_trooper', 'shatter', ['trench_raider', 'rifleman', 'rifle_grenadier']),
  },
  radio_operator: { signature: sig('radio_operator', 'callIn', ['mortar_team', 'gyrocopter']) },
  // Flying gunship, kept; its line gains the mech suffix (text only, A18.17.18 "The tag audit")
  gyrocopter: { descKey: text('gyrocopter'), signature: sig('gyrocopter', 'flying', ['bazooka_trooper', 'rifleman']) },
  // Hardened 17 (35% of the starter Infantry's hit, A18.17.3's Legendary share); both guns kept
  behemoth_tank: {
    abilities: [{ kind: 'hardened', perHit: 17 }], descKey: text('behemoth_tank'),
    signature: sig('behemoth_tank', 'hardened', ['mortar_team', 'sticky_bomber', 'bazooka_trooper']),
  },
  // Raider; sixth to hold back (HOLD-BACK above). Base damage 84 → 96, double its 48, so its "double" is true
  commando: raider('commando', ['trench_raider', 'bulldog_sergeant', 'sandbag_carrier'], { 0: { vsBaseDamage: 96 } }),
  // Cover with a sandbag (bullets and pierce) in place of its Guard resist; the `cover` role (Modern's Shield Wall)
  sandbag_carrier: {
    abilities: [SANDBAG_COVER], formation: 'cover', descKey: text('sandbag_carrier'),
    signature: sig('sandbag_carrier', 'cover', ['rifle_grenadier', 'mortar_team', 'assault_gun']),
  },
  smg_squad: { signature: sig('smg_squad', 'squad', ['rifle_grenadier', 'trench_raider', 'mortar_team']) },
  rifle_grenadier: { signature: sig('rifle_grenadier', 'lob', ['rifleman', 'gyrocopter', 'assault_gun']) },
  // Stagger "HE Shell" on its splash shell (the splash stagger, SIM-B3's K3b): every third shell staggers the troop it
  // lands on, knockback 0; damage 84 → 79 (drop 1's shovers paid about 10%; 79 keeps the Trench Raider, Commando and
  // Rifleman breakpoints); no formation role (Modern has no Phalanx to front)
  assault_gun: {
    attackPatches: { 0: { shove: { every: 3, knockback: 0 }, damage: 79 } }, descKey: text('assault_gun'),
    signature: sig('assault_gun', 'shove', ['bazooka_trooper', 'gyrocopter', 'sticky_bomber']),
  },
  mortar_team: { signature: sig('mortar_team', 'longRange', ['gyrocopter', 'sticky_bomber', 'sandbag_carrier']) },
  // Fuse on its slap; attack 0 otherwise kept (124 per 2.0 s, windup 40%, melee Anti-heavy mods, Brace, priority armored)
  sticky_bomber: {
    attackPatches: { 0: { fuse: { ...FUSE } } }, descKey: text('sticky_bomber'),
    signature: sig('sticky_bomber', 'fuse', ['trench_raider', 'rifle_grenadier', 'bulldog_sergeant']),
  },
  combat_medic: { signature: sig('combat_medic', 'heal', ['ghillie_sniper', 'mortar_team']) },
  bulldog_sergeant: { signature: sig('bulldog_sergeant', 'frenzy', ['assault_gun', 'tankette', 'rifle_grenadier']) },
  // Dive, bomb, beside its bomber kit (the escort rides on it); its 2 s drop keeps today's targets at 66 → 44 to pay
  // for the dive (`vsBaseDamage` 80 kept); primed: the shared glint while the dive is ready
  dive_bomber: {
    abilities: plus('dive_bomber', DIVE_BOMB), attackPatches: { 0: { damage: 44 } }, descKey: text('dive_bomber'),
    signature: sig('dive_bomber', 'dive', ['bazooka_trooper', 'rifleman'], { primed: true }),
  },
  // Overrun (drop 2's kind) on its siege kit: small and medium troops without Brace do not block it; each it passes
  // takes 50% of its blade (14) once per 2 s and loses its windup
  bulldozer: {
    abilities: plus('bulldozer', { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }), descKey: text('bulldozer'),
    signature: sig('bulldozer', 'overrun', ['bazooka_trooper', 'sticky_bomber', 'tankette']),
  },
  // Aimed Shot: a 70% windup of its 4.0 s (a 2.8 s aim) and the sight line; 180 damage, range 360 and back-line
  // priority kept
  ghillie_sniper: {
    attackPatches: { 0: { windupPct: 70, aim: true } }, descKey: text('ghillie_sniper'),
    signature: sig('ghillie_sniper', 'aimedShot', ['sandbag_carrier', 'smg_squad', 'gyrocopter']),
  },
  // Flying carpet bomber, kept: `variant: 'carpet'` so the count reads it apart from the Gyrocopter's gunship (the chip
  // still reads Flying); data unchanged; its line gains the mech suffix (text only)
  sky_fortress: {
    descKey: text('sky_fortress'), signature: sig('sky_fortress', 'flying', ['gyrocopter', 'smg_squad', 'bazooka_trooper'], { variant: 'carpet' }),
  },
};

/** Drop 3's Modern half (milestone C3a): see the module comment. */
export const drop3Modern: SignatureOverlay = {
  drop: 3,
  units: modernPatches,
  newUnits: [],
  meta: {
    // PLAN-3 6.8's teaching node (UI-3; the D3 lead's ruling on docs/requests/d3-ui-warpath-dive-node.md): Modern L2's
    // tip teaches the Dive, where Boomsworth fields the Dive Bomber (AI-3's change on d3-ai; until it merges the bot
    // never trains one, so the switch-on waits for it)
    warPathLevels: { 'wp.modern.l02': { teaches: 'dive' } },
  },
};

/** Dive, strafe (A18.17.18): every 8 s, a 2 s telegraph, a 120 lu strip, 70 to at most 4 troops on it; no escort (it obeys its stance). */
const DIVE_STRAFE: AbilityDef = {
  kind: 'dive', everyMs: 8000, searchLu: 200, minTargets: 2, telegraphMs: 2000, shape: 'strafe', halfLu: 60, damage: 70,
  dmgType: 'laser', maxTargets: 4, sideLockoutMs: 2000,
};

/** What hardlight stops (A18.17.3): lasers, bullets and pierce; an EMP switches it off (A18.17.18). */
const HARDLIGHT_COVER: AbilityDef = { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true };

/** Hook (A18.17.18): the first hit of each fight pulls 40 lu, at no extra damage. */
const RING_PULL: AbilityDef = { kind: 'firstHitBonus', multBp: 10000, knockback: -40, idleResetMs: 2000 };

/** `n` × num / den to a whole number, half away from zero, as the merge's rescale rounds (the interface's ratio rule). */
function ratio(n: number, num: number, den: number): number {
  const a = Math.abs(n) * num * 2 + den;
  return Math.sign(n) * Math.floor(a / (den * 2));
}

/**
 * The merged Future's patches (A18.17.18 "The roster: the merged Future") over `rows`, item 15's merged rows. Every
 * number a row already has is written as a delta from it: a ratio, an added field, or an ability list rebuilt from the
 * row's own. What is set outright: the fields of `MERGE15_DROP3_FIELDS` (and the Crab Mech's cleave, which item 15 adds
 * to that list: `docs/feedback/d3-content.md`, "Yes, C3b") and the numbers of kinds the row does not have. Exported as
 * a function so the patch-only test can rebuild it over perturbed rows.
 */
export function futurePatches(rows: Readonly<Record<CardId, UnitDef>>): Record<CardId, UnitPatch> {
  const row = (id: CardId): UnitDef => {
    const u = rows[id];
    if (!u) throw new Error(`Signature drop 3: no merged Future unit "${id}"`);
    return u;
  };
  const swing = (id: CardId): AttackDef => {
    const a = row(id).attacks[0];
    if (!a) throw new Error(`Signature drop 3: "${id}" has no attack`);
    return a;
  };
  /** The row's abilities without one kind, then `extra`. */
  const swap = (id: CardId, out: AbilityDef['kind'] | null, ...extra: AbilityDef[]): AbilityDef[] => {
    if (out !== null && !row(id).abilities.some((a) => a.kind === out)) throw new Error(`Signature drop 3: "${id}" has no ${out} to replace`);
    return [...cloneData(row(id).abilities.filter((a) => a.kind !== out)), ...extra];
  };
  /** The row's abilities with fields added to one of them, its other values kept. */
  const grow = <K extends AbilityDef['kind']>(id: CardId, kind: K, fields: Partial<Extract<AbilityDef, { kind: K }>>): AbilityDef[] => {
    if (!row(id).abilities.some((a) => a.kind === kind)) throw new Error(`Signature drop 3: "${id}" has no ${kind} to change`);
    return row(id).abilities.map((a) => (a.kind === kind ? { ...cloneData(a), ...fields } : cloneData(a)));
  };
  const drone = swing('attack_drone');

  return {
    // --- The City ---
    photon_knight: { descKey: text('photon_knight'), signature: sig('photon_knight', 'barrier', ['android_pair', 'needle_gunner']) },
    // Snag: slows end every charge, the Hover Tank's included; damage kept (G1 decides)
    pulse_trooper: {
      attackPatches: { 0: { onHit: [{ kind: 'slow', magnitudeBp: 2000, durationMs: 1000 }] } }, descKey: text('pulse_trooper'),
      signature: sig('pulse_trooper', 'snag', ['barrier_trooper', 'nova_thrower']),
    },
    // Reach: the Phalanx's spear; the same damage per second in fewer, heavier blows, so its duels part from the Crab
    // Mech's (G4)
    walker_mech: {
      attackPatches: { 0: { intervalMs: 2000, damage: ratio(swing('walker_mech').damage, 2000, swing('walker_mech').intervalMs) } },
      formation: 'reach', descKey: text('walker_mech'), signature: sig('walker_mech', 'reach', ['rail_gunner', 'plasma_lancer']),
    },
    rail_gunner: { signature: sig('rail_gunner', 'pierce', ['photon_knight', 'android_pair']) },
    repair_drone: {
      abilities: grow('repair_drone', 'heal', { tags: ['mech'] }), descKey: text('repair_drone'),
      signature: sig('repair_drone', 'heal', ['needle_gunner', 'ion_ranger'], { variant: 'repair' }),
    },
    // The EMP switch: each pulse also turns hardlight Cover off for 3 s
    emp_saboteur: {
      abilities: grow('emp_saboteur', 'emp', { hardlightOffMs: 3000 }), descKey: text('emp_saboteur'),
      signature: sig('emp_saboteur', 'emp', ['star_legionnaire', 'pulse_trooper'], { primed: true }),
    },
    chrono_titan: {
      descKey: text('chrono_titan'),
      signature: sig('chrono_titan', 'daze', ['antimatter_rifler', 'plasma_lancer', 'holo_projector'], { primed: true }),
    },
    // Stays `bio` and its line never says mech (the tag audit: the age's light chaff and vanguard)
    android_pair: { signature: sig('android_pair', 'squad', ['ion_ranger', 'asteroid_golem']) },
    // Hardlight Cover in place of its Guard resist; a wall's shape (HP × 6/5, damage × 36/47): it outlasts and barely
    // hurts, so its duels part from the White Knight's (G4)
    barrier_trooper: {
      hp: ratio(row('barrier_trooper').hp, 6, 5), attackPatches: { 0: { damage: ratio(swing('barrier_trooper').damage, 36, 47) } },
      abilities: swap('barrier_trooper', 'resist', cloneData(HARDLIGHT_COVER)), formation: 'cover', descKey: text('barrier_trooper'),
      signature: sig('barrier_trooper', 'cover', ['nova_thrower', 'needle_gunner', 'emp_saboteur']),
    },
    // Raider; seventh to hold back (HOLD-BACK above). Base damage double its hit, so its "double" is true
    hover_bike: raider('hover_bike', ['photon_knight', 'star_legionnaire'], { 0: { vsBaseDamage: 2 * swing('hover_bike').damage } }, row('hover_bike')),
    needle_gunner: {
      attackPatches: { 0: { shatter: true } }, descKey: text('needle_gunner'),
      signature: sig('needle_gunner', 'shatter', ['nova_thrower', 'walker_mech']),
    },
    // Hardened in place of its cleave (the Moon Rock keeps that)
    crab_mech: {
      attackPatches: { 0: { cleave: undefined } }, abilities: swap('crab_mech', null, { kind: 'hardened', perHit: 16 }), descKey: text('crab_mech'),
      signature: sig('crab_mech', 'hardened', ['needle_gunner', 'antimatter_rifler']),
    },
    arc_lobber: { signature: sig('arc_lobber', 'longRange', ['jetpack_trooper', 'warp_stalker']) },
    // Burn at drop 2's tuned number, not the design's 15%: one keyword, one rule (the C3b review's question 8). No
    // formation role: the Can Opener is the Anti-heavy that stands in a Phalanx
    plasma_lancer: {
      attackPatches: { 0: { onHit: [{ ...BURN }] } }, descKey: text('plasma_lancer'),
      signature: sig('plasma_lancer', 'burn', ['android_pair', 'photon_knight']),
    },
    overclock_engineer: { signature: sig('overclock_engineer', 'aura', ['warp_stalker', 'star_mortar']) },
    holo_projector: { descKey: text('holo_projector'), signature: sig('holo_projector', 'summon', ['ion_ranger', 'warp_stalker'], { variant: 'decoys' }) },
    jetpack_trooper: { signature: sig('jetpack_trooper', 'flying', ['pulse_trooper', 'needle_gunner']) },
    // Aimed Shot: a 70% windup of its 3.5 s (a 2.45 s charge) and the sight line
    particle_cannon: {
      attackPatches: { 0: { windupPct: 70, aim: true } }, descKey: text('particle_cannon'),
      signature: sig('particle_cannon', 'aimedShot', ['warp_stalker', 'emp_saboteur']),
    },
    overload_android: { descKey: text('overload_android'), signature: sig('overload_android', 'frenzy', ['antimatter_rifler', 'plasma_lancer']) },
    // Riders in place of its summon: the Attack Drone's own gun at three quarters of its hit, since riders cannot be
    // shot down as the drones could; the drones fly on when it falls
    drone_carrier: {
      abilities: swap('drone_carrier', 'summon', {
        kind: 'riders', count: 2, onDeathSpawn: 'attack_drone', attack: { ...cloneData(drone), damage: ratio(drone.damage, 3, 4) },
      }),
      descKey: text('drone_carrier'), signature: sig('drone_carrier', 'riders', ['antimatter_rifler', 'plasma_lancer']),
    },
    // A hologram is no machine: no healer treats it, the EMP does not stun it, Anti-heavies do not pick it first
    holo_decoy: { tags: row('holo_decoy').tags.filter((t) => t !== 'mech') },

    // --- The Fleet ---
    // Stagger in place of its deflector resist (the disc becomes the bash); damage × 9/10, drop 1's price for a shove
    star_legionnaire: {
      attackPatches: { 0: { shove: { every: 3, knockback: 0 }, damage: ratio(swing('star_legionnaire').damage, 9, 10) } },
      abilities: swap('star_legionnaire', 'resist'), formation: 'shove', descKey: text('star_legionnaire'),
      signature: sig('star_legionnaire', 'shove', ['asteroid_golem', 'ion_ranger']),
    },
    ion_ranger: { signature: sig('ion_ranger', 'ricochet', ['barrier_trooper', 'warp_stalker']) },
    // Momentum, the Tankette's numbers; no formation role (a ranged charger, A18.17.18 "Formations")
    hover_tank: { abilities: swap('hover_tank', null, cloneData(TRACKED_RUSH)), descKey: text('hover_tank'), signature: sig('hover_tank', 'momentum', ['graviton_halberdier', 'android_pair']) },
    graviton_halberdier: {
      abilities: swap('graviton_halberdier', null, cloneData(RING_PULL)), formation: 'reach', descKey: text('graviton_halberdier'),
      signature: sig('graviton_halberdier', 'hook', ['star_legionnaire', 'android_pair']),
    },
    // War Cry (its shields, built): the chip and the line only
    starwarden: { descKey: text('starwarden'), signature: sig('starwarden', 'warCry', ['needle_gunner', 'warp_stalker']) },
    warp_stalker: { signature: sig('warp_stalker', 'leap', ['asteroid_golem', 'star_legionnaire']) },
    mothership: { descKey: text('mothership'), signature: sig('mothership', 'callIn', ['rail_gunner', 'needle_gunner']) },
    // Overrun, small; slower than the Hover Biker and no raider: half damage to bases, where the design only dropped its
    // bonus (its rush won 80-87% against tier VII, 14% at half; the C3b review's question 6)
    void_skimmer: {
      speed: 90, attackPatches: { 0: { vsBaseDamage: ratio(swing('void_skimmer').damage, 1, 2) } },
      abilities: swap('void_skimmer', null, { kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }), descKey: text('void_skimmer'),
      signature: sig('void_skimmer', 'overrun', ['hover_bike', 'graviton_halberdier']),
    },
    nova_thrower: { signature: sig('nova_thrower', 'lob', ['pulse_trooper', 'jetpack_trooper']) },
    // Volley, a row: the merged shell's damage split over three stars, 40 lu apart, each a smaller splash
    star_mortar: {
      attackPatches: {
        0: {
          volley: 3, volleyStepLu: 40, splashRadius: 25, damage: ratio(swing('star_mortar').damage, 1, 3),
          vsBaseDamage: ratio(swing('star_mortar').vsBaseDamage ?? swing('star_mortar').damage, 1, 3),
        },
      },
      descKey: text('star_mortar'), signature: sig('star_mortar', 'volley', ['warp_stalker', 'star_fighter']),
    },
    antimatter_rifler: {
      attackPatches: { 0: { focus: { stepBp: 3000, maxBp: 25000, resetMs: 2000 } } }, descKey: text('antimatter_rifler'),
      signature: sig('antimatter_rifler', 'focus', ['android_pair', 'holo_projector']),
    },
    // Dive, strafe; its twin lasers × 5/6 pay for it
    star_fighter: {
      attackPatches: { 0: { damage: ratio(swing('star_fighter').damage, 5, 6) } }, abilities: swap('star_fighter', null, cloneData(DIVE_STRAFE)),
      descKey: text('star_fighter'), signature: sig('star_fighter', 'dive', ['rail_gunner', 'needle_gunner'], { primed: true }),
    },

    // --- The Moon ---
    // Death Blast in place of its Guard resist. Its named counters are measured ones: the design's shooters lose to it
    crystal_guard: {
      abilities: swap('crystal_guard', 'resist', { kind: 'onDeathExplode', damage: 120, radius: 60 }), descKey: text('crystal_guard'),
      signature: sig('crystal_guard', 'deathBlast', ['asteroid_golem', 'crab_mech']),
    },
    moonlings: {
      abilities: swap('moonlings', null, { kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }), descKey: text('moonlings'),
      signature: sig('moonlings', 'backstep', ['ion_ranger', 'walker_mech']),
    },
    // Living rock, no machine: the Tendril Nurse mends it, the Repair Drone and the EMP pass it by
    asteroid_golem: {
      tags: row('asteroid_golem').tags.map((t) => (t === 'mech' ? 'bio' : t)),
      signature: sig('asteroid_golem', 'cleave', ['antimatter_rifler', 'plasma_lancer']),
    },
    bio_weaver: {
      abilities: grow('bio_weaver', 'heal', { tags: ['bio'] }), descKey: text('bio_weaver'),
      signature: sig('bio_weaver', 'heal', ['plasma_lancer', 'warp_stalker'], { variant: 'mend' }),
    },
    void_whisperer: { signature: sig('void_whisperer', 'dread', ['star_mortar', 'warp_stalker']) },
    swarm_matron: { descKey: text('swarm_matron'), signature: sig('swarm_matron', 'summon', ['ion_ranger', 'nova_thrower'], { variant: 'brood' }) },
    // Three of one Nanny's brood form a Pack
    swarmling: { formation: 'beast' },
    // Sunder by a pulse: it marks instead of stunning (a mark of 20% for 4 s)
    gravity_sage: {
      abilities: grow('gravity_sage', 'timeStop', { freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] }),
      descKey: text('gravity_sage'), signature: sig('gravity_sage', 'sunder', ['warp_stalker', 'star_mortar'], { primed: true }),
    },
    star_leviathan: { signature: sig('star_leviathan', 'cone', ['antimatter_rifler', 'swarm_matron']) },
  };
}

/**
 * Drop 3's Future half (milestone C3b): see the module comment. The plan swaps (A18.17.18 "Generals") on item 15's City
 * plans: Rook fields the EMP Saboteur in place of one of his four Anti-heavies, Kettle the Hover Tank, a charger, in
 * place of the Walker Mech. The other cards the design names are in those plans already (Boomsworth's Night Light, Moss's
 * Barrier Trooper, Kettle's Hover Biker and Board Bandit, Tempest's Beacon Keeper and Sky Hermit).
 */
export const drop3Future: SignatureOverlay = {
  drop: 3,
  mergedRows: true,
  units: futurePatches(mergedFutureRows),
  newUnits: [],
  meta: {
    planSwaps: [
      { general: 'rook', age: 'future', out: 'plasma_lancer', in: 'emp_saboteur' },
      { general: 'kettle', age: 'future', out: 'walker_mech', in: 'hover_tank' },
    ],
  },
};

/** Drop 3: both halves. The switch-on can list one half alone if a kind of the other fails its gates late (PLAN-3 11). */
export const drop3: SignatureOverlay = {
  ...drop3Future,
  units: { ...drop3Modern.units, ...drop3Future.units },
  meta: { ...drop3Future.meta, warPathLevels: { ...drop3Modern.meta?.warPathLevels, ...drop3Future.meta?.warPathLevels } },
};
