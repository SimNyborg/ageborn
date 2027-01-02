/**
 * Test helpers for the bots' drop-3 rules (docs/signatures/PLAN-3.md 6.5, DESIGN A18.17.18): observed units with the
 * drop-3 observation fields, and the drop-3 AI switched off on a content object. The rules are tested on CONTENT-3's
 * drop 3 (`contentFor({ signatures: 3 })`: C3a's Modern and C3b's Future); the fake drop-3 content that stood in for it
 * before C3a and C3b merged is gone (A3 round 7). Test files may import content (they are exempt from the layer rules).
 */
import type { CardId, CompiledContent, Observation, Side } from '@/contracts';
import { cardBook, type CardBook } from '../book';
import { unit } from './helpers';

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
