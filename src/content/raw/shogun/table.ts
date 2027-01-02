/**
 * The Samurai Age's raw tables (`docs/design-history/item15-samurai-age.md` 3.1-3.4, 4.1-4.3): 20 troops, two hidden
 * units, 6 turrets, 8 powers and 6 forts, with their signatures in their own rows (there is no live version to overlay,
 * 4.9). Every number is a starting value (G1 sets the final ones). The age id is {@link SHOGUN}: `PendingAgeId` until the
 * switch-on commit folds `shogun` into `AgeId` (4.9, "Where the new ids land").
 *
 * Sounds and projectile looks reuse built ids until the audio and art passes give the age its own (8, 6.5); visual ids
 * are the age's own (`unit.foot_samurai`, ...), drawn by the stand-ins until SAMURAI-PILOT's art lands.
 */
import type { AbilityDef, AttackDef, PowerDef, SignatureDef, SignatureFamily, StatusApply, TurretDef, UnitDef } from '@/contracts/content';
import type { AgeId, CardId } from '@/contracts/ids';
import { SHOGUN } from '../../ages';
import { damageMods } from '../economy';
import { camp, FORT_COST, slow, tower, trap, wall } from '../fortKit';
import type { RawAgeTables } from '../types';

export { SHOGUN };

function sig(id: CardId, family: SignatureFamily, counters: CardId[]): SignatureDef {
  return { family, strongKey: `card.${id}.strong`, weakKey: `card.${id}.weak`, counters };
}

const FOLLOW: AbilityDef = { kind: 'followSupport', behindFront: 60, soloMaxP: 200 };

/** The First Cut (4.2): ready 6,000 ms, sheathe 400 ms, ×2, draw 100 ms, clear 60 lu. */
export const FIRST_CUT: Extract<AbilityDef, { kind: 'draw' }> = { kind: 'draw', readyMs: 6000, sheatheMs: 400, multBp: 20000, drawMs: 100, clearLu: 60 };

/** Green bamboo (4.3, 4.4): Cover of 25% for 60 lu behind, against bullets and straight arrows (the steel set). */
const BAMBOO: Extract<AbilityDef, { kind: 'cover' }> = { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] };

const stun = (durationMs: number): StatusApply => ({ kind: 'stun', magnitudeBp: 10000, durationMs, frozen: false });

/** One unit row: the shared fields every troop of the age writes the same way. */
function unit(u: Omit<UnitDef, 'kind' | 'age' | 'visualId' | 'nameKey' | 'descKey' | 'strongVs' | 'weakVs' | 'sfx'> & { sfx?: UnitDef['sfx'] }): UnitDef {
  const heavy = u.size === 'large' || u.size === 'huge';
  const sfx = u.sfx ?? { spawn: u.rarity === 'legendary' ? 'spawn_legendary' : heavy ? 'spawn_heavy' : 'spawn_pop', die: u.tags.includes('mech') ? 'die_mech' : 'die_bio' };
  return {
    ...u,
    kind: 'unit',
    age: SHOGUN,
    visualId: `unit.${u.id}`,
    nameKey: `card.${u.id}.name`,
    descKey: u.hidden ? `card.${u.id}.desc` : `card.${u.id}.sig.desc`,
    strongVs: [],
    weakVs: [],
    sfx,
  };
}

function melee(damage: number, intervalMs: number, range: number, dmgType: AttackDef['dmgType'], sfx: string, extra: Partial<AttackDef> = {}): AttackDef {
  return { damage, intervalMs, windupPct: 40, range, hitsGround: true, hitsAir: false, dmgType, sfx, ...extra };
}

function shot(damage: number, intervalMs: number, range: number, dmgType: AttackDef['dmgType'], sfx: string, extra: Partial<AttackDef> = {}): AttackDef {
  return { damage, intervalMs, windupPct: 50, range, hitsGround: true, hitsAir: false, dmgType, sfx, ...extra };
}

const LIGHT_MELEE = ['light', 'bio', 'melee', 'ground'] as const;
const LIGHT_RANGED = ['light', 'bio', 'ranged', 'ground'] as const;
const ARMORED_MELEE = ['armored', 'bio', 'melee', 'ground'] as const;
const LEGEND = ['armored', 'bio', 'melee', 'legendary', 'ground'] as const;

/** The 20 troops (3.1) and the Rice Porter (the Rice Steward's summon), in table order. */
export const SHOGUN_UNITS: readonly UnitDef[] = [
  unit({
    // First Cut (4.2); Blunt. Sorts first among the age's Common Infantry, so the Vanguard is two ready samurai (3)
    id: 'foot_samurai', rarity: 'common', role: 'infantry', group: 'infantry', starter: true,
    cost: 50, trainMs: 1500, pop: 2, hp: 240, speed: 70, size: 'small', tags: [...LIGHT_MELEE],
    attacks: [melee(27, 1000, 18, 'slash', 'sabre_slash', { mods: damageMods.blunt })],
    abilities: [{ ...FIRST_CUT }],
    signature: sig('foot_samurai', 'draw', ['pike_pair', 'stirrup_spear', 'gate_mallet', 'lineage_reciter']),
  }),
  unit({
    // Spotting: the mark is half the Flare Spotter's (10% for 2 s), since it is a Common that shoots every 1.6 s (4.3)
    id: 'whistle_archer', rarity: 'common', role: 'ranged', group: 'ranged', starter: true,
    cost: 75, trainMs: 2000, pop: 3, hp: 149, speed: 65, size: 'small', tags: [...LIGHT_RANGED],
    attacks: [shot(30, 1600, 235, 'pierce', 'shot_longbow', { hitsAir: true, projectile: { speed: 650, visualId: 'proj.arrow' }, onHit: [{ kind: 'mark', magnitudeBp: 1000, durationMs: 2000 }] })],
    abilities: [],
    signature: sig('whistle_archer', 'spotting', ['taketaba_bearer', 'stirrup_spear', 'far_shot']),
  }),
  unit({
    // Momentum: its own run-up of 140 lu (the Destrier runs 160, the Cuirassier 120), +50% pace, ×2, knockback 30
    id: 'stirrup_spear', rarity: 'common', role: 'heavy', group: 'heavy', starter: true,
    cost: 150, trainMs: 4000, pop: 6, hp: 880, speed: 60, size: 'large', tags: [...ARMORED_MELEE],
    attacks: [melee(62, 1500, 18, 'pierce', 'swing_whoosh')],
    abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 140, chargeSpeedBp: 5000 }],
    formation: 'charger',
    signature: sig('stirrup_spear', 'momentum', ['naginata_sweeper', 'teppo_gunner', 'pike_pair']),
  }),
  unit({
    // Cover (bamboo): 60 lu, 25%, stops bullets and straight arrows; Blunt. 360 HP and 16 per 1.0 s (ruling 2 on push 39
    // part 2: more HP, less damage, cost and reach kept) part its matrix profile from the Foot Samurai's (G4 0.944 →
    // 0.762); at 265 HP and 22 it read as a second Foot Samurai, and 300-330 HP still failed (0.952, 0.924)
    id: 'taketaba_bearer', rarity: 'common', role: 'infantry', group: 'infantry',
    cost: 50, trainMs: 1500, pop: 2, hp: 360, speed: 60, size: 'small', tags: [...LIGHT_MELEE],
    attacks: [melee(16, 1000, 18, 'pierce', 'swing_whoosh', { mods: damageMods.blunt })],
    abilities: [{ ...BAMBOO, stops: [...BAMBOO.stops] }],
    formation: 'cover',
    signature: sig('taketaba_bearer', 'cover', ['pot_lobber', 'gate_mallet', 'far_shot']),
  }),
  unit({
    // Raider (4.9: fourth in the hold-back order); 60 to bases
    id: 'horo_rider', rarity: 'common', role: 'infantry', group: 'infantry',
    cost: 50, trainMs: 1500, pop: 2, hp: 230, speed: 105, size: 'medium', tags: [...LIGHT_MELEE],
    attacks: [melee(30, 1000, 16, 'slash', 'sabre_slash', { vsBaseDamage: 60 })],
    abilities: [{ kind: 'raider' }],
    signature: sig('horo_rider', 'raider', ['foot_samurai', 'pike_pair', 'taketaba_bearer']),
  }),
  unit({
    // Reach (range 70); squad ×2 (25 gold and 1 pop each); Blunt
    id: 'pike_pair', rarity: 'common', role: 'infantry', group: 'infantry',
    cost: 50, trainMs: 1500, pop: 2, hp: 140, speed: 70, size: 'small', tags: [...LIGHT_MELEE],
    attacks: [melee(17, 1200, 70, 'pierce', 'squire_jab', { mods: damageMods.blunt })],
    abilities: [],
    squad: { count: 2 },
    formation: 'reach',
    signature: sig('pike_pair', 'reach', ['pot_lobber', 'far_shot', 'castle_lord']),
  }),
  unit({
    // Lob: clay powder pots over the front, splash r35
    id: 'pot_lobber', rarity: 'common', role: 'ranged', group: 'ranged',
    cost: 75, trainMs: 2000, pop: 3, hp: 150, speed: 65, size: 'small', tags: [...LIGHT_RANGED],
    attacks: [shot(34, 2200, 170, 'blast', 'shot_lob', { projectile: { speed: 450, arc: true, visualId: 'proj.lob' }, splashRadius: 35 })],
    abilities: [],
    signature: sig('pot_lobber', 'lob', ['stirrup_spear', 'far_shot', 'whistle_archer']),
  }),
  unit({
    // Shatter: hits ignore Cover and armor cuts and break shields
    id: 'gate_mallet', rarity: 'common', role: 'heavy', group: 'heavy',
    cost: 150, trainMs: 4000, pop: 6, hp: 840, speed: 55, size: 'large', tags: [...ARMORED_MELEE],
    attacks: [melee(58, 1600, 20, 'blunt', 'hammer_clang', { shatter: true })],
    abilities: [],
    signature: sig('gate_mallet', 'shatter', ['teppo_gunner', 'naginata_sweeper', 'lineage_reciter']),
  }),
  unit({
    // Pierce 2 within 60 lu on a ranged Anti-heavy (ranged Anti-heavy mods, armored first, Brace); hits air (1.2).
    // Phase 4e's second pass (push 39 part 2, decisions): 250 HP (the first pass had 280; drafted as 180 HP, 40 per 2.6 s
    // at range 230). Its template (181 HP, 34.5 per 2.0 s, the Wall Gunner at P 1.57) wins no lane match against mono
    // Heavy, and at 200-240 HP the tier VII bot builds it against the Stirrup Spear and loses, so the age's lane gate
    // (G8) fails either way. 250 is the lowest tried that passes (240 fails), and a breakpoint of base hits: five of the
    // Stirrup Spear's 62, not four, and ten of the Foot Samurai's 27, not nine. 55 per 2.0 s (27 to light: nine shots
    // fell a Foot Samurai, not ten) and range 200 (the bows outrange it) stay.
    id: 'teppo_gunner', rarity: 'rare', role: 'antiArmor', group: 'antiArmor', starter: true,
    cost: 100, trainMs: 2500, pop: 4, hp: 250, speed: 65, size: 'medium', tags: [...LIGHT_RANGED],
    attacks: [
      shot(55, 2000, 200, 'bullet', 'shot_musket', {
        hitsAir: true, projectile: { speed: 1500, visualId: 'proj.musket' }, pierce: { count: 2, length: 60 }, mods: damageMods.rangedAntiArmor, priority: 'armored',
      }),
    ],
    abilities: [{ kind: 'brace' }],
    signature: sig('teppo_gunner', 'pierce', ['taketaba_bearer', 'foot_samurai', 'whistle_archer']),
  }),
  unit({
    // Snag on a melee Anti-heavy: slow 30% for 2 s on hit (a slowed troop cannot charge); armored first, Brace
    id: 'naginata_sweeper', rarity: 'rare', role: 'antiArmor', group: 'antiArmor',
    cost: 100, trainMs: 2500, pop: 4, hp: 340, speed: 70, size: 'medium', tags: [...LIGHT_MELEE],
    attacks: [melee(38, 1200, 30, 'slash', 'greatsword_sweep', { mods: damageMods.meleeAntiArmor, priority: 'armored', onHit: [slow(3000, 2000)] })],
    abilities: [{ kind: 'brace' }],
    signature: sig('naginata_sweeper', 'snag', ['foot_samurai', 'whistle_archer', 'pot_lobber']),
  }),
  unit({
    // Heal: 47 HP/s between the two most hurt allies within 160 lu
    id: 'wound_doctor', rarity: 'rare', role: 'support', group: 'support',
    cost: 110, trainMs: 3000, pop: 4, hp: 205, speed: 65, size: 'small', tags: ['light', 'bio', 'support', 'ranged', 'ground'],
    attacks: [shot(13, 1200, 150, 'pierce', 'shot_bow', { hitsAir: true, projectile: { speed: 600, visualId: 'proj.arrow' } })],
    abilities: [{ kind: 'heal', hpPerSec: 47, radius: 160, targets: 2, pulseMs: 500 }, FOLLOW],
    signature: sig('wound_doctor', 'heal', ['war_kite', 'far_shot', 'stirrup_spear']),
  }),
  unit({
    // War Cry: every 11 s, 8 allies within 190 lu, +20% pace and +15% damage for 4 s
    id: 'conch_signaller', rarity: 'rare', role: 'support', group: 'support',
    cost: 110, trainMs: 3000, pop: 4, hp: 205, speed: 65, size: 'small', tags: ['light', 'bio', 'support', 'ranged', 'ground'],
    attacks: [shot(13, 1200, 150, 'blunt', 'trumpet_toot', { hitsAir: true, projectile: { speed: 600, visualId: 'proj.note' } })],
    abilities: [
      {
        kind: 'periodicShieldAura', everyMs: 11000, radius: 190, maxTargets: 8, shield: 0, durationMs: 4000,
        statuses: [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }],
      },
      FOLLOW,
    ],
    signature: sig('conch_signaller', 'warCry', ['far_shot', 'province_breaker', 'war_kite']),
  }),
  unit({
    // Summon: a Rice Porter every 8 s, first at 2 s, at most two
    id: 'rice_steward', rarity: 'rare', role: 'support', group: 'support',
    cost: 110, trainMs: 3000, pop: 4, hp: 210, speed: 65, size: 'small', tags: ['light', 'bio', 'support', 'melee', 'ground'],
    attacks: [melee(13, 1200, 40, 'blunt', 'scoop_swing')],
    abilities: [{ kind: 'summon', card: 'rice_porter', firstMs: 2000, everyMs: 8000, maxAlive: 2 }, FOLLOW],
    // Named counters (ruling 3 on push 39 part 2): the Pot Lobber is dropped (it loses the lane behind a front, 30.5%)
    // and the Banner Taker, whose Rampage feeds on chaff, is the third.
    signature: sig('rice_steward', 'summon', ['war_kite', 'far_shot', 'banner_taker']),
  }),
  unit({
    // Long range: high arcs from far behind, splash r35, min 90, half to bases
    id: 'far_shot', rarity: 'rare', role: 'ranged', group: 'ranged',
    cost: 75, trainMs: 2000, pop: 3, hp: 160, speed: 60, size: 'small', tags: [...LIGHT_RANGED],
    attacks: [shot(72, 2800, 435, 'pierce', 'shot_longbow', { minRange: 90, projectile: { speed: 300, arc: true, visualId: 'proj.longarrow' }, splashRadius: 35, vsBaseDamage: 36 })],
    abilities: [],
    signature: sig('far_shot', 'longRange', ['stirrup_spear', 'province_breaker']),
  }),
  unit({
    // Siege range: range 590, min 150, 5.0 s, splash 50, a quarter to bases
    id: 'province_breaker', rarity: 'epic', role: 'artillery', group: 'epic',
    cost: 200, trainMs: 4000, pop: 8, hp: 480, speed: 45, size: 'large', tags: ['light', 'mech', 'ranged', 'ground'],
    attacks: [shot(96, 5000, 590, 'blast', 'shot_cannon', { minRange: 150, projectile: { speed: 450, arc: true, visualId: 'proj.cannonball' }, splashRadius: 50, vsBaseDamage: 24 })],
    abilities: [],
    signature: sig('province_breaker', 'siegeRange', ['stirrup_spear', 'lineage_reciter']),
  }),
  unit({
    // Tunnel (4.9: no General brings them, so the region does not front-run Gunpowder L1's Underground lesson)
    id: 'wall_miners', rarity: 'epic', role: 'siege', group: 'epic',
    cost: 200, trainMs: 4000, pop: 8, hp: 440, speed: 80, size: 'medium', tags: [...LIGHT_MELEE],
    attacks: [melee(10, 2000, 12, 'blunt', 'hammer_clang', { vsBaseDamage: 185 })],
    abilities: [{ kind: 'siegeOnly' }, { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 }],
    signature: sig('wall_miners', 'tunnel', ['foot_samurai', 'pike_pair', 'gate_mallet']),
  }),
  unit({
    // Burn: every troop its pot's splash hits burns 15% a second for 3 s and heals half
    id: 'war_kite', rarity: 'epic', role: 'artillery', group: 'epic',
    cost: 200, trainMs: 4000, pop: 8, hp: 420, speed: 50, size: 'large', tags: [...LIGHT_RANGED],
    attacks: [
      shot(40, 2000, 210, 'blast', 'shot_lob', {
        minRange: 60, projectile: { speed: 400, arc: true, visualId: 'proj.lob' }, splashRadius: 40, vsBaseDamage: 20, onHit: [{ kind: 'burn', magnitudeBp: 1500, durationMs: 3000 }],
      }),
    ],
    abilities: [],
    signature: sig('war_kite', 'burn', ['stirrup_spear', 'far_shot', 'lineage_reciter']),
  }),
  unit({
    // Focus: +30% a hit on the same foe, up to ×2.5, reset 2 s; armored first
    id: 'lineage_reciter', rarity: 'epic', role: 'skirmisher', group: 'epic',
    cost: 200, trainMs: 4000, pop: 8, hp: 760, speed: 75, size: 'medium', tags: [...ARMORED_MELEE],
    attacks: [melee(44, 900, 18, 'slash', 'sabre_slash', { priority: 'armored', focus: { stepBp: 3000, maxBp: 25000, resetMs: 2000 } })],
    abilities: [],
    signature: sig('lineage_reciter', 'focus', ['pike_pair', 'teppo_gunner', 'naginata_sweeper']),
  }),
  unit({
    // Overrun: small and medium troops without Brace do not stop him; each takes half his blow every 2 s
    id: 'castle_lord', rarity: 'legendary', role: 'heavy', group: 'legendary',
    cost: 350, trainMs: 7000, pop: 14, hp: 1700, speed: 55, size: 'huge', tags: [...LEGEND],
    attacks: [melee(95, 1500, 22, 'pierce', 'marshal_sweep')],
    abilities: [{ kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }],
    signature: sig('castle_lord', 'overrun', ['naginata_sweeper', 'teppo_gunner', 'gate_mallet']),
  }),
  unit({
    // Rampage: +10% damage and one more target a kill, twice (cleave 3 → 5). Phase 4e's second pass (push 39 part 2,
    // decisions): cleave 3 and 72 per 1.9 s at 1,500 HP (was cleave 2 and 78 per 1.8 s at 1,550), so his profile parts
    // from the Stirrup Spear's and the Lineage Reciter's (G4 below 0.92) while his three named counters keep their 60.
    id: 'banner_taker', rarity: 'legendary', role: 'heavy', group: 'legendary',
    cost: 350, trainMs: 7000, pop: 14, hp: 1500, speed: 45, size: 'huge', tags: [...LEGEND],
    attacks: [melee(72, 1900, 24, 'slash', 'greatsword_sweep', { cleave: { count: 3, reach: 35 } })],
    abilities: [{ kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 }],
    signature: sig('banner_taker', 'rampage', ['teppo_gunner', 'naginata_sweeper', 'lineage_reciter']),
  }),
  unit({
    // The Rice Steward's summon (3.1 hidden units): no cost, pop or bounty; always marches
    id: 'rice_porter', rarity: 'common', role: 'infantry', group: 'infantry',
    cost: 0, trainMs: 1500, pop: 2, hp: 120, speed: 70, size: 'small', tags: [...LIGHT_MELEE],
    attacks: [melee(12, 1000, 24, 'blunt', 'scoop_swing')],
    abilities: [],
    hidden: true,
    summon: true,
    aiValue: 18,
  }),
];

function turret(t: Omit<TurretDef, 'kind' | 'age' | 'visualId' | 'nameKey' | 'descKey'>): TurretDef {
  return { ...t, kind: 'turret', age: SHOGUN, visualId: `turret.${t.id}`, nameKey: `card.${t.id}.name`, descKey: `card.${t.id}.desc` };
}

function towerShot(damage: number, intervalMs: number, range: number, dmgType: AttackDef['dmgType'], sfx: string, extra: Partial<AttackDef> = {}): AttackDef {
  return { damage, intervalMs, windupPct: 0, range, hitsGround: true, hitsAir: false, dmgType, sfx, ...extra };
}

/** The 6 turrets (3.2): two Common starters, a Common, two Rares and the Epic. */
export const SHOGUN_TURRETS: readonly TurretDef[] = [
  turret({
    // Archers behind the keep's loopholes: 46 per 1.5 s, range 370, ground and air
    id: 'arrow_slit', rarity: 'common', starter: true, cost: 150,
    attack: towerShot(46, 1500, 370, 'pierce', 'shot_bow', { hitsAir: true, projectile: { speed: 650, visualId: 'proj.arrow' } }),
  }),
  turret({
    // Gate zone r130: one heavy stone every 2.0 s to two gate attackers, each stunned 0.3 s (its own shape, 3.2)
    id: 'stone_drop', rarity: 'common', starter: true, cost: 175,
    attack: towerShot(60, 2000, 130, 'blunt', 'shot_catapult', { projectile: { speed: 450, visualId: 'proj.rock' }, gateZone: { radius: 130 }, maxTargets: 2, onHit: [stun(300)] }),
  }),
  turret({
    // Square gun ports: 50 per 2.5 s, pierce 2 within 60 lu, the nearest armored ground enemy first
    id: 'gun_loophole', rarity: 'common', cost: 175,
    attack: towerShot(50, 2500, 330, 'bullet', 'shot_wallgun', { projectile: { speed: 1500, visualId: 'proj.musket' }, pierce: { count: 2, length: 60 }, priority: 'armored' }),
  }),
  turret({
    // A rope sling that throws clay pots over the wall: 128 r50 per 4.5 s, min 150
    id: 'bomb_sling', rarity: 'rare', cost: 250,
    attack: towerShot(128, 4500, 480, 'blast', 'shot_catapult', { minRange: 150, projectile: { speed: 450, arc: true, visualId: 'proj.lob' }, splashRadius: 50 }),
  }),
  turret({
    // The long roofed gallery: 40 per 2.5 s to the five ground enemies nearest your gate within 320 lu
    id: 'long_gallery', rarity: 'rare', cost: 250,
    attack: towerShot(40, 2500, 320, 'pierce', 'shot_bow', { projectile: { speed: 650, visualId: 'proj.arrow' }, line: { fromGate: 320 }, maxTargets: 5 }),
  }),
  turret({
    // Massed matchlocks behind a horse fence: the frontmost enemy and two within 80 lu behind it, each stunned 0.4 s
    id: 'fence_volley', rarity: 'epic', cost: 250,
    attack: towerShot(66, 3000, 360, 'bullet', 'shot_musket', { hitsAir: true, projectile: { instant: true, effectId: 'fx.fence_volley' }, followBehind: 80, maxTargets: 3, onHit: [stun(400)] }),
  }),
];

function power(p: Omit<PowerDef, 'kind' | 'age' | 'visualId' | 'nameKey' | 'descKey'>): PowerDef {
  return { ...p, kind: 'power', age: SHOGUN, visualId: `power.${p.id}`, nameKey: `card.${p.id}.name`, descKey: `card.${p.id}.desc` } as PowerDef;
}

/**
 * The 8 powers (3.3), the A5.7 template as Medieval fills it (a charge and a Suppress in the Field since the ruling on
 * push 28's question 1). Road values are the fallbacks of 7.4: the War Fan on 300,
 * Flooded Paddies, Morning Fog and Pikes Down on 1,100, 1,150 and 1,200, First Arrows on 3,600, the Big Drum on the
 * region set tile at 4,350.
 */
export const SHOGUN_POWERS: readonly PowerDef[] = [
  power({
    // Starter. 16 clay pots over 1.5 s across 450 lu (even, ±20 lu), 95 each, splash r35, ground only, cap 4: per unit
    // about 236, 94% of the template Infantry and 27% of the Heavy. 75 gold, cap 4 and the 1.5 s fall (was 125, 3 and
    // 2.5 s) by the Home starter ruling on pushes 42-43: at 125 an empty Home slot beat it by 7-11 points in w1.shogun.
    // (The hōroku of the Inland Sea captains, 1576.)
    id: 'powder_pots', slot: 'home', reach: 'home', family: 'bombard', rarity: 'common',
    source: 'starter', cost: 75, reloadMs: 40000, telegraphMs: 1000, maxTargets: 4,
    effect: { kind: 'barrage', count: 16, durationMs: 1500, zone: 450, damage: 95, radius: 35, jitter: 20, hitsAir: false, pattern: 'even' },
    sfx: 'pw_arrows',
  }),
  power({
    // War Path L5. A 350 lu zone floods for 12 s (24 pulses), ground only: 4 a pulse and snare 50% for 1.0 s; cap 6;
    // 25 s reload (was 300 lu, 8 s, 6 a pulse, snare 40%, 30 s: the Home starter ruling on pushes 42-43)
    id: 'flooded_paddies', slot: 'home', reach: 'home', family: 'snare', rarity: 'rare',
    source: 'warPath', warPathLevel: 5, road: 1100, cost: 75, reloadMs: 25000, telegraphMs: 1000, maxTargets: 6, aiValueBp: 5500,
    effect: { kind: 'field', zone: 350, durationMs: 12000, hitsAir: false, damagePerPulse: 4, statuses: [{ kind: 'snare', magnitudeBp: 5000, durationMs: 1000 }] },
    sfx: 'pw_caltrops',
  }),
  power({
    // War Path L9. A hidden line of pikes rises and beats down across 250 lu over 1.0 s: 233 once, ground only, cap 3;
    // 75 gold (was 125 and cap 2: the Home starter ruling on pushes 42-43)
    id: 'pikes_down', slot: 'home', reach: 'home', family: 'sweep', rarity: 'epic',
    source: 'warPath', warPathLevel: 9, road: 1200, cost: 75, reloadMs: 40000, telegraphMs: 1000, maxTargets: 3,
    effect: { kind: 'sweep', zone: 250, durationMs: 1000, damage: 233, width: 40, hitsAir: false },
    sfx: 'pw_oil',
  }),
  power({
    // War Path s1. One boom over a 350 lu zone, ground only: 108 and a 2.0 s stun with the dizzy look; cap 6 (was 60 and
    // cap 5: the Home starter ruling on pushes 42-43; it stays an open G7 row, −4.9 against the new Pots)
    id: 'big_drum', slot: 'home', reach: 'home', family: 'stun', rarity: 'epic',
    source: 'warPath', warPathSide: 1, road: 4350, cost: 75, reloadMs: 35000, telegraphMs: 1000, maxTargets: 6, aiValueBp: 5000,
    effect: { kind: 'field', zone: 350, durationMs: 0, hitsAir: false, damagePerPulse: 108, statuses: [stun(2000)] },
    sfx: 'pw_bell',
  }),
  power({
    // Starter, a rally (ruling on push 41's question 1): the 8 frontmost troops burst from the reeds for 15 s, +35%
    // damage, +25% attack speed, +20% pace. As a drop (one ready Foot Samurai, 150 gold) it was worth nothing over an
    // empty slot to the bot, and every drop worth more broke the lane gate; the review measured the rally at +19.1 over
    // an empty slot, with the lane rows passing. Its numbers are Royal Decree's, one age earlier; its look is its own.
    id: 'reed_beds', slot: 'field', reach: 'army', family: 'rally', rarity: 'common',
    source: 'starter', cost: 75, reloadMs: 30000, telegraphMs: 500, maxTargets: 8, aiValueBp: 7000,
    effect: {
      kind: 'buffAll', maxTargets: 8,
      statuses: [
        { kind: 'damageBuff', magnitudeBp: 3500, durationMs: 15000 },
        { kind: 'speedBuff', magnitudeBp: 2000, durationMs: 15000 },
        { kind: 'attackSpeedBuff', magnitudeBp: 2500, durationMs: 15000 },
      ],
    },
    sfx: 'pw_decree',
  }),
  power({
    // Trophy Road 300, the kit's assault (A5.7; orchestrator's ruling on push 28's question 1: 3.3 had a rally here).
    // At the fan's signal three riders charge 450 lu at 420 lu/s from your front, 0.5 s apart; 100 and 40 lu
    // knockback; max 2 hits; ground only. Per unit ≤ 200: 83% of the Foot Samurai, 22% of the Stirrup Spear
    // (Knights' Charge: 90, 83% / 24%)
    id: 'war_fan', slot: 'field', reach: 'front', family: 'charge', rarity: 'rare',
    source: 'road', road: 300, cost: 125, reloadMs: 40000, telegraphMs: 1000, maxTargets: 5,
    effect: { kind: 'stampede', runners: 3, spacingMs: 500, distance: 450, speed: 420, damage: 100, knockback: 40, maxHitsPerEnemy: 2 },
    sfx: 'pw_knights',
  }),
  power({
    // War Path L3, the lane volley: 72 to the 8 hittable enemies nearest your gate, ground and air (29% of the Infantry)
    id: 'first_arrows', slot: 'field', reach: 'lane', family: 'volley', rarity: 'rare',
    source: 'warPath', warPathLevel: 3, road: 3600, cost: 50, reloadMs: 25000, telegraphMs: 1000, maxTargets: 8,
    effect: { kind: 'field', zone: 2000, durationMs: 0, hitsAir: true, damagePerPulse: 80 },
    sfx: 'pw_longbow',
  }),
  power({
    // War Path L7, the kit's precision tool (A5.7; orchestrator's ruling on push 28's question 1: 3.3 had a cloud
    // here). River fog rolls over the enemy wall: every enemy mount starts no turret attack for 5 s; needs your front
    // ≥ p 1,370, as Undermine, whose numbers it takes until a tuning pass measures it
    id: 'morning_fog', slot: 'field', reach: 'front', family: 'suppress', rarity: 'epic',
    source: 'warPath', warPathLevel: 7, road: 1150, cost: 125, reloadMs: 60000, telegraphMs: 1500,
    effect: { kind: 'suppress', durationMs: 5000 },
    sfx: 'pw_smoke',
  }),
];

/** The age's tables (3.1-3.4); roster shape `after({ wall: 2, tower: 1, camp: 1, trap: 2 })`. */
export const SHOGUN_TABLES: RawAgeTables = {
  age: SHOGUN,
  units: SHOGUN_UNITS,
  turrets: SHOGUN_TURRETS,
  forts: [
    wall(SHOGUN, 'earthen_wall'),
    wall(SHOGUN, 'horse_fence', { cost: FORT_COST.bunker, hpBp: 10000, cover: { behindLu: 60, rangedTakenBp: 2000 }, from: { side: 2, road: 4350 } }),
    tower(SHOGUN, 'corner_tower', { warPath: 8, road: 2400 }),
    camp(SHOGUN, 'barracks_row', 'ashigaru_levy', { warPath: 4, road: 2400 }),
    trap(SHOGUN, 'water_chestnuts', { warPath: 6, road: 2400 }, { charges: 6, damage: 30, statuses: [slow(3000, 2000)] }),
    trap(SHOGUN, 'covered_pit', { stars: 20, road: 4350 }, { charges: 1, damage: 200, statuses: [slow(6000, 3000)] }),
  ],
};

/** The age's scale row (1.1): P 1.57, the geometric mean of its neighbours; index 3 (Gunpowder to Future shift up). */
export const SHOGUN_SCALE = { id: SHOGUN, index: 3, pBp: 15700, baseHp: 12560, xpToNext: 800 } as const;

/** The age the Samurai Age follows (1.1). */
export const SHOGUN_AFTER: AgeId = 'medieval';
