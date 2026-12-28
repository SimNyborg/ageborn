/**
 * Table-driven checks of the raw content against DESIGN Part A (C2/WP0 task 8).
 *
 * Every expected value below is typed in from DESIGN (A2.2-A2.11, A5.1-A5.7, A14.1, A14.2), not read
 * from the raw files, so a typo on either side fails. The same checks run against the live tables in
 * `src/content/raw` and the frozen copy in `tests/fixtures/content`. When a balance change touches a
 * number, update DESIGN and the row here; never edit the fixture (the golden replays depend on it).
 */
import { describe, expect, it } from 'vitest';
import type { AttackDef, PowerDef, TurretDef, UnitDef } from '@/contracts/content';
import type { AgeId, DmgType, Rarity, Role, RoleGroup, Tag } from '@/contracts/ids';
import { raw as fixture } from '../../../tests/fixtures/content';
import { rosterShape } from '../rosterShape';
import { raw, type RawContent } from './index';

/** The five ages of the frozen fixture (and of the tutorial format). */
const AGES: AgeId[] = ['stone', 'medieval', 'gunpowder', 'modern', 'future'];
/** The eight ages of the live tables (A17.8). */
const AGES8: AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/** A5.1 / A2.7 per role group: price (flat across ages), train time, pop. */
const GROUP: Record<RoleGroup, { cost: number; trainMs: number; pop: number }> = {
  infantry: { cost: 50, trainMs: 1500, pop: 2 },
  ranged: { cost: 75, trainMs: 2000, pop: 3 },
  heavy: { cost: 150, trainMs: 4000, pop: 6 },
  antiArmor: { cost: 100, trainMs: 2500, pop: 4 },
  support: { cost: 110, trainMs: 3000, pop: 4 },
  epic: { cost: 200, trainMs: 4000, pop: 8 },
  legendary: { cost: 350, trainMs: 7000, pop: 14 },
  // A16.14: the hidden fort twins (built by the compiler, never in a raw unit table)
  fort: { cost: 125, trainMs: 0, pop: 6 },
};

/** A5.1 default projectile speeds (lu/s) by projectile visual. Arc projectiles fly at 450. */
/** Long range darts, arrows and shells (H6, A5.1) fly their arcs at 300 lu/s. */
const LONG_RANGE_ARC: ReadonlySet<string> = new Set(['proj.dart', 'proj.arrow_arc', 'proj.longarrow', 'proj.mortar_shell', 'proj.arc_shell', 'proj.mini_star']);
const DEFAULT_SPEED: Record<string, number> = {
  'proj.rock': 500,
  'proj.arrow': 650,
  'proj.musket': 1500,
  'proj.bullet': 1500,
  'proj.shell': 1200,
  'proj.rocket': 900,
  'proj.lob': 450,
  'proj.plasma': 1800,
};

/** One A5 unit row (first attack) plus its A14.2 mapping. `fx` is the projectile or effect id, or 'melee'. */
interface UnitRow {
  id: string; age: AgeId; rarity: Rarity; role: Role; cost: number; hp: number;
  damage: number; intervalMs: number; range: number; speed: number;
  size: UnitDef['size']; hits: 'G' | 'G+A' | 'none'; tags: Tag[];
  fx: string; sfx: string; dmgType: DmgType;
  extra?: (u: UnitDef) => void;
}

const UNIT_ROWS: UnitRow[] = [
  // A5.2 Stone
  { id: 'bonker', age: 'stone', rarity: 'common', role: 'infantry', cost: 50, hp: 160, damage: 20, intervalMs: 1000,
    range: 16, speed: 70, size: 'small', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'blunt',
    extra: (u) => expect(u.attacks[0]?.mods).toEqual([{ vs: 'armored', bp: 7000 }]) },
  { id: 'pebbler', age: 'stone', rarity: 'common', role: 'ranged', cost: 75, hp: 95, damage: 18, intervalMs: 1400,
    range: 200, speed: 65, size: 'small', hits: 'G+A', tags: ['light', 'bio', 'ranged'], fx: 'proj.rock', sfx: 'shot_sling', dmgType: 'blunt',
    extra: (u) => expect(u.attacks[0]?.chain).toEqual({ count: 2, hop: 40 }) },
  { id: 'tuskback', age: 'stone', rarity: 'common', role: 'heavy', cost: 150, hp: 560, damage: 42, intervalMs: 1500,
    range: 16, speed: 55, size: 'large', hits: 'G', tags: ['armored', 'bio', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'blunt',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000 }) },
  { id: 'spear_hunter', age: 'stone', rarity: 'rare', role: 'antiArmor', cost: 100, hp: 220, damage: 26, intervalMs: 1200,
    range: 60, speed: 70, size: 'medium', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'pierce',
    extra: (u) => {
      expect(u.attacks[0]?.mods).toEqual([{ vs: 'legendary', bp: 20000 }, { vs: 'armored', bp: 30000 }, { vs: 'mech', bp: 30000 }, { vs: 'light', bp: 7500 }]);
      expect(u.attacks[0]?.priority).toBe('armored');
      expect(u.abilities).toContainEqual({ kind: 'brace' });
    } },
  { id: 'mammoth_matriarch', age: 'stone', rarity: 'legendary', role: 'siegeHeavy', cost: 350, hp: 1700, damage: 55, intervalMs: 2000,
    range: 20, speed: 40, size: 'huge', hits: 'G', tags: ['armored', 'bio', 'melee', 'legendary'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'blast',
    extra: (u) => {
      expect(u.attacks[0]?.splashRadius).toBe(40);
      const riders = u.abilities.find((a) => a.kind === 'riders');
      expect(riders).toMatchObject({ count: 2, onDeathSpawn: 'pebbler',
        attack: { damage: 12, intervalMs: 1400, range: 200, hitsGround: true, hitsAir: true, dmgType: 'blunt', sfx: 'shot_sling',
          projectile: { visualId: 'proj.rock', speed: 500 } } });
    } },
  // A5.3 Medieval
  { id: 'footman', age: 'medieval', rarity: 'common', role: 'infantry', cost: 50, hp: 216, damage: 27, intervalMs: 1000,
    range: 16, speed: 70, size: 'small', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'slash',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'resist', minSourceRange: 100, bp: 2500 }) },
  { id: 'pikeman', age: 'medieval', rarity: 'rare', role: 'antiArmor', cost: 100, hp: 297, damage: 35, intervalMs: 1200,
    range: 70, speed: 70, size: 'medium', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'pierce',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'brace' }) },
  { id: 'friar', age: 'medieval', rarity: 'rare', role: 'support', cost: 110, hp: 175, damage: 11, intervalMs: 1200,
    range: 150, speed: 65, size: 'small', hits: 'G+A', tags: ['light', 'bio', 'support', 'ranged'], fx: 'proj.rock', sfx: 'shot_sling', dmgType: 'blunt',
    extra: (u) => {
      expect(u.abilities).toContainEqual({ kind: 'heal', hpPerSec: 40, radius: 160, targets: 2, pulseMs: 500 });
      expect(u.abilities).toContainEqual({ kind: 'followSupport', behindFront: 60, soloMaxP: 200 });
    } },
  { id: 'battering_ram', age: 'medieval', rarity: 'epic', role: 'siege', cost: 200, hp: 900, damage: 10, intervalMs: 2000,
    range: 12, speed: 45, size: 'large', hits: 'G', tags: ['armored', 'mech', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'blast',
    extra: (u) => {
      expect(u.attacks[0]?.vsBaseDamage).toBe(160);
      expect(u.abilities).toContainEqual({ kind: 'siegeOnly' });
    } },
  { id: 'ursa_paladin', age: 'medieval', rarity: 'legendary', role: 'siegeHeavy', cost: 350, hp: 2150, damage: 70, intervalMs: 2000,
    range: 20, speed: 55, size: 'huge', hits: 'G', tags: ['armored', 'bio', 'melee', 'legendary'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'slash',
    extra: (u) => {
      expect(u.attacks[0]?.cleave).toEqual({ count: 2, reach: 40 });
      expect(u.abilities).toContainEqual(
        { kind: 'periodicShieldAura', everyMs: 15000, radius: 200, maxTargets: 8, shield: 35, durationMs: 6000 });
    } },
  // A5.4 Gunpowder
  { id: 'corsair', age: 'gunpowder', rarity: 'common', role: 'infantry', cost: 50, hp: 291, damage: 36, intervalMs: 1000,
    range: 16, speed: 72, size: 'small', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_whoosh', dmgType: 'slash',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'firstHitBonus', multBp: 10000, knockback: -20, idleResetMs: 2000 }) },
  { id: 'grenadier', age: 'gunpowder', rarity: 'rare', role: 'antiArmor', cost: 100, hp: 253, damage: 55, intervalMs: 1800,
    range: 150, speed: 68, size: 'medium', hits: 'G', tags: ['light', 'bio', 'ranged'], fx: 'proj.lob', sfx: 'shot_lob', dmgType: 'blast',
    extra: (u) => {
      expect(u.attacks[0]?.splashRadius).toBe(35);
      expect(u.attacks[0]?.mods).toEqual([{ vs: 'legendary', bp: 15000 }, { vs: 'armored', bp: 25000 }, { vs: 'mech', bp: 25000 }, { vs: 'light', bp: 5000 }]);
    } },
  { id: 'bronze_cannon', age: 'gunpowder', rarity: 'epic', role: 'artillery', cost: 200, hp: 500, damage: 110, intervalMs: 3500,
    range: 280, speed: 45, size: 'large', hits: 'G', tags: ['light', 'mech', 'ranged'], fx: 'proj.cannonball', sfx: 'shot_cannon', dmgType: 'blast',
    extra: (u) => expect(u.attacks[0]).toMatchObject({ minRange: 80, splashRadius: 50, projectile: { arc: true } }) },
  { id: 'balloon_admiral', age: 'gunpowder', rarity: 'legendary', role: 'airBomber', cost: 350, hp: 1200, damage: 85, intervalMs: 1600,
    range: 40, speed: 45, size: 'huge', hits: 'G', tags: ['air', 'legendary'], fx: 'proj.bomb', sfx: 'bomb_whistle', dmgType: 'blast',
    extra: (u) => {
      expect(u.attacks[0]).toMatchObject({ splashRadius: 50, vsBaseDamage: 110 });
      expect(u.abilities).toContainEqual({ kind: 'bomber', dropWindow: 40 });
      expect(u.abilities).toContainEqual({ kind: 'onDeathExplode', damage: 200, radius: 70 });
    } },
  // A5.5 Modern
  { id: 'rifleman', age: 'modern', rarity: 'common', role: 'ranged', cost: 75, hp: 234, damage: 32, intervalMs: 1000,
    range: 260, speed: 65, size: 'small', hits: 'G+A', tags: ['light', 'bio', 'ranged'], fx: 'proj.bullet', sfx: 'shot_rifle', dmgType: 'bullet',
    extra: (u) => expect(u.attacks[0]?.onHit).toEqual([{ kind: 'slow', magnitudeBp: 1500, durationMs: 1000 }]) },
  { id: 'tankette', age: 'modern', rarity: 'common', role: 'heavy', cost: 150, hp: 1378, damage: 99, intervalMs: 1500,
    range: 90, speed: 50, size: 'large', hits: 'G', tags: ['armored', 'mech', 'ranged'], fx: 'proj.shell', sfx: 'shot_cannon', dmgType: 'blast' },
  { id: 'radio_operator', age: 'modern', rarity: 'rare', role: 'support', cost: 110, hp: 320, damage: 20, intervalMs: 1200,
    range: 200, speed: 65, size: 'small', hits: 'G+A', tags: ['light', 'bio', 'support', 'ranged'], fx: 'proj.bullet', sfx: 'shot_rifle', dmgType: 'bullet',
    extra: (u) => expect(u.abilities).toContainEqual(
      { kind: 'callStrike', everyMs: 8000, searchRange: 400, delayMs: 1000, damage: 120, radius: 50, sideLockoutMs: 3000 }) },
  { id: 'gyrocopter', age: 'modern', rarity: 'epic', role: 'airGunship', cost: 200, hp: 740, damage: 20, intervalMs: 300,
    range: 150, speed: 80, size: 'medium', hits: 'G+A', tags: ['air', 'mech'], fx: 'proj.bullet', sfx: 'shot_mg', dmgType: 'bullet' },
  { id: 'behemoth_tank', age: 'modern', rarity: 'legendary', role: 'siegeHeavy', cost: 350, hp: 2500, damage: 130, intervalMs: 3500,
    range: 240, speed: 35, size: 'huge', hits: 'G', tags: ['armored', 'mech', 'legendary'], fx: 'proj.shell', sfx: 'shot_cannon', dmgType: 'blast',
    extra: (u) => {
      expect(u.attacks).toHaveLength(2);
      expect(u.attacks[0]?.splashRadius).toBe(40);
      expect(u.attacks[1]).toMatchObject({ damage: 14, intervalMs: 400, range: 150, hitsGround: true, hitsAir: true,
        priority: 'air', dmgType: 'bullet', sfx: 'shot_mg', projectile: { visualId: 'proj.bullet' } });
    } },
  // A5.6 Future
  { id: 'photon_knight', age: 'future', rarity: 'common', role: 'infantry', cost: 50, hp: 470, damage: 66, intervalMs: 1000,
    range: 16, speed: 75, size: 'small', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_energy', dmgType: 'laser',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'innateShield', amount: 90, regenPerSec: 30, delayMs: 3000 }) },
  { id: 'rail_gunner', age: 'future', rarity: 'rare', role: 'antiArmor', cost: 100, hp: 440, damage: 86, intervalMs: 1200,
    range: 240, speed: 65, size: 'medium', hits: 'G+A', tags: ['light', 'bio', 'ranged'], fx: 'fx.beam_rail', sfx: 'shot_rail', dmgType: 'laser',
    extra: (u) => {
      expect(u.attacks[0]?.pierce).toEqual({ count: 2, length: 150 });
      expect(u.attacks[0]?.mods).toEqual([{ vs: 'armored', bp: 20000 }, { vs: 'mech', bp: 20000 }, { vs: 'light', bp: 5000 }]);
    } },
  { id: 'repair_drone', age: 'future', rarity: 'rare', role: 'support', cost: 110, hp: 430, damage: 0, intervalMs: 0,
    range: 160, speed: 70, size: 'small', hits: 'none', tags: ['air', 'mech', 'support'], fx: 'none', sfx: 'none', dmgType: 'blunt',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'heal', hpPerSec: 100, radius: 160, targets: 2, pulseMs: 500 }) },
  { id: 'emp_saboteur', age: 'future', rarity: 'epic', role: 'antiMech', cost: 200, hp: 700, damage: 50, intervalMs: 1000,
    range: 12, speed: 85, size: 'medium', hits: 'G', tags: ['light', 'bio', 'melee'], fx: 'melee', sfx: 'swing_energy', dmgType: 'laser',
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'emp', everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500 }) },
  { id: 'chrono_titan', age: 'future', rarity: 'legendary', role: 'siegeHeavy', cost: 350, hp: 4500, damage: 190, intervalMs: 1600,
    range: 60, speed: 35, size: 'huge', hits: 'G', tags: ['armored', 'mech', 'melee', 'legendary'], fx: 'melee', sfx: 'swing_servo', dmgType: 'blunt',
    extra: (u) => {
      expect(u.attacks[0]?.cleave).toEqual({ count: 3, reach: 60 });
      expect(u.abilities).toContainEqual({ kind: 'timeStop', everyMs: 20000, radius: 200, freezeMs: 1500, legendaryFreezeMs: 750 });
    } },
];

/** One A5 turret row plus its A14.2 mapping. */
interface TurretRow {
  id: string; age: AgeId; rarity: Exclude<Rarity, 'legendary'>; cost: number; damage: number; intervalMs: number;
  range: number; hits: 'G' | 'G+A'; fx: string; sfx: string; dmgType: DmgType; extra?: (a: AttackDef) => void;
}

const TURRET_ROWS: TurretRow[] = [
  { id: 'rock_tosser', age: 'stone', rarity: 'common', cost: 150, damage: 30, intervalMs: 1500, range: 360, hits: 'G+A',
    fx: 'proj.boulder', sfx: 'shot_catapult', dmgType: 'blunt', extra: (a) => expect(a.projectile).toMatchObject({ arc: true }) },
  { id: 'angry_beehive', age: 'stone', rarity: 'common', cost: 175, damage: 5, intervalMs: 200, range: 220, hits: 'G+A',
    fx: 'proj.bee', sfx: 'bee_buzz', dmgType: 'pierce' },
  { id: 'grumpy_toad', age: 'stone', rarity: 'epic', cost: 250, damage: 60, intervalMs: 5000, range: 420, hits: 'G',
    fx: 'fx.tongue', sfx: 'toad_tongue', dmgType: 'blunt', extra: (a) => expect(a.drag).toEqual({ distance: 120 }) },
  { id: 'pitch_cauldron', age: 'medieval', rarity: 'common', cost: 175, damage: 14, intervalMs: 500, range: 130, hits: 'G',
    fx: 'fx.pitch_pour', sfx: 'cauldron_pour', dmgType: 'blast',
    extra: (a) => expect(a).toMatchObject({ gateZone: { radius: 130 }, maxTargets: 4 }) },
  { id: 'trebuchet', age: 'medieval', rarity: 'rare', cost: 250, damage: 110, intervalMs: 4500, range: 480, hits: 'G',
    fx: 'proj.boulder', sfx: 'shot_catapult', dmgType: 'blast', extra: (a) => expect(a).toMatchObject({ minRange: 150, splashRadius: 50 }) },
  { id: 'grapeshot_gun', age: 'gunpowder', rarity: 'common', cost: 175, damage: 50, intervalMs: 2000, range: 220, hits: 'G+A',
    fx: 'proj.grapeshot', sfx: 'shot_grapeshot', dmgType: 'bullet', extra: (a) => expect(a).toMatchObject({ followBehind: 90, maxTargets: 4 }) },
  { id: 'congreve_rack', age: 'gunpowder', rarity: 'rare', cost: 250, damage: 55, intervalMs: 5000, range: 460, hits: 'G+A',
    fx: 'proj.rocket', sfx: 'shot_rocket', dmgType: 'blast',
    extra: (a) => expect(a).toMatchObject({ volley: 4, splashRadius: 30, scatter: 40, mods: [{ vs: 'air', bp: 15000 }] }) },
  { id: 'flak_gun', age: 'modern', rarity: 'common', cost: 175, damage: 60, intervalMs: 1500, range: 420, hits: 'G+A',
    fx: 'proj.flak', sfx: 'shot_flak', dmgType: 'blast',
    extra: (a) => expect(a).toMatchObject({ splashRadius: 40, priority: 'air', mods: [{ vs: 'air', bp: 20000 }] }) },
  { id: 'searchlight_sniper', age: 'modern', rarity: 'epic', cost: 250, damage: 280, intervalMs: 4000, range: 480, hits: 'G+A',
    fx: 'proj.bullet', sfx: 'shot_rifle', dmgType: 'bullet',
    extra: (a) => expect(a).toMatchObject({ priority: 'armored', onHit: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] }) },
  { id: 'arc_coil', age: 'future', rarity: 'common', cost: 175, damage: 60, intervalMs: 1800, range: 260, hits: 'G+A',
    fx: 'fx.arc_chain', sfx: 'shot_arc', dmgType: 'laser', extra: (a) => expect(a.chain).toEqual({ count: 3, hop: 100 }) },
  { id: 'gravity_well', age: 'future', rarity: 'epic', cost: 250, damage: 60, intervalMs: 7000, range: 400, hits: 'G',
    fx: 'proj.gravity_orb', sfx: 'gravity_hum', dmgType: 'blast',
    extra: (a) => expect(a).toMatchObject({ priority: 'densest', splashRadius: 90, maxTargets: 4,
      pull: { radius: 90, fractionBp: 6000 }, onHit: [{ kind: 'slow', magnitudeBp: 5000, durationMs: 2500 }] }) },
];

/** A5.7 rows (the power rework, A2.9). */
const POWER_ROWS: Pick<PowerDef, 'id' | 'age' | 'slot' | 'reach' | 'family' | 'rarity' | 'source' | 'cost' | 'reloadMs' | 'telegraphMs' | 'sfx' | 'effect'>[] = [
  { id: 'stampede', age: 'stone', slot: 'field', reach: 'front', family: 'charge', rarity: 'common', source: 'starter', cost: 100, reloadMs: 40000,
    telegraphMs: 1000, sfx: 'pw_stampede',
    effect: { kind: 'stampede', runners: 5, spacingMs: 400, distance: 500, speed: 400, damage: 50, knockback: 40, maxHitsPerEnemy: 3 } },
  { id: 'meteor_shower', age: 'stone', slot: 'home', reach: 'home', family: 'bombard', rarity: 'rare', source: 'road', cost: 125, reloadMs: 40000,
    telegraphMs: 1000, sfx: 'pw_meteor',
    effect: { kind: 'barrage', count: 14, durationMs: 3000, zone: 400, damage: 50, radius: 40, jitter: 20, hitsAir: false, pattern: 'even' } },
  { id: 'arrow_storm', age: 'medieval', slot: 'home', reach: 'home', family: 'bombard', rarity: 'common', source: 'starter', cost: 125, reloadMs: 40000,
    telegraphMs: 1000, sfx: 'pw_arrows',
    effect: { kind: 'barrage', count: 40, durationMs: 2500, zone: 450, damage: 55, radius: 20, jitter: 20, hitsAir: true, pattern: 'even' } },
  { id: 'smoke_screen', age: 'gunpowder', slot: 'field', reach: 'front', family: 'cloud', rarity: 'common', source: 'starter', cost: 100, reloadMs: 40000,
    telegraphMs: 1000, sfx: 'pw_smoke',
    effect: { kind: 'cloud', width: 350, durationMs: 6000, enemyMissBp: 5000, allyDamageBp: 2000 } },
  { id: 'paratroopers', age: 'modern', slot: 'field', reach: 'anywhere', family: 'drop', rarity: 'common', source: 'starter', cost: 150, reloadMs: 60000,
    telegraphMs: 1000, sfx: 'pw_paratroop',
    effect: { kind: 'paradrop', card: 'rifleman', count: 3, beyondFront: 150, fallbackP: 1000 } },
  { id: 'carpet_bomber', age: 'modern', slot: 'home', reach: 'home', family: 'bombard', rarity: 'rare', source: 'road', cost: 125, reloadMs: 40000,
    telegraphMs: 1000, sfx: 'pw_bomber',
    effect: { kind: 'barrage', count: 12, durationMs: 1500, zone: 500, damage: 150, radius: 50, jitter: 0, hitsAir: false, pattern: 'line' } },
  { id: 'orbital_lance', age: 'future', slot: 'home', reach: 'home', family: 'sweep', rarity: 'common', source: 'starter', cost: 125, reloadMs: 40000,
    telegraphMs: 1000, sfx: 'pw_lance',
    effect: { kind: 'sweep', zone: 500, durationMs: 2000, damage: 450, width: 40, hitsAir: true } },
  { id: 'caltrops', age: 'medieval', slot: 'home', reach: 'home', family: 'snare', rarity: 'rare', source: 'warPath', cost: 75, reloadMs: 30000,
    telegraphMs: 1000, sfx: 'pw_caltrops',
    effect: { kind: 'field', zone: 300, durationMs: 8000, hitsAir: false, damagePerPulse: 5, statuses: [{ kind: 'snare', magnitudeBp: 3500, durationMs: 1000 }] } },
  { id: 'sharpshooter', age: 'gunpowder', slot: 'field', reach: 'anywhere', family: 'strike', rarity: 'epic', source: 'warPath', cost: 75, reloadMs: 30000,
    telegraphMs: 1500, sfx: 'pw_sharpshooter', effect: { kind: 'strike', shots: 2, intervalMs: 300, damage: 305, hitsAir: true } },
  { id: 'undermine', age: 'medieval', slot: 'field', reach: 'front', family: 'suppress', rarity: 'epic', source: 'warPath', cost: 125, reloadMs: 60000,
    telegraphMs: 1500, sfx: 'pw_undermine', effect: { kind: 'suppress', durationMs: 5000 } },
];

function allUnits(c: RawContent): UnitDef[] {
  return c.ages.flatMap((a) => [...a.units]);
}
function allTurrets(c: RawContent): TurretDef[] {
  return c.ages.flatMap((a) => [...a.turrets]);
}
function unitById(c: RawContent, id: string): UnitDef {
  const u = allUnits(c).find((x) => x.id === id);
  if (!u) throw new Error(`unit ${id} missing`);
  return u;
}
function turretById(c: RawContent, id: string): TurretDef {
  const t = allTurrets(c).find((x) => x.id === id);
  if (!t) throw new Error(`turret ${id} missing`);
  return t;
}
function fxOf(a: AttackDef): string {
  if (!a.projectile) return 'melee';
  return 'instant' in a.projectile ? a.projectile.effectId : a.projectile.visualId;
}
function expectedGroup(rarity: Rarity, role: Role): RoleGroup {
  if (rarity === 'epic') return 'epic';
  if (rarity === 'legendary') return 'legendary';
  return role as RoleGroup;
}

/** Power numbers the live content has since retuned (fix pass 2026-09-30); the frozen fixture keeps these. */
const FIXTURE_POWER_EFFECT: Record<string, Record<string, number>> = { arrow_storm: { damage: 50 } };
/** Home bombards and sweeps cost 125 since the MVP power trim (2026-10-01); the frozen fixture keeps 100. */
const FIXTURE_POWER: Record<string, Partial<PowerDef>> = {
  meteor_shower: { cost: 100 },
  arrow_storm: { cost: 100 },
  carpet_bomber: { cost: 100 },
  orbital_lance: { cost: 100 },
};

/**
 * Anti-heavy numbers the live content has since retuned (owner feedback 2026-09-29: HP +10%, armored
 * and mech ×3.0 / ×2.5, a first `legendary` mod, Brace for the class); the frozen fixture keeps these.
 */
const FIXTURE_UNIT: Record<string, Pick<UnitRow, 'hp' | 'extra'> & Partial<Pick<UnitRow, 'damage' | 'intervalMs'>>> = {
  spear_hunter: {
    hp: 200,
    extra: (u) => expect(u.attacks[0]?.mods).toEqual([{ vs: 'armored', bp: 20000 }, { vs: 'mech', bp: 20000 }, { vs: 'light', bp: 7500 }]),
  },
  pikeman: { hp: 270, extra: (u) => expect(u.abilities).toContainEqual({ kind: 'brace' }) },
  // The Heavy damage trim (owner decision 2026-10-07: Heavy a bit overpowered) left the fixture at 104.
  tankette: { hp: 1378, damage: 104 },
  grenadier: {
    hp: 230,
    damage: 50,
    extra: (u) => expect(u.attacks[0]?.mods).toEqual([{ vs: 'armored', bp: 15000 }, { vs: 'mech', bp: 15000 }, { vs: 'light', bp: 5000 }]),
  },
  rail_gunner: {
    hp: 400,
    extra: (u) => expect(u.attacks[0]?.mods).toEqual([{ vs: 'armored', bp: 20000 }, { vs: 'mech', bp: 20000 }, { vs: 'light', bp: 5000 }]),
  },
  // The Legendaries before the MVP balance pass (2026-10-01).
  ursa_paladin: {
    hp: 2300,
    intervalMs: 1400,
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'periodicShieldAura', everyMs: 15000, radius: 200, maxTargets: 8, shield: 60, durationMs: 6000 }),
  },
  balloon_admiral: { hp: 1500, damage: 110, extra: (u) => expect(u.abilities).toContainEqual({ kind: 'onDeathExplode', damage: 250, radius: 70 }) },
  behemoth_tank: { hp: 4100, damage: 170, intervalMs: 2500, extra: (u) => expect(u.attacks[1]).toMatchObject({ damage: 20, intervalMs: 400 }) },
  chrono_titan: {
    hp: 5600,
    damage: 230,
    extra: (u) => expect(u.abilities).toContainEqual({ kind: 'timeStop', everyMs: 15000, radius: 200, freezeMs: 1500, legendaryFreezeMs: 750 }),
  },
};

/**
 * Late-age melee swings the live content has since given their own sounds (P7, docs/requests/p7-swing-families.md;
 * `sfx` is presentation, stripped before hashing); the frozen fixture keeps the shared whoosh.
 */
const FIXTURE_SFX: Record<string, string> = { photon_knight: 'swing_whoosh', emp_saboteur: 'swing_whoosh', chrono_titan: 'swing_whoosh' };

describe.each([
  ['src/content/raw', raw],
  ['tests/fixtures/content', fixture],
])('%s', (_name, c) => {
  describe('A5 unit sample', () => {
    it.each(UNIT_ROWS.map((r) => [r.id, r] as const))('%s matches its A5 row and A14.2 mapping', (_id, row) => {
      const fxRow = _name === 'tests/fixtures/content' && FIXTURE_UNIT[row.id] ? { ...row, ...FIXTURE_UNIT[row.id] } : row;
      const fxSfx = _name === 'tests/fixtures/content' ? FIXTURE_SFX[row.id] : undefined;
      const r = fxSfx ? { ...fxRow, sfx: fxSfx } : fxRow;
      const u = unitById(c, r.id);
      const group = expectedGroup(r.rarity, r.role);
      expect(u).toMatchObject({
        kind: 'unit', age: r.age, rarity: r.rarity, role: r.role, group, cost: r.cost, hp: r.hp, speed: r.speed, size: r.size,
        trainMs: GROUP[group].trainMs, pop: GROUP[group].pop,
        visualId: `unit.${r.id}`, nameKey: `card.${r.id}.name`, descKey: `card.${r.id}.desc`,
      });
      const air = r.tags.includes('air');
      expect([...u.tags].sort()).toEqual([...r.tags, ...(air ? [] : ['ground' as const])].sort());
      if (r.hits === 'none') {
        expect(u.attacks).toEqual([]);
      } else {
        const a = u.attacks[0];
        if (!a) throw new Error('no attack');
        expect(a).toMatchObject({ damage: r.damage, intervalMs: r.intervalMs, range: r.range, dmgType: r.dmgType, sfx: r.sfx,
          hitsGround: true, hitsAir: r.hits === 'G+A' });
        expect(fxOf(a)).toBe(r.fx);
      }
      r.extra?.(u);
    });
  });

  describe('A5 turret sample', () => {
    it.each(TURRET_ROWS.map((r) => [r.id, r] as const))('%s matches its A5 row and A14.2 mapping', (_id, r) => {
      const t = turretById(c, r.id);
      expect(t).toMatchObject({ kind: 'turret', age: r.age, rarity: r.rarity, cost: r.cost,
        visualId: `turret.${r.id}`, nameKey: `card.${r.id}.name`, descKey: `card.${r.id}.desc` });
      expect(t.attack).toMatchObject({ damage: r.damage, intervalMs: r.intervalMs, windupPct: 0, range: r.range,
        dmgType: r.dmgType, sfx: r.sfx, hitsGround: true, hitsAir: r.hits === 'G+A' });
      expect(fxOf(t.attack)).toBe(r.fx);
      r.extra?.(t.attack);
    });
  });

  describe('A5.7 power sample', () => {
    it.each(POWER_ROWS.map((r) => [r.id, r] as const))('%s matches its A5.7 row', (_id, r) => {
      const p = c.powers.find((x) => x.id === r.id);
      // The frozen fixture keeps the numbers the golden replays were recorded with.
      const fx = _name === 'tests/fixtures/content';
      const want = fx && FIXTURE_POWER_EFFECT[r.id] ? { ...r, ...FIXTURE_POWER[r.id], effect: { ...r.effect, ...FIXTURE_POWER_EFFECT[r.id] } as PowerDef['effect'] } : fx ? { ...r, ...FIXTURE_POWER[r.id] } : r;
      expect(p).toMatchObject({ ...want, kind: 'power', visualId: `power.${r.id}`, nameKey: `card.${r.id}.name`, descKey: `card.${r.id}.desc` });
      expect(p?.effect).toEqual(want.effect);
    });
    it('royal_decree and nanite_surge buff the 8 frontmost own units', () => {
      // MVP balance pass (2026-10-01): +35% damage, +20% speed and +25% attack speed for 15 s; the fixture keeps the old buff.
      expect(c.powers.find((p) => p.id === 'royal_decree')?.effect).toEqual(c === raw
        ? { kind: 'buffAll', maxTargets: 8, statuses: [{ kind: 'damageBuff', magnitudeBp: 3500, durationMs: 15000 }, { kind: 'speedBuff', magnitudeBp: 2000, durationMs: 15000 },
          { kind: 'attackSpeedBuff', magnitudeBp: 2500, durationMs: 15000 }] }
        : { kind: 'buffAll', maxTargets: 8, statuses: [{ kind: 'damageBuff', magnitudeBp: 3000, durationMs: 8000 }, { kind: 'speedBuff', magnitudeBp: 2000, durationMs: 8000 }] });
      expect(c.powers.find((p) => p.id === 'nanite_surge')?.effect).toEqual({ kind: 'buffAll', maxTargets: 8, statuses: [
        { kind: 'regen', magnitudeBp: 4000, durationMs: 4000 }, { kind: 'shield', magnitudeBp: 0, durationMs: 6000, amount: 150 }] });
    });
  });

  describe('collection shape (A5.1)', () => {
    it('has the roster shape per age (7 units and 4 turrets before its X0 wave), in age order, each tagged with its age', () => {
      expect(c.ages.map((a) => a.age)).toEqual(c === raw ? AGES8 : AGES);
      for (const a of c.ages) {
        const visible = a.units.filter((u) => !u.hidden);
        const s = c === raw ? rosterShape[a.age] : null;
        const nUnits = s ? s.units.common + s.units.rare + s.units.epic + s.units.legendary : 7;
        const nTurrets = s ? s.turrets.common + s.turrets.rare + s.turrets.epic : 4;
        expect(visible).toHaveLength(nUnits);
        expect(a.turrets).toHaveLength(nTurrets);
        for (const card of [...a.units, ...a.turrets]) expect(card.age).toBe(a.age);
        // The original seven come first, in their A5 order; wave cards follow (X0).
        expect(visible.slice(0, 7).map((u) => u.group).sort()).toEqual(
          ['antiArmor', 'epic', 'heavy', 'infantry', 'legendary', 'ranged', 'support']);
        expect(a.turrets.slice(0, 4).map((t) => [t.rarity, t.cost])).toEqual([['common', 150], ['common', 175], ['rare', 250], ['epic', 250]]);
        if (c === raw) expect(visible.filter((u) => u.starter).map((u) => u.group).sort()).toEqual(['antiArmor', 'heavy', 'infantry', 'ranged']);
      }
    });

    it('has 88 cards: 40 Common, 24 Rare, 16 Epic, 8 Legendary (A17.13; the fixture 55); plus the hidden Training Dummy', () => {
      const cards = [...allUnits(c).filter((u) => !u.hidden), ...allTurrets(c)];
      const count = (r: Rarity) => cards.filter((x) => x.rarity === r).length;
      if (c === raw) {
        // X0: the totals follow the roster shape (88 before the content waves).
        const want = { common: 0, rare: 0, epic: 0, legendary: 0 };
        for (const s of Object.values(rosterShape)) {
          want.common += s.units.common + s.turrets.common;
          want.rare += s.units.rare + s.turrets.rare;
          want.epic += s.units.epic + s.turrets.epic;
          want.legendary += s.units.legendary;
        }
        expect(cards).toHaveLength(want.common + want.rare + want.epic + want.legendary);
        expect([count('common'), count('rare'), count('epic'), count('legendary')]).toEqual([want.common, want.rare, want.epic, want.legendary]);
      } else {
        expect(cards).toHaveLength(55);
        expect([count('common'), count('rare'), count('epic'), count('legendary')]).toEqual([25, 15, 10, 5]);
      }
      // The Training Dummy, plus (X0) the summoners' hidden summons.
      expect(allUnits(c).filter((u) => u.hidden && !u.summon).map((u) => u.id)).toEqual(['training_dummy']);
      expect(unitById(c, 'training_dummy')).toMatchObject({ age: 'stone', cost: 50, hp: 40, speed: 50, size: 'small',
        attacks: [{ damage: 4, intervalMs: 1000, range: 16, hitsGround: true, hitsAir: false }] });
    });

    it('has 6 Age Powers per age, 3 Home and 3 Field, one starter per slot (48 live, 30 in the fixture; A5.7)', () => {
      const shapes = Object.values(rosterShape);
      expect(c.powers).toHaveLength(c === raw ? shapes.reduce((n, s) => n + s.powers.home + s.powers.field, 0) : 30);
      for (const age of c === raw ? AGES8 : AGES) {
        const ps = c.powers.filter((p) => p.age === age);
        const s = c === raw ? rosterShape[age].powers : { home: 3, field: 3 };
        expect(ps.filter((p) => p.slot === 'home')).toHaveLength(s.home);
        expect(ps.filter((p) => p.slot === 'field')).toHaveLength(s.field);
        expect(ps.filter((p) => p.source === 'starter').map((p) => p.slot).sort()).toEqual(['field', 'home']);
      }
    });

    it('uses unique ids across units, turrets and powers', () => {
      const ids = [...allUnits(c), ...allTurrets(c), ...c.powers].map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('rules every card follows', () => {
    it('prices, train times and pop follow the role group (A2.3, A2.7, A5.1)', () => {
      for (const u of allUnits(c)) {
        expect(u.group, u.id).toBe(expectedGroup(u.rarity, u.role));
        // A summon (X0 M3) costs 0, like a levy.
        if (u.summon) expect(u.cost, u.id).toBe(0);
        else expect({ id: u.id, cost: u.cost, trainMs: u.trainMs, pop: u.pop }).toEqual({ id: u.id, ...GROUP[u.group] });
      }
    });

    it('every attack states hitsGround and hitsAir; melee never hits air; windups follow A2.7', () => {
      const unitAttacks = allUnits(c).flatMap((u) => [
        ...u.attacks.map((a) => ({ id: u.id, a })),
        ...u.abilities.flatMap((ab) => (ab.kind === 'riders' ? [{ id: `${u.id}.riders`, a: ab.attack }] : [])),
      ]);
      for (const { id, a } of unitAttacks) {
        expect(typeof a.hitsGround, id).toBe('boolean');
        expect(typeof a.hitsAir, id).toBe('boolean');
        const melee = !a.projectile;
        if (melee) expect(a.hitsAir, id).toBe(false);
        expect(a.windupPct, id).toBe(melee ? 40 : 50);
      }
      for (const t of allTurrets(c)) {
        expect(typeof t.attack.hitsGround, t.id).toBe('boolean');
        expect(typeof t.attack.hitsAir, t.id).toBe('boolean');
        expect(t.attack.windupPct, t.id).toBe(0);
      }
    });

    it('projectiles fly at the A5.1 default speeds; arcs at 450', () => {
      const attacks = [...allUnits(c).flatMap((u) => [
        ...u.attacks, ...u.abilities.flatMap((ab) => (ab.kind === 'riders' ? [ab.attack] : []))]), ...allTurrets(c).map((t) => t.attack)];
      for (const a of attacks) {
        const p = a.projectile;
        if (!p || 'instant' in p) continue;
        // Long range arcs fly at 300 (H6, A5.1); every other arc at 450.
        if (p.arc) expect(p.speed, p.visualId).toBe(LONG_RANGE_ARC.has(p.visualId) ? 300 : 450);
        else if (DEFAULT_SPEED[p.visualId] !== undefined) expect(p.speed, p.visualId).toBe(DEFAULT_SPEED[p.visualId]);
      }
    });

    it('unit sounds follow the A14.2 defaults; exactly one of ground and air', () => {
      const spawn: Record<RoleGroup, string> = { infantry: 'spawn_pop', ranged: 'spawn_pop', antiArmor: 'spawn_pop',
        support: 'spawn_pop', heavy: 'spawn_heavy', epic: 'spawn_heavy', legendary: 'spawn_legendary', fort: 'turret_build' };
      for (const u of allUnits(c)) {
        expect(u.sfx, u.id).toEqual({ spawn: spawn[u.group], die: u.tags.includes('mech') ? 'die_mech' : 'die_bio' });
        expect(Number(u.tags.includes('ground')) + Number(u.tags.includes('air')), u.id).toBe(1);
        expect(u.tags.includes('legendary'), u.id).toBe(u.rarity === 'legendary');
      }
    });
  });

  describe('A2 economy and battle numbers', () => {
    it('ages: P, base HP = 8,000 × P (MVP balance pass; the fixture 10,000 × P), XP thresholds (A17.8; the fixture A2.2, A2.4)', () => {
      const row = (a: AgeId) => {
        const x = c.ageScale[a];
        return x ? [x.index, x.pBp, x.baseHp, x.xpToNext] : null;
      };
      if (c === raw) {
        expect(AGES8.map(row)).toEqual([
          [0, 10000, 8000, 550], [1, 11600, 9280, 500], [2, 13500, 10800, 900], [3, 18200, 14560, 700],
          [4, 21200, 16960, 800], [5, 24600, 19680, 1200], [6, 33200, 26560, 1300], [7, 44800, 35840, null],
        ]);
      } else {
        expect(AGES.map(row)).toEqual([
          [0, 10000, 10000, 700], [1, 13500, 13500, 1000], [2, 18200, 18200, 1200], [3, 24600, 24600, 1500], [4, 33200, 33200, null],
        ]);
      }
    });

    it('formats and clocks (A2.10)', () => {
      // The Tutorial thresholds were retimed for the A8 pace (wp1-tutorial-pacing); the frozen fixture keeps the old ones.
      expect(c.formats.tutorial).toMatchObject({ ages: AGES, overdriveMs: null, siegeMs: null, finalBellMs: null,
        retreatAfterMs: null, xpToNextOverride: c === raw ? [610, 580, 390, 900] : [250, 300, 350, 400] });
      if (c === raw) {
        // A18.3.4: windows of 3, 5 and 7 ages on the A18 clocks; thresholds by position (A18.3.2),
        // tuned from 700/1,250/1,350/1,450/1,550/1,650 by the A18 pacing run (docs/decisions.md)
        // Retreat is open from the start (owner decision 2026-10-07; 1:00 before).
        expect(c.formats.short).toMatchObject({ kind: 'short', ages: AGES8.slice(0, 3), overdriveMs: 300000, siegeMs: 390000,
          finalBellMs: 510000, retreatAfterMs: 0, xpToNextOverride: [620, 1300] });
        expect(c.formats.standard).toMatchObject({ kind: 'standard', ages: AGES8.slice(0, 5), overdriveMs: 480000,
          siegeMs: 600000, finalBellMs: 750000, retreatAfterMs: 0, xpToNextOverride: [620, 1300, 1580, 1800] });
        expect(c.formats.full).toMatchObject({ kind: 'full', ages: AGES8.slice(0, 7), overdriveMs: 720000, siegeMs: 870000,
          finalBellMs: 1050000, retreatAfterMs: 0, xpToNextOverride: [620, 1300, 1580, 1800, 1850, 2000] });
        // a window may start in a later age; it never runs past the last age
        expect(c.formats['short.modern']?.ages).toEqual(['modern', 'future', 'cosmic']);
        expect(c.formats['short.future']).toBeUndefined();
        expect(c.formats['w2.cosmic']).toBeUndefined();
        expect(c.formats['w1.cosmic']).toMatchObject({ kind: 'window', ages: ['cosmic'], overdriveMs: 210000, siegeMs: 270000, finalBellMs: 360000 });
        return;
      }
      expect(c.formats.short).toMatchObject({ ages: ['stone', 'medieval', 'gunpowder'], overdriveMs: 210000, siegeMs: 270000,
        finalBellMs: 360000, retreatAfterMs: 60000 });
      expect(c.formats.standard).toMatchObject({ ages: ['stone', 'medieval', 'gunpowder', 'modern'], overdriveMs: 270000,
        siegeMs: 360000, finalBellMs: 450000, retreatAfterMs: 60000 });
      expect(c.formats.full).toMatchObject({ ages: AGES, overdriveMs: 330000, siegeMs: 450000, finalBellMs: 570000, retreatAfterMs: 60000 });
    });

    it('gold, XP, turrets, powers, phases and Last Stand (A2.3-A2.11; A18.3 on the live tables)', () => {
      // A18.3.2-A18.3.3: 5 XP/s, kill XP 70%, loss XP 50%, 8 XP per 1% of base damage, bounty 50%,
      // Overcharge 1,650; A18.4.2 freshness 4 s and no stance cooldown (owner decision 2026-10-07; 3 s
      // before). The frozen fixture keeps the A17 numbers.
      const a18 = c === raw;
      expect(c.economy).toMatchObject({
        startGold: 175, passiveGoldPerSec: 6, passiveXpPerSec: a18 ? 5 : 4, mountCosts: [0, 150, 350, 700],
        bountyGoldBp: a18 ? 5000 : 6000, bountyXpBp: a18 ? 7000 : 10000, powerKillGoldBp: 3000, powerKillXpBp: 0, ownLossXpBp: a18 ? 5000 : 4000,
        underdogBp: 5000, baseDamageXpPerPct: a18 ? 8 : 12, xpCapBp: 15000, popCap: 60, queueMax: 5, legendaryLimit: 1,
        popByGroup: { infantry: 2, ranged: 3, antiArmor: 4, support: 4, heavy: 6, epic: 8, legendary: 14 },
        sellRefundBp: 5000, turretRangeCap: 480, turretBuildMs: 1000, turretSellMs: 1000,
        ascendMs: 2500, evolveHealBp: 500, vanguardCount: 2, powerCarryCapBp: 7500,
        overchargeXp: a18 ? 1650 : 1200, overchargeBp: 2500, turretRangeHardCapLu: 560,
        holdFlag: { minP: 320, maxP: 800, snapLu: 20, moveCooldownMs: 1000 }, fallbackP: 200,
        statCaps: { damageBp: 3500, takenBp: 3500, hpBp: 3000, attackSpeedBp: 2500, speedBp: 2000, rangeLu: 60 },
        overdrive: { baseGoldBp: 20000, xpBp: 20000, powerBp: 10000 },
        power: {
          startBp: 2500, emptyReloadMs: 40000, homeLineP: 1000, frontReachLu: 150, frontFloorP: 480, frontRank: 1,
          strikePickLu: 80, strikeEpicBp: 5000, legendaryControlBp: 5000, lockMs: 0,
        },
        siege: { turretDamageBp: 5000, baseDamageBp: 20000, decayBpPerSec: 50, moveSpeedBp: 12000, gateCrowdLu: 60 },
        marchSpeedBp: 12500, frontWidth: 3,
        lastStand: { thresholdBp: 2500, autoBp: 1000, radius: 450, damagePerP: 200, knockback: 80, chargeMs: 1000 },
        spawnP: 20, holdLine: 320, holdRetreatSpeedBp: 7000, leash: 20, spacingBp: 3000, retargetMs: 1000,
        retargetCloserLu: 60, rangedSelfDefenseLu: 30, firstHitIdleMs: a18 ? 4000 : 2000, stanceCooldownMs: a18 ? 0 : 2000,
        sizes: { small: 24, medium: 32, large: 48, huge: 80 },
        knockbackResistBp: { small: 0, medium: 0, large: 5000, huge: 5000 },
        areaSecondaryBp: 5000, areaMaxTargets: 4, healLegendaryBp: 5000, legendaryPowerDamageBp: 5000,
        powerZoneClamp: [150, 1850], drawGapBp: 50, levelStepBp: 500, maxLevel: 10,
      });
      expect(c.battle).toMatchObject({ laneLength: 2000, baseDepth: 140, midLane: 1000, windupPct: { melee: 40, ranged: 50, turret: 0 },
        markDamageBp: 12000, healPulseMs: 500, finalAgeXpCap: a18 ? 1650 : 1200, stampedeFallbackP: 200 });
    });
  });
});
