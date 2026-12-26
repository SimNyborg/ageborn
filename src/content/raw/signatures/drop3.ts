/**
 * Signature drop 3 (DESIGN A18.17.18, queue items 51 and 52; docs/signatures/PLAN-3.md): Modern and the merged Future
 * Age, behind its own release switch (`index.ts`, A18.17.13). It applies on top of drops 1 and 2
 * (`contentFor({ signatures: 3 })` plays drops 1 to 3).
 *
 * The drop has two parts, so the switch-on can ship one age alone if a kind fails its gates late (PLAN-3 11):
 * - {@link drop3Modern} (milestone C3a, this module): every Modern card's signature (A18.17.18 "The roster: Modern"):
 *   its family, its "Strong:" and "Weak:" keys and its named counters; a changed card's new mechanic as a patch over
 *   today's row (only what changes) and its new card text (`card.<id>.sig.desc`); the Sandbag Carrier's `cover` role.
 * - `drop3Future` (milestone C3b, not built yet): the 40 merged Future cards as deltas over item 15's merged rows
 *   (PLAN-3 7a, `docs/requests/sig3-item15-interface.md`). It waits for item 15's `merge15` overlay and the agreed
 *   interface; until then `contentFor({ signatures: 3 })` compiles Modern alone and leaves the Future and Cosmic as
 *   live, unsigned (PLAN-3 section 4).
 *
 * No economy change: drop 3 adds no formation, no link rule and no bonus (A18.17.18 "Formations"). No General's Modern
 * War Plan needs a swap: every card A18.17.18 names for a General (Boomsworth the Dive Bomber, Rook the Sticky Bomber,
 * Moss the Sandbag Carrier, Kettle the Commando and the Tankette) is in that General's Modern plan today
 * (`src/content/generals.ts`; `signatures.drop3.test.ts` checks it).
 *
 * Numbers are starting values (A18.17.18); drop 3's per-card rows (gate G1) tune them on its own matrix (X3). Where the
 * design leaves a choice, the value chosen is noted on its row and in `docs/signatures/reports/d3-content.md`.
 *
 * THE RAIDER HOLD-BACK (A18.17.12, owner-approved; A18.17.18 "Raider and overrun safeguards"): drop 3's raiders follow
 * drops 1 and 2 (1 Torch Runner, 2 Thracian Raider, 3 Brigand, 4 Powder Monkey, 5 Dispatch Rider): 6. Commando
 * (Modern), 7. Hover Biker (the Future, C3b). A held-back raider is a one-line change in this file: add its id to
 * `HELD_BACK` (search "HOLD-BACK"); the card then keeps today's behaviour and text under its Raider chip.
 */
import type { AbilityDef, SignatureDef, SignatureFamily, UnitDef } from '@/contracts/content';
import type { CardId } from '@/contracts/ids';
import { cloneData } from '../../util';
import { modern } from '../modern';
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
 * Momentum (A18.17.3, A18.17.18): ×2 on the first shell after a 120 lu run-up on Charge, +50% charge pace. Knockback 0:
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
 * and 2's: 6. `commando`, 7. `hover_bike` (the Hover Biker, C3b). Its patch then loses the `raider` ability, its base
 * damage change and its new card text, so it keeps today's behaviour and text (fast, double damage to bases, fights
 * what it meets) under its Raider chip; its `card.<id>.sig.desc` string goes unused (the content strings test names
 * it for deletion).
 */
const HELD_BACK: ReadonlySet<CardId> = new Set<CardId>([]);

/**
 * A raider's patch (A18.17.3), or a held-back raider's (see {@link HELD_BACK}). Its named counters are melee troops
 * that stop it: a raider runs past shooters and supports, so only the raider scenario judges them.
 */
function raider(id: CardId, counters: CardId[], attackPatches?: UnitPatch['attackPatches']): UnitPatch {
  const signature = sig(id, 'raider', counters);
  if (HELD_BACK.has(id)) return { signature };
  return { abilities: [{ kind: 'raider' }, ...cloneData(today(id).abilities)], ...(attackPatches ? { attackPatches } : {}), descKey: text(id), signature };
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
};
