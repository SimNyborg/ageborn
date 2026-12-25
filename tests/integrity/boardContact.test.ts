/**
 * The leaderboard's privacy text names a contact address for questions and deletion requests (queue item 41, design
 * 5.8; owner step 5). While the address is unset the leaderboard may be built locally, but the Pages build must not
 * switch it on: this fails as soon as `.github/workflows/pages.yml` names a `VITE_BOARD_URL` and `BOARD_CONTACT` is
 * still null or not an e-mail address.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BOARD_CONTACT } from '../../src/content';

const ROOT = path.resolve(__dirname, '../..');

describe('the leaderboard contact address', () => {
  it('is in the privacy text as a placeholder', () => {
    const ui = JSON.parse(readFileSync(path.join(ROOT, 'src/i18n/ui.en.json'), 'utf8')) as { ui: { board: Record<string, string> } };
    expect(ui.ui.board['privacyText']).toContain('{contact}');
  });

  it('is set before a release switches the leaderboard on', () => {
    const pages = readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
    if (!/VITE_BOARD_URL/.test(pages)) return;
    expect(BOARD_CONTACT, 'owner step 5: name the contact address before the release turns the board on').not.toBeNull();
    expect(BOARD_CONTACT ?? '').toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });
});
