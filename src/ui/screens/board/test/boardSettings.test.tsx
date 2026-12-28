/**
 * Settings › Leaderboard's privacy text (queue item 41, design 5.8): while the owner has not named the contact
 * address (`BOARD_CONTACT` is null), the sentence that would name it is left out, never shown with a raw or empty
 * placeholder; once it is named, the whole text shows with the address in place.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { BOARD_CONTACT, content } from '@/content';
import { i18n } from '@/i18n';
import { fixtureBoard } from '../../fixtures/board';
import { text } from '../../test/dom';
import { EN, mount, rawKeyIn, type Mounted } from '../../test/harness';
import { privacyParagraphs } from '../BoardSettings';

const FULL = i18n.t('ui.board.privacyText', { contact: 'x' }).split('\n');
const CONTACT_SENTENCE = /write to|\{contact\}/;

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

describe('the leaderboard privacy text', () => {
  it('leaves out only the contact sentence while no address is named', () => {
    const lines = privacyParagraphs(EN, null);
    expect(lines).toHaveLength(FULL.length);
    const all = lines.join('\n');
    expect(all).not.toMatch(CONTACT_SENTENCE);
    expect(all).not.toContain('\u0000');
    // every other sentence stays, word for word
    expect(all).toContain('Your age answer never leaves your device.');
    expect(lines[lines.length - 1]).toBe('Leave the leaderboard deletes everything at once.');
    for (let i = 0; i < FULL.length - 1; i++) expect(lines[i]).toBe(FULL[i]);
  });

  it('shows the whole text with the address once it is named', () => {
    const lines = privacyParagraphs(EN, 'board@example.org');
    expect(lines).toEqual(i18n.t('ui.board.privacyText', { contact: 'board@example.org' }).split('\n'));
    expect(lines.join('\n')).toContain('write to board@example.org and give your call sign.');
  });

  it('drops a paragraph that held nothing but the contact sentence', () => {
    const t = (key: string, p?: Record<string, string | number>) => (key === 'k' ? `One. Two.\nWrite to ${String(p?.['contact'])}.` : key);
    expect(privacyParagraphs((_k, p) => t('k', p), null)).toEqual(['One. Two.']);
  });

  it('in Settings, while the address is unset, shows no contact sentence and no raw placeholder', () => {
    expect(BOARD_CONTACT).toBeNull();
    m = mount({ routes: [{ id: 'settings' }], patch: { board: fixtureBoard(content, 'joined') } });
    m.click('[data-testid="board-privacy"]');
    const modal = text(m.q('[data-testid="board-privacy-modal"]')!);
    expect(modal).toContain('Leave the leaderboard deletes everything at once.');
    expect(modal).not.toMatch(CONTACT_SENTENCE);
    expect(modal).not.toContain('{');
    expect(rawKeyIn(m.container)).toBeNull();
  });
});
