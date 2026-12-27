/**
 * Item 61, package P5 (findings 7, 13, 19): the Capsules tab's one Odds entry, the Sundial in one true sentence,
 * the Clay meter in words and the shelf's "+N" tile; Progress without its duplicate rows and with Swap as a
 * two-tap word; Settings in four panels (five with the leaderboard).
 */
import { content } from '@/content';
import type { SaveDoc } from '@/contracts';
import { afterEach, describe, expect, it } from 'vitest';
import { SHELF_TILES } from '../capsules/CapsulesScreen';
import { sundialLine } from '../capsules/SundialCard';
import { midGameSave, maxedSave } from '../fixtures/saves';
import { text } from './dom';
import { EN, mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

function withCapsules(o: Partial<SaveDoc['capsules']>): SaveDoc {
  const s = midGameSave(content);
  return { ...s, capsules: { ...s.capsules, ...o } };
}

const sundial = () => text(m!.q('[data-testid="sundial-status"]')!);

describe('the Sundial in one sentence (finding 7)', () => {
  it('counts ready capsules', () => {
    m = mount({ save: withCapsules({ charges: 5, freeCapsulesLeft: 0 }), routes: [{ id: 'capsules' }] });
    expect(sundial()).toBe('Your next 5 battles each bring a capsule, win or lose.');
  });

  it('counts free capsules (they need no Sundial)', () => {
    m = mount({ save: withCapsules({ charges: 0, freeCapsulesLeft: 8 }), routes: [{ id: 'capsules' }] });
    expect(sundial()).toBe('Your next 8 battles each bring a capsule, win or lose.');
  });

  it('adds free and ready capsules together', () => {
    m = mount({ save: withCapsules({ charges: 12, freeCapsulesLeft: 10 }), routes: [{ id: 'capsules' }] });
    expect(sundial()).toBe('Your next 22 battles each bring a capsule, win or lose.');
  });

  it('says "battle" for one', () => {
    m = mount({ save: withCapsules({ charges: 1, freeCapsulesLeft: 0 }), routes: [{ id: 'capsules' }] });
    expect(sundial()).toBe('Your next battle brings a capsule, win or lose.');
  });

  it('at 0 gives the clock time of the next capsule, never a countdown', () => {
    m = mount({ save: withCapsules({ charges: 0, freeCapsulesLeft: 0 }), routes: [{ id: 'capsules' }] });
    expect(sundial()).toMatch(/^Next capsule (\S+ )?at \d{1,2}[:.]\d{2}/);
    expect(sundial()).not.toMatch(/\d+\s*[hms]\b|:\d{2}:\d{2}/);
    // the old count lines are gone
    expect(text(m.q('[data-testid="sundial"]')!)).not.toMatch(/of 34 ready|don't use the Sundial/);
  });

  it('names the weekday when the next capsule is not today', () => {
    const now = new Date(2026, 11, 27, 22, 0).getTime();
    const at = new Date(2026, 11, 28, 3, 10).getTime();
    expect(sundialLine({ charges: 0, free: 0, nextAt: at }, now, EN, 'en')).toMatch(/^Next capsule Mon at \d{1,2}[:.]10/);
  });
});

describe('the Clay meter in words (finding 11)', () => {
  it('says how many trophy battles are left, in the singular for one', () => {
    m = mount({ save: withCapsules({ clayMeter: 1 }), routes: [{ id: 'capsules' }] });
    const left = content.capsules.clayMeterPips - 1;
    expect(text(m.q('[data-testid="clay-line"]')!)).toBe(
      left === 1 ? '1 more trophy battle without a capsule makes a Clay Capsule.' : `${left} more trophy battles without a capsule make a Clay Capsule.`,
    );
    expect(m.qa('[data-testid="clay"] .ui-clay__pip.is-on')).toHaveLength(1);
    expect(text(m.q('[data-testid="capsules-tab"]')!)).not.toContain('Clay meter 1/');
  });

  it('hides the row before the first pip (2.6)', () => {
    m = mount({ save: withCapsules({ clayMeter: 0 }), routes: [{ id: 'capsules' }] });
    expect(m.q('[data-testid="clay"]')).toBeNull();
  });
});

describe('the Capsules tab (finding 7)', () => {
  it('has one Odds entry, next to Open', () => {
    m = mount({ state: 'mid', routes: [{ id: 'capsules' }] });
    expect(m.q('[data-testid="odds-open"]')).toBeNull();
    expect(m.qa('[data-testid="odds-open-stage"]')).toHaveLength(1);
    m.click('[data-testid="odds-open-stage"]');
    expect(m.q('[data-testid="odds-modal"]')).not.toBeNull();
  });

  it('shows at most SHELF_TILES tiles, the last a "+N" that shows the rest', () => {
    const s = maxedSave(content);
    m = mount({ save: s, routes: [{ id: 'capsules' }] });
    const tiles = () => m!.qa('[data-testid="tray-drums"] [data-tile]');
    expect(tiles()).toHaveLength(SHELF_TILES);
    const more = m.q('[data-testid="shelf-more"]')!;
    const shown = SHELF_TILES - 1;
    const all = s.capsules.pending.length + s.capsules.wardrobe.length;
    expect(text(more)).toContain(`+${all - shown}`);
    expect(more.getAttribute('aria-label')).toBe(`Show ${all - shown} more`);
    m.click('[data-testid="shelf-more"]');
    expect(m.q('[data-testid="shelf-more"]')).toBeNull();
    expect(tiles()).toHaveLength(all);
  });

  it('has no "+N" tile when everything fits', () => {
    const s = midGameSave(content);
    m = mount({ save: { ...s, capsules: { ...s.capsules, pending: s.capsules.pending.slice(0, 3), wardrobe: [] } }, routes: [{ id: 'capsules' }] });
    expect(m.qa('[data-testid="tray-drums"] [data-tile]')).toHaveLength(3);
    expect(m.q('[data-testid="shelf-more"]')).toBeNull();
  });
});

describe('Progress (finding 13)', () => {
  it('keeps Quests, War Chest, Trophy Road, Feats and Record, without the album, stars or the "i"', () => {
    m = mount({ state: 'mid', routes: [{ id: 'progress' }] });
    for (const id of ['home-quests', 'war-chest', 'home-road', 'progress-feats', 'progress-record', 'quest-rule']) expect(m.q(`[data-testid="${id}"]`), id).not.toBeNull();
    for (const id of ['progress-album', 'progress-warpath', 'quest-info']) expect(m.q(`[data-testid="${id}"]`), id).toBeNull();
  });

  it('Swap is a word; the first tap arms it, the second swaps', () => {
    m = mount({ state: 'mid', routes: [{ id: 'progress' }] });
    const swap = () => m!.q('[data-testid="quest-reroll-1"]');
    expect(text(swap()!)).toBe('Swap');
    m.click('[data-testid="quest-reroll-1"]');
    expect(text(swap()!)).toBe('Swap? 1 left today');
    expect(m.save.value.quests.rerollUsed).toBe(false);
    m.click('[data-testid="quest-reroll-1"]');
    expect(m.save.value.quests.rerollUsed).toBe(true);
    expect(swap()).toBeNull();
  });
});

describe('Settings (finding 19)', () => {
  const panels = () => m!.qa('.set-grid .ui-panel').map((p) => p.getAttribute('data-testid'));

  it('has four panels in order: Sound, Game, Save, About', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    expect(panels()).toEqual(['set-audio', 'set-game', 'set-save', 'set-about']);
    expect(text(m.q('[data-testid="set-game"] .ui-panel__title, [data-testid="set-game"] h2')!)).toBe('Game');
  });

  it('puts every play and graphics row in Game, and Capsule odds in About', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    const game = m.q('[data-testid="set-game"]')!;
    for (const id of ['set-speed', 'set-auto-camera', 'set-mute-emotes', 'set-quick-reveal', 'set-break', 'set-vibrate', 'set-preset', 'set-reduce-motion', 'set-shake', 'set-hitstop', 'set-numbers', 'set-team'])
      expect(game.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
    const about = m.q('[data-testid="set-about"]')!;
    for (const id of ['parents', 'odds-overview', 'credits']) expect(about.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
    const save = m.q('[data-testid="set-save"]')!;
    for (const id of ['export-code', 'export-file', 'import', 'reset', 'export-log']) expect(save.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
  });
});
