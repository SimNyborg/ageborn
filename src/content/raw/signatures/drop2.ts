/**
 * Signature drop 2 (DESIGN A18.17.17, queue items 51 and 52; docs/signatures/PLAN-2.md): Gunpowder and Industrial,
 * and three drop-1 Legendaries' showpieces, behind its own release switch (`index.ts`, A18.17.13). It applies on top
 * of drop 1 (`contentFor({ signatures: 2 })` plays drops 1 and 2).
 *
 * - Every collectable card of the two ages gets its signature (`item51-signatures.md` 7.4 and 7.5, as amended in
 *   A18.17.17): the family its keyword chip shows, its "Strong:" and "Weak:" lines and its named counters (the
 *   roster's "Weak vs" cards of its own age; gate G2 judges them on drop 2's own matrix, X2). F2's job 3 renamed the
 *   ones that lost on X2's final matrix (sig2-745cfbe2) to cards that win there (`docs/signatures/reports/
 *   d2-job3-reread.md`); the Hussar keeps its three, as no Gunpowder card beats it (G3). Named counters are
 *   presentation: X2's inputs and the replays never read them. The bots read only those of Cover and stagger cards
 *   (`coverAnswers`, `lineAnswers`), and job 3 left those alone.
 * - A changed card gets its new mechanic as a patch over today's row (only what changes; every other number stays
 *   today's) and its new card text (`card.<id>.sig.desc`); a kept card keeps its row and text.
 * - The showpieces: the Mammoth Matriarch's Overrun, the Hydra's Rampage and the Lindworm's Burn. They keep drop 1's
 *   "Strong:" and "Weak:" lines and named counters; their keyword chip shows the new family.
 * - `economy.formation.links` gains the Firing Line and the Square (drop 1's Shield Wall, Phalanx, Wedge and Pack
 *   stay as drop 1 sets them), `economy.burn` and `economy.spotting`.
 * - No General's War Plan needs a swap: drop 2 adds no card and removes none (A18.17.17).
 *
 * Numbers are starting values (A18.17.17); drop 2's per-card rows (gate G1) tune them on its own matrix. Where the
 * design gives a range or leaves a number open, the value chosen is noted on its row and in
 * `docs/signatures/reports/d2-content.md`.
 *
 * THE RAIDER HOLD-BACK (A18.17.12, owner-approved; A18.17.17: drop 2's raiders follow drop 1's order after the
 * Brigand): 4. Powder Monkey (Gunpowder), 5. Dispatch Rider (Industrial). A held-back raider is a one-line change in
 * this file: add its id to `HELD_BACK` (search "HOLD-BACK"); the card then keeps today's behaviour and text under
 * its Raider chip.
 */
import type { AbilityDef, SignatureDef, SignatureFamily, StatusApply, UnitDef } from '@/contracts/content';
import type { CardId } from '@/contracts/ids';
import { cloneData } from '../../util';
import { bronze } from '../bronze';
import { gunpowder } from '../gunpowder';
import { industrial } from '../industrial';
import { medieval } from '../medieval';
import { stone } from '../stone';
import type { SignatureOverlay, UnitPatch } from './index';

/** A card's signature (A18.17.1): its family, its "Strong:" and "Weak:" keys and its named counters. */
function sig(id: CardId, family: SignatureFamily, counters: CardId[]): SignatureDef {
  return { family, strongKey: `card.${id}.strong`, weakKey: `card.${id}.weak`, counters };
}

/** The drop's card text of a card whose text changes (A18.17.9). */
const text = (id: CardId): string => `card.${id}.sig.desc`;

const TABLES = [stone, bronze, medieval, gunpowder, industrial];

/** Today's row of a unit (the raw tables, before any drop), so a patch that adds to a list keeps today's entries. */
function today(id: CardId): UnitDef {
  for (const t of TABLES) {
    const u = t.units.find((x) => x.id === id);
    if (u) return u;
  }
  throw new Error(`Signature drop 2: no unit "${id}"`);
}

/** Today's abilities of a unit, copied, with `extra` appended. */
function plus(id: CardId, ...extra: AbilityDef[]): AbilityDef[] {
  return [...cloneData(today(id).abilities), ...extra];
}

/**
 * Momentum (A18.17.3): today's ×2 and knockback and a 120 lu run-up; drop 2's chargers charge at +25% pace by default
 * (F2 round 2: at drop 1's +50% the Cuirassier closed on braced Grenadiers so fast that they won 25% of the lane row
 * against 83%). `chargeSpeedBp` per card: the Steam Golem runs at its own pace (F2 round 3).
 */
function momentum(knockback: number, chargeSpeedBp = 2500): AbilityDef {
  return { kind: 'firstHitBonus', multBp: 20000, knockback, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp };
}

/** A War Cry (A18.17.3): every `everyMs` up to 8 allies within `radius` get the timed boons; no shield. */
function warCry(everyMs: number, radius: number, statuses: StatusApply[]): AbilityDef {
  return { kind: 'periodicShieldAura', everyMs, radius, maxTargets: 8, shield: 0, durationMs: statuses[0]?.durationMs ?? 4000, statuses };
}

/** Shove (A18.17.17): drop 2's shove staggers only, as drop 1's (knockback 0). */
const SHOVE = { every: 3, knockback: 0 } as const;

/** What a steel shield stops (A18.17.3): bullets and pierce (bolts, harpoons); 1,500 bp, F2's G1 tuning (run 1's 2,500). */
const STEEL_COVER: Extract<AbilityDef, { kind: 'cover' }> = { kind: 'cover', behindLu: 60, bp: 1500, stops: ['bullet', 'pierce'] };

/** Focus (A18.17.17; F2's G1 tuning): +20% per consecutive hit on one target, up to ×2, reset by 2 s without a hit. */
const FOCUS = { stepBp: 2000, maxBp: 20000, resetMs: 2000 } as const;

/** Burn (A18.17.17; F2's G1 tuning, run 1's 15%): 4% of the hit per second for 3 s. */
export const BURN: StatusApply = { kind: 'burn', magnitudeBp: 400, durationMs: 3000 };

/**
 * HOLD-BACK (A18.17.12, owner-approved): add a raider's id here to hold its raid back. Drop 2's order follows drop 1's
 * (Torch Runner, Thracian Raider, Brigand; `drop1.ts`): 4. `powder_monkey`, 5. `dispatch_rider`. Its patch then loses
 * the `raider` ability and its new card text, so it keeps today's behaviour and text (fast, double damage to bases,
 * fights what it meets) under its Raider chip; its `card.<id>.sig.desc` string goes unused (the content strings test
 * names it for deletion). The round that ships a raid re-reads every card that names the raider as its counter: the
 * Voltigeurs name the Powder Monkey as fast melee that catches them (F2 job 3), and a raider runs past shooters.
 */
const HELD_BACK: ReadonlySet<CardId> = new Set<CardId>(['powder_monkey', 'dispatch_rider']);

/**
 * A raider's patch (A18.17.3), or a held-back raider's (see {@link HELD_BACK}): today's other abilities stay (the
 * Powder Monkey's cask). A raider with its raid runs past shooters and supports, so its named counters are melee troops
 * that stop it, and only the raider scenario judges them. A held-back raider fights what it meets, so X2 judges its
 * named counters (F2 job 3): both name heavies within melee reach, which also stop it if its raid ships.
 */
function raider(id: CardId, counters: CardId[], hp?: number): UnitPatch {
  const signature = sig(id, 'raider', counters);
  if (HELD_BACK.has(id)) return { signature };
  // `hp`: the raider's own HP from the G1 tuning (F2; a held-back raider keeps today's row)
  return { abilities: [{ kind: 'raider' }, ...cloneData(today(id).abilities)], ...(hp === undefined ? {} : { hp }), descKey: text(id), signature };
}

const gunpowderPatches: Record<CardId, UnitPatch> = {
  // Hook "Boarding Hook": today's pull (20 lu) and text (F2: the drop's 40 lu made the Cuirassier, one of its
  // named counters, lose the duel, 36% against 69% on drop 1's content)
  corsair: { signature: sig('corsair', 'hook', ['cuirassier', 'dragoon']) },
  // The Firing Line and the Square (the line role); its row stays today's
  fusilier: { formation: 'line', descKey: text('fusilier'), signature: sig('fusilier', 'firingLine', ['coehorn_crew', 'bronze_cannon', 'hussar']) },
  // Momentum: run-up 120, +25% pace, ×2, knockback 30 (today's)
  cuirassier: { abilities: [momentum(30)], formation: 'charger', descKey: text('cuirassier'), signature: sig('cuirassier', 'momentum', ['grenadier', 'dragoon', 'hussar']) },
  // HP 262 (today's 253; DROP2-NUMBERS): inside Smoke Screen a Cuirassier one card level up dealt 339.7 with its
  // charge and one plain hit against 328.9 HP at L7, so the mono Anti-heavy lane row fell to 13.8%; 262 is 340.6 at L7
  grenadier: { hp: 262, signature: sig('grenadier', 'lob', ['corsair', 'highlander', 'voltigeurs']) },
  field_surgeon: { signature: sig('field_surgeon', 'heal', ['hussar', 'coehorn_crew']) },
  // Siege range: range 600 (item51 7.4), minimum 150, one ball every 5 s (the design's 5-6 s, as drop 1's Scorpion
  // and Mangonel), today's damage and splash 50 (the design's 50-60), a quarter of its damage to bases (110 / 4,
  // rounded down), ground only
  bronze_cannon: {
    attackPatches: { 0: { range: 600, minRange: 150, intervalMs: 5000, vsBaseDamage: 27 } }, descKey: text('bronze_cannon'),
    signature: sig('bronze_cannon', 'siegeRange', ['hussar', 'balloon_admiral']),
  },
  balloon_admiral: { signature: sig('balloon_admiral', 'flying', ['fusilier', 'voltigeurs']) },
  // Frenzy "Highland Fury" (replaces its Guard resist): below half health +30% damage and +20% attack speed, the
  // Minotaur's numbers; HP 330 (today's 360: F2's G1 tuning)
  highlander: {
    hp: 330, abilities: [{ kind: 'frenzy', belowHpBp: 5000, damageBp: 3000, attackSpeedBp: 2000 }], descKey: text('highlander'),
    signature: sig('highlander', 'frenzy', ['coehorn_crew', 'cuirassier', 'mesmerist']),
  },
  // Raider; fourth to hold back, and held back (owner, F2 round 3: HOLD-BACK above), so today's card under its chip.
  // Its raid, if it ships: the cask stays, HP 340 (today's 262: F2's G1 tuning). Held back, it fights what it meets, so
  // X2 judges its counters (F2 job 3): the two Common heavies win (Dragoon 74.8, Cuirassier 68.7), where the Corsair
  // and the Highlander lost (42.3, 40.4); both stop it within melee reach, so they stay right if the raid ships
  powder_monkey: raider('powder_monkey', ['cuirassier', 'dragoon'], 340),
  // Backstep: within 30 lu of enemy melee, a 60 lu hop back over 0.3 s, every 5 s at most; each skirmisher alone.
  // HP 50 and damage 18 a skirmisher (today's 73 and 19: F2's G1 tuning)
  voltigeurs: {
    hp: 50, attackPatches: { 0: { damage: 18 } }, abilities: [{ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }], descKey: text('voltigeurs'),
    signature: sig('voltigeurs', 'backstep', ['coehorn_crew', 'powder_monkey', 'hussar']),
  },
  blunderbuss: { signature: sig('blunderbuss', 'cone', ['fusilier', 'coehorn_crew', 'hussar']) },
  // Hardened 3 and HP 740 (F2's G1 tuning; run 1's Hardened 9, about 25% of the Gunpowder starter Infantry's hit, and
  // today's 820 read +9.5); it keeps its carbine
  dragoon: { hp: 740, abilities: [{ kind: 'hardened', perHit: 3 }], descKey: text('dragoon'), signature: sig('dragoon', 'hardened', ['grenadier', 'coehorn_crew', 'hussar']) },
  coehorn_crew: { signature: sig('coehorn_crew', 'longRange', ['hussar', 'balloon_admiral', 'bronze_cannon']) },
  // Aimed Shot: a 70% windup of its 2.0 s (a 1.4 s aim, A18.17.17) and the sight line, with the class kit
  wall_gunner: {
    attackPatches: { 0: { windupPct: 70, aim: true } }, descKey: text('wall_gunner'),
    signature: sig('wall_gunner', 'aimedShot', ['corsair', 'highlander', 'hussar']),
  },
  drummer_boy: { signature: sig('drummer_boy', 'aura', ['hussar', 'coehorn_crew']) },
  bagpiper: { signature: sig('bagpiper', 'dread', ['hussar', 'coehorn_crew']) },
  rocket_cart: { signature: sig('rocket_cart', 'volley', ['hussar', 'cuirassier']) },
  hussar: { signature: sig('hussar', 'leap', ['fusilier', 'mesmerist', 'highlander']) },
  mesmerist: { signature: sig('mesmerist', 'daze', ['coehorn_crew', 'bronze_cannon']) },
  // War Cry "Forward!" (replaces the always-on +15% damage aura): every 7 s (F2; run 1's 10 s) up to 8 allies within
  // 200 lu move 20% faster and hit 15% harder for 4 s (the Elk Chieftain's boons, at the Marshal's own radius); the
  // call-in and the cleave stay
  grand_marshal: {
    abilities: [
      warCry(7000, 200, [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }]),
      ...cloneData(today('grand_marshal').abilities.filter((a) => a.kind !== 'aura')),
    ],
    descKey: text('grand_marshal'), signature: sig('grand_marshal', 'warCry', ['coehorn_crew', 'rocket_cart']),
  },
};

const industrialPatches: Record<CardId, UnitPatch> = {
  // Shatter (replaces Big Wrench, its ×1.5 first hit); its blunt kit and damage stay (F2: a damage change would move
  // the Industrial levy, which takes the age's Infantry numbers)
  riveter: { attackPatches: { 0: { shatter: true } }, abilities: [], descKey: text('riveter'), signature: sig('riveter', 'shatter', ['steam_golem', 'steam_tractor', 'armoured_car']) },
  // The Firing Line (the line role; the sim's Square takes every line card, so it squares up too)
  carbineer: { formation: 'line', descKey: text('carbineer'), signature: sig('carbineer', 'firingLine', ['trench_mortar', 'alpine_climber', 'steam_golem']) },
  // Momentum "Piston Punch": run-up 120, ×2, knockback 30 (today's)
  // F2 round 3: no faster run. Any extra charge pace put the Golem's slot 4-5 points over today's and widened the
  // Industrial camp row's Final Bell gap to -13 (GATES' bisection); at its own pace both land
  steam_golem: { abilities: [momentum(30, 0)], formation: 'charger', descKey: text('steam_golem'), signature: sig('steam_golem', 'momentum', ['coal_miners', 'steam_driller', 'harpoon_gunner']) },
  harpoon_gunner: { signature: sig('harpoon_gunner', 'hook', ['riveter', 'coal_miners', 'iron_mantlet']) },
  // Sunder kept; its marks now also spot for Long range and siege range (`economy.spotting` below)
  flare_spotter: { descKey: text('flare_spotter'), signature: sig('flare_spotter', 'spotting', ['alpine_climber', 'trench_mortar']) },
  // Tunnel (the item 8 prototype): dig 1 s, surface 40 lu before the enemy gate after a 1.5 s telegraph, powers at
  // 50%; its siege rules and death blast stay. Stopped by melee kept at the gate (the roster's Steam Hammer is a turret)
  sapper: {
    abilities: plus('sapper', { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 }), descKey: text('sapper'),
    signature: sig('sapper', 'tunnel', ['riveter', 'coal_miners']),
  },
  land_dreadnought: { signature: sig('land_dreadnought', 'riders', ['trench_mortar']) },
  coal_miners: { signature: sig('coal_miners', 'squad', ['spark_scientist', 'armoured_car', 'steam_tractor']) },
  // Cover with a steel shield (bullets and pierce; replaces its Guard resist); HP 410 (today's 420: F2's G1 tuning,
  // its Cover no longer moved its row; round 3's 380 read 10 points under drop 1's row, 410 lands it)
  iron_mantlet: {
    hp: 410, abilities: [STEEL_COVER], formation: 'cover', descKey: text('iron_mantlet'),
    signature: sig('iron_mantlet', 'cover', ['bomb_bowler', 'trench_mortar', 'riveter']),
  },
  // Raider; fifth to hold back, and held back (owner, F2 round 3: HOLD-BACK above), so today's card under its chip.
  // Its raid, if it ships: HP 385 (today's 325: F2's G1 tuning). Held back, X2 judges its counters (F2 job 3): the two
  // Common heavies win (Steam Golem 68.4, Steam Tractor 60.6), where the Riveter and the Coal Miners lost (52.0, 37.4)
  dispatch_rider: raider('dispatch_rider', ['steam_golem', 'steam_tractor'], 385),
  bomb_bowler: { signature: sig('bomb_bowler', 'lob', ['carbineer', 'alpine_climber']) },
  // Shove "Plough" (A18.17.17): every third scoop staggers (knockback 0); its cleave goes, and it hits harder for it:
  // 78 per 1.5 s (today's 65: F2's G1 tuning)
  steam_tractor: {
    attackPatches: { 0: { shove: SHOVE, cleave: undefined, damage: 78 } }, formation: 'shove', descKey: text('steam_tractor'),
    signature: sig('steam_tractor', 'shove', ['steam_driller', 'harpoon_gunner', 'trench_mortar']),
  },
  // Only the Alpine Climber of the roster's three is an Industrial card (the Iron Horse and Railway Gun are Modern):
  // one answer, a G3 question for drop 2's matrix
  trench_mortar: { signature: sig('trench_mortar', 'longRange', ['alpine_climber']) },
  // Focus "Drill": +20% per consecutive hit, up to ×2, reset by 2 s without a hit, on a lighter drill (32, today's 50:
  // F2's G1 tuning). The Phalanx's drill behind an
  // Iron Mantlet (reach): its drill reaches 50 lu (was 40), the reach role's second rank (A18.17.5), so it strikes
  // over the Mantlet from the whole link distance
  steam_driller: {
    attackPatches: { 0: { focus: FOCUS, range: 50, damage: 32 } }, formation: 'reach', descKey: text('steam_driller'),
    signature: sig('steam_driller', 'focus', ['riveter', 'coal_miners', 'clockwork_tinker', 'spark_scientist']),
  },
  bandmaster: { signature: sig('bandmaster', 'aura', ['alpine_climber', 'trench_mortar']) },
  clockwork_tinker: { signature: sig('clockwork_tinker', 'summon', ['bomb_bowler', 'alpine_climber']) },
  // Hardened 11 (an Epic, about a third of the starter Infantry's hit: A18.17.3; F2 round 3, run 1's 12)
  armoured_car: {
    abilities: [{ kind: 'hardened', perHit: 11 }], descKey: text('armoured_car'),
    signature: sig('armoured_car', 'hardened', ['harpoon_gunner', 'steam_driller']),
  },
  alpine_climber: { signature: sig('alpine_climber', 'leap', ['steam_golem', 'steam_tractor']) },
  spark_scientist: { signature: sig('spark_scientist', 'daze', ['trench_mortar', 'bomb_bowler']) },
  armoured_train: { signature: sig('armoured_train', 'frenzy', ['harpoon_gunner', 'steam_driller', 'clockwork_tinker']) },
};

/**
 * The drop-1 Legendaries' showpieces (A18.17.17): each keeps its row and gains its drop-2 kind; drop 1's named
 * counters stay (braced Anti-heavies stop the Mammoth; early burst beats the Hydra and the Lindworm).
 */
const showpieces: Record<CardId, UnitPatch> = {
  // Overrun: small and medium troops without Brace do not block her; each she passes takes 50% of her stomp once per
  // 2 s and loses its windup. Her stomp and riders stay
  mammoth_matriarch: {
    abilities: plus('mammoth_matriarch', { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }), descKey: text('mammoth_matriarch'),
    signature: sig('mammoth_matriarch', 'overrun', ['spear_hunter', 'boulder_hurler']),
  },
  // Rampage: each kill +10% damage (inside the cap) and one more bite target, at most 2 stacks (3 bites → 5); its
  // bites and venom stay
  hydra: {
    abilities: plus('hydra', { kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 }), descKey: text('hydra'),
    signature: sig('hydra', 'rampage', ['belly_bowman', 'phalangite']),
  },
  // Burn: its breath sets every enemy it hits burning
  // Its named counters are drop 1's (F1 renamed them on the final drop-1 matrix: the Pikeman and Crossbowman lost)
  lindworm: { attackPatches: { 0: { onHit: [BURN] } }, descKey: text('lindworm'), signature: sig('lindworm', 'burn', ['warhammer_sergeant', 'kennel_master', 'ursa_paladin']) },
};

export const drop2: SignatureOverlay = {
  drop: 2,
  units: { ...showpieces, ...gunpowderPatches, ...industrialPatches },
  newUnits: [],
  economy: {
    // A18.17.17 starting values; drop 1's links stay (a deep patch adds these two)
    formation: {
      links: {
        firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
        square: { min: 2, triggerLu: 200, holdMs: 2000, vsChargeBp: 10000, fireRateBp: 10000, speedBp: 5000 },
      },
    },
    burn: { healBp: 5000 },
    spotting: { extraLu: 100, marks: ['mark'] },
  },
  meta: {
    // DROP2-NUMBERS (docs/reports/cloud-drop2-4b.md, PLAN 10.9): Ledger's two Industrial levels ended 17-30 points
    // easier for a new player on drop 2; these bot levels put both decks within 10 of drop 1. The teaching nodes go
    // where the level shows the rule: the Firing Line forms in 81-89% of Gunpowder L2's matches (the Square in none),
    // the Square in about a third of Gunpowder L8's (the seed scan, DROP2-PLAY-REVIEW S2-2).
    warPathLevels: {
      'wp.gunpowder.l02': { teaches: 'firingLine' },
      'wp.gunpowder.l08': { teaches: 'square' },
      'wp.industrial.l02': { botLevel: 6 },
      'wp.industrial.l09': { botLevel: 7 },
    },
  },
};
