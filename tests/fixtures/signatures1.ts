/**
 * Signatures drop 1 on the frozen fixture (DESIGN A18.17, SIM_VERSION 11.0.0 at the switch-on; golden 18): the
 * fixture plus, in its Stone Age, every drop-1 sim kind on a card and the formation table with every formation on
 * (the Firing Line and the Square included, which drop 1's own content keeps off):
 *
 * - patched fixture cards: the Bonker shoves (every 3rd swing, 20 lu; role `shove`), the Pebbler is a `line` troop,
 *   the Tuskback charges (Momentum; role `charger`), the Spear Hunter is a `reach` troop, the Drum Shaman's aura
 *   becomes a War Cry (+20% pace, +15% damage for 4 s every 12 s), the Sabertooth is a `beast`;
 * - added cards (first drafts of their drop-1 rows): the Hide Shield (Cover, role `cover`), the Woolly Rhino
 *   (Hardened 5), the Boulder Hurler (Shatter), the Belly Bowman (Aimed Shot), the Torch Runner (Raider with
 *   Plunder 3), the Scorpion (Siege range with `coverPass`), the Hunting Wolves (a squad of 2 beasts) and the Legion
 *   (a squad of 4 with the testudo).
 *
 * The numbers are frozen here: live tuning in `src/content/raw` never touches this file. It has its own content
 * hash, so goldens 01-17 keep theirs. Shared by the sim's unit tests and golden 18 (`src/sim/test/helpers.ts`).
 * Test data only.
 */
import type { AbilityDef, FormationLinkRules, UnitDef } from '@/contracts/content';
import { damageMods, raw } from './content';
import type { RawContent } from './content/types';

const base = (id: string, rarity: UnitDef['rarity'], role: UnitDef['role'], group: UnitDef['group'], cost: number, pop: number, trainMs: number) => ({
  id, kind: 'unit' as const, age: 'stone' as const, rarity, role, group, cost, trainMs, pop,
  visualId: `unit.${id}`, nameKey: `card.${id}.name`, descKey: `card.${id}.desc`, strongVs: [], weakVs: [],
});

const melee = (damage: number, intervalMs: number, dmgType: 'blunt' | 'slash' | 'pierce' = 'blunt') => ({
  damage, intervalMs, windupPct: 40, range: 16, hitsGround: true, hitsAir: false, dmgType, sfx: 'swing_whoosh',
});

const FOLLOW: AbilityDef = { kind: 'followSupport', behindFront: 60, soloMaxP: 200 };

/** The drop-1 formation table with every formation on (A18.17.5 starting values). */
export const SIG1_LINKS: FormationLinkRules = {
  linkLu: 48,
  shieldWall: { min: 2, behindLu: 100, bp: 3500 },
  phalanx: { damageBp: 2500 },
  wedge: { min: 2, behindBp: 5000, extraKnockbackLu: 20 },
  pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 },
  firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
  square: { min: 2, triggerLu: 160, holdMs: 2000, vsChargeBp: 5000, fireRateBp: 5000, speedBp: 5000 },
  graceMs: 500,
};

/** Patches of fixture cards (Stone). */
const PATCH: Readonly<Record<string, (u: UnitDef) => UnitDef>> = {
  bonker: (u) => ({ ...u, formation: 'shove', attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 3, knockback: 20 } } : a)) }),
  pebbler: (u) => ({ ...u, formation: 'line' }),
  tuskback: (u) => ({
    ...u,
    formation: 'charger',
    abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }],
  }),
  spear_hunter: (u) => ({ ...u, formation: 'reach' }),
  drum_shaman: (u) => ({
    ...u,
    abilities: [
      {
        kind: 'periodicShieldAura', everyMs: 12000, radius: 200, maxTargets: 8, shield: 0, durationMs: 4000,
        statuses: [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }],
      },
      FOLLOW,
    ],
  }),
  sabertooth: (u) => ({ ...u, formation: 'beast' }),
};

/** Cards added to the fixture's Stone Age. */
export const SIG1_UNITS: readonly UnitDef[] = [
  {
    ...base('hide_shield', 'common', 'infantry', 'infantry', 50, 2, 1500),
    hp: 170, speed: 65, size: 'small', tags: ['light', 'bio', 'melee', 'ground'],
    attacks: [{ ...melee(16, 1000), mods: damageMods.blunt }],
    abilities: [{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }],
    formation: 'cover', sfx: { spawn: 'spawn_pop', die: 'die_bio' },
  },
  {
    ...base('woolly_rhino', 'common', 'heavy', 'heavy', 150, 6, 4000),
    hp: 600, speed: 50, size: 'large', tags: ['armored', 'bio', 'melee', 'ground'],
    attacks: [melee(40, 1500)], abilities: [{ kind: 'hardened', perHit: 5 }],
    sfx: { spawn: 'spawn_heavy', die: 'die_bio' },
  },
  {
    ...base('boulder_hurler', 'rare', 'antiArmor', 'antiArmor', 100, 4, 2500),
    hp: 175, speed: 65, size: 'medium', tags: ['light', 'bio', 'ranged', 'ground'],
    attacks: [
      {
        damage: 40, intervalMs: 1400, windupPct: 50, range: 130, hitsGround: true, hitsAir: false,
        projectile: { speed: 400, visualId: 'proj.boulder' }, dmgType: 'blunt', sfx: 'shot_heave',
        mods: damageMods.rangedAntiArmor, priority: 'armored', shatter: true,
      },
    ],
    abilities: [{ kind: 'brace' }],
    sfx: { spawn: 'spawn_pop', die: 'die_bio' },
  },
  {
    ...base('belly_bowman', 'rare', 'antiArmor', 'antiArmor', 100, 4, 2500),
    hp: 150, speed: 60, size: 'medium', tags: ['light', 'bio', 'ranged', 'ground'],
    attacks: [
      {
        damage: 93, intervalMs: 2800, windupPct: 70, range: 230, hitsGround: true, hitsAir: false,
        projectile: { speed: 700, visualId: 'proj.arrow' }, dmgType: 'pierce', sfx: 'shot_bow',
        mods: damageMods.rangedAntiArmor, priority: 'armored', aim: true,
      },
    ],
    abilities: [{ kind: 'brace' }],
    sfx: { spawn: 'spawn_pop', die: 'die_bio' },
  },
  {
    ...base('torch_runner', 'common', 'infantry', 'infantry', 50, 2, 1500),
    hp: 166, speed: 100, size: 'small', tags: ['light', 'bio', 'melee', 'ground'],
    attacks: [{ ...melee(20, 1000), vsBaseDamage: 40 }],
    abilities: [{ kind: 'raider', plunderGold: 3 }],
    sfx: { spawn: 'spawn_pop', die: 'die_bio' },
  },
  {
    ...base('scorpion', 'epic', 'artillery', 'epic', 200, 8, 4000),
    hp: 420, speed: 45, size: 'large', tags: ['light', 'mech', 'ranged', 'ground'],
    attacks: [
      {
        damage: 64, intervalMs: 5000, windupPct: 50, range: 560, minRange: 150, hitsGround: true, hitsAir: false,
        projectile: { speed: 900, visualId: 'proj.bolt' }, dmgType: 'pierce', sfx: 'shot_bow',
        pierce: { count: 3, length: 80 }, vsBaseDamage: 16, coverPass: true,
      },
    ],
    abilities: [],
    sfx: { spawn: 'spawn_heavy', die: 'die_mech' },
  },
  {
    ...base('hunting_wolves', 'common', 'infantry', 'infantry', 50, 2, 1500),
    hp: 88, speed: 80, size: 'small', tags: ['light', 'bio', 'melee', 'ground'],
    attacks: [melee(11, 1000, 'slash')], abilities: [], squad: { count: 2 }, formation: 'beast',
    sfx: { spawn: 'spawn_pop', die: 'die_bio' },
  },
  {
    ...base('legion', 'epic', 'infantry', 'epic', 200, 8, 4000),
    hp: 195, speed: 65, size: 'small', tags: ['light', 'bio', 'melee', 'ground'],
    attacks: [{ ...melee(21, 1000, 'pierce'), mods: damageMods.blunt }],
    abilities: [
      {
        kind: 'testudo', bp: 7000, stops: ['blunt', 'pierce', 'slash'], maxSplashLu: 35, paceBp: 5000, linkLu: 40, openLu: 50,
        closeMs: 400, openMs: 300, quietMs: 1500, relockMs: 2000,
      },
    ],
    squad: { count: 4 },
    sfx: { spawn: 'spawn_heavy', die: 'die_bio' },
  },
];

/** The frozen fixture with the drop-1 kinds (raw; compile it with the sim's `compileForSim`). */
export const rawSignatures1: RawContent = {
  ...raw,
  ages: raw.ages.map((t) =>
    t.age === 'stone' ? { ...t, units: [...t.units.map((u) => (PATCH[u.id] ? (PATCH[u.id] as (x: UnitDef) => UnitDef)(u) : u)), ...SIG1_UNITS] } : t,
  ),
  economy: { ...raw.economy, formation: { ...(raw.economy.formation as NonNullable<typeof raw.economy.formation>), links: SIG1_LINKS } },
};
