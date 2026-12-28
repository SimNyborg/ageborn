/** Item 61: the emote wheel holds at most 11 options (faces, lines and Mute); quotes come before quick chat. */
import { content } from '@/content';
import { describe, expect, it } from 'vitest';
import { STARTER_EMOTES, WHEEL_MAX_LINES, WHEEL_MAX_OPTIONS, wheelLines } from '../EmoteWheel';
import type { EmoteId } from '@/contracts';

const chat = ['glhf', 'nice', 'wow', 'oops', 'thanks', 'wp', 'gg'];
const quotes = ['quote.glhf', 'quote.well_played', 'quote.nice_move', 'quote.so_close'] as EmoteId[];

describe('the emote wheel lines (item 61)', () => {
  it('the starter wheel: six faces, four lines and Mute make 11', () => {
    const lines = wheelLines(STARTER_EMOTES.length, [], chat);
    expect(lines).toHaveLength(WHEEL_MAX_LINES);
    expect(STARTER_EMOTES.length + lines.length + 1).toBe(WHEEL_MAX_OPTIONS);
    expect(lines).toEqual(chat.slice(0, 4).map((c) => ({ chat: c })));
  });

  it('equipped quotes come first, then quick chat', () => {
    expect(wheelLines(6, quotes.slice(0, 1), chat)).toEqual([{ quote: 'quote.glhf' }, { chat: 'glhf' }, { chat: 'nice' }, { chat: 'wow' }]);
  });

  it('quotes take at most half the lines while quick chat can fill the rest', () => {
    expect(wheelLines(6, quotes, chat)).toEqual([{ quote: 'quote.glhf' }, { quote: 'quote.well_played' }, { chat: 'glhf' }, { chat: 'nice' }]);
    expect(wheelLines(6, quotes, ['gg'])).toEqual([{ quote: 'quote.glhf' }, { quote: 'quote.well_played' }, { quote: 'quote.nice_move' }, { chat: 'gg' }]);
    expect(wheelLines(6, quotes, [])).toEqual(quotes.map((quote) => ({ quote })));
    expect(wheelLines(8, quotes, chat)).toEqual([{ quote: 'quote.glhf' }, { chat: 'glhf' }]);
  });

  it('a full wheel of faces still keeps two lines and stays within 11 with Mute', () => {
    const faces = content.cosmetics.collections.wheel.emotes;
    const lines = wheelLines(faces, quotes, chat);
    expect(lines.length).toBeGreaterThanOrEqual(2);
    expect(faces + lines.length + 1).toBeLessThanOrEqual(WHEEL_MAX_OPTIONS);
  });

  it('never invents lines', () => {
    expect(wheelLines(6, [], [])).toEqual([]);
    expect(wheelLines(6, [], ['gg'])).toEqual([{ chat: 'gg' }]);
  });
});
