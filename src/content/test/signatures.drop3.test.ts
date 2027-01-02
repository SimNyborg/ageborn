/**
 * Signature drop 3, part one (DESIGN A18.17.18, docs/signatures/PLAN-3.md 6.4, milestone C3a): Modern on top of drops 1
 * and 2. The Future's half is in `signatures.drop3.future.test.ts` (C3b). The rows follow the roster, every key the drop names
 * exists, card texts that spell numbers match the data, the reworded shared rules hold for every card that uses them,
 * and nothing outside the drop moves: not the live content, not drop 1's or drop 2's.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts/content';
import { flattenStrings } from '@/i18n';
import strings from '@/i18n/content.en.json';
import { compileContent } from '../compile';
import { buildTables, contentFor, counterFileFor, signatureStringKeys } from '../drops';
import { baseMetaTables, kwChipKeys } from '../index';
import { raw } from '../raw';
import { applyMerge15 } from '../raw/merge15';
import { applyOverlay, applyOverlays } from '../raw/signatures';
import { drop1 } from '../raw/signatures/drop1';
import { drop2 } from '../raw/signatures/drop2';
import { drop3, drop3Modern } from '../raw/signatures/drop3';
import { validateContent } from '../schema';
import { skinList } from '../skins';
import { stripPresentation } from '../util';

const c = contentFor({ signatures: 3 });
const d2 = contentFor({ signatures: 2 });
/** What drop 3 lands on: drop 2 with item 15's merge, which drop 3 implies. */
const d2m = contentFor({ signatures: 2, merge15: true });
const table = flattenStrings(strings);
const s = (k: string): string => table[k] ?? `(missing ${k})`;
const isCard = (u: UnitDef): boolean => !u.hidden && !u.fort && !u.levy;

function unit(id: string): UnitDef {
  const u = c.units[id];
  if (!u) throw new Error(id);
  return u;
}

function ability<K extends AbilityDef['kind']>(id: string, kind: K): Extract<AbilityDef, { kind: K }> {
  const a = unit(id).abilities.find((x) => x.kind === kind);
  if (!a) throw new Error(`${id} has no ${kind}`);
  return a as Extract<AbilityDef, { kind: K }>;
}

const a0 = (id: string) => unit(id).attacks[0];
/** The card as drop 2 plays it (for Modern, today's row). */
const before = (id: string): UnitDef => {
  const u = d2m.units[id];
  if (!u) throw new Error(id);
  return u;
};

/** Every family of the Modern roster (A18.17.18), by card. */
const FAMILIES: Record<string, string> = {
  trench_raider: 'cleave', rifleman: 'snag', tankette: 'momentum', bazooka_trooper: 'shatter', radio_operator: 'callIn',
  gyrocopter: 'flying', behemoth_tank: 'hardened', commando: 'raider', sandbag_carrier: 'cover', smg_squad: 'squad',
  rifle_grenadier: 'lob', assault_gun: 'shove', mortar_team: 'longRange', sticky_bomber: 'fuse', combat_medic: 'heal',
  bulldog_sergeant: 'frenzy', dive_bomber: 'dive', bulldozer: 'overrun', ghillie_sniper: 'aimedShot', sky_fortress: 'flying',
};

/** The cards whose text drop 3 changes (a new `card.<id>.sig.desc`); the other six keep today's text. */
const CHANGED = [
  'trench_raider', 'rifleman', 'tankette', 'bazooka_trooper', 'gyrocopter', 'behemoth_tank', 'commando', 'sandbag_carrier',
  'assault_gun', 'sticky_bomber', 'dive_bomber', 'bulldozer', 'ghillie_sniper', 'sky_fortress',
];
/** The two Modern mechs whose rows drop 3 keeps; their text gains only the mech suffix (the tag audit, A18.17.18). */
const SUFFIX_ONLY = ['gyrocopter', 'sky_fortress'];

describe('drop 3 holds the Modern roster (A18.17.18)', () => {
  const modern = Object.values(c.units).filter((u) => u.age === 'modern' && isCard(u));

  it('gives every collectable Modern card its signature: 19 families over 20 cards, Flying twice', () => {
    expect(modern).toHaveLength(20);
    expect(modern.filter((u) => !u.signature).map((u) => u.id)).toEqual([]);
    const fams = modern.map((u) => u.signature?.family);
    expect(new Set(fams).size).toBe(19);
    expect(fams.filter((f) => f === 'flying')).toHaveLength(2);
    const got = Object.fromEntries(Object.keys(FAMILIES).map((id) => [id, unit(id).signature?.family]));
    expect(got).toEqual(FAMILIES);
    expect(Object.keys(drop3Modern.units).sort()).toEqual(Object.keys(FAMILIES).sort());
    expect(drop3Modern.newUnits ?? []).toEqual([]);
  });

  it('keeps every card outside Modern and the Future, and every turret, power, fort and hidden summon, as the merged drop 2 plays them', () => {
    expect(Object.keys(c.units)).toEqual(Object.keys(d2m.units));
    for (const u of Object.values(d2m.units)) {
      if ((u.age === 'modern' && isCard(u)) || u.id === 'conscript' || u.age === 'future') continue;
      expect(stripPresentation(c.units[u.id]), u.id).toEqual(stripPresentation(u));
      expect(c.units[u.id]?.signature, u.id).toEqual(u.signature);
      expect(c.units[u.id]?.descKey, u.id).toBe(u.descKey);
    }
    expect(stripPresentation(c.turrets)).toEqual(stripPresentation(d2m.turrets));
    expect(stripPresentation(c.powers)).toEqual(stripPresentation(d2m.powers));
    expect(stripPresentation(c.forts)).toEqual(stripPresentation(d2m.forts));
    expect(c.order).toEqual(d2m.order);
    expect(c.rosterShape).toEqual(d2m.rosterShape);
    expect(c.cardArena).toEqual(d2m.cardArena);
    expect(c.economy).toEqual(d2m.economy);
  });

  it('keeps every number the drop does not change (patches name only what changes)', () => {
    const allowed = new Set(['attacks', 'abilities', 'formation', 'signature', 'descKey', 'strongVs', 'weakVs']);
    for (const [id, patch] of Object.entries(drop3Modern.units)) {
      const was = before(id) as unknown as Record<string, unknown>;
      const now = unit(id) as unknown as Record<string, unknown>;
      for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) {
        if (!allowed.has(k) && !(k in patch)) expect(now[k], `${id}.${k}`).toEqual(was[k]);
      }
      // Drop 3 tunes no HP and no stat outside attacks and abilities
      expect(Object.keys(patch).filter((k) => !allowed.has(k) && k !== 'attackPatches'), id).toEqual([]);
      if (!patch.attackPatches) expect(now.attacks, id).toEqual(was.attacks);
      if (!patch.abilities) expect(now.abilities, id).toEqual(was.abilities);
      for (const [i, ap] of Object.entries(patch.attackPatches ?? {})) {
        const a = before(id).attacks[Number(i)] as unknown as Record<string, unknown>;
        const b = unit(id).attacks[Number(i)] as unknown as Record<string, unknown>;
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!(k in ap)) expect(b[k], `${id}.attacks.${i}.${k}`).toEqual(a[k]);
        // A patch changes what it names
        for (const k of Object.keys(ap)) expect(b[k], `${id}.attacks.${i}.${k}`).not.toEqual(a[k]);
      }
    }
  });

  it('keeps both Modern levies plain: the Conscript has no cleave, the Rifle Levy keeps its slow', () => {
    // The Conscript is built from the Trench Raider at compile time (A16.14.3), so the shovel's 49 → 48 reaches it as
    // 17 → 16; every other field of both levies stays as drop 2 plays it.
    const levies = Object.values(c.units).filter((u) => u.age === 'modern' && u.levy === true).map((u) => u.id).sort();
    expect(levies).toEqual(['conscript', 'rifle_levy']);
    for (const id of levies) {
      const u = unit(id);
      expect([u.signature, u.formation, u.abilities], id).toEqual([undefined, undefined, []]);
      expect(u.attacks.some((a) => a.cleave !== undefined || a.fuse !== undefined || a.volleyStepLu !== undefined || a.shove !== undefined || a.shatter !== undefined || a.aim !== undefined), id).toBe(false);
      const was = stripPresentation(before(id)) as UnitDef;
      const now = stripPresentation(u) as UnitDef;
      if (id === 'conscript') {
        expect([was.attacks[0]?.damage, now.attacks[0]?.damage]).toEqual([17, 16]);
        expect({ ...now, attacks: now.attacks.map((a) => ({ ...a, damage: 0 })) }, id).toEqual({ ...was, attacks: was.attacks.map((a) => ({ ...a, damage: 0 })) });
      } else expect(now, id).toEqual(was);
    }
    expect(a0('trench_raider')?.cleave).toBeDefined();
    expect(a0('rifle_levy')?.onHit).toEqual(a0('rifleman')?.onHit);
    expect(a0('rifle_levy')?.onHit?.length).toBeGreaterThan(0);
  });

  it('changes no meta table but the Dive node, no economy, album or flavour: no plan swap is needed, every Modern card stays collectable', () => {
    // the one meta patch is PLAN-3 6.8's teaching node: Modern L2 teaches the Dive (the D3 lead's ruling)
    expect(drop3Modern.meta).toEqual({ warPathLevels: { 'wp.modern.l02': { teaches: 'dive' } } });
    expect(drop3.meta?.warPathLevels?.['wp.modern.l02']).toEqual({ teaches: 'dive' });
    expect([drop3Modern.economy, drop3Modern.album, drop3Modern.ageFlavourKeys]).toEqual([undefined, undefined, undefined]);
    // The Generals' Modern plans keep the cards the drop reshapes (Kettle's Commando and Tankette, Moss's Sandbag
    // Carrier, Boomsworth's Dive Bomber, Rook's Sticky Bomber): each is still in the age's collectable roster
    const plans = JSON.stringify(c.generals);
    for (const id of ['commando', 'tankette', 'sandbag_carrier', 'dive_bomber', 'sticky_bomber']) {
      expect(plans, id).toContain(`"${id}"`);
      expect(isCard(unit(id)), id).toBe(true);
    }
  });
});

describe('the drop-3 mechanics (A18.17.3, A18.17.18)', () => {
  it('builds the new kinds with the design\'s starting numbers', () => {
    expect(a0('sticky_bomber')?.fuse).toEqual({ delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true });
    expect(a0('sticky_bomber')?.projectile).toBeUndefined();
    expect(ability('dive_bomber', 'dive')).toMatchObject({
      everyMs: 6000, searchLu: 300, minTargets: 2, telegraphMs: 2000, shape: 'bomb', halfLu: 50, damage: 170, dmgType: 'blast', maxTargets: 6, sideLockoutMs: 2000, escortLu: 60,
    });
    expect(unit('dive_bomber').abilities.map((a) => a.kind)).toEqual([...before('dive_bomber').abilities.map((a) => a.kind), 'dive']);
    expect(unit('dive_bomber').signature?.primed).toBe(true);
    expect(unit('sky_fortress').signature?.variant).toBe('carpet');
    expect(ability('sandbag_carrier', 'cover')).toMatchObject({ behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] });
    expect(unit('sandbag_carrier').formation).toBe('cover');
    expect(before('sandbag_carrier').abilities.some((a) => a.kind === 'cover')).toBe(false);
  });

  it('builds the drop-1 and drop-2 families on Modern cards with their numbers', () => {
    expect(a0('trench_raider')).toMatchObject({ cleave: { count: 2, reach: 25 }, damage: 48 });
    expect(ability('tankette', 'firstHitBonus')).toMatchObject({ multBp: 20000, knockback: 0, runUpLu: 120, chargeSpeedBp: 5000 });
    expect(a0('bazooka_trooper')?.shatter).toBe(true);
    expect(ability('behemoth_tank', 'hardened').perHit).toBe(17);
    expect(a0('assault_gun')).toMatchObject({ shove: { every: 3, knockback: 0 }, damage: 79 });
    expect(a0('ghillie_sniper')).toMatchObject({ windupPct: 70, aim: true, damage: 180 });
    expect(ability('bulldozer', 'overrun')).toMatchObject({ maxSize: 'medium' });
    expect(unit('commando').abilities.some((a) => a.kind === 'raider')).toBe(true);
    expect(a0('commando')?.vsBaseDamage).toBe(2 * (a0('commando')?.damage ?? 0));
    // The dive's drop pays for the dive: today's drop 66 → 44
    expect(before('dive_bomber').attacks.map((a) => a.damage)).toContain(66);
    expect(unit('dive_bomber').attacks.map((a) => a.damage)).toContain(44);
  });
});

describe('the drop-3 strings (A18.17.9, A18.17.18)', () => {
  const keys = signatureStringKeys(c, 3);
  const name = (id: string): string => s(`card.${id}.name`);
  const d = (id: string): string => s(`card.${id}.sig.desc`);
  const secs = (ms: number): string => `${ms / 1000} s`;

  it('has every key drop 3 names, the new keywords included', () => {
    expect(keys.filter((k) => table[k] === undefined)).toEqual([]);
    const k2 = new Set(signatureStringKeys(d2, 2));
    const added = keys.filter((k) => !k2.has(k));
    for (const k of ['kw.fuse.name', 'kw.fuse.rule', 'kw.dive.name', 'kw.dive.rule']) expect(added, k).toContain(k);
    // The Sky Fortress's variant is Flying's: it shows the Flying chip and rule, and no key of its own exists
    const sig = unit('sky_fortress').signature;
    expect(sig && kwChipKeys(sig)).toEqual({ name: 'kw.flying.name', rule: 'kw.flying.rule' });
    expect(keys.filter((k) => k.includes('carpet'))).toEqual([]);
    expect(Object.keys(table).filter((k) => k.startsWith('kw.') && k.includes('carpet'))).toEqual([]);
    // Variants outside Flying (C3b) get their own chip; a card without a variant reads its family's
    expect(kwChipKeys({ family: 'heal', variant: 'repair' })).toEqual({ name: 'kw.heal.repair.name', rule: 'kw.heal.repair.rule' });
    expect(kwChipKeys({ family: 'summon', variant: 'brood' }).name).toBe('kw.summon.brood.name');
    expect(kwChipKeys({ family: 'heal' })).toEqual({ name: 'kw.heal.name', rule: 'kw.heal.rule' });
  });

  it('points exactly the changed cards at a new text, and keeps every name', () => {
    const now = Object.values(c.units).filter((u) => u.age !== 'future' && u.descKey !== before(u.id).descKey).map((u) => u.id).sort();
    expect(now).toEqual([...CHANGED].sort());
    for (const id of CHANGED) expect(unit(id).descKey, id).toBe(`card.${id}.sig.desc`);
    for (const u of Object.values(c.units)) expect(u.nameKey, u.id).toBe(before(u.id).nameKey);
    for (const id of SUFFIX_ONLY) expect(d(id), id).toBe(`${s(`card.${id}.desc`)} Mech.`);
  });

  it('keeps keyword and formation names short enough for a chip', () => {
    for (const k of keys.filter((x) => /^(kw|formation)\.\w+(\.\w+)?\.name$/.test(x))) expect(s(k).length, k).toBeLessThanOrEqual(12);
  });

  it('names each counter of a "Weak:" line by its display name', () => {
    for (const u of Object.values(c.units)) {
      if (!u.signature || u.age !== 'modern') continue;
      const weak = s(u.signature.weakKey);
      for (const x of u.signature.counters) expect(weak, `${u.id} names ${x}`).toContain(name(x).replace(/^the /i, ''));
    }
  });

  it('gives no two cards one text, and keeps drop 1\'s and drop 2\'s lines', () => {
    const others = Object.values(c.units).filter((u) => !CHANGED.includes(u.id)).map((u) => s(u.descKey));
    const mine = CHANGED.map((id) => d(id));
    expect(new Set(mine).size).toBe(mine.length);
    expect(mine.filter((t) => others.includes(t))).toEqual([]);
    const lines = Object.values(c.units).filter((u) => u.signature && u.age === 'modern').flatMap((u) => [s(u.signature?.strongKey ?? ''), s(u.signature?.weakKey ?? '')]);
    expect(new Set(lines).size).toBe(lines.length);
    const d2Lines = new Set(Object.values(d2.units).filter((u) => u.signature).flatMap((u) => [s(u.signature?.strongKey ?? ''), s(u.signature?.weakKey ?? '')]));
    expect(lines.filter((l) => d2Lines.has(l))).toEqual([]);
  });

  it('ends every Modern mech\'s line with the mech suffix, and no other line (the tag audit)', () => {
    for (const u of Object.values(c.units).filter((x) => x.age === 'modern' && isCard(x))) {
      const t = s(u.descKey);
      const suffixed = /(Armored and mech|Mech)\.$/.test(t);
      expect(suffixed, `${u.id}: ${t}`).toBe(u.tags.includes('mech'));
      if (suffixed) expect(/Armored and mech\.$/.test(t), u.id).toBe(u.tags.includes('armored'));
    }
  });

  it('spells out the numbers the data holds', () => {
    const slow = a0('rifleman')?.onHit?.[0];
    expect(d('rifleman')).toContain(`by ${(slow?.magnitudeBp ?? 0) / 100}% for ${secs(slow?.durationMs ?? 0)}`);
    expect(d('behemoth_tank')).toContain(`every hit it takes is ${ability('behemoth_tank', 'hardened').perHit} weaker`);
    const fuse = a0('sticky_bomber')?.fuse;
    expect(d('sticky_bomber')).toContain(`each blows ${secs(fuse?.delayMs ?? 0)} later`);
    expect(s('card.sticky_bomber.weak')).toContain(`within ${secs(fuse?.delayMs ?? 0)}`);
    const dive = ability('dive_bomber', 'dive');
    expect(d('dive_bomber')).toContain(`Every ${secs(dive.everyMs)} its shadow`);
    expect(d('dive_bomber')).toContain(`${secs(dive.telegraphMs)} later it dives`);
    const g = a0('ghillie_sniper');
    expect(d('ghillie_sniper')).toContain(`about ${((g?.intervalMs ?? 0) * (g?.windupPct ?? 0)) / 100 / 1000} s`);
    expect(d('trench_raider')).toContain(a0('trench_raider')?.cleave?.count === 2 ? 'two enemies at once' : '(count changed)');
    expect(d('assault_gun')).toContain(a0('assault_gun')?.shove?.every === 3 ? 'Every third shell' : '(every changed)');
    expect(d('bulldozer')).toContain(ability('bulldozer', 'overrun').maxSize === 'medium' ? 'small and medium troops cannot stop' : '(size changed)');
    expect(d('commando')).toContain(a0('commando')?.vsBaseDamage === 2 * (a0('commando')?.damage ?? 0) ? 'deals double' : '(base hit changed)');
    expect(d('tankette')).toContain(ability('tankette', 'firstHitBonus').multBp === 20000 ? 'first shell deals double' : '(bonus changed)');
  });

  it('spells out the counts and multipliers in the other drop-3 lines', () => {
    const WORD: Record<number, string> = { 2: 'two', 3: 'three' };
    const MULT: Record<number, string> = { 20000: 'double', 30000: 'triple' };
    const mod = (id: string, vs: string): number | undefined => a0(id)?.mods?.find((m) => m.vs === vs)?.bp;
    const hulls = (id: string): string => (mod(id, 'armored') === mod(id, 'mech') ? MULT[mod(id, 'armored') ?? 0] ?? '(mod changed)' : '(mods differ)');
    expect(d('sticky_bomber')).toContain(`${hulls('sticky_bomber')} damage to armored and mech targets`);
    expect(d('sticky_bomber')).toContain(c.economy.areaSecondaryBp === 5000 ? 'half to troops beside it' : '(area share changed)');
    const squad = WORD[unit('smg_squad').squad?.count ?? 0] ?? '(squad changed)';
    expect(s('card.smg_squad.strong')).toContain(`${squad} bodies`);
    expect(s('card.smg_squad.weak')).toContain(`all ${squad}`);
    expect(s('card.combat_medic.strong')).toContain(`${WORD[ability('combat_medic', 'heal').targets ?? 0] ?? '(targets changed)'} soldiers`);
    expect(s('card.bulldog_sergeant.strong')).toContain(ability('bulldog_sergeant', 'frenzy').belowHpBp === 5000 ? 'past half' : '(threshold changed)');
    expect(hulls('sticky_bomber')).toBe(hulls('bazooka_trooper'));
    expect(s('card.tankette.weak')).toContain(`${hulls('bazooka_trooper')} damage`);
    expect(s('card.tankette.weak')).toContain(`${MULT[ability('tankette', 'firstHitBonus').multBp] ?? '(bonus changed)'} shell`);
    expect(s('card.trench_raider.strong')).toContain(`${WORD[a0('trench_raider')?.cleave?.count ?? 0] ?? '(count changed)'} deep`);
    const riders = ability('sky_fortress', 'riders');
    const n = WORD[riders.count] ?? '(riders changed)';
    expect(d('sky_fortress')).toContain(`${n} gunners`);
    expect(d('sky_fortress')).toContain(riders.onDeathSpawn === 'rifleman' ? `bail out as ${n} Riflemen` : '(bail-out changed)');
  });
});

describe('the reworded shared rules hold for every card that uses them (A18.17.18)', () => {
  const all = [contentFor({ signatures: 1 }), d2, c];
  const users = (fam: string) => all.flatMap((x) => Object.values(x.units).filter((u) => u.signature?.family === fam).map((u) => [x, u] as const));
  const desc = (u: UnitDef): string => s(u.descKey);

  it('says "knocks back" in a Momentum card\'s own line exactly when it knocks back', () => {
    // F2 round 3: the Steam Golem charges at today's pace, so the shared rule leaves the pace to each card's line
    expect(s('kw.momentum.rule')).toBe('After a clear run on Charge, it charges: its first hit deals double. A slow, a stop, a knockback or another stance ends the charge.');
    const list = users('momentum');
    expect(list.length).toBeGreaterThan(3);
    for (const [, u] of list) {
      const kb = u.abilities.find((a) => a.kind === 'firstHitBonus');
      expect(kb, u.id).toBeDefined();
      if (kb?.kind !== 'firstHitBonus') continue;
      expect(/knocks?( \w+)? back/i.test(desc(u)), `${u.id}: ${desc(u)}`).toBe(kb.knockback > 0);
    }
  });

  it('leaves the timers to the cards: each War Cry and Daze card states its own', () => {
    expect(s('kw.warCry.rule')).not.toMatch(/\d/);
    expect(s('kw.daze.rule')).not.toMatch(/\d|every few seconds/i);
    // drop 1's own lines put a no-break space between a number and its unit (R2F, UI S3-2)
    const plain = (u: UnitDef): string => desc(u).replace(/\u00a0/g, ' ');
    for (const [, u] of users('warCry')) {
      const a = u.abilities.find((x) => x.kind === 'periodicShieldAura');
      expect(a?.kind === 'periodicShieldAura' && plain(u).includes(`Every ${a.everyMs / 1000} s`), `${u.id}: ${desc(u)}`).toBe(true);
    }
    expect(users('daze').length).toBeGreaterThan(0);
    for (const [, u] of users('daze')) expect(plain(u), u.id).toMatch(/\d+(\.\d+)? s/);
  });

  it('rewords Volley, Overrun, Sunder and Riders so each holds for every user', () => {
    expect(s('kw.volley.rule')).toContain('around the target or in a row behind it');
    expect(s('kw.overrun.rule')).toContain('up to its size limit');
    expect(s('kw.sunder.rule')).toContain('Its hits or its pulse');
    expect(s('kw.riders.rule')).toContain('carry on when it falls');
    for (const fam of ['volley', 'overrun', 'sunder', 'riders']) expect(users(fam).length, fam).toBeGreaterThan(0);
  });

  it('writes the new keywords as the design does, with no dash in any drop-3 line', () => {
    expect(s('kw.fuse.name')).toBe('Fuse');
    expect(s('kw.dive.name')).toBe('Dive');
    expect(s('kw.fuse.rule')).toContain('it fizzles');
    expect(s('kw.dive.rule')).toContain('Troops on the move are never its mark');
    const mine = [...CHANGED.map((id) => `card.${id}.sig.desc`), ...Object.keys(FAMILIES).flatMap((id) => [`card.${id}.strong`, `card.${id}.weak`]), 'kw.fuse.rule', 'kw.dive.rule'];
    for (const k of mine) expect(s(k), k).not.toMatch(/[—–]|\(missing/);
  });
});

describe('drop 3 moves neither the live content nor drops 1 and 2 (A18.17.13, PLAN-3)', () => {
  /**
   * Content hashes at origin/main-ipy06f f40ed382 (G3a and F2 round 2 merged), before drop 3. Equal content hashes mean
   * equal play, since drop 3 changes no sim code. When F2 changes a drop-1 or drop-2 number, or drop 1 switches on, the
   * orchestrator re-pins these at that merge (F2 cannot edit this file); a change here from anything else is a bug.
   */
  // Re-pinned for the A2.7 reach retarget (SIM_VERSION 10.1.0, `battle.reachRetarget`; 7261ed9b, d20a3fe7, 30643b66).
  // DROP1-MODERN-LANE (2027-01-02: drop 1's Bazooka Trooper at damage 69; before: d4973043, a6c6e5b2)
  const PINS: Record<number, string> = { 0: 'ae96420f', 1: 'b8bd265c', 2: 'effad0e1' };

  it('keeps the live, drop-1 and drop-2 content hashes', () => {
    expect(contentFor({ signatures: 0 }).hash).toBe(PINS[0]);
    for (const n of [1, 2]) expect(contentFor({ signatures: n }).hash, `drop ${n}`).toBe(PINS[n]);
  });

  it('compiles drop 3 as the merged drop 2 plus both halves, validated, on the merged drop 2\'s matrix until X3', () => {
    expect(validateContent(c)).toEqual([]);
    expect(c.hash).not.toBe(d2.hash);
    const t2 = applyOverlays(raw, baseMetaTables, 2, [drop1, drop2]);
    const m = applyMerge15(t2.raw, t2.meta);
    const t = applyOverlay(m.raw, m.meta, drop3);
    const alone = compileContent({ raw: t.raw, meta: t.meta, skins: skinList, counters: counterFileFor(3, true) });
    expect(alone.hash).toBe(c.hash);
    expect(counterFileFor(3, true)).toEqual(counterFileFor(2, true));
    expect(contentFor({ signatures: 3, merge15: true })).toBe(c);
  });

  it('never mutates the raw tables or the earlier overlays', () => {
    const snapshot = JSON.stringify([raw, drop1, drop2, drop3]);
    buildTables({ signatures: 3 });
    expect(JSON.stringify([raw, drop1, drop2, drop3])).toBe(snapshot);
  });
});
