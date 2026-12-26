/**
 * Queue item 35 (design item35 7.1): the founder tables ship with the switch off, and the content checks refuse a
 * founder table that would break the reward (a look that collides with a cosmetics id, hands out of order, a look
 * granted twice, the switch on without a close date or with placeholder art).
 */
import { describe, expect, it } from 'vitest';
import strings from '@/i18n/content.en.json';
import { content, FOUNDER_PREVIEW_CLOSES_AT, founderPreview, type Content } from '@/content';
import { validateContent } from '../schema';

const uiStrings = import.meta.glob<unknown>('../../i18n/*.en.json', { eager: true, import: 'default' });
/** Every dotted key of a (possibly nested) strings file. */
const keysOf = (o: unknown, at = ''): string[] =>
  o !== null && typeof o === 'object' ? Object.entries(o).flatMap(([k, x]) => keysOf(x, at ? `${at}.${k}` : k)) : [at];
const allKeys = new Set([...keysOf(strings), ...Object.values(uiStrings).flatMap((s) => keysOf(s))]);

const founderIssues = (c: Content) => validateContent(c).filter((i) => i.path.startsWith('founder'));
const withFounder = (patch: Partial<Content['founder']>): Content => ({ ...content, founder: { ...content.founder, ...patch } });

describe('the founder tables (queue item 35)', () => {
  it('ship with the switch off, no close date and the design numbers', () => {
    expect(content.founder.phase).toBe('off');
    expect(content.founder.closesAt).toBeNull();
    expect(content.founder.hands.map((h) => [h.wins, h.amber])).toEqual([
      [1, 500],
      [3, 1000],
      [7, 1000],
    ]);
    expect(content.founder.hands.reduce((a, h) => a + h.amber, 0)).toBe(2500);
    expect(content.founder.skinRarity).toBe('rare');
    expect(founderIssues(content)).toEqual([]);
  });

  it('name every look with a string that exists', () => {
    for (const look of [content.founder.banner, content.founder.frame, content.founder.title]) expect(allKeys.has(look.nameKey), look.nameKey).toBe(true);
  });

  it('pass the checks in the preview (switch on, close date set)', () => {
    const open = founderPreview(content);
    expect(open.founder.phase).toBe('open');
    expect(open.founder.closesAt).toBe(FOUNDER_PREVIEW_CLOSES_AT);
    expect(founderIssues(open)).toEqual([]);
    expect(founderIssues(founderPreview(content, 'closed'))).toEqual([]);
  });

  it('refuse a look that is also a cosmetics id', () => {
    const frame = content.cosmetics.frames[0]!.id;
    expect(founderIssues(withFounder({ frame: { ...content.founder.frame, id: frame } })).length).toBeGreaterThan(0);
  });

  it('refuse hands whose wins do not rise, or a look granted by two hands', () => {
    const [a, b, c] = content.founder.hands;
    expect(founderIssues(withFounder({ hands: [a!, { ...b!, wins: a!.wins }, c!] })).length).toBeGreaterThan(0);
    expect(founderIssues(withFounder({ hands: [a!, { ...b!, banner: true }, c!] })).length).toBeGreaterThan(0);
  });

  it('refuse the switch on without a close date, or with placeholder art', () => {
    expect(founderIssues(withFounder({ phase: 'open', closesAt: null })).map((i) => i.path)).toContain('founder.closesAt');
    expect(founderIssues(withFounder({ phase: 'open', closesAt: FOUNDER_PREVIEW_CLOSES_AT, placeholderArt: true })).map((i) => i.path)).toContain('founder.placeholderArt');
  });
});
