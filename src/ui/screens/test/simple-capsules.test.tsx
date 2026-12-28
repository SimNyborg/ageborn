/**
 * Item 61, package P5 (findings 7, 13, 19): the Capsules tab's one Odds entry, the Sundial in one true sentence,
 * the Clay meter in words and the shelf's "+N" tile; Progress without its duplicate rows and with Swap as a
 * two-tap word; Settings in four panels (five with the leaderboard).
 */
import { content } from '@/content';
import type { SaveDoc } from '@/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHELF_TILES } from '../capsules/CapsulesScreen';
import { sundialLine } from '../capsules/SundialCard';
import { midGameSave, maxedSave } from '../fixtures/saves';
import { keydown, text } from './dom';
import { SWAP_ARM_MS } from '../home/parts';
import { EN, flush, mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  vi.useRealTimers();
  vi.unstubAllGlobals();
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
    expect(sundial()).toMatch(/^Next Sundial capsule (\S+ )?at \d{1,2}[:.]\d{2}/);
    expect(sundial()).not.toMatch(/\d+\s*[hms]\b|:\d{2}:\d{2}/);
    // the old count lines are gone
    expect(text(m.q('[data-testid="sundial"]')!)).not.toMatch(/of 34 ready|don't use the Sundial/);
  });

  it('a full Sundial says "Full" first (A15.3: the copy says when a bank is full)', () => {
    m = mount({ save: withCapsules({ charges: content.capsules.charges.max, freeCapsulesLeft: 0 }), routes: [{ id: 'capsules' }] });
    expect(sundial()).toBe(`Full: your next ${content.capsules.charges.max} battles each bring a capsule, win or lose.`);
  });

  it('names the weekday when the next capsule is not today', () => {
    const now = new Date(2026, 11, 27, 22, 0).getTime();
    const at = new Date(2026, 11, 28, 3, 10).getTime();
    expect(sundialLine({ charges: 0, free: 0, nextAt: at, full: false }, now, EN, 'en')).toMatch(/^Next Sundial capsule Mon at \d{1,2}[:.]10/);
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

  it('marks the shelf capped with a "+N" past SHELF_TILES (CSS hides the rest on phones), and shows all on a tap', () => {
    const s = maxedSave(content);
    m = mount({ save: s, routes: [{ id: 'capsules' }] });
    const all = s.capsules.pending.length + s.capsules.wardrobe.length;
    const list = m.q('[data-testid="tray-drums"]')!;
    expect(list.getAttribute('class')).toContain('is-capped');
    // every capsule stays in the DOM; the "+N" is the last item
    expect(m.qa('[data-testid="tray-drums"] [data-testid^="drum-"], [data-testid="tray-drums"] [data-testid^="crate-"]')).toHaveLength(all);
    const more = m.q('[data-testid="shelf-more"]')!;
    const hidden = all - (SHELF_TILES - 1);
    expect(text(more)).toContain(`+${hidden}`);
    expect(more.getAttribute('aria-label')).toBe(`Show ${hidden} more`);
    m.click('[data-testid="shelf-more"]');
    expect(m.q('[data-testid="shelf-more"]')).toBeNull();
    expect(m.q('[data-testid="tray-drums"]')!.getAttribute('class')).toContain('is-all');
    // "Show less" folds it back to one row (P5 r2 nit 3)
    expect(text(m.q('[data-testid="shelf-less"]')!)).toContain('Show less');
    m.click('[data-testid="shelf-less"]');
    expect(m.q('[data-testid="shelf-less"]')).toBeNull();
    expect(m.q('[data-testid="tray-drums"]')!.getAttribute('class')).toContain('is-capped');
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
    for (const id of ['home-quests', 'war-chest', 'home-road', 'progress-feats', 'progress-record', 'quest-info']) expect(m.q(`[data-testid="${id}"]`), id).not.toBeNull();
    for (const id of ['progress-album', 'progress-warpath', 'quest-rule']) expect(m.q(`[data-testid="${id}"]`), id).toBeNull();
  });

  it('Swap is a word; the first tap arms it, the second swaps', () => {
    m = mount({ state: 'mid', routes: [{ id: 'progress' }] });
    const swap = () => m!.q('[data-testid="quest-reroll-1"]');
    expect(text(swap()!)).toBe('Swap');
    m.click('[data-testid="quest-reroll-1"]');
    expect(text(swap()!)).toBe('Swap?1 left today');
    expect(m.save.value.quests.rerollUsed).toBe(false);
    m.click('[data-testid="quest-reroll-1"]');
    expect(m.save.value.quests.rerollUsed).toBe(true);
    expect(swap()).toBeNull();
  });

  it('an armed Swap lapses by itself after SWAP_ARM_MS', () => {
    vi.useFakeTimers();
    m = mount({ state: 'mid', routes: [{ id: 'progress' }] });
    m.click('[data-testid="quest-reroll-1"]');
    expect(text(m.q('[data-testid="quest-reroll-1"]')!)).toBe('Swap?1 left today');
    flush(() => vi.advanceTimersByTime(SWAP_ARM_MS - 100));
    expect(text(m.q('[data-testid="quest-reroll-1"]')!)).toBe('Swap?1 left today');
    flush(() => vi.advanceTimersByTime(200));
    expect(text(m.q('[data-testid="quest-reroll-1"]')!)).toBe('Swap');
    expect(m.save.value.quests.rerollUsed).toBe(false);
  });

  it('the Quests title is the tap to the queue rule, with no caption under the list', () => {
    m = mount({ state: 'mid', routes: [{ id: 'progress' }] });
    expect(text(m.q('[data-testid="home-quests"]')!)).not.toContain('Up to 21');
    m.click('[data-testid="quest-info"]');
    expect(text(m.q('[data-testid="toast"]')!)).toBe('New quests arrive each day. Up to 21 can wait. When full, it stops filling.');
  });

  it('Escape on the open queue rule closes it and stays on Progress; the next Escape leaves (R6 review, finding 7)', () => {
    m = mount({ state: 'mid', shell: true });
    m.click('[data-testid="tab-progress"]');
    m.click('[data-testid="quest-info"]');
    expect(m.q('[data-testid="toast"]')).not.toBeNull();
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.q('[data-testid="toast"]')).toBeNull();
    expect(m.router.current.value.id).toBe('progress');
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.router.current.value.id).toBe('home');
  });
});

describe('Settings (finding 19)', () => {
  it('shows Edge scroll only with a hovering fine pointer', () => {
    for (const fine of [true, false]) {
      vi.stubGlobal('matchMedia', (q: string) => ({ matches: fine && q.includes('pointer: fine'), media: q }));
      m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
      expect(m.q('[data-testid="set-edge-scroll"]') !== null, `fine=${fine}`).toBe(fine);
      m.unmount();
      m = null;
      vi.unstubAllGlobals();
    }
  });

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
