/**
 * Test helpers for the bots' drop-3 rules (docs/signatures/PLAN-3.md 6.5, DESIGN A18.17.18): a FAKE drop-3 content,
 * built by patching a copy of the drop-2 content with the drop-3 fields (Fuse on the Sticky Bomber, Dive on the Dive
 * Bomber and the Strafer, hardlight Cover on the Barrier Trooper, Cover on the Sandbag Carrier, the splash stagger on the Assault Gun, the EMP switch on the EMP Saboteur, heal tags on the
 * Repair Drone and the Tendril Nurse, the Sky Hermit's pulse mark, Overrun on the Bulldozer and the Board Bandit, and
 * `primed` on the five primed cycles), so the rules can be built before CONTENT-3's overlay lands. Numbers are
 * A18.17.18's starting values. Once `contentFor({ signatures: 3 })` exists, the match tests should run on it as well.
 * Test files may import content (they are exempt from the layer rules).
 */
import type { AbilityDef, CardId, CompiledContent, Observation, Side, SignatureDef, UnitDef } from '@/contracts';
import type { Content } from '@/content';
import { cardBook, type CardBook } from '../book';
import { fake2, sig2Content } from './sig2Helpers';
import { unit } from './helpers';

function patchUnit(c: CompiledContent, id: string, f: (u: UnitDef) => UnitDef): void {
  const u = c.units[id];
  if (!u) throw new Error(`fake drop 3: no card ${id}`);
  c.units[id] = f(u);
}

const add = (u: UnitDef, ab: AbilityDef): UnitDef => ({ ...u, abilities: [...u.abilities, ab] });
const replace = (u: UnitDef, kind: AbilityDef['kind'], ab: AbilityDef): UnitDef => ({ ...u, abilities: [...u.abilities.filter((a) => a.kind !== kind), ab] });

/** A card's signature with `primed` (a stand-in signature where the drop-2 content has none for it). */
function primed(u: UnitDef, family: SignatureDef['family']): UnitDef {
  const s: SignatureDef = u.signature ?? { family, strongKey: `test.${u.id}.strong`, weakKey: `test.${u.id}.weak`, counters: [] };
  return { ...u, signature: { ...s, primed: true } };
}

/** The drop-2 content (real where merged, else the fake) with drop 3's fields patched in (A18.17.18's numbers). */
export function fakeDrop3(): Content {
  const c = structuredClone(sig2Content ?? fake2) as Content;
  patchUnit(c, 'sticky_bomber', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, fuse: { delayMs: 2000, nowBp: 0, blastBp: 30000, radius: 40, needsPlanter: true } } : a)) }));
  patchUnit(c, 'dive_bomber', (u) =>
    primed(
      add(u, { kind: 'dive', everyMs: 6000, searchLu: 300, minTargets: 2, telegraphMs: 2000, shape: 'bomb', halfLu: 50, damage: 170, dmgType: 'blast', maxTargets: 6, sideLockoutMs: 2000, escortLu: 60 }),
      'dive',
    ),
  );
  patchUnit(c, 'star_fighter', (u) =>
    primed(add(u, { kind: 'dive', everyMs: 8000, searchLu: 200, minTargets: 2, telegraphMs: 2000, shape: 'strafe', halfLu: 60, damage: 70, dmgType: 'laser', maxTargets: 4, sideLockoutMs: 2000 }), 'dive'),
  );
  patchUnit(c, 'emp_saboteur', (u) => primed(replace(u, 'emp', { kind: 'emp', everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500, hardlightOffMs: 3000 }), 'emp'));
  patchUnit(c, 'barrier_trooper', (u) => ({
    ...u,
    abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }],
    formation: 'cover',
  }));
  patchUnit(c, 'sandbag_carrier', (u) => ({
    ...u,
    abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] }],
    formation: 'cover',
  }));
  patchUnit(c, 'assault_gun', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 3, knockback: 0 } } : a)) }));
  patchUnit(c, 'repair_drone', (u) => replace(u, 'heal', { kind: 'heal', hpPerSec: 100, radius: 160, targets: 2, pulseMs: 500, tags: ['mech'] }));
  patchUnit(c, 'bio_weaver', (u) => replace(u, 'heal', { kind: 'heal', hpPerSec: 100, radius: 160, targets: 2, pulseMs: 500, tags: ['bio'] }));
  patchUnit(c, 'gravity_sage', (u) =>
    primed(replace(u, 'timeStop', { kind: 'timeStop', everyMs: 14000, radius: 120, freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] }), 'sunder'),
  );
  patchUnit(c, 'chrono_titan', (u) => primed(u, 'daze'));
  patchUnit(c, 'bulldozer', (u) => add(u, { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }));
  patchUnit(c, 'void_skimmer', (u) => add({ ...u, speed: 90 }, { kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }));
  return c;
}

export const fake3: Content = fakeDrop3();
export const fake3Book: CardBook = cardBook(fake3);

/** The fake drop-3 content without one card's drop-3 patch (each rule's off-switch test): that card as drop 2 has it. */
export function fake3Without(id: CardId): CardBook {
  const c = structuredClone(fake3) as Content;
  const base = (sig2Content ?? fake2).units[id];
  if (!base) throw new Error(`fake drop 3: no card ${id}`);
  c.units[id] = structuredClone(base);
  return cardBook(c);
}

/** An observed unit with the drop-3 observation fields (A18.17.18: `fuse`, `diving`, `coverOff`, `primed`). */
export function sig3Unit(
  side: Side,
  card: CardId,
  pLu: number,
  o: { id?: number; hp?: number; air?: boolean; fuse?: { tick: number; by: number }; diving?: { p: number; halfLu: number; impactTick: number }; coverOff?: boolean; primed?: boolean } = {},
): Observation['units'][number] {
  const u = unit(side, card, pLu, { ...(o.id !== undefined ? { id: o.id } : {}), ...(o.hp !== undefined ? { hp: o.hp } : {}), ...(o.air !== undefined ? { air: o.air } : {}) });
  return {
    ...u,
    ...(o.fuse ? { fuse: o.fuse } : {}),
    ...(o.diving ? { diving: o.diving } : {}),
    ...(o.coverOff ? { coverOff: true as const } : {}),
    ...(o.primed ? { primed: true as const } : {}),
  };
}

/**
 * A content object whose card book has drop 3's AI switched off (the strip list in `docs/signatures/reports/d3-ai.md`):
 * `sig3Active` false and every card's drop-3 facts cleared, drop-1 and drop-2 facts kept. The sim plays the content it
 * was given; pair it with {@link stripSig3} on the observation. A copy, since the AI caches its book per content object.
 */
export function sig3OffContent(content: CompiledContent): CompiledContent {
  const c = Object.freeze({ ...content });
  const book = cardBook(c) as { -readonly [K in keyof CardBook]: CardBook[K] };
  book.sig3Active = false;
  for (const u of Object.values(book.units)) {
    if (!u.sig) continue;
    (u as { sig: unknown }).sig = { ...u.sig, fuse: false, dive: null, hardlight: false, empSwitch: null, healTags: null, deathBlast: false, overrunSize: null, primed: false, timeStop: false, pulse: null };
  }
  return c;
}

/** An observation without drop 3's fields (`fuse`, `diving`, `coverOff`, `primed`). */
export function stripSig3(o: Observation): Observation {
  return { ...o, units: o.units.map(({ fuse: _f, diving: _d, coverOff: _c, primed: _p, ...u }) => u) };
}
