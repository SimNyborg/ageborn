/**
 * Signature drop 1 (DESIGN A18.17.5-A18.17.9, CONTENT C3 and C4): Stone, Bronze and Medieval with the Legion. The
 * rows follow the roster, every key the drop names exists, card texts that spell numbers match the data, and
 * nothing outside the drop moves.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts/content';
import { flattenStrings } from '@/i18n';
import strings from '@/i18n/content.en.json';
import tutorial from '@/i18n/tutorial.en.json';
import { ALBUM } from '../album';
import { compileContent } from '../compile';
import { ageFlavourKeyFor, albumFor, albumNoFor, applySignatures, contentFor, signatureStringKeys } from '../drops';
import { ageFlavourKey, baseMetaTables, counterFile, formationsIn, formationsOfRole, kwNameKey, kwRuleKey, type SignatureOverlay } from '../index';
import { raw } from '../raw';
import { applyOverlays } from '../raw/signatures';
import { drop1 } from '../raw/signatures/drop1';
import { validateContent } from '../schema';
import { skinList } from '../skins';
import { stripPresentation } from '../util';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const c = contentFor({ signatures: 1 });
const table = flattenStrings(strings);
const DROP1_AGES = ['stone', 'bronze', 'medieval'] as const;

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

const kinds = (id: string): string[] => unit(id).abilities.map((a) => a.kind);
const a0 = (id: string) => unit(id).attacks[0];
const live = (id: string) => content.units[id];
/** A levy without its HP and its attacks' damage, which are shares of its template's (A16.14.3: levyHpBp, levyDamageBp). */
const levyShape = (u: UnitDef): UnitDef => ({ ...u, hp: 0, attacks: u.attacks.map(({ damage: _d, vsBaseDamage: _b, ...a }) => ({ ...a, damage: 0 })) });

describe('drop 1 holds the roster (A18.17.7)', () => {
  it('gives every collectable card of Stone, Bronze and Medieval a signature, the Legion included', () => {
    const cards = Object.values(c.units).filter((u) => (DROP1_AGES as readonly string[]).includes(u.age) && !u.hidden && !u.fort && !u.levy);
    expect(cards.length).toBe(61);
    expect(cards.filter((u) => !u.signature).map((u) => u.id)).toEqual([]);
    for (const age of DROP1_AGES) {
      const fams = cards.filter((u) => u.age === age).map((u) => u.signature?.family);
      expect(new Set(fams).size, age).toBe(fams.length);
    }
    expect(cards.filter((u) => u.age === 'bronze')).toHaveLength(21);
  });

  it('leaves every card outside the three ages, and every turret, power and fort, as live (but the Bazooka Trooper)', () => {
    for (const u of Object.values(content.units)) {
      if ((DROP1_AGES as readonly string[]).includes(u.age) && !u.fort && !u.levy) continue;
      // DROP1-MODERN-LANE: the Bazooka Trooper's damage 69 rides with drop 1's seeded de-phase; the rest of it is today's
      if (u.id === 'bazooka_trooper') {
        expect(c.units[u.id]?.attacks[0]?.damage).toBe(69);
        expect(stripPresentation({ ...c.units[u.id], attacks: [{ ...c.units[u.id]!.attacks[0]!, damage: u.attacks[0]!.damage }] } as UnitDef)).toEqual(stripPresentation(u));
        continue;
      }
      // A levy's HP and damage follow its template's (see "keeps a levy plain"); the rest of it is today's levy
      const shape = u.levy === true ? levyShape : (x: UnitDef): UnitDef => x;
      expect(stripPresentation(shape(c.units[u.id] as UnitDef)), u.id).toEqual(stripPresentation(shape(u)));
    }
    expect(stripPresentation(c.turrets)).toEqual(stripPresentation(content.turrets));
    expect(stripPresentation(c.powers)).toEqual(stripPresentation(content.powers));
    expect(stripPresentation(c.forts)).toEqual(stripPresentation(content.forts));
    expect(c.units.training_dummy).toEqual(content.units.training_dummy);
  });

  it('keeps every number the drop does not change (patches name only what changes)', () => {
    const allowed = new Set(['attacks', 'abilities', 'formation', 'signature', 'descKey', 'strongVs', 'weakVs']);
    for (const [id, patch] of Object.entries(drop1.units)) {
      const before = live(id) as unknown as Record<string, unknown>;
      const after = unit(id) as unknown as Record<string, unknown>;
      for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
        // A number may move only where the patch names it (the G1 tuning's HP, 2026-12-21)
        if (!allowed.has(k) && !(k in patch)) expect(after[k], `${id}.${k}`).toEqual(before[k]);
      }
      if (!patch.attackPatches && !patch.attacks) expect(after.attacks, id).toEqual(before.attacks);
      if (!patch.abilities) expect(after.abilities, id).toEqual(before.abilities);
    }
  });

  it('gives the formation roles of A18.17.5', () => {
    const roles = Object.fromEntries(Object.values(c.units).filter((u) => u.formation).map((u) => [u.id, u.formation]));
    expect(roles).toEqual({
      hide_shield: 'cover', shield_bearer: 'cover', footman: 'cover',
      bonker: 'shove', hoplite: 'shove',
      spear_hunter: 'reach', phalangite: 'reach', pikeman: 'reach',
      tuskback: 'charger', war_chariot: 'charger', destrier_knight: 'charger',
      hunting_wolves: 'beast', cave_pup: 'beast', sabertooth: 'beast', war_hound: 'beast',
    });
    expect(c.economy.formation?.links).toEqual({
      linkLu: 48,
      shieldWall: { min: 2, behindLu: 100, bp: 3500 },
      phalanx: { damageBp: 2500 },
      wedge: { min: 2, behindBp: 10000, extraKnockbackLu: 10 },
      pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 },
      graceMs: 500,
    });
    expect(c.economy.formation?.meleeRangeLu).toBe(content.economy.formation?.meleeRangeLu);
    expect(formationsIn(c)).toEqual(['testudo', 'shieldWall', 'phalanx', 'wedge', 'pack']);
    expect(formationsOfRole(c, 'cover')).toEqual(['shieldWall', 'phalanx']);
    expect(formationsOfRole(c, 'line')).toEqual([]);
    expect(formationsIn(content)).toEqual([]);
  });

  it('builds the new mechanics as the roster says', () => {
    for (const [id, runUpLu] of [['tuskback', 120], ['war_chariot', 120], ['destrier_knight', 160]] as const) {
      expect(unit(id).abilities, id).toEqual([{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu, chargeSpeedBp: 5000 }]);
    }
    // F1-TUNE: the Destrier pays for its charge in damage (54 today)
    expect(unit('destrier_knight').attacks[0]?.damage).toBe(52);
    for (const id of ['hide_shield', 'shield_bearer', 'footman']) {
      expect(unit(id).abilities, id).toEqual([{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }]);
    }
    expect(ability('woolly_rhino', 'hardened').perHit).toBe(5);
    expect(ability('war_elephant', 'hardened').perHit).toBe(6);
    for (const id of ['woolly_rhino', 'war_elephant', 'flailman']) expect(a0(id)?.cleave, id).toBeUndefined();
    for (const id of ['boulder_hurler', 'flailman']) expect(a0(id)?.shatter, id).toBe(true);
    // Drop 1's shoves stagger only (the lead's tuning of 2026-12-21, DESIGN A18.17.3)
    for (const id of ['bonker', 'hoplite']) expect(a0(id)?.shove, id).toEqual({ every: 3, knockback: 0 });
    expect(kinds('hoplite')).toEqual([]);
    for (const id of ['belly_bowman', 'crossbowman']) expect([a0(id)?.windupPct, a0(id)?.aim], id).toEqual([70, true]);
    expect(a0('crossbowman')?.mods).toEqual(live('crossbowman')?.attacks[0]?.mods);
    expect(ability('torch_runner', 'raider')).toEqual({ kind: 'raider' });
    expect(ability('thracian_raider', 'raider')).toEqual({ kind: 'raider' });
    expect(ability('brigand', 'raider')).toEqual({ kind: 'raider', plunderGold: 3 });
    expect(kinds('elk_chieftain')).toEqual(['periodicShieldAura']);
    expect(a0('elk_chieftain')?.cleave).toEqual(live('elk_chieftain')?.attacks[0]?.cleave);
    expect(kinds('aulos_piper')).toEqual(['periodicShieldAura', 'followSupport']);
    expect(unit('herald').abilities).toEqual(live('herald')?.abilities);
    expect(a0('scorpion')).toMatchObject({ range: 560, minRange: 150, coverPass: true, pierce: live('scorpion')?.attacks[0]?.pierce, damage: live('scorpion')?.attacks[0]?.damage });
    expect(a0('mangonel_cart')).toMatchObject({ range: 580, minRange: 150, splashRadius: 50, damage: live('mangonel_cart')?.attacks[0]?.damage });
    for (const id of ['scorpion', 'mangonel_cart']) {
      const a = a0(id);
      expect(a?.intervalMs, id).toBeGreaterThanOrEqual(5000);
      expect(a?.intervalMs, id).toBeLessThanOrEqual(6000);
      expect(a?.vsBaseDamage, id).toBe(Math.trunc((a?.damage ?? 0) / 4));
      expect(a?.hitsAir, id).toBe(false);
    }
    expect(a0('bolas_thrower')?.onHit).toEqual([{ kind: 'slow', magnitudeBp: 3500, durationMs: 2000 }]);
    expect(a0('longbowman')?.onHit).toEqual([{ kind: 'slow', magnitudeBp: 2000, durationMs: 1500 }]);
    expect(unit('ursa_paladin').abilities).toEqual([{ kind: 'timeStop', everyMs: 15000, radius: 110, freezeMs: 1000, legendaryFreezeMs: 500, frozen: false }]);
    expect(a0('ursa_paladin')?.cleave?.count).toBe(2);
    expect(kinds('minotaur')).toEqual(['frenzy']);
    expect(ability('war_hound', 'pounce')).toEqual({ kind: 'pounce', searchRange: 150, cooldownMs: 10000, leapMs: 500, firstBiteBp: 15000 });
    // The Mammoth, Hydra and Lindworm keep today's mechanics in drop 1 (A18.17.16)
    for (const id of ['mammoth_matriarch', 'hydra', 'lindworm']) expect(stripPresentation(unit(id)), id).toEqual(stripPresentation(live(id)));
  });

  it('holds a raider back with one change: today\'s row and text under its Raider chip (A18.17.12)', () => {
    for (const id of ['torch_runner', 'thracian_raider', 'brigand']) {
      const held: SignatureOverlay = { ...drop1, units: { ...drop1.units, [id]: { signature: drop1.units[id]?.signature } } };
      const t = applyOverlays(raw, baseMetaTables, 1, [held]);
      const hc = compileContent({ raw: t.raw, meta: t.meta, skins: skinList, counters: counterFile });
      expect(validateContent(hc), id).toEqual([]);
      expect(stripPresentation(hc.units[id]), id).toEqual(stripPresentation(live(id)));
      expect(hc.units[id]?.descKey, id).toBe(live(id)?.descKey);
      expect(hc.units[id]?.signature?.family, id).toBe('raider');
    }
  });

  it('names the melee troops that stop a raider as its counters (A18.17.14, the lead\'s decision of 2026-12-21)', () => {
    expect(unit('torch_runner').signature?.counters).toEqual(['bonker', 'hide_shield', 'hunting_wolves']);
    expect(unit('thracian_raider').signature?.counters).toEqual(['hoplite', 'shield_bearer', 'war_elephant']);
    expect(unit('brigand').signature?.counters).toEqual(['footman', 'squire_pair']);
    // A raider runs past ranked troops (a first attack reaching the melee line) and supports (the sim's raidPassable)
    const line = c.economy.formation?.meleeRangeLu ?? 0;
    expect(line).toBeGreaterThan(0);
    for (const id of ['torch_runner', 'thracian_raider', 'brigand']) {
      for (const x of unit(id).signature?.counters ?? []) {
        const u = unit(x);
        const stops = !u.fort && !u.abilities.some((a) => a.kind === 'followSupport') && (u.attacks[0]?.range ?? 0) < line;
        expect(stops, `${id}: ${x}`).toBe(true);
      }
    }
  });

  it('keeps a levy plain: a Bonker or Hoplite levy does not shove (A16.14.3)', () => {
    const fort = (c.economy as { fort?: { levyDamageBp?: number; levyHpBp?: number } }).fort;
    const share = fort?.levyDamageBp ?? 0;
    const hpShare = fort?.levyHpBp ?? 0;
    for (const [id, template] of [['cave_youth', 'bonker'], ['citizen_levy', 'hoplite'], ['peasant_levy', 'footman']] as const) {
      const u = unit(id);
      expect(u.levy, id).toBe(true);
      expect([u.signature, u.formation, u.attacks.some((a) => a.shove !== undefined)], id).toEqual([undefined, undefined, false]);
      // Its damage is a share of its template's (A16.14.3), so a shover that pays for its stagger in damage (the Bonker
      // 20 → 17, the Hoplite 23 → 19; G1, 2026-12-22) hits softer as a levy too; everything else is today's levy
      expect(u.attacks[0]?.damage, id).toBe(Math.max(1, Math.trunc(((a0(template)?.damage ?? 0) * share) / 10000)));
      // and its HP likewise (the Hoplite 186 → 190, F1-TUNE 2: its levy 65 → 66)
      expect(u.hp, id).toBe(Math.max(1, Math.trunc((unit(template).hp * hpShare) / 10000)));
      expect(levyShape(u), id).toEqual(levyShape(content.units[id] as UnitDef));
    }
  });
});

describe('the Legion (A18.17.6)', () => {
  const legion = unit('legion');

  it('is a Bronze Epic squad of four with its numbers (member HP 195 → 175, G1 of 2026-12-22)', () => {
    expect(legion).toMatchObject({
      age: 'bronze', rarity: 'epic', role: 'infantry', group: 'epic', cost: 200, pop: 8, trainMs: 4000, hp: 175, speed: 65, size: 'small',
      squad: { count: 4 }, visualId: 'unit.legion', nameKey: 'card.legion.name', descKey: 'card.legion.desc', released: false,
    });
    expect([...legion.tags].sort()).toEqual(['bio', 'ground', 'light', 'melee']);
    expect(legion.attacks).toEqual([
      { damage: 21, intervalMs: 1000, windupPct: 40, range: 16, hitsGround: true, hitsAir: false, dmgType: 'pierce', sfx: 'gladius_thrust', mods: [{ vs: 'armored', bp: 7000 }] },
    ]);
    expect(legion.abilities).toEqual([
      {
        kind: 'testudo', bp: 7000, stops: ['blunt', 'pierce', 'slash'], maxSplashLu: 35, paceBp: 5000, linkLu: 40, openLu: 50,
        closeMs: 400, openMs: 300, quietMs: 1500, relockMs: 2000,
      },
    ]);
    expect(legion.signature?.family).toBe('testudo');
    expect(legion.formation).toBeUndefined();
  });

  it('is held back by the release gate until its art ships, and counts in the roster shape', () => {
    expect(c.order.units).not.toContain('legion');
    expect(c.order.unreleased).toContain('legion');
    expect(c.rosterShape.bronze.units).toEqual({ common: 8, rare: 6, epic: 5, legendary: 2 });
    expect({ ...c.rosterShape.bronze, units: null }).toEqual({ ...content.rosterShape.bronze, units: null });
    expect(c.rosterShape.stone).toEqual(content.rosterShape.stone);
    expect(c.cardArena.legion).toBe(4);
  });

  it('joins Kettle and Rook (A18.17.11); the gate refills their slot while it is held back', () => {
    const tables = applySignatures(raw, baseMetaTables, 1);
    const kettle = tables.meta.generals.list.kettle.warPlan?.bronze?.units ?? [];
    const rook = tables.meta.generals.list.rook.warPlan?.bronze?.units ?? [];
    expect(kettle).toEqual((baseMetaTables.generals.list.kettle.warPlan?.bronze?.units ?? []).map((x) => (x === 'amazon_rider' ? 'legion' : x)));
    expect(rook).toEqual((baseMetaTables.generals.list.rook.warPlan?.bronze?.units ?? []).map((x) => (x === 'discus_thrower' ? 'legion' : x)));
    for (const g of ['kettle', 'rook'] as const) {
      const plan = c.generals.list[g].warPlan?.bronze?.units ?? [];
      expect(plan, g).not.toContain('legion');
      expect(plan.filter((x) => x !== null), g).toHaveLength(7);
    }
  });

  it('is album No. 321, and Bronze gains its lore line', () => {
    const album = albumFor(1);
    expect(album).toEqual([...ALBUM, 'legion']);
    expect(albumNoFor(1).legion).toBe(321);
    expect(albumNoFor(1).bonker).toBe(1);
    expect(ageFlavourKeyFor('bronze', 1)).toBe('age.bronze.sig.flavour');
    expect(ageFlavourKeyFor('gunpowder', 1)).toBe(ageFlavourKey('gunpowder'));
    expect(table['age.bronze.sig.flavour']).toBe(`${(table['age.bronze.flavour'] ?? '').replace(/\.$/, '')}, and, from the west, the first legions.`);
  });
});

describe('the drop-1 strings (A18.17.9)', () => {
  const keys = signatureStringKeys(c, 1);
  const s = (k: string): string => table[k] ?? `(missing ${k})`;
  const name = (id: string): string => s(`card.${id}.name`);

  it('has every key drop 1 names, non-empty, and every family its keyword', () => {
    expect(keys.length).toBeGreaterThan(200);
    expect(keys.filter((k) => table[k] === undefined)).toEqual([]);
    for (const u of Object.values(c.units)) {
      if (!u.signature) continue;
      for (const k of [kwNameKey(u.signature.family), kwRuleKey(u.signature.family)]) expect(keys, u.id).toContain(k);
    }
    for (const k of ['formation.shieldWall.name', 'formation.phalanx.rule', 'formation.wedge.name', 'formation.pack.rule', 'formation.testudo.name']) expect(keys).toContain(k);
    expect(keys).toContain('age.bronze.sig.flavour');
  });

  it('keeps keyword and formation names short enough for a chip', () => {
    for (const k of keys.filter((x) => /^(kw|formation)\.\w+\.name$/.test(x))) expect(s(k).length, k).toBeLessThanOrEqual(12);
  });

  it('keeps the live text of every card and points only changed cards at a new one', () => {
    for (const u of Object.values(c.units)) {
      const was = live(u.id);
      if (!was) continue;
      expect(u.nameKey, u.id).toBe(was.nameKey);
      if (u.descKey !== was.descKey) expect(u.descKey, u.id).toBe(`card.${u.id}.sig.desc`);
    }
  });

  it('names each counter of a "Weak:" line by its display name', () => {
    // A counter G2 judges but the line leaves out: a Legendary named against a Common is no answer a player reaches
    // for (F1-CONTENT, review 9b item 4), so the Shield Bearer's line names its useful counters only
    const UNSHOWN: Record<string, string[]> = { shield_bearer: ['bronze_colossus'] };
    for (const u of Object.values(c.units)) {
      if (!u.signature) continue;
      const weak = s(u.signature.weakKey);
      for (const x of u.signature.counters) {
        if (UNSHOWN[u.id]?.includes(x)) expect(weak, `${u.id} leaves out ${x}`).not.toContain(name(x));
        else expect(weak, `${u.id} names ${x}`).toContain(name(x).replace(/^the /i, ''));
      }
    }
    for (const [id, xs] of Object.entries(UNSHOWN)) for (const x of xs) expect(unit(id).signature?.counters, id).toContain(x);
  });

  it('teaches what the rules do (R2F, review d1r2-ui S2-1 to S2-3 and S3-2)', () => {
    const hint = flattenStrings(tutorial);
    // S2-1: the sim staggers every target (drop 1 pushes nobody), so no line says a troop shrugs the stagger off
    expect(hint['hint.sig.shove']).toContain('Heavies outlast it');
    expect(hint['hint.sig.shove']).not.toMatch(/shrug it off|big troops/i);
    // S2-2: Cover softens a straight shot (its bp, a cut), it stops nothing
    expect(ability('footman', 'cover').bp).toBeLessThan(10000);
    expect(hint['hint.sig.cover']).toContain('take less from straight shots');
    // "block" is a body in the way (Raider, Siege: "Anything that blocks it wins"), so a shield never blocks a shot
    // (REVIEW round 6, S3-2); "blocker" stays the melee troop that holds a raider or a ram
    const NOT_A_CUT = /\bblocks?\b|\bstops?\b|glance off|stick in/i;
    const covers = Object.values(c.units).filter((u) => u.signature && u.abilities.some((a) => a.kind === 'cover'));
    expect(covers.map((u) => u.id).sort()).toEqual(['footman', 'hide_shield', 'shield_bearer']);
    for (const k of ['hint.sig.cover', 'kw.cover.rule', ...covers.flatMap((u) => [u.descKey, u.signature!.strongKey])]) {
      expect(hint[k] ?? s(k), k).not.toMatch(NOT_A_CUT);
    }
    expect(s('card.shield_bearer.sig.desc')).toContain('land softer');
    expect(s('card.footman.sig.desc')).toContain('lose their bite');
    // S3-2: every drop-1 Weak line that names a Cover card teaches the same softer hit; where it gives the shield a
    // reason in brackets, the reason says the shot lands softer
    const reasoned: string[] = [];
    for (const u of Object.values(c.units)) {
      if (!u.signature) continue;
      const weak = s(u.signature.weakKey);
      for (const x of covers) {
        if (!weak.includes(name(x.id))) continue;
        expect(weak, `${u.id} names ${x.id}`).not.toMatch(NOT_A_CUT);
        const why = new RegExp(`${name(x.id)} \\(([^)]*)\\)`).exec(weak)?.[1];
        if (why === undefined) continue;
        expect(why, `${u.id}: ${x.id}`).toMatch(/\blands? softer\b/);
        reasoned.push(u.id);
      }
    }
    expect(reasoned.sort()).toEqual(['belly_bowman', 'bolas_thrower', 'crossbowman', 'discus_thrower', 'javelineer', 'longbowman', 'pebbler']);
    // The Raider caption shows for either side's raider, so it names no side's base
    expect(hint['hint.sig.raider']).toContain('to the base');
    expect(hint['hint.sig.raider']).not.toMatch(/\byour\b/i);
    // S2-3: the Discus Thrower's Strong line names what it beats (the Rhodian Slingers, the supports), not the Hoplite
    expect(s('card.discus_thrower.strong')).toContain('Rhodian Slingers and supports');
    expect(s('card.discus_thrower.strong')).not.toContain('Hoplite');
    // S3-2: in drop 1's own card texts a number never breaks from its unit
    for (const u of Object.values(c.units)) {
      if (u.descKey !== `card.${u.id}.sig.desc`) continue;
      expect(s(u.descKey), u.id).not.toMatch(/\d s\b/);
    }
  });

  it('spells out the numbers the data holds', () => {
    const d = (id: string): string => s(`card.${id}.sig.desc`);
    const pct = (bp: number): string => `${bp / 100}%`;
    // A number and its unit never break apart (R2F, UI S3-2): a no-break space before "s"
    const secs = (ms: number): string => `${ms / 1000}\u00a0s`;
    const WORDS: Record<number, string> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four' };
    const slow = (id: string) => a0(id)?.onHit?.find((x) => x.kind === 'slow');
    expect(d('bolas_thrower')).toContain(`${pct(slow('bolas_thrower')?.magnitudeBp ?? 0)} for ${secs(slow('bolas_thrower')?.durationMs ?? 0)}`);
    expect(d('longbowman')).toContain(`${pct(slow('longbowman')?.magnitudeBp ?? 0)} for ${secs(slow('longbowman')?.durationMs ?? 0)}`);
    expect(d('woolly_rhino')).toContain(`is ${ability('woolly_rhino', 'hardened').perHit} weaker`);
    expect(d('war_elephant')).toContain(`is ${ability('war_elephant', 'hardened').perHit} weaker`);
    const elk = ability('elk_chieftain', 'periodicShieldAura');
    expect(d('elk_chieftain')).toContain(`Every ${secs(elk.everyMs)}`);
    expect(d('elk_chieftain')).toContain(`for ${secs(elk.statuses?.[0]?.durationMs ?? 0)}`);
    expect(d('elk_chieftain')).toContain(`sweep ${WORDS[a0('elk_chieftain')?.cleave?.count ?? 0]}`);
    const piper = ability('aulos_piper', 'periodicShieldAura');
    expect(d('aulos_piper')).toContain(`Every ${secs(piper.everyMs)}`);
    expect(d('aulos_piper')).toContain(`${pct(piper.statuses?.[0]?.magnitudeBp ?? 0)} faster for ${secs(piper.statuses?.[0]?.durationMs ?? 0)}`);
    const roar = ability('ursa_paladin', 'timeStop');
    expect(d('ursa_paladin')).toContain(`Every ${secs(roar.everyMs)}`);
    expect(d('ursa_paladin')).toContain(`for ${secs(roar.freezeMs)}`);
    expect(roar.legendaryFreezeMs * 2).toBe(roar.freezeMs);
    expect(d('ursa_paladin')).toContain(`cleaves ${WORDS[a0('ursa_paladin')?.cleave?.count ?? 0]}`);
    // a count of troops is a word (copy guide; R2F, UI S3-3)
    expect(d('scorpion')).toContain(`up to ${WORDS[a0('scorpion')?.pierce?.count ?? 0]} in a row`);
    for (const id of ['scorpion', 'mangonel_cart']) expect(d(id), id).toContain(`closer than ${a0(id)?.minRange}`);
    expect(d('brigand')).toContain(`steals ${ability('brigand', 'raider').plunderGold} gold`);
    expect(d('crossbowman')).toContain(`${pct((a0('crossbowman')?.mods?.find((m) => m.vs === 'armored')?.bp ?? 0) - 10000)} harder`);
    expect(d('minotaur')).toContain(`${pct(ability('minotaur', 'frenzy').damageBp)} more damage`);
    const kennel = ability('kennel_master', 'summon');
    expect(d('kennel_master')).toContain(`every ${secs(kennel.everyMs)}, ${WORDS[kennel.maxAlive]} at a time`);
    const pups = ability('beast_caller', 'summon');
    expect(d('beast_caller')).toContain(`every ${secs(pups.everyMs)} at no gold cost, ${WORDS[pups.maxAlive]} at a time`);
    for (const id of ['tuskback', 'war_chariot', 'destrier_knight']) {
      expect(ability(id, 'firstHitBonus').multBp, id).toBe(20000);
      expect(d(id), id).toContain('deals double');
    }
    // "about N s" of aim: the 70% windup of the interval, within a tenth of a second
    const aim = (id: string): number => ((a0(id)?.intervalMs ?? 0) * (a0(id)?.windupPct ?? 0)) / 100 / 1000;
    expect(Math.abs(aim('belly_bowman') - 1.4)).toBeLessThan(0.1);
    expect(d('belly_bowman')).toContain('about 1.4\u00a0s');
    expect(Math.abs(aim('crossbowman') - 1.8)).toBeLessThan(0.1);
    expect(d('crossbowman')).toContain('about 1.8\u00a0s');
    const shell = ability('legion', 'testudo');
    const legionDesc = s('card.legion.desc');
    expect(legionDesc).toContain(`Squad ×${unit('legion').squad?.count}`);
    expect(legionDesc).toContain(`${pct(shell.bp)} less damage`);
    expect(shell.paceBp).toBe(5000);
    expect(legionDesc).toContain('half pace');
    // Shove and the keyword and formation rules that count
    expect(a0('bonker')?.shove?.every).toBe(3);
    expect(s('kw.shove.rule')).toContain('Every third blow');
    const links = c.economy.formation?.links;
    expect(s('formation.shieldWall.rule')).toContain(`${WORDS[links?.shieldWall?.min ?? 0]?.replace(/^./, (x) => x.toUpperCase())} or more`);
    expect(s('formation.wedge.rule')).toContain(`${WORDS[links?.wedge?.min ?? 0]?.replace(/^./, (x) => x.toUpperCase())} or more`);
    expect(s('formation.pack.rule')).toContain(`${WORDS[links?.pack?.min ?? 0]?.replace(/^./, (x) => x.toUpperCase())} or more`);
  });

  it('says what a stagger does and that the slows help a blocker catch a raider (A18.17.3, A18.17.7)', () => {
    for (const k of ['card.bonker.sig.desc', 'card.hoplite.sig.desc']) expect(s(k), k).toContain('staggers the target and spoils its swing');
    expect(s('kw.shove.rule')).toContain('staggers the target');
    // Drop 1's shoves push nothing (knockback 0): the keyword players read is Stagger (the code id stays `shove`,
    // F1), and no drop-1 line speaks of a shove or a push it does not do
    for (const id of ['bonker', 'hoplite']) expect(a0(id)?.shove?.knockback, id).toBe(0);
    expect(s('kw.shove.name')).toBe('Stagger');
    expect(keys.filter((k) => /\bshov|push far/i.test(s(k))).map((k) => `${k}: ${s(k)}`)).toEqual([]);
    // Size and Brace resist only a push, never the spoiled swing (the sim staggers every target), so no line says a
    // troop shrugs the stagger off: a heavy loses the swing and wins on its bulk (D3 orchestrator, UI-3 question 4)
    for (const id of ['bonker', 'hoplite']) expect(s(`card.${id}.weak`), id).toContain('lose a swing and still win the trade');
    expect(keys.filter((k) => /shrugs? (it|the stagger|a spoiled)|shrug off a spoiled|big troops/i.test(s(k))).map((k) => `${k}: ${s(k)}`)).toEqual([]);
    for (const id of ['bolas_thrower', 'tragic_chorus', 'longbowman']) {
      const slows = a0(id)?.onHit?.some((x) => x.kind === 'slow') || unit(id).abilities.some((x) => x.kind === 'aura' && x.foe === true && x.status.kind === 'slow');
      expect(slows, id).toBe(true);
      // A slow helps a blocker and the spears, and wins no fight on its own (F1: the chargers name the Anti-heavies)
      expect(s(`card.${id}.strong`), id).toContain('(no charge while slowed), and raiders for a blocker to catch');
    }
  });

  it('reads as the data does (F1-CONTENT): the Legion\'s bolts, the hounds\' Pack, the War Cry\'s period, one word for the charge\'s hit, one spelling', () => {
    // The Legion's shields stop crossbow bolts (covered pierce shots); the Scorpion's siege bolts pass (coverPass)
    expect(ability('legion', 'testudo').stops).toContain('pierce');
    expect(a0('scorpion')?.coverPass).toBe(true);
    expect(s('card.legion.desc')).toContain('crossbow bolts');
    expect(s('card.legion.weak')).toContain('siege bolts');
    // One Kennel Master keeps fewer hounds than a Pack needs; two keep enough
    const hounds = ability('kennel_master', 'summon').maxAlive;
    const packMin = c.economy.formation?.links?.pack?.min ?? 0;
    expect([hounds < packMin, 2 * hounds >= packMin]).toEqual([true, true]);
    expect(s('card.kennel_master.sig.desc')).not.toMatch(/hunt in packs/i);
    expect(s('card.kennel_master.sig.desc')).toContain('with a second Kennel Master they hunt as a Pack');
    // The War Cry's period, from every crier of every drop that shows the rule (drop 2's Grand Marshal cries every
    // 8 s from F2 round 2). Drop 3 rewords kw.warCry.rule without a range: each crier's own line states its timer
    const criers = [c, contentFor({ signatures: 2 })].flatMap((x) => Object.values(x.units).filter((u) => u.signature?.family === 'warCry'));
    expect(criers.length).toBeGreaterThan(1);
    for (const u of criers) {
      const cry = u.abilities.find((a) => a.kind === 'periodicShieldAura') as Extract<AbilityDef, { kind: 'periodicShieldAura' }>;
      // drop 1's own lines put a no-break space before the unit (R2F); the live and drop-2 lines a plain one
      expect(s(u.descKey).replace(/\u00a0/g, ' '), u.id).toContain(`Every ${cry.everyMs / 1000} s`);
    }
    expect(s('kw.warCry.rule')).not.toMatch(/\d/);
    expect(s('card.elk_chieftain.sig.desc')).toContain('rallies the troops around it');
    // Momentum's hit is the "first hit" everywhere; the copy guide spells "armored", so the noun is "armor"
    expect(s('kw.momentum.rule')).toContain('first hit');
    // The run-up builds only while its side is on Charge, and another stance ends a charge (F1-SIM)
    expect(s('kw.momentum.rule')).toContain('After a clear run on Charge');
    expect(s('kw.momentum.rule')).toContain('another stance ends the charge');
    expect(keys.filter((k) => /next hit/i.test(s(k)))).toEqual([]);
    expect(keys.filter((k) => /armour/i.test(s(k))).map((k) => `${k}: ${s(k)}`)).toEqual([]);
  });

  it('gives each look-alike card a text of its own (review 9 item 4): the chargers, the shields, the staggerers', () => {
    const groups = [['tuskback', 'war_chariot', 'destrier_knight'], ['hide_shield', 'shield_bearer', 'footman'], ['bonker', 'hoplite']];
    for (const ids of groups) {
      const texts = ids.map((id) => s(`card.${id}.sig.desc`));
      expect(new Set(texts).size, ids.join()).toBe(ids.length);
    }
    // One age-true detail each
    const detail: Record<string, string> = {
      tuskback: 'tusks', war_chariot: 'scythed wheels', destrier_knight: 'lance',
      hide_shield: 'mammoth-hide', shield_bearer: 'oval shield', footman: 'kite shield',
      bonker: 'on the head', hoplite: 'round bronze shield',
    };
    for (const [id, word] of Object.entries(detail)) expect(s(`card.${id}.sig.desc`), id).toContain(word);
  });

  it('gives the siege carriers a two-step answer a player can field (review 9b item 4)', () => {
    // The braced Anti-heavy breaks the carrier, a heavy beats the riders that jump out, and the named counter beats both
    const twoStep: Record<string, [string, string]> = { wooden_horse: ['Phalangite', 'War Elephant'], siege_belfry: ['Pikemen', 'Greatsword Knight'] };
    for (const [id, [first, second]] of Object.entries(twoStep)) {
      const weak = s(`card.${id}.weak`);
      expect(weak, id).toContain(first);
      expect(weak, id).toContain(second);
      expect(weak, id).toContain('jump out');
    }
  });

  it('never names the Legion on another card while it is held back', () => {
    for (const u of Object.values(c.units)) {
      if (!u.signature || u.id === 'legion') continue;
      for (const k of [u.signature.strongKey, u.signature.weakKey, u.descKey]) expect(s(k), k).not.toMatch(/legion/i);
    }
  });
});
