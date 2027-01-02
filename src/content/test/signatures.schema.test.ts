/**
 * The schema and semantic checks of the signature fields (DESIGN A18.17, B15.3; CONTENT C2): the live content and
 * every drop validate, the drop-1 shapes are accepted, each class of mistake is caught, and the presentation-only
 * fields (`signature`, `aim`) never move a content hash.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, AttackDef, FormationLinkRules, SignatureDef, UnitDef } from '@/contracts/content';
import { compileContent } from '../compile';
import { SIGNATURE_DROP_IDS, contentFor } from '../drops';
import { baseMetaTables, counterFile } from '../index';
import { raw } from '../raw';
import { validateContent } from '../schema';
import { skinList } from '../skins';
import type { Content } from '../types';
import { cloneData } from '../util';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
// Drop 0's eight ages by name (MERGE15 push 57): the A17 bundle as DESIGN lists it, and its hash snapshot.
const content = contentFor({ signatures: 0, unmerged: true });

const LINKS: FormationLinkRules = {
  linkLu: 48,
  shieldWall: { min: 2, behindLu: 100, bp: 3500 },
  phalanx: { damageBp: 2500 },
  wedge: { min: 2, behindBp: 5000, extraKnockbackLu: 20 },
  pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 },
  firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
  square: { min: 2, triggerLu: 160, holdMs: 2000, vsChargeBp: 5000, fireRateBp: 5000, speedBp: 5000 },
};

function sig(id: string, family: SignatureDef['family'], counters: string[]): SignatureDef {
  return { family, strongKey: `card.${id}.strong`, weakKey: `card.${id}.weak`, counters };
}

function unit(c: Content, id: string): UnitDef {
  const u = c.units[id];
  if (!u) throw new Error(id);
  return u;
}

function attack0(c: Content, id: string): AttackDef {
  const a = unit(c, id).attacks[0];
  if (!a) throw new Error(`${id} attack 0`);
  return a;
}

/** A mutable copy of the live content carrying every drop-1 shape once (valid as a whole). */
function withDrop1Shapes(): Content {
  const c = cloneData(content) as Content;
  const set = (id: string, patch: Partial<UnitDef>): void => {
    Object.assign(unit(c, id), patch);
  };
  attack0(c, 'bonker').shove = { every: 3, knockback: 20 };
  set('bonker', { formation: 'shove', signature: sig('bonker', 'shove', ['tuskback', 'woolly_rhino', 'pebbler']), descKey: 'card.bonker.sig.desc' });
  set('hide_shield', {
    abilities: [{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }],
    formation: 'cover',
    signature: sig('hide_shield', 'cover', ['atlatl_thrower', 'rockfall_shaman']),
  });
  set('tuskback', {
    abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }],
    formation: 'charger',
    signature: sig('tuskback', 'momentum', ['spear_hunter']),
  });
  set('woolly_rhino', { abilities: [{ kind: 'hardened', perHit: 5 }], signature: sig('woolly_rhino', 'hardened', ['boulder_hurler']) });
  attack0(c, 'boulder_hurler').shatter = true;
  set('boulder_hurler', { signature: sig('boulder_hurler', 'shatter', ['bonker']) });
  set('torch_runner', { abilities: [{ kind: 'raider' }], signature: sig('torch_runner', 'raider', ['bonker']) });
  set('elk_chieftain', {
    abilities: [
      {
        kind: 'periodicShieldAura', everyMs: 12000, radius: 200, maxTargets: 8, shield: 0, durationMs: 4000,
        statuses: [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }],
      },
    ],
    signature: sig('elk_chieftain', 'warCry', ['spear_hunter', 'boulder_hurler']),
  });
  set('spear_hunter', { formation: 'reach', signature: sig('spear_hunter', 'reach', ['bonker']) });
  set('hunting_wolves', { formation: 'beast', signature: sig('hunting_wolves', 'squad', ['pebbler']) });
  set('cave_pup', { formation: 'beast' });
  Object.assign(attack0(c, 'belly_bowman'), { aim: true, windupPct: 70 });
  set('belly_bowman', { signature: sig('belly_bowman', 'aimedShot', ['hoplite']) });
  Object.assign(attack0(c, 'scorpion'), { range: 560, minRange: 150, coverPass: true });
  set('scorpion', { signature: sig('scorpion', 'siegeRange', ['amazon_rider']) });
  // A Legion-shaped Epic: a squad of four with the testudo
  set('minotaur', {
    squad: { count: 4 },
    abilities: [
      {
        kind: 'testudo', bp: 7000, stops: ['blunt', 'pierce', 'slash'], maxSplashLu: 35, paceBp: 5000, linkLu: 40, openLu: 50,
        closeMs: 400, openMs: 300, quietMs: 1500, relockMs: 2000,
      },
    ],
    signature: sig('minotaur', 'testudo', ['scorpion', 'war_elephant']),
  });
  const f = c.economy.formation;
  if (!f) throw new Error('economy.formation');
  f.links = cloneData(LINKS);
  return c;
}

function messages(c: Content): string[] {
  return validateContent(c).map((i) => `${i.path}: ${i.message}`);
}

describe('signature drops validate (A18.17)', () => {
  it('the live content and every drop have no schema or cross-reference issues', () => {
    for (const drop of SIGNATURE_DROP_IDS) expect(validateContent(contentFor({ signatures: drop })), `drop ${drop}`).toEqual([]);
  });

  it('accepts every drop-1 shape: the new attack fields, abilities, roles, signatures, squads of 4 and links', () => {
    expect(messages(withDrop1Shapes())).toEqual([]);
  });
});

describe('the checks catch each class of mistake', () => {
  const check = (mutate: (c: Content) => void, want: RegExp): void => {
    const c = withDrop1Shapes();
    mutate(c);
    expect(messages(c).join('\n')).toMatch(want);
  };

  it('structure: unknown roles and families, shield stops, squads of 5, a shove every swing', () => {
    check((c) => ((unit(c, 'pebbler') as { formation: string }).formation = 'phalanx'), /units\.pebbler\.formation/);
    check((c) => ((unit(c, 'bonker').signature as { family: string }).family = 'bonk'), /units\.bonker\.signature\.family/);
    check((c) => ((unit(c, 'hide_shield').abilities[0] as { stops: string[] }).stops = []), /hide_shield\.abilities\.0\.stops/);
    check((c) => ((unit(c, 'hunting_wolves').squad as { count: number }).count = 5), /hunting_wolves\.squad\.count/);
    check((c) => ((attack0(c, 'bonker').shove as { every: number }).every = 1), /bonker\.attacks\.0\.shove\.every/);
    check((c) => ((c.economy.formation?.links as { wedge: { min: number } }).wedge.min = 1), /links\.wedge\.min/);
  });

  it('a squad of four is an Epic; the testudo needs a squad, links closer than it opens and ticks for times', () => {
    check((c) => (unit(c, 'hunting_wolves').squad = { count: 4 }), /a squad of 4 is an Epic/);
    check((c) => (unit(c, 'minotaur').squad = undefined), /the testudo needs a squad/);
    check((c) => ((unit(c, 'minotaur').abilities[0] as { linkLu: number }).linkLu = 50), /linkLu < openLu/);
    check((c) => ((unit(c, 'minotaur').abilities[0] as { openMs: number }).openMs = 20), /every testudo time is at least one tick/);
    check((c) => ((unit(c, 'minotaur').abilities[0] as { bp: number }).bp = 10000), /bp < 10,000/);
  });

  it('cover and the link table stay inside the A18.2 floor and caps', () => {
    check((c) => ((unit(c, 'hide_shield').abilities[0] as { bp: number }).bp = 4000), /cover stops at most the A18.2 floor/);
    check((c) => ((c.economy.formation?.links as { shieldWall: { bp: number } }).shieldWall.bp = 4000), /the Shield Wall stops at most the A18.2 floor/);
    check((c) => ((c.economy.formation?.links as { pack: { speedBp: number } }).pack.speedBp = 3000), /the Pack stays in the speed caps/);
    check((c) => ((c.economy.formation?.links as { phalanx: { damageBp: number } }).phalanx.damageBp = 4000), /the Phalanx bonus stays in the damage cap/);
  });

  it('Momentum, War Cry and Aimed Shot hold their rules', () => {
    check((c) => ((unit(c, 'tuskback').abilities[0] as { chargeSpeedBp?: number }).chargeSpeedBp = undefined), /Momentum needs both runUpLu and chargeSpeedBp/);
    check((c) => {
      const a = unit(c, 'elk_chieftain').abilities[0] as Extract<AbilityDef, { kind: 'periodicShieldAura' }>;
      a.statuses = [];
    }, /a War Cry gives a shield or a status/);
    check((c) => {
      const a = unit(c, 'elk_chieftain').abilities[0] as Extract<AbilityDef, { kind: 'periodicShieldAura' }>;
      a.statuses = [{ kind: 'stun', magnitudeBp: 10000, durationMs: 1000 }];
    }, /War Cry statuses are timed speed, damage or attack-speed boons/);
    check((c) => (attack0(c, 'belly_bowman').windupPct = 30), /an Aimed Shot is a ranged attack with a long windup/);
    check((c) => (attack0(c, 'bonker').coverPass = true), /only a shot can pass shields/);
  });

  it('formation roles need their mechanic; only beasts among the summons', () => {
    check((c) => (unit(c, 'pebbler').formation = 'cover'), /the cover formation role needs a cover ability/);
    check((c) => (unit(c, 'bonker').formation = 'charger'), /the charger formation role needs Momentum/);
    check((c) => (unit(c, 'cave_pup').formation = 'shove'), /of the summons only beasts/);
  });

  it('a signature names a family the card has, its keys, and same-age collectable counters', () => {
    check((c) => ((unit(c, 'pebbler') as { signature?: SignatureDef }).signature = sig('pebbler', 'cover', ['hide_shield'])), /the cover signature needs a cover ability/);
    check((c) => ((unit(c, 'hide_shield').signature as SignatureDef).family = 'squad'), /its cover mechanic must be its signature/);
    check((c) => ((unit(c, 'bonker').signature as SignatureDef).strongKey = 'card.pebbler.strong'), /card\.<slug>\.strong/);
    check((c) => ((unit(c, 'bonker').signature as SignatureDef).counters = []), /names at least one counter/);
    check((c) => ((unit(c, 'bonker').signature as SignatureDef).counters = ['hoplite']), /counter "hoplite" is not another collectable card of its age/);
    check((c) => ((unit(c, 'bonker').signature as SignatureDef).counters = ['cave_pup']), /counter "cave_pup"/);
    check((c) => ((unit(c, 'bonker').signature as SignatureDef).counters = ['bonker']), /counter "bonker"/);
    check((c) => ((unit(c, 'pebbler') as { signature?: SignatureDef }).signature = sig('pebbler', 'shove', ['bonker'])), /shares the shove family with "bonker"/);
    check((c) => (unit(c, 'pebbler').descKey = 'card.pebbler.sig.desc'), /a signature card may use card\.<slug>\.sig\.desc/);
  });
});

describe('presentation fields never move a content hash (B3, B15.3)', () => {
  it('adding a signature and an aim flag to live rows keeps the live hash', () => {
    const r = cloneData(raw);
    const bonker = r.ages[0]?.units.find((u) => u.id === 'bonker') as UnitDef;
    bonker.signature = sig('bonker', 'shove', ['tuskback']);
    (bonker.attacks[0] as AttackDef).aim = true;
    const c = compileContent({ raw: r, meta: baseMetaTables, skins: skinList, counters: counterFile });
    expect(c.hash).toBe(content.hash);
  });

  it('a formation role is battle data and moves it', () => {
    const r = cloneData(raw);
    (r.ages[0]?.units.find((u) => u.id === 'bonker') as UnitDef).formation = 'shove';
    expect(compileContent({ raw: r, meta: baseMetaTables, skins: skinList, counters: counterFile }).hash).not.toBe(content.hash);
  });
});
