/**
 * Test helpers for the signature AI (docs/signatures/ai-1.md): the drop-1 content (`contentFor({ signatures: 1 })`,
 * CONTENT C1), its card book, a brain on it, and observed units with the signature observation fields.
 * Test files may import content (they are exempt from the layer rules).
 */
import type { CardId, Observation, Side } from '@/contracts';
import { seedSfc32 } from '@/core';
import type { Content } from '@/content';
import { contentFor } from '@/content/drops';
import { cardBook, type CardBook } from '../book';
import { Brain, type DecisionTrace } from '../brain';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { BALANCED_WEIGHTS, personalityFor, weightsBp, type Weights } from '../personalities';
import { tierParams, type TierParams } from '../tiers';
import { buildView, type View } from '../view';
import { observation, unit } from './helpers';

/** The drop-1 content (Stone, Bronze and Medieval with the Legion) and the live content. */
export const sig1: Content = contentFor({ signatures: 1 });
export const live: Content = contentFor({ signatures: 0 });
export const sigBook: CardBook = cardBook(sig1);
export const liveBook: CardBook = cardBook(live);

export interface SigBrainOptions {
  tier?: number;
  tierOverride?: Partial<TierParams>;
  general?: string;
  weights?: Partial<Weights>;
  openings?: string[];
  book?: CardBook;
}

/** A brain on drop-1 content with mistakes and War Council items off, no opening unless given. */
export function sigBrain(o: SigBrainOptions = {}): { brain: Brain; tier: TierParams; book: CardBook } {
  const book = o.book ?? sigBook;
  const tier = { ...tierParams(o.tier ?? 7), mistakeBp: 0, researchFromTicks: 1_000_000_000, ...o.tierOverride };
  const brain = new Brain(
    {
      book,
      tier,
      persona: personalityFor(book.content, o.general ?? 'echo'),
      weights: weightsBp({ ...BALANCED_WEIGHTS, ...o.weights }),
      mistakeBonusBp: 0,
      openings: o.openings ?? [],
    },
    seedSfc32('sig-brain-test'),
  );
  return { brain, tier, book };
}

/** The bot's view of an observation on a book (6 ticks after it, no pending commands). */
export function viewOf(obs: Observation, book: CardBook = sigBook, now = obs.tick + 6): View {
  return buildView(obs, now, book, new Ledger(book));
}

/** One decision on `obs` with memory fed `history` first (oldest first). */
export function sigDecide(brain: Brain, obs: Observation, o: { book?: CardBook; history?: Observation[]; memory?: BotMemory } = {}): DecisionTrace {
  const book = o.book ?? sigBook;
  const mem = o.memory ?? new BotMemory(book);
  for (const h of o.history ?? []) mem.observe(h);
  mem.observe(obs);
  return brain.decide(viewOf(obs, book), mem, seedSfc32('sig-decide'));
}

/** An observed unit with the signature observation fields (A18.17: `charging`, `formation`, `testudo`). */
export function sigUnit(
  side: Side,
  card: CardId,
  pLu: number,
  o: { charging?: boolean; formation?: Observation['units'][number]['formation']; testudo?: Observation['units'][number]['testudo']; hp?: number; id?: number } = {},
): Observation['units'][number] {
  const u = unit(side, card, pLu, { ...(o.hp !== undefined ? { hp: o.hp } : {}), ...(o.id !== undefined ? { id: o.id } : {}) });
  return {
    ...u,
    ...(o.charging ? { charging: true } : {}),
    ...(o.formation ? { formation: o.formation } : {}),
    ...(o.testudo ? { testudo: o.testudo } : {}),
  };
}

export { observation, unit };
