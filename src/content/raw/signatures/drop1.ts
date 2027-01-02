/**
 * Signature drop 1 (DESIGN A18.17.7, queue items 51 and 52): Stone, Bronze and Medieval with the Legion, behind the
 * release switch (`index.ts`, A18.17.13).
 *
 * - Every collectable card of the three ages gets its signature: the family its keyword chip shows, its "Strong:"
 *   and "Weak:" lines (`card.<id>.strong`, `card.<id>.weak`) and its named counters (the roster's "Weak vs" cards,
 *   gate G2). The hidden War Hound gets its new leap's signature too; the Cave Pup only its Pack role.
 * - A changed card gets its new mechanic as a patch over today's row (only what changes; every other number stays
 *   today's) and its new card text (`card.<id>.sig.desc`); a kept card keeps its row and text.
 * - The formation roles of A18.17.5, `economy.formation.links` (Shield Wall, Phalanx, Wedge and Pack; the Firing
 *   Line and the Square come with drop 2), and the Legion (A18.17.6) with its roster shape, arena, album number,
 *   General plans and the Bronze lore line.
 *
 * Numbers are starting values (A18.17.3, A18.17.6); the per-card rows (gate G1) tune them after the drop's last
 * counter regeneration. Where the design gives a range, the value chosen is noted on its row and in
 * `docs/signatures/reports/content.md`.
 *
 * Named counters (gate G2, the lead's readings of 2026-12-21 in A18.17.14): a name must beat the card (≥ 60 in the
 * drop's matrix, or its scenario where duels cannot show it). A raider names the melee troops that stop it; siege
 * range is no counter of a troop that walks inside its 150 lu, and a cheaper card that loses at equal gold is no
 * counter of a Legendary or an Epic. Where the roster's name failed that, the row names a same-age card that scores
 * ≥ 60 instead (marked "renamed"); a Legendary that no such card beats keeps its class answer and goes to tuning.
 * F1 (2026-12-23) renamed the 22 that still failed on the final matrix (sig1-2308c11b) the same way, the slows named
 * against the chargers included: a slow empties a charge but loses the fight, so a charger names the braced
 * Anti-heavies that win it (`docs/signatures/reports/f1-content.md`).
 *
 * THE RAIDER HOLD-BACK (A18.17.12, owner-approved): if raids make early games swingy for new players, the raid
 * comes off the early ages first: 1. Torch Runner (Stone), 2. Thracian Raider (Bronze), 3. Brigand (Medieval). A
 * held-back raider is a one-line change in this file: add its id to `HELD_BACK` (search "HOLD-BACK"); the card then
 * keeps today's behaviour and text (fast, double damage to bases, fights what it meets).
 */
import type { AbilityDef, SignatureDef, SignatureFamily, StatusApply, UnitDef } from '@/contracts/content';
import type { CardId } from '@/contracts/ids';
import { NEW_CARD_ARENA } from '../../cardArena';
import { rosterShape } from '../../rosterShape';
import { damageMods } from '../economy';
import type { SignatureOverlay, UnitPatch } from './index';

/** A card's signature (A18.17.1): its family, its "Strong:" and "Weak:" keys and its named counters. */
function sig(id: CardId, family: SignatureFamily, counters: CardId[]): SignatureDef {
  return { family, strongKey: `card.${id}.strong`, weakKey: `card.${id}.weak`, counters };
}

/** The drop's card text of a card whose text changes (A18.17.9). */
const text = (id: CardId): string => `card.${id}.sig.desc`;

/** What every shield of hide, bronze or wood stops (A18.17.3): blunt, pierce and slash shots. */
const SHIELD_STOPS: Extract<AbilityDef, { kind: 'cover' }> = { kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] };

/** Momentum (A18.17.3): today's ×2 and knockback, a 120 lu run-up (the card's own where given) and a +50% charge pace. */
function momentum(knockback: number, runUpLu = 120): AbilityDef {
  return { kind: 'firstHitBonus', multBp: 20000, knockback, idleResetMs: 2000, runUpLu, chargeSpeedBp: 5000 };
}

/** A War Cry (A18.17.3): every `everyMs` up to 8 allies within `radius` get the timed boons; no shield. */
function warCry(everyMs: number, radius: number, statuses: StatusApply[]): AbilityDef {
  return { kind: 'periodicShieldAura', everyMs, radius, maxTargets: 8, shield: 0, durationMs: statuses[0]?.durationMs ?? 4000, statuses };
}

/**
 * Shove (A18.17.3): every third swing staggers the target and spoils its swing; drop 1 pushes nobody (knockback 0,
 * the lead's tuning of 2026-12-21: any push opened gaps that cost the shover's other attackers their swings). The
 * shovers pay for the stagger in damage (G1, 2026-12-22): on the regenerated matrix the stagger alone made the Bonker
 * about 30 points and the Hoplite about 18 points stronger than today's, read on cards that replace them unchanged.
 */
const SHOVE = { every: 3, knockback: 0 } as const;

/** The support follow rule every drop-1 support keeps (today's numbers). */
const FOLLOW: AbilityDef = { kind: 'followSupport', behindFront: 60, soloMaxP: 200 };

/**
 * HOLD-BACK (A18.17.12, owner-approved): add a raider's id here to hold its raid back, in this order: 1.
 * `torch_runner`, 2. `thracian_raider`, 3. `brigand`. Its patch then loses the `raider` ability and its new card
 * text, so it keeps today's behaviour and text (fast, double damage to bases, fights what it meets) under its Raider
 * chip; its `card.<id>.sig.desc` string goes unused (the content strings test names it for deletion).
 */
const HELD_BACK: ReadonlySet<CardId> = new Set<CardId>([]);

/**
 * A raider's patch (A18.17.3), or a held-back raider's (see {@link HELD_BACK}). Its named counters are melee troops
 * that stop it: a raider runs past shooters and supports, so only the raider scenario judges them.
 */
function raider(id: CardId, counters: CardId[], plunderGold?: number, hp?: number): UnitPatch {
  const signature = sig(id, 'raider', counters);
  if (HELD_BACK.has(id)) return { signature };
  // `hp`: the raider's own HP from the G1 tuning (a held-back raider keeps today's row).
  return { abilities: [plunderGold === undefined ? { kind: 'raider' } : { kind: 'raider', plunderGold }], ...(hp === undefined ? {} : { hp }), descKey: text(id), signature };
}

const stone: Record<CardId, UnitPatch> = {
  // Shove "Bonk" (A18.17.7): every third swing staggers (knockback 0, see SHOVE); damage 20 → 17 for it
  bonker: { attackPatches: { 0: { shove: SHOVE, damage: 17 } }, formation: 'shove', descKey: text('bonker'), signature: sig('bonker', 'shove', ['tuskback', 'woolly_rhino', 'cave_bear']) },
  pebbler: { signature: sig('pebbler', 'ricochet', ['hide_shield', 'atlatl_thrower', 'sabertooth']) },
  // Momentum "Gore": run-up 120, +50% pace, ×2, knockback 30
  tuskback: { abilities: [momentum(30)], formation: 'charger', descKey: text('tuskback'), signature: sig('tuskback', 'momentum', ['spear_hunter', 'boulder_hurler', 'hunting_wolves']) },
  spear_hunter: { formation: 'reach', signature: sig('spear_hunter', 'reach', ['bonker', 'hunting_wolves', 'pebbler']) },
  drum_shaman: { signature: sig('drum_shaman', 'aura', ['sabertooth', 'atlatl_thrower', 'rockfall_shaman']) },
  sabertooth: { formation: 'beast', signature: sig('sabertooth', 'leap', ['cave_bear', 'woolly_rhino', 'tuskback']) },
  // Drop 1 keeps her stomp and riders (Overrun comes with drop 2). No Stone card beats her at equal gold yet, so she
  // keeps her class answer, the braced Anti-heavies, for tuning (a G3 finding); the Tuskback, a blocker that loses,
  // is no counter
  mammoth_matriarch: { signature: sig('mammoth_matriarch', 'riders', ['spear_hunter', 'boulder_hurler']) },
  // Renamed: the Cave Bear's roar (a daze breaks a Pack) for the Elk Chieftain, which loses at equal gold. F1: the
  // Pebbler lost too and leaves; the one other winner, the Mammoth Matriarch, is a Legendary (no answer to a Common)
  // Today's HP 100, damage 12 -> 11 and a 1,050 ms bite (F1e, 2026-12-24; each read on its own regenerated matrix,
  // which the bots' counter book reads): +23.4 at today's numbers in release run 2, +4.2 at damage 11, -9.8 with the
  // slower bite (live -11.0). HP stays 100: at 97 the Woolly Rhino kills a wolf in one hit fewer. Kettle's Bronze L2
  // reads damage 11 too (SIG-CONTENT)
  hunting_wolves: { attackPatches: { 0: { damage: 11, intervalMs: 1050 } }, formation: 'beast', descKey: text('hunting_wolves'), signature: sig('hunting_wolves', 'squad', ['woolly_rhino', 'cave_bear']) },
  // Cover: 60 lu, 2,500 bp; stops blunt, pierce and slash (replaces its resist)
  hide_shield: {
    abilities: [SHIELD_STOPS], formation: 'cover', descKey: text('hide_shield'),
    signature: sig('hide_shield', 'cover', ['atlatl_thrower', 'rockfall_shaman', 'boulder_hurler', 'tuskback']),
  },
  // Raider; first to hold back (HOLD-BACK above). Stopped by melee: the Hunting Wolves for the Bolas Thrower's slow
  torch_runner: raider('torch_runner', ['bonker', 'hide_shield', 'hunting_wolves'], undefined, 150),
  // Snag, sharpened: 35% slower for 2 s (was 20% for 1.5 s)
  bolas_thrower: {
    hp: 85, attackPatches: { 0: { onHit: [{ kind: 'slow', magnitudeBp: 3500, durationMs: 2000 }] } }, descKey: text('bolas_thrower'),
    signature: sig('bolas_thrower', 'snag', ['hide_shield', 'atlatl_thrower', 'sabertooth']),
  },
  // Hardened 5; its cleave goes
  woolly_rhino: {
    attackPatches: { 0: { cleave: undefined } }, abilities: [{ kind: 'hardened', perHit: 5 }], descKey: text('woolly_rhino'),
    signature: sig('woolly_rhino', 'hardened', ['boulder_hurler', 'spear_hunter', 'cave_bear']),
  },
  atlatl_thrower: { signature: sig('atlatl_thrower', 'longRange', ['sabertooth', 'mammoth_matriarch']) },
  // Shatter, with the class kit (triple to armored and mech, Brace)
  boulder_hurler: { attackPatches: { 0: { shatter: true } }, descKey: text('boulder_hurler'), signature: sig('boulder_hurler', 'shatter', ['bonker', 'hunting_wolves', 'sabertooth']) },
  herbalist: { signature: sig('herbalist', 'heal', ['sabertooth', 'atlatl_thrower', 'rockfall_shaman']) },
  // Renamed (F1e, 2026-12-24): the Woolly Rhino (81.8 in sig1-b0c59377; its armor and wool dull the blunt blows) for
  // the Atlatl Thrower, which loses the duel (28.5) and, after the two-pass de-phase, its front scenario too (56.6)
  pelt_rager: { signature: sig('pelt_rager', 'frenzy', ['woolly_rhino', 'tuskback', 'cave_bear']) },
  // Summon kept; its pups join a Pack (the Cave Pup's beast role)
  beast_caller: { descKey: text('beast_caller'), signature: sig('beast_caller', 'summon', ['pebbler', 'sabertooth', 'atlatl_thrower']) },
  cave_bear: { signature: sig('cave_bear', 'daze', ['spear_hunter', 'boulder_hurler', 'mammoth_matriarch']) },
  rockfall_shaman: { signature: sig('rockfall_shaman', 'callIn', ['sabertooth', 'atlatl_thrower']) },
  // War Cry every 12 s: up to 8 allies within 200 lu +20% pace and +15% damage for 4 s (replaces its aura and
  // first-hit bonus); its cleave stays. HP 900 → 850 (G1, 2026-12-22: +5.0 at 900, +13.6 live)
  elk_chieftain: {
    hp: 850, abilities: [warCry(12000, 200, [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }])],
    descKey: text('elk_chieftain'), signature: sig('elk_chieftain', 'warCry', ['spear_hunter', 'boulder_hurler']),
  },
  // The Beast Caller's pup joins a Pack
  cave_pup: { formation: 'beast' },
};

const bronze: Record<CardId, UnitPatch> = {
  // Shove "Shield Bash": every third swing staggers, knockback 0 (replaces its first-hit bonus); damage 23 → 19 for it;
  // HP 186 → 190 (F1-TUNE 2: its probe, today's Shield Bearer, read +3.05 against the live row on the merged F1 tree at
  // 19 and -4.9 at 20, so the last step is HP)
  hoplite: { hp: 190, attackPatches: { 0: { shove: SHOVE, damage: 19 } }, abilities: [], formation: 'shove', descKey: text('hoplite'), signature: sig('hoplite', 'shove', ['war_chariot', 'war_elephant', 'minotaur']) },
  javelineer: { signature: sig('javelineer', 'pierce', ['shield_bearer', 'cretan_archer', 'amazon_rider']) },
  // Momentum "Scythe Charge": run-up 120, +50% pace, ×2, knockback 30
  war_chariot: { abilities: [momentum(30)], formation: 'charger', descKey: text('war_chariot'), signature: sig('war_chariot', 'momentum', ['phalangite', 'belly_bowman']) },
  phalangite: { formation: 'reach', signature: sig('phalangite', 'reach', ['hoplite', 'shield_bearer', 'javelineer']) },
  standard_bearer: { signature: sig('standard_bearer', 'aura', ['amazon_rider', 'cretan_archer', 'scorpion']) },
  // Siege range: range 560, minimum 150, one bolt every 5 s (the design's 5-6 s; 5 s keeps the most of today's
  // 3 s), today's damage and its pierce of 3, `coverPass`, a quarter of its damage to bases (64 / 4), ground only
  scorpion: {
    attackPatches: { 0: { range: 560, minRange: 150, intervalMs: 5000, vsBaseDamage: 16, coverPass: true } }, descKey: text('scorpion'),
    signature: sig('scorpion', 'siegeRange', ['amazon_rider', 'cretan_archer']),
  },
  // Only the Belly Bowman beats it at equal gold: the Phalangite loses and no other Bronze card scores 60, so it names
  // one counter (a G3 finding for tuning)
  bronze_colossus: { signature: sig('bronze_colossus', 'deathBlast', ['belly_bowman']) },
  // Cover (replaces its resist)
  shield_bearer: {
    abilities: [SHIELD_STOPS], formation: 'cover', descKey: text('shield_bearer'),
    signature: sig('shield_bearer', 'cover', ['cretan_archer', 'scorpion', 'bronze_colossus']),
  },
  // Raider; second to hold back (HOLD-BACK above). Stopped by melee: the War Elephant for the Tragic Chorus's slow
  thracian_raider: raider('thracian_raider', ['hoplite', 'shield_bearer', 'war_elephant'], undefined, 175),
  // Renamed: the Javelineer's piercing javelins for the Hydra, which loses at equal gold
  rhodian_slingers: { signature: sig('rhodian_slingers', 'squad', ['discus_thrower', 'cretan_archer', 'javelineer']) },
  discus_thrower: { signature: sig('discus_thrower', 'ricochet', ['shield_bearer', 'cretan_archer', 'amazon_rider']) },
  // Hardened 6; its cleave goes, so HP 690 -> 720 and damage 38 -> 41 (G1 tuning of 2026-12-21). Renamed: the War Chariot's charge (a big hit) for the Scorpion, which cannot hit it
  // inside 150 lu
  war_elephant: {
    hp: 720, attackPatches: { 0: { cleave: undefined, damage: 41 } }, abilities: [{ kind: 'hardened', perHit: 6 }], descKey: text('war_elephant'),
    signature: sig('war_elephant', 'hardened', ['belly_bowman', 'phalangite', 'war_chariot']),
  },
  cretan_archer: { signature: sig('cretan_archer', 'longRange', ['amazon_rider', 'scorpion']) },
  // Aimed Shot: a 70% windup and the sight line, with the class kit. One 93 bolt per 2.0 s (a 1.4 s aim, the family's
  // shortest, A18.17.3): G1 tuning of 2026-12-21 and 2026-12-22; the first numbers, 93 per 2.8 s, read -16.2 against
  // +4.0 live, and 82 per 2.0 s read -7.2 once the Hoplite paid for its stagger
  belly_bowman: {
    attackPatches: { 0: { windupPct: 70, aim: true, intervalMs: 2000, damage: 93 } }, descKey: text('belly_bowman'),
    signature: sig('belly_bowman', 'aimedShot', ['hoplite', 'shield_bearer', 'rhodian_slingers']),
  },
  // War Cry "Marching Tune": every 10 s, up to 8 allies within 180 lu +30% pace for 4 s (replaces its speed aura)
  aulos_piper: {
    abilities: [warCry(10000, 180, [{ kind: 'speedBuff', magnitudeBp: 3000, durationMs: 4000 }]), FOLLOW], descKey: text('aulos_piper'),
    signature: sig('aulos_piper', 'warCry', ['amazon_rider', 'cretan_archer']),
  },
  tragic_chorus: { signature: sig('tragic_chorus', 'dread', ['amazon_rider', 'cretan_archer', 'scorpion']) },
  // With its riders counted (the lead's decision of 2026-12-21) only the Bronze Colossus beats it at equal gold: the
  // Anti-heavies and the War Elephant break the horse and lose to the Hoplites that jump off. One answer, a G3 finding
  // for tuning
  wooden_horse: { signature: sig('wooden_horse', 'siege', ['bronze_colossus']) },
  amazon_rider: { signature: sig('amazon_rider', 'leap', ['minotaur', 'war_elephant', 'war_chariot']) },
  // Frenzy kept; its first-hit charge goes (the War Chariot owns Momentum in Bronze)
  minotaur: {
    abilities: [{ kind: 'frenzy', belowHpBp: 5000, damageBp: 3000, attackSpeedBp: 2000 }], descKey: text('minotaur'),
    signature: sig('minotaur', 'frenzy', ['belly_bowman', 'phalangite']),
  },
  // Drop 1 keeps its three-headed cleave and venom (Rampage comes with drop 2)
  hydra: { signature: sig('hydra', 'cleave', ['belly_bowman', 'phalangite']) },
};

const medieval: Record<CardId, UnitPatch> = {
  // Cover (replaces its Shield Wall resist)
  footman: {
    abilities: [SHIELD_STOPS], formation: 'cover', descKey: text('footman'),
    signature: sig('footman', 'cover', ['yeoman_archer', 'flailman', 'mangonel_cart', 'alchemist']),
  },
  // Snag (new): 20% slower for 1.5 s. Its "Weak vs" War Hounds come from the Kennel Master, the card a player plays
  longbowman: {
    attackPatches: { 0: { onHit: [{ kind: 'slow', magnitudeBp: 2000, durationMs: 1500 }] } }, descKey: text('longbowman'),
    signature: sig('longbowman', 'snag', ['footman', 'yeoman_archer', 'kennel_master']),
  },
  // Momentum "Lance": run-up 160, +50% pace, ×2, knockback 30; damage 54 -> 52 (F1-TUNE, 2026-12-23: the Greatsword
  // probe read -7.2 against its live row; the run-up gave 1.3 points, ×1.75 none, the pace 1.1; with the Wedge's final
  // 10 lu, damage 52 reads +0.6 [-2.2, 3.4] (50: +2.4), so the lance still deals double)
  destrier_knight: {
    abilities: [momentum(30, 160)], attackPatches: { 0: { damage: 52 } }, formation: 'charger', descKey: text('destrier_knight'),
    signature: sig('destrier_knight', 'momentum', ['pikeman', 'warhammer_sergeant', 'squire_pair']),
  },
  pikeman: { formation: 'reach', signature: sig('pikeman', 'reach', ['footman', 'flailman', 'brigand']) },
  friar: { signature: sig('friar', 'heal', ['yeoman_archer', 'mangonel_cart', 'kennel_master']) },
  battering_ram: { signature: sig('battering_ram', 'siege', ['pikeman', 'warhammer_sergeant', 'footman']) },
  // Daze "Roar" (the Herald keeps the shields): every 15 s stuns enemies within 110 lu (the Cave Bear's roar) for
  // 1 s, Legendaries half as long, dizzy not frozen; its cleave of 2 stays; its shield roar goes
  ursa_paladin: {
    abilities: [{ kind: 'timeStop', everyMs: 15000, radius: 110, freezeMs: 1000, legendaryFreezeMs: 500, frozen: false }], descKey: text('ursa_paladin'),
    signature: sig('ursa_paladin', 'daze', ['pikeman', 'warhammer_sergeant', 'kennel_master']),
  },
  // Renamed: the Ursa Paladin's roar and cleave for the Mangonel, which cannot hit them inside 150 lu
  squire_pair: { signature: sig('squire_pair', 'squad', ['greatsword_knight', 'ursa_paladin', 'lindworm']) },
  // Shatter; its cleave goes, so its damage 22 -> 28 (the lead's G1 tuning of 2026-12-21, retuned at T on the
  // drop's own matrix), then 27 (F1d, 2026-12-24: +4.7 at 28 in release run 1, +0.5 at 27; 27 keeps 28's hits to
  // kill a War Hound, a Footman and the Squires, where 26 would add one)
  flailman: {
    attackPatches: { 0: { cleave: undefined, shatter: true, damage: 27 } }, descKey: text('flailman'),
    signature: sig('flailman', 'shatter', ['destrier_knight', 'greatsword_knight', 'kennel_master']),
  },
  // Raider with Plunder 3; third to hold back (HOLD-BACK above). Stopped by melee: the Squires for the Longbowman's
  // slow. HP 213 -> 209 and a 1,050 ms swing (F1e, 2026-12-24, each on its own regenerated matrix: -9.3 at 205 in
  // release run 2, +5.3 at 209, +9.9 at 211, -1.3 at 209 with the slower swing). HP 209 keeps the Destrier at five
  // hits; at 208 it takes four
  brigand: { ...raider('brigand', ['footman', 'squire_pair'], 3, 209), attackPatches: { 0: { intervalMs: 1050 } } },
  // Aimed Shot "Cranked Bolt": a 70% windup of its 2.5 s (a 1.75 s aim) and the sight line; ×1.25 against armored stays
  crossbowman: {
    attackPatches: { 0: { windupPct: 70, aim: true } }, descKey: text('crossbowman'),
    signature: sig('crossbowman', 'aimedShot', ['footman', 'squire_pair', 'kennel_master']),
  },
  greatsword_knight: { signature: sig('greatsword_knight', 'cleave', ['pikeman', 'warhammer_sergeant', 'kennel_master']) },
  yeoman_archer: { signature: sig('yeoman_archer', 'longRange', ['mangonel_cart', 'destrier_knight']) },
  warhammer_sergeant: { signature: sig('warhammer_sergeant', 'sunder', ['footman', 'flailman', 'kennel_master']) },
  // War Cry "Fanfare": today's periodic shields, now shown as a War Cry
  herald: { signature: sig('herald', 'warCry', ['yeoman_archer', 'mangonel_cart', 'kennel_master']) },
  // Summon kept; its War Hounds now leap the front and hunt in packs. With its hounds counted (the lead's decision of
  // 2026-12-21) only the Yeoman Archer beats it: the Greatsword Knight and the Mangonel lose. One answer, a G3 finding.
  // HP 175 → 225 (G1, 2026-12-22): with its hounds counted the bots answer it with cheap melee, and it read -24.8.
  // HP 225 → 210 (F1d, 2026-12-24): +5.0 at 225 in release run 1, +2.4 at 216, +2.7 at 214 (about 0.3 a point)
  kennel_master: { hp: 210, descKey: text('kennel_master'), signature: sig('kennel_master', 'summon', ['yeoman_archer']) },
  // Siege range: range 580, minimum 150, one stone every 5 s (the design's 5-6 s; see the Scorpion), today's damage
  // and splash 50 (the design's 50-60), a quarter of its damage to bases (82 / 4, rounded down)
  mangonel_cart: {
    attackPatches: { 0: { range: 580, minRange: 150, intervalMs: 5000, vsBaseDamage: 20 } }, descKey: text('mangonel_cart'),
    signature: sig('mangonel_cart', 'siegeRange', ['yeoman_archer', 'kennel_master']),
  },
  // With its riders counted only the Kennel Master's hounds beat it: the Anti-heavies break the tower and lose to the
  // Footmen that jump off. One answer, a G3 finding for tuning
  siege_belfry: { signature: sig('siege_belfry', 'riders', ['kennel_master']) },
  alchemist: { signature: sig('alchemist', 'callIn', ['yeoman_archer', 'kennel_master']) },
  // Drop 1 keeps its breath (Burn comes with drop 2)
  lindworm: { signature: sig('lindworm', 'cone', ['warhammer_sergeant', 'kennel_master', 'ursa_paladin']) },
  // The Kennel Master's hound gains a leap (search 150, cooldown 10 s, the Sabertooth's 0.5 s leap, first bite ×1.5)
  // and joins a Pack
  war_hound: {
    abilities: [{ kind: 'pounce', searchRange: 150, cooldownMs: 10000, leapMs: 500, firstBiteBp: 15000 }], formation: 'beast',
    signature: sig('war_hound', 'leap', ['greatsword_knight']),
  },
};

/**
 * The Legion (A18.17.6, queue item 45 Option A): a Bronze Epic squad of four legionaries with the testudo. Held
 * back by the release gate until its model, clips and sounds ship (`released: false`).
 */
const legion: UnitDef = {
  id: 'legion', kind: 'unit', age: 'bronze', rarity: 'epic', role: 'infantry', group: 'epic',
  // Member HP 195 → 175 (G1, 2026-12-22: +5.8 at 195 once the Hoplite paid for its stagger)
  cost: 200, trainMs: 4000, pop: 8, hp: 175, speed: 65, size: 'small',
  tags: ['light', 'bio', 'melee', 'ground'],
  attacks: [
    {
      damage: 21, intervalMs: 1000, windupPct: 40, range: 16, hitsGround: true, hitsAir: false,
      dmgType: 'pierce', sfx: 'gladius_thrust', mods: damageMods.blunt,
    },
  ],
  abilities: [
    {
      kind: 'testudo', bp: 7000, stops: ['blunt', 'pierce', 'slash'], maxSplashLu: 35, paceBp: 5000, linkLu: 40, openLu: 50,
      closeMs: 400, openMs: 300, quietMs: 1500, relockMs: 2000,
    },
  ],
  squad: { count: 4 },
  visualId: 'unit.legion', sfx: { spawn: 'spawn_heavy', die: 'die_bio' },
  nameKey: 'card.legion.name', descKey: 'card.legion.desc', strongVs: [], weakVs: [],
  signature: sig('legion', 'testudo', ['scorpion', 'war_elephant', 'war_chariot']),
  released: false,
};

/**
 * Modern (DROP1-MODERN-LANE, 2027-01-02): one number that comes and goes with drop 1's switch. Drop 1's seeded,
 * two-pass de-phase (F1e) makes the Bazooka Trooper's race against a Tankette one card level up a coin toss at its
 * 8-hit breakpoint (L7 rockets 249.6 against an L8 Tankette's 1,860.3 HP: seven hits fall 113 short), so the level-up
 * lane row fell from 100% (live, the unseeded coin) to 62-66% (bar 70%). Damage 64 → 69 makes it seven hits
 * (269.1 × 7 = 1,883.7). It is right only with the seeded coins, so it lives here, not in the live table.
 */
const modern: Record<CardId, UnitPatch> = {
  bazooka_trooper: { attackPatches: { 0: { damage: 69 } } },
};

export const drop1: SignatureOverlay = {
  drop: 1,
  units: { ...stone, ...bronze, ...medieval, ...modern },
  newUnits: [legion],
  // A18.17.5 starting values; the Firing Line and the Square are built and switched on with drop 2
  economy: {
    formation: {
      links: {
        linkLu: 48,
        shieldWall: { min: 2, behindLu: 100, bp: 3500 },
        phalanx: { damageBp: 2500 },
        // F1 (2026-12-23): the whole hit on the enemy behind (5,000 bp added 0.0 in G6) and 10 lu further. The plan's
        // 30 lu, like the old 20, pushed artillery out past its minimum range, so it shelled the wedge: chargers fell
        // from 80% to 13-34% against mortars in the matrix (10 lu keeps 80% and the War Chariot's 61.5% on the Elephant)
        wedge: { min: 2, behindBp: 10000, extraKnockbackLu: 10 },
        pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 },
        // F1 (2026-12-23): a member keeps its formation for 500 ms after its link fails, so a shove, a step or a
        // death in the file no longer makes the glyph blink (REVIEW 9: Phalanx median 0.3 s)
        graceMs: 500,
      },
    },
  },
  meta: {
    // Bronze becomes 8 / 6 / 5 / 2 with the Legion (its other counts as today)
    rosterShape: { bronze: { ...rosterShape.bronze, units: { common: 8, rare: 6, epic: 5, legendary: 2 } } },
    // Like every content-wave Epic: from Arena 4
    cardArena: { legion: NEW_CARD_ARENA.epic },
    // A18.17.11: Captain Kettle raids and charges with the Legion in place of the Amazon Rider; Rook takes it in
    // place of the Discus Thrower (the release gate refills the slot until the Legion ships)
    planSwaps: [
      { general: 'kettle', age: 'bronze', out: 'amazon_rider', in: 'legion' },
      { general: 'rook', age: 'bronze', out: 'discus_thrower', in: 'legion' },
    ],
    // A18.17.9's teaching node (R2F, PLAN.md 10.9, UI S2-5): Stone L2's tip turns Momentum into a plan, "Hold at the
    // flag, then Charge", since the run-up builds only on Charge (F1-SIM). The War Path line's bot levels join here
    // (SIG-LEAD, after GATES' reads)
    // The War Path line (R2F, PLAN.md 10.9): a level more than 10 points harder than live on the stand-in or the
    // starter deck plays its opponent one card level lower (A5.1: 5%). GATES' reads (r2f-gates.md, 200 seeds x 2 sides,
    // drop - live on the stand-in / the starter deck), as is and at one level lower:
    // - Bronze L3 (Moss): -7.8 / -14.1, then +4.2 / +2.9
    // - Bronze L5 (Ledger): -15.6 / -11.9, then -3.5 / -0.8
    // - Medieval L2 (Ledger): -12.5 / -6.1, then +4.4 / +2.4
    // Medieval L1 (Kettle, -2.4 / -7.2) keeps its level: one lower makes it 18-20 easier.
    warPathLevels: {
      'wp.stone.l02': { teaches: 'runUp' },
      'wp.bronze.l03': { botLevel: 1 },
      'wp.bronze.l05': { botLevel: 1 },
      'wp.medieval.l02': { botLevel: 2 },
    },
  },
  // The Card Album: the Legion is No. 321 (shown under Bronze)
  album: ['legion'],
  // "... and, from the west, the first legions." (A18.17.6)
  ageFlavourKeys: { bronze: 'age.bronze.sig.flavour' },
};
