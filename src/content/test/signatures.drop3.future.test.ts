/**
 * Signature drop 3, part two (DESIGN A18.17.18, PLAN-3 6.4, milestone C3b): the merged Future on item 15's rows. The 40
 * cards follow the roster; every patch is a delta over the merged row (the patch-only test, `sig3-item15-interface.md`
 * 4); the strings exist, spell the data's numbers and name each counter by its display name.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts/content';
import { flattenStrings } from '@/i18n';
import strings from '@/i18n/content.en.json';
import { contentFor, signatureStringKeys } from '../drops';
import { kwChipKeys } from '../index';
import { MERGE15_CREWS, MERGE15_DROP3_FIELDS, mergedFutureRows, touchesPath } from '../raw/merge15';
import { patchUnit } from '../raw/signatures';
import { drop3, drop3Future, drop3Modern, futurePatches } from '../raw/signatures/drop3';
import { cloneData, stripPresentation } from '../util';

const c = contentFor({ signatures: 3 });
const d2m = contentFor({ signatures: 2, merge15: true });
const table = flattenStrings(strings);
const s = (k: string): string => table[k] ?? `(missing ${k})`;
const isCard = (u: UnitDef): boolean => !u.hidden && !u.fort && !u.levy;
const from = (units: Readonly<Record<string, UnitDef>>) => (id: string): UnitDef => {
  const u = units[id];
  if (!u) throw new Error(id);
  return u;
};
const unit = from(c.units);
const before = from(d2m.units);
const a0 = (id: string) => {
  const a = unit(id).attacks[0];
  if (!a) throw new Error(`${id} has no attack`);
  return a;
};
function ability<K extends AbilityDef['kind']>(id: string, kind: K): Extract<AbilityDef, { kind: K }> {
  const a = unit(id).abilities.find((x) => x.kind === kind);
  if (!a) throw new Error(`${id} has no ${kind}`);
  return a as Extract<AbilityDef, { kind: K }>;
}

/** Every family (and variant) of the merged Future's roster (A18.17.18), by card. */
const FAMILIES: Record<string, string> = {
  photon_knight: 'barrier', pulse_trooper: 'snag', walker_mech: 'reach', rail_gunner: 'pierce', repair_drone: 'heal.repair',
  emp_saboteur: 'emp', chrono_titan: 'daze', android_pair: 'squad', barrier_trooper: 'cover', hover_bike: 'raider',
  needle_gunner: 'shatter', crab_mech: 'hardened', arc_lobber: 'longRange', plasma_lancer: 'burn', overclock_engineer: 'aura',
  holo_projector: 'summon.decoys', jetpack_trooper: 'flying', particle_cannon: 'aimedShot', overload_android: 'frenzy',
  drone_carrier: 'riders', star_legionnaire: 'shove', ion_ranger: 'ricochet', hover_tank: 'momentum', graviton_halberdier: 'hook',
  starwarden: 'warCry', warp_stalker: 'leap', mothership: 'callIn', crystal_guard: 'deathBlast', void_skimmer: 'overrun',
  moonlings: 'backstep', nova_thrower: 'lob', asteroid_golem: 'cleave', star_mortar: 'volley', antimatter_rifler: 'focus',
  bio_weaver: 'heal.mend', void_whisperer: 'dread', star_fighter: 'dive', swarm_matron: 'summon.brood', gravity_sage: 'sunder',
  star_leviathan: 'cone',
};
const IDS = Object.keys(FAMILIES);
/** The cards that keep the merge's text word for word. */
const KEPT_TEXT = [
  'rail_gunner', 'android_pair', 'arc_lobber', 'overclock_engineer', 'jetpack_trooper', 'ion_ranger', 'warp_stalker', 'nova_thrower',
  'asteroid_golem', 'void_whisperer', 'star_leviathan',
];
/** Cards whose play drop 3 leaves as the merge has it (A18.17.18: 25 change, two of them through their summon). */
const KEPT_PLAY = [
  'photon_knight', 'rail_gunner', 'chrono_titan', 'android_pair', 'arc_lobber', 'overclock_engineer', 'holo_projector', 'jetpack_trooper',
  'overload_android', 'ion_ranger', 'starwarden', 'warp_stalker', 'mothership', 'nova_thrower', 'void_whisperer', 'swarm_matron', 'star_leviathan',
];

describe('drop 3 holds the merged Future\'s roster (A18.17.18)', () => {
  it('signs all 40 cards: 38 families, Heal and Summon twice as variants', () => {
    const future = Object.values(c.units).filter((u) => u.age === 'future' && isCard(u));
    expect(future).toHaveLength(40);
    expect(Object.fromEntries(future.map((u) => [u.id, `${u.signature?.family}${u.signature?.variant ? `.${u.signature.variant}` : ''}`]))).toEqual(FAMILIES);
    expect(new Set(future.map((u) => u.signature?.family)).size).toBe(38);
    expect(future.filter((u) => u.signature?.primed).map((u) => u.id).sort()).toEqual(['chrono_titan', 'emp_saboteur', 'gravity_sage', 'star_fighter']);
    expect(Object.values(MERGE15_CREWS).flat().sort()).toEqual([...IDS].sort());
  });

  it('patches the 40 cards and two hidden summons, nothing else, and adds no unit, economy or album row', () => {
    expect(Object.keys(drop3Future.units).sort()).toEqual([...IDS, 'holo_decoy', 'swarmling'].sort());
    expect(Object.keys(drop3.units).sort()).toEqual([...Object.keys(drop3Modern.units), ...Object.keys(drop3Future.units)].sort());
    for (const id of Object.keys(drop3Future.units)) expect(mergedFutureRows[id], id).toBeDefined();
    expect([drop3Future.newUnits, drop3Future.economy, drop3Future.album, drop3Future.ageFlavourKeys]).toEqual([[], undefined, undefined, undefined]);
    for (const id of ['attack_drone', 'ride_along']) expect(stripPresentation(unit(id)), id).toEqual(stripPresentation(before(id)));
    expect([unit('holo_decoy').signature, unit('swarmling').signature, unit('attack_drone').signature]).toEqual([undefined, undefined, undefined]);
  });

  it('leaves the play of the kept cards as the merge has it', () => {
    const play = (u: UnitDef): unknown => {
      const { signature: _s, descKey: _d, ...r } = stripPresentation(u) as UnitDef;
      return r;
    };
    const same = IDS.filter((id) => JSON.stringify(play(unit(id))) === JSON.stringify(play(before(id))));
    expect(same.sort()).toEqual([...KEPT_PLAY].sort());
  });

  it('keeps the Future\'s levies plain: no shove, cover or other drop-3 kind reaches a camp\'s troop', () => {
    const levies = Object.values(c.units).filter((u) => u.age === 'future' && u.levy === true);
    expect(levies.map((u) => u.id).sort()).toEqual(['clone_cadet', 'mini_mech', 'ride_along']);
    for (const u of levies) {
      expect([u.signature, u.formation, u.abilities], u.id).toEqual([undefined, undefined, []]);
      expect(u.attacks.some((a) => a.shove ?? a.shatter ?? a.focus ?? a.volleyStepLu ?? a.aim), u.id).toBeFalsy();
    }
  });

  it('swaps one troop each in Rook\'s and Kettle\'s Future plans, and the named cards are fielded', () => {
    const plan = (x: typeof c, g: 'rook' | 'kettle' | 'moss' | 'boomsworth' | 'tempest'): readonly (string | null)[] => x.generals.list[g].warPlan?.future?.units ?? [];
    const diff = (g: 'rook' | 'kettle') => [plan(d2m, g).filter((x) => !plan(c, g).includes(x)), plan(c, g).filter((x) => !plan(d2m, g).includes(x))];
    expect(diff('rook')).toEqual([['plasma_lancer'], ['emp_saboteur']]);
    expect(diff('kettle')).toEqual([['walker_mech'], ['hover_tank']]);
    expect(plan(c, 'kettle')).toEqual(expect.arrayContaining(['hover_bike', 'void_skimmer', 'hover_tank']));
    expect(plan(c, 'moss')).toContain('barrier_trooper');
    expect(plan(c, 'boomsworth')).toContain('star_mortar');
    expect(plan(c, 'tempest')).toEqual(expect.arrayContaining(['starwarden', 'gravity_sage']));
  });
});

describe('the numbers and kinds on the merged rows (A18.17.18)', () => {
  it('lands on the design\'s starting numbers', () => {
    expect(a0('pulse_trooper').onHit).toEqual([{ kind: 'slow', magnitudeBp: 2000, durationMs: 1000 }]);
    expect(a0('walker_mech')).toMatchObject({ damage: 187, intervalMs: 2000, range: 60 });
    expect(ability('repair_drone', 'heal')).toMatchObject({ hpPerSec: 100, radius: 160, targets: 2, tags: ['mech'] });
    expect(ability('bio_weaver', 'heal')).toMatchObject({ hpPerSec: 100, radius: 160, targets: 2, tags: ['bio'] });
    expect(ability('emp_saboteur', 'emp')).toMatchObject({ everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500, hardlightOffMs: 3000 });
    expect([unit('barrier_trooper').hp, a0('barrier_trooper').damage]).toEqual([780, 36]);
    expect(unit('barrier_trooper').abilities).toEqual([{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }]);
    expect(unit('hover_bike').abilities).toEqual([{ kind: 'raider' }]);
    expect(a0('hover_bike').vsBaseDamage).toBe(132);
    expect(a0('needle_gunner').shatter).toBe(true);
    expect(a0('crab_mech').cleave).toBeUndefined();
    expect(ability('crab_mech', 'hardened').perHit).toBe(16);
    expect(a0('plasma_lancer').onHit).toEqual([{ kind: 'burn', magnitudeBp: 400, durationMs: 3000 }]);
    // one keyword, one number: the Lance Corporal burns as drop 2's Lindworm does
    expect(a0('plasma_lancer').onHit).toEqual(unit('lindworm').attacks[0]?.onHit?.filter((x) => x.kind === 'burn'));
    expect(a0('particle_cannon')).toMatchObject({ windupPct: 70, aim: true, pierce: { count: 3, length: 200 } });
    expect(ability('drone_carrier', 'riders')).toMatchObject({ count: 2, onDeathSpawn: 'attack_drone', attack: { damage: 6, intervalMs: 300, range: 150, hitsGround: true, hitsAir: true } });
    expect(a0('star_legionnaire')).toMatchObject({ damage: 60, shove: { every: 3, knockback: 0 } });
    expect(ability('hover_tank', 'firstHitBonus')).toEqual(ability('tankette', 'firstHitBonus'));
    expect(ability('graviton_halberdier', 'firstHitBonus')).toMatchObject({ multBp: 10000, knockback: -40 });
    expect(unit('graviton_halberdier').abilities.some((a) => a.kind === 'brace')).toBe(true);
    expect(ability('crystal_guard', 'onDeathExplode')).toMatchObject({ damage: 120, radius: 60 });
    expect(unit('void_skimmer').speed).toBe(90);
    expect(a0('void_skimmer').vsBaseDamage).toBe(35);
    expect(ability('void_skimmer', 'overrun')).toMatchObject({ maxSize: 'small', trampleBp: 5000, everyMs: 2000 });
    expect(ability('moonlings', 'backstep')).toMatchObject({ triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 });
    expect(a0('star_mortar')).toMatchObject({ damage: 47, volley: 3, volleyStepLu: 40, splashRadius: 25, vsBaseDamage: 24, range: 440, minRange: 90 });
    expect(a0('antimatter_rifler').focus).toEqual({ stepBp: 3000, maxBp: 25000, resetMs: 2000 });
    expect(a0('star_fighter').damage).toBe(30);
    expect(ability('star_fighter', 'dive')).toMatchObject({ everyMs: 8000, searchLu: 200, minTargets: 2, telegraphMs: 2000, shape: 'strafe', halfLu: 60, damage: 70, maxTargets: 4 });
    expect(ability('star_fighter', 'dive').escortLu).toBeUndefined();
    expect(ability('gravity_sage', 'timeStop')).toMatchObject({ everyMs: 14000, radius: 120, freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] });
  });

  it('gives the formation roles of the design, and no ranged charger the Wedge', () => {
    const roles = Object.fromEntries(Object.values(c.units).filter((u) => u.age === 'future' && u.formation).map((u) => [u.id, u.formation]));
    expect(roles).toEqual({ barrier_trooper: 'cover', star_legionnaire: 'shove', walker_mech: 'reach', graviton_halberdier: 'reach', swarmling: 'beast' });
  });

  it('matches the tags to the art: the Moon Rock is alive, the Stand-In is no machine, the Android Pair stays a troop', () => {
    expect(unit('asteroid_golem').tags).toEqual(['armored', 'bio', 'melee', 'ground']);
    expect(unit('holo_decoy').tags).toEqual(['light', 'melee', 'ground']);
    expect(unit('android_pair').tags).toContain('bio');
  });
});

describe('every patch is a delta over the merged row (the patch-only test, sig3-item15-interface.md 4)', () => {
  /** The same rows after a merge retune nobody planned: every numeric leaf moves, so a copied absolute of any field shows. */
  const perturb = (rows: Readonly<Record<string, UnitDef>>): Record<string, UnitDef> => {
    let n = 0;
    const bump = (v: number): number => (v === 0 ? 0 : Math.round((v * (13 + (n++ % 5) * 2)) / 11) + 1);
    const walk = (v: unknown): unknown => {
      if (typeof v === 'number') return bump(v);
      if (Array.isArray(v)) return v.map(walk);
      if (v !== null && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
      return v;
    };
    return Object.fromEntries(Object.entries(rows).map(([id, u]) => [id, walk(cloneData(u)) as UnitDef]));
  };
  const rows = perturb(mergedFutureRows);
  const patches = futurePatches(rows);
  const row = from(rows);
  const now = (id: string): UnitDef => patchUnit(row(id), patches[id] ?? {});

  /** Every leaf path where two rows differ, in `MERGE15_DROP3_FIELDS`' form (abilities by kind). */
  function diff(a: unknown, b: unknown, at: string): string[] {
    if (JSON.stringify(a) === JSON.stringify(b)) return [];
    if (at === 'abilities') {
      const by = (l: unknown) => Object.fromEntries((l as AbilityDef[]).map((x) => [x.kind, x]));
      const [x, y] = [by(a), by(b)];
      return [...new Set([...Object.keys(x), ...Object.keys(y)])].flatMap((k) => (x[k] && y[k] ? diff(x[k], y[k], `abilities[${k}]`) : [`abilities[${k}]`].filter(() => !(x[k] && y[k]))));
    }
    const isObj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object';
    if (at === 'tags' || !isObj(a) || !isObj(b)) return [at];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diff(a[k], b[k], at ? `${at}.${k}` : k));
  }

  /** The ratio rules: the field, and its value from the merged row (rounded half away from zero, as the merge's rescale). */
  const round = Math.round;
  const RATIOS: Record<string, Record<string, (u: UnitDef) => number>> = {
    walker_mech: { 'attacks.0.damage': (u) => round(((u.attacks[0]?.damage ?? 0) * 2000) / (u.attacks[0]?.intervalMs ?? 1)) },
    barrier_trooper: { hp: (u) => round((u.hp * 6) / 5), 'attacks.0.damage': (u) => round(((u.attacks[0]?.damage ?? 0) * 36) / 47) },
    void_skimmer: { 'attacks.0.vsBaseDamage': (u) => round((u.attacks[0]?.damage ?? 0) / 2) },
    hover_bike: { 'attacks.0.vsBaseDamage': (u) => 2 * (u.attacks[0]?.damage ?? 0) },
    star_legionnaire: { 'attacks.0.damage': (u) => round(((u.attacks[0]?.damage ?? 0) * 9) / 10) },
    star_mortar: { 'attacks.0.damage': (u) => round((u.attacks[0]?.damage ?? 0) / 3), 'attacks.0.vsBaseDamage': (u) => round((u.attacks[0]?.vsBaseDamage ?? 0) / 3) },
    star_fighter: { 'attacks.0.damage': (u) => round(((u.attacks[0]?.damage ?? 0) * 5) / 6) },
  };
  /** The kind fields and abilities drop 3 adds where the merged row has none, and the tag audit. */
  const ADDED: Record<string, readonly string[]> = {
    pulse_trooper: ['attacks.0.onHit'], repair_drone: ['abilities[heal].tags'], bio_weaver: ['abilities[heal].tags'],
    emp_saboteur: ['abilities[emp].hardlightOffMs'], barrier_trooper: ['abilities[cover]'], hover_bike: ['abilities[raider]'],
    needle_gunner: ['attacks.0.shatter'], crab_mech: ['abilities[hardened]'], plasma_lancer: ['attacks.0.onHit'], particle_cannon: ['attacks.0.aim'],
    drone_carrier: ['abilities[riders]'], star_legionnaire: ['attacks.0.shove'], hover_tank: ['abilities[firstHitBonus]'],
    graviton_halberdier: ['abilities[firstHitBonus]'], crystal_guard: ['abilities[onDeathExplode]'], void_skimmer: ['abilities[overrun]'],
    moonlings: ['abilities[backstep]'], antimatter_rifler: ['attacks.0.focus'], star_fighter: ['abilities[dive]'],
    gravity_sage: ['abilities[timeStop].statuses'], asteroid_golem: ['tags'], holo_decoy: ['tags'],
  };
  /**
   * The fields drop 3 sets on purpose: item 15's list, plus the Crab Mech's cleave until item 15 adds it there
   * (`docs/feedback/d3-content.md`, "Yes, C3b: start now": "your patch-only test may carry that one path itself").
   */
  const SET: Record<string, readonly string[]> = { ...MERGE15_DROP3_FIELDS, crab_mech: [...new Set([...(MERGE15_DROP3_FIELDS.crab_mech ?? []), 'attacks.0.cleave'])] };
  const PRESENTATION = new Set(['signature', 'formation', 'descKey']);

  it('moves with a retune: the rows really were perturbed, and no patch writes a field outside the three lists', () => {
    expect(Object.values(rows).every((u) => u.hp !== mergedFutureRows[u.id]?.hp)).toBe(true);
    for (const id of Object.keys(patches)) {
      const changed = diff(row(id), now(id), '').filter((p) => !PRESENTATION.has(p.split('.')[0] ?? ''));
      const allowed = [...(SET[id] ?? []), ...Object.keys(RATIOS[id] ?? {}), ...(ADDED[id] ?? [])];
      expect(changed.filter((p) => !allowed.some((o) => touchesPath(p, o))), id).toEqual([]);
      // and every listed field is one the patch really writes: the lists hold nothing stale
      expect(allowed.filter((o) => !changed.some((p) => touchesPath(p, o))), `${id}, listed but not written`).toEqual([]);
    }
    expect([...Object.keys(SET), ...Object.keys(RATIOS), ...Object.keys(ADDED)].filter((id) => !patches[id])).toEqual([]);
  });

  it('follows every ratio from the retuned base', () => {
    const read = (u: UnitDef, path: string): number => path.split('.').reduce<unknown>((v, k) => (v as Record<string, unknown>)[k], u) as number;
    for (const [id, fields] of Object.entries(RATIOS)) {
      for (const [path, rule] of Object.entries(fields)) expect(read(now(id), path), `${id}.${path}`).toBe(rule(row(id)));
    }
    // the deck drones carry the drones' own gun at three quarters of its hit
    const riders = now('drone_carrier').abilities.find((a) => a.kind === 'riders');
    const gun = row('attack_drone').attacks[0];
    expect(riders?.kind === 'riders' && riders.attack).toEqual({ ...gun, damage: round(((gun?.damage ?? 0) * 3) / 4) });
  });

  it('never mutates the rows it reads, and refuses rows that lack a card or the ability it replaces', () => {
    const snapshot = JSON.stringify(mergedFutureRows);
    futurePatches(mergedFutureRows);
    expect(JSON.stringify(mergedFutureRows)).toBe(snapshot);
    const { crab_mech: _gone, ...short } = mergedFutureRows;
    expect(() => futurePatches(short)).toThrow(/no merged Future unit "crab_mech"/);
    const bare = { ...mergedFutureRows, barrier_trooper: { ...from(mergedFutureRows)('barrier_trooper'), abilities: [] } };
    expect(() => futurePatches(bare)).toThrow(/"barrier_trooper" has no resist to replace/);
    const healer = { ...mergedFutureRows, bio_weaver: { ...from(mergedFutureRows)('bio_weaver'), abilities: [] } };
    expect(() => futurePatches(healer)).toThrow(/"bio_weaver" has no heal to change/);
  });
});

describe('the Future\'s strings (A18.17.9, A18.17.18)', () => {
  const name = (id: string): string => s(`card.${id}.name`);
  const d = (id: string): string => s(unit(id).descKey);
  const strong = (id: string): string => s(`card.${id}.strong`);
  const weak = (id: string): string => s(`card.${id}.weak`);
  const secs = (ms: number): string => `${ms / 1000} s`;
  const pct = (bp: number): string => `${bp / 100}%`;
  const WORD: Record<number, string> = { 2: 'two', 3: 'three', 4: 'four' };
  const MULT: Record<number, string> = { 20000: 'double', 30000: 'triple' };
  const mod = (id: string, vs: string): number => a0(id).mods?.find((m) => m.vs === vs)?.bp ?? 0;
  const hulls = (id: string): string => (mod(id, 'armored') === mod(id, 'mech') ? MULT[mod(id, 'armored')] ?? '(mod changed)' : '(mods differ)');

  it('has every key the drop names, with a chip of its own for each variant', () => {
    const keys = signatureStringKeys(c, 3);
    expect(keys.filter((k) => table[k] === undefined)).toEqual([]);
    for (const k of ['kw.emp', 'kw.barrier', 'kw.heal.repair', 'kw.heal.mend', 'kw.summon.decoys', 'kw.summon.brood']) {
      expect(keys, k).toEqual(expect.arrayContaining([`${k}.name`, `${k}.rule`]));
      expect(s(`${k}.name`).length, k).toBeLessThanOrEqual(12);
    }
    const chips = IDS.map((id) => s(kwChipKeys(unit(id).signature!).name));
    expect(new Set(chips).size, 'no two cards of the age show one chip').toBe(40);
  });

  it('points exactly the changed cards at a new text', () => {
    for (const id of IDS) expect(unit(id).descKey, id).toBe(KEPT_TEXT.includes(id) ? `card.${id}.desc` : `card.${id}.sig.desc`);
    for (const id of KEPT_TEXT) expect(table[`card.${id}.sig.desc`], id).toBeUndefined();
  });

  it('names each counter of a "Weak:" line by its display name, and quotes no retired name', () => {
    for (const id of IDS) {
      for (const x of unit(id).signature?.counters ?? []) expect(weak(id), `${id} names ${x}`).toContain(name(x));
    }
    const all = IDS.flatMap((id) => [d(id), strong(id), weak(id)]).join('\n');
    expect(all).not.toMatch(/Crystal Guard|Asteroid Golem|Star Mortar|Swarm Matron|Swarmling|Cosmic/);
  });

  it('every other troop a line quotes is a card of the age by today\'s name', () => {
    const names = new Set([...IDS, 'holo_decoy', 'swarmling'].map(name));
    const known = (t: string): boolean => names.has(t) || names.has(t.replace(/s$/, '')) || names.has(`${t}s`);
    const KEYWORDS = /^(Hits|Blunt|Brace|Frenzy|Squad|Armored|Long|Air|Fires|Crashes|Legendary|Legendaries|Anti|Phalanx|Pack|Charge|Stays|Home|Dread|Blink)/;
    for (const id of IDS) {
      for (const t of `${strong(id)} ${weak(id)}`.match(/\b[A-Z][a-z-]+(?: [A-Z][a-z]+)+\b/g) ?? []) {
        const words = t.replace(/^(The|A|Any|Each|One) /, '');
        if (!KEYWORDS.test(words)) expect(known(words), `${id}: "${words}"`).toBe(true);
      }
    }
  });

  it('gives no two cards one line, in the age or against the other ages, and uses no dash', () => {
    const lines = (us: UnitDef[]): string[] => us.filter((u) => u.signature).flatMap((u) => [s(u.signature!.strongKey), s(u.signature!.weakKey), s(u.descKey)]);
    const mine = lines(IDS.map(unit));
    expect(new Set(mine).size).toBe(mine.length);
    const others = new Set(lines(Object.values(c.units).filter((u) => u.age !== 'future')));
    expect(mine.filter((t) => others.has(t))).toEqual([]);
    for (const id of IDS) for (const t of [d(id), strong(id), weak(id)]) expect(t, id).not.toMatch(/[—–]|\(missing/);
  });

  it('keeps the age\'s 40 lines to one gravity word and one shard word at most (the copy pass)', () => {
    const all = IDS.map((id) => `${d(id)} ${strong(id)} ${weak(id)}`);
    expect(all.filter((t) => /gravit|\bheavier air|air turns heavy|weightless/i.test(t)).length).toBeLessThanOrEqual(1);
    expect(all.filter((t) => /\bshards?\b/i.test(t)).length).toBeLessThanOrEqual(1);
  });

  it('ends every mech\'s line with the mech suffix, and no other line (the tag audit)', () => {
    for (const id of IDS) {
      const u = unit(id);
      const suffixed = /(Armored and mech|Mech)\.$/.test(d(id));
      expect(suffixed, `${id}: ${d(id)}`).toBe(u.tags.includes('mech'));
      if (suffixed) expect(/Armored and mech\.$/.test(d(id)), id).toBe(u.tags.includes('armored'));
    }
  });

  it('says what blocks the Board Bandit by class, never by size', () => {
    expect(d('void_skimmer')).toContain('Anti-heavies, Heavies, the Hover Biker, other Board Bandits, most Epics and forts stop it. Half damage to bases.');
    expect(`${d('void_skimmer')} ${weak('void_skimmer')}`).not.toMatch(/medium/i);
    const stops = (u: UnitDef): boolean => u.size !== 'small' || u.abilities.some((a) => a.kind === 'brace');
    const ground = IDS.map(unit).filter((u) => u.tags.includes('ground'));
    for (const u of ground.filter((x) => x.group === 'antiArmor' || x.group === 'heavy' || x.id === 'hover_bike')) expect(stops(u), u.id).toBe(true);
    const epics = ground.filter((u) => u.rarity === 'epic');
    expect(epics.filter(stops).length).toBeGreaterThan(epics.length / 2);
    // the cards it is said to skate over are ones it does
    expect(stops(unit('photon_knight'))).toBe(false);
  });

  it('spells out the numbers the data holds', () => {
    const shield = ability('photon_knight', 'innateShield');
    expect(d('photon_knight')).toContain(`the first ${shield.amount} damage and starts to refill after ${secs(shield.delayMs)}`);
    const slow = a0('pulse_trooper').onHit?.[0];
    expect(d('pulse_trooper')).toContain(`by ${pct(slow?.magnitudeBp ?? 0)} for ${secs(slow?.durationMs ?? 0)}`);
    expect(d('walker_mech')).toContain(`hits ${pct(c.economy.formation?.links?.phalanx?.damageBp ?? 0)} harder`);
    expect(d('repair_drone')).toContain(`the ${WORD[ability('repair_drone', 'heal').targets ?? 0]} most hurt mechs`);
    expect(d('bio_weaver')).toContain(`the ${WORD[ability('bio_weaver', 'heal').targets ?? 0]} most hurt allies`);
    const emp = ability('emp_saboteur', 'emp');
    expect(d('emp_saboteur')).toContain(`Every ${secs(emp.everyMs)} its EMP`);
    expect(d('emp_saboteur')).toContain(`stuns mechs for ${secs(emp.stunMs)}`);
    expect(d('emp_saboteur')).toContain(`off for ${secs(emp.hardlightOffMs ?? 0)}`);
    expect(d('barrier_trooper')).toContain(`off for ${secs(emp.hardlightOffMs ?? 0)}`);
    const stop = ability('chrono_titan', 'timeStop');
    expect(d('chrono_titan')).toContain(`every ${secs(stop.everyMs)} after: nearby enemies are dazed for ${secs(stop.freezeMs)}`);
    expect(stop.legendaryFreezeMs * 2).toBe(stop.freezeMs);
    expect(d('chrono_titan')).toContain(`swings hit ${WORD[a0('chrono_titan').cleave?.count ?? 0]} enemies`);
    expect(d('hover_bike')).toContain(a0('hover_bike').vsBaseDamage === 2 * a0('hover_bike').damage ? 'deals double' : '(base hit changed)');
    expect(d('crab_mech')).toContain(`every hit it takes is ${ability('crab_mech', 'hardened').perHit} weaker`);
    expect(d('plasma_lancer')).toContain(`burning for ${secs(a0('plasma_lancer').onHit?.[0]?.durationMs ?? 0)}`);
    expect(c.economy.burn?.healBp, '"heal half as much", "halve the healing"').toBe(5000);
    const beacon = ability('starwarden', 'periodicShieldAura');
    expect(d('starwarden')).toContain(`Every ${secs(beacon.everyMs)} in a fight its beacon shields the ${WORD[beacon.maxTargets]} nearest allies for ${secs(beacon.durationMs)}`);
    const proj = ability('holo_projector', 'summon');
    expect(d('holo_projector')).toContain(`every ${secs(proj.everyMs)} (up to ${proj.maxAlive} at a time)`);
    const brood = ability('swarm_matron', 'summon');
    expect(d('swarm_matron')).toContain(`every ${secs(brood.everyMs)} at no gold cost (up to ${brood.maxAlive} at a time)`);
    expect(d('swarm_matron')).toContain(c.economy.formation?.links?.pack?.min === 3 ? 'Three Nippers side by side hunt as a Pack' : '(pack changed)');
    const dish = a0('particle_cannon');
    expect(Math.round((dish.intervalMs * (dish.windupPct ?? 0)) / 100 / 100) / 10).toBe(2.5);
    expect(d('particle_cannon')).toContain(`through ${WORD[dish.pierce?.count ?? 0]} enemies in a line`);
    expect(d('particle_cannon')).toContain(`closer than ${dish.minRange}, or air`);
    const rage = ability('overload_android', 'frenzy');
    expect(rage.belowHpBp).toBe(5000);
    expect(d('overload_android')).toContain(`dealing ${pct(rage.damageBp)} more damage and punching ${pct(rage.attackSpeedBp)} faster`);
    expect(d('drone_carrier')).toContain(`${WORD[ability('drone_carrier', 'riders').count]} drones hover`);
    expect(d('star_legionnaire')).toContain(a0('star_legionnaire').shove?.every === 3 ? 'Every third blow' : '(every changed)');
    expect(d('hover_tank')).toContain(MULT[ability('hover_tank', 'firstHitBonus').multBp] === 'double' ? 'first shot deals double' : '(bonus changed)');
    const strike = ability('mothership', 'callStrike');
    expect(d('mothership')).toContain(`every ${secs(strike.everyMs)} calls a drone strike`);
    expect(strong('mothership')).toContain(`a strike every ${secs(strike.everyMs)}`);
    expect(d('crystal_guard')).toContain(`for ${ability('crystal_guard', 'onDeathExplode').damage}.`);
    expect(d('moonlings')).toContain(`Squad ×${unit('moonlings').squad?.count}: one card trains ${WORD[unit('moonlings').squad?.count ?? 0]} moon aliens`);
    expect(d('star_mortar')).toContain(`lobs ${WORD[a0('star_mortar').volley ?? 0]} tiny stars in a row`);
    expect(d('star_mortar')).toContain(`closer than ${a0('star_mortar').minRange}, or air. Half damage to bases`);
    expect(Math.abs((a0('star_mortar').vsBaseDamage ?? 0) * 2 - a0('star_mortar').damage)).toBeLessThanOrEqual(1);
    const focus = a0('antimatter_rifler').focus;
    expect(d('antimatter_rifler')).toContain(`bites ${pct(focus?.stepBp ?? 0)} harder, up to ×${(focus?.maxBp ?? 0) / 10000}`);
    const dive = ability('star_fighter', 'dive');
    expect(d('star_fighter')).toContain(`Every ${secs(dive.everyMs)} it marks a strip`);
    expect(d('star_fighter')).toContain(`a dotted line for ${secs(dive.telegraphMs)}`);
    expect(d('star_fighter')).toContain(`up to ${WORD[dive.maxTargets]} enemies on it take ${dive.damage} each`);
    const sigh = ability('gravity_sage', 'timeStop');
    expect(d('gravity_sage')).toContain(`Every ${secs(sigh.everyMs)}`);
    expect(d('gravity_sage')).toContain(`${pct(sigh.statuses?.[0]?.magnitudeBp ?? 0)} more damage for ${secs(sigh.statuses?.[0]?.durationMs ?? 0)}`);
    // who gains from the mark: Spotting's mortars and cannon (round 5, rule 3)
    expect(c.economy.spotting?.marks, '"mortars and cannon ... reach them from further away"').toContain('mark');
    expect(d('gravity_sage')).toContain('the mortars and cannon behind him reach them from further away');
    // one word per effect: the Clock Titan's stop is its chip's Daze (round 5, rule 2)
    expect(d('chrono_titan')).toContain('are dazed for');
  });

  it('spells out the multipliers, reaches and counts in the Strong and Weak lines', () => {
    for (const id of ['plasma_lancer', 'graviton_halberdier', 'antimatter_rifler']) expect(d(id), id).toContain(`${hulls(id)} damage to armored and mech targets`);
    expect(weak('walker_mech')).toContain(`(braced, ${hulls('plasma_lancer')} damage)`);
    expect(weak('hover_tank')).toContain(`(braced, ${hulls('graviton_halberdier')} damage)`);
    expect(weak('overload_android')).toContain(`${hulls('antimatter_rifler')} damage`);
    expect(weak('asteroid_golem')).toContain(`${hulls('antimatter_rifler')} damage`);
    expect(hulls('plasma_lancer')).toBe(hulls('antimatter_rifler'));
    expect(weak('mothership')).toContain(`(${MULT[mod('rail_gunner', 'mech')]} damage to mechs)`);
    expect(mod('rail_gunner', 'light'), '"light troops take half damage"').toBe(5000);
    const haste = unit('overclock_engineer').abilities.find((a) => a.kind === 'aura');
    expect(haste?.kind === 'aura' && strong('overclock_engineer').includes(`attacks ${pct(haste.status.magnitudeBp)} faster`)).toBe(true);
    const reach = (id: string): number => a0(id).range;
    expect(reach('nova_thrower'), 'the Sunball Thrower reaches further than the needles').toBeGreaterThan(reach('needle_gunner'));
    expect(reach('pulse_trooper'), 'the Long Shot reaches further than the sunball').toBeGreaterThan(reach('nova_thrower'));
    expect(reach('antimatter_rifler'), 'the Tank Popper stands outside the carrier\'s laser').toBeGreaterThan(reach('drone_carrier'));
    expect(reach('rail_gunner')).toBeGreaterThan(reach('walker_mech'));
    expect(reach('walker_mech'), '"as long as their hop"').toBe(ability('moonlings', 'backstep').hopLu);
    for (const id of ['arc_lobber', 'star_mortar', 'plasma_lancer', 'nova_thrower']) expect(a0(id).hitsAir, id).toBe(false);
    for (const id of ['pulse_trooper', 'needle_gunner', 'rail_gunner', 'ion_ranger']) expect(a0(id).hitsAir, id).toBe(true);
  });
});
