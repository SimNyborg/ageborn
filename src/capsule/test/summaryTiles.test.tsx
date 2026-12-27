/**
 * The simplified summary (owner item 61, 2026-12-27: "not so many buttons in this menu, it is too complicated"):
 * the tiles carry no buttons or action pills (no Equip now, no Equipped, no UPGRADE READY), a full copies bar says
 * "this card can level up" with its colour and a small up arrow, a card's tile is itself the way to its card detail
 * when the app offers it, and the row under the grid holds exactly one primary and at most one quiet button.
 */
import type { ArtProvider } from '@/contracts';
import { i18n } from '@/i18n';
import { render, type ComponentChildren } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEvent, installDom, keydown, text, type FakeElement } from '../../ui/screens/test/dom';
import { barFull, SUMMARY_ARM_MS, SummaryPanel, TAP_RUN_MAX_MS, TAP_RUN_MIN_MS, tapRunOf, tileArmMs, type SummaryActions, type TapRun } from '../summary';
import { buildSummary, revealCards } from '../summaryModel';
import type { CardProgress } from '../types';
import { reveal, stack, testCatalog } from './fixtures';

const catalog = testCatalog();
const art = { portrait: () => Promise.resolve('') } as unknown as ArtProvider;

/** A capsule with a NEW card whose bar is full, an owned card half way, and a bonus skin (its target is Bonker). */
function model() {
  const r = reveal({
    tier: 'silver',
    id: 'c1',
    stacks: [stack('tuskback', 'common', { copies: 4, isNew: true }), stack('pebbler', 'common', { copies: 2 })],
    skin: 'pumpkin_head',
  });
  const progress = (card: string): CardProgress | null =>
    card === 'tuskback' ? { level: 1, before: 0, after: 4, need: 2 } : card === 'pebbler' ? { level: 2, before: 1, after: 3, need: 6 } : null;
  return buildSummary([r], revealCards([r], catalog), progress);
}

let container: FakeElement;
beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
});
afterEach(() => {
  act(() => render(null, container as unknown as HTMLElement));
  vi.useRealTimers();
});
const show = (el: ComponentChildren): void => {
  act(() => {
    render(el, container as unknown as HTMLElement);
  });
};
const panel = (actions: SummaryActions, tapRun?: TapRun | null) => (
  <SummaryPanel model={model()} art={art} i18n={i18n} catalog={catalog} title="Silver Capsule" actions={actions} tapRun={tapRun} />
);
const tile = (card: string) => container.querySelector(`[data-testid="capsule-summary-item"][data-card="${card}"]`)!;
const actionButtons = () => container.querySelectorAll('button').filter((b) => b.getAttribute('data-testid') !== 'capsule-summary-item');

describe('the capsule summary, simplified (item 61)', () => {
  it('puts no buttons or action pills on the tiles: no Equip now, no Equipped, no UPGRADE READY', () => {
    show(panel({ onDone: () => undefined, pendingCount: 2, onOpenNext: () => undefined }));
    const grid = container.querySelector('[data-testid="capsule-summary"]')!;
    expect(text(grid)).not.toContain('Equip now');
    expect(text(grid)).not.toContain('Equipped');
    expect(text(grid)).not.toContain(i18n.t('capsule.upgradeReady'));
    expect(container.querySelectorAll('[data-testid="capsule-equip"]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-testid="capsule-equipped"]')).toHaveLength(0);
    // what the reveal is about stays: NEW, the count and the copies bar
    expect(text(tile('tuskback'))).toContain(i18n.t('capsule.new'));
    expect(text(tile('tuskback'))).toContain('×4');
    expect(text(tile('tuskback'))).toContain('2/2');
    expect(text(tile('pebbler'))).toContain('3/6');
  });

  it('says a card can level up with its bar alone: full, in the ready colour, with an up arrow once upgrades are taught', () => {
    show(panel({ onDone: () => undefined }));
    const ready = tile('tuskback').querySelector('[data-testid="capsule-ready"]');
    expect(ready).not.toBeNull();
    expect(ready!.getAttribute('role')).toBe('img');
    expect(ready!.getAttribute('aria-label')).toBe(i18n.t('ui.card.upgradeReady'));
    expect(tile('pebbler').querySelector('[data-testid="capsule-ready"]')).toBeNull();
    // before the onboarding's forced upgrade has taught upgrades (2.6): the bar is full, but no arrow yet
    show(panel({ onDone: () => undefined, upgradesTaught: false }));
    expect(container.querySelectorAll('[data-testid="capsule-ready"]')).toHaveLength(0);
  });

  it('knows a full bar: copies enough for the next level, never at max level', () => {
    expect(barFull({ progress: { level: 1, before: 0, after: 4, need: 2 }, upgradeReady: true })).toBe(true);
    expect(barFull({ progress: { level: 1, before: 0, after: 2, need: 2 }, upgradeReady: false })).toBe(true);
    expect(barFull({ progress: { level: 2, before: 1, after: 3, need: 6 }, upgradeReady: false })).toBe(false);
    expect(barFull({ progress: { level: 10, before: 0, after: 0, need: null }, upgradeReady: false })).toBe(false);
    expect(barFull({ progress: null, upgradeReady: false })).toBe(false);
  });

  it('makes a card tile the way to its card detail when the app offers it; a skin tile stays a picture', () => {
    const opened: string[] = [];
    show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }));
    expect(tile('tuskback').tagName.toLowerCase()).toBe('button');
    expect(tile('tuskback').getAttribute('type')).toBe('button');
    // a screen reader hears what the tile is and that it opens the card, not a run-on of its tags
    expect(tile('tuskback').getAttribute('aria-label')).toBe('Tuskback, new, copies 2 of 2, upgrade ready. Open card');
    expect(tile('pebbler').getAttribute('aria-label')).toBe('Pebbler, copies 3 of 6. Open card');
    act(() => {
      vi.advanceTimersByTime(tileArmMs(2));
    });
    act(() => tile('pebbler').click()); // a keyboard click: no press to check
    expect(opened).toEqual(['pebbler']);
    const skin = container.querySelectorAll('[data-testid="capsule-summary-item"]').find((el) => text(el).includes(i18n.t('capsule.skinStamp')));
    expect(skin).toBeDefined();
    expect(skin!.tagName.toLowerCase()).toBe('div');
    // without the app's way to a card (onboarding, tests) every tile is a picture
    show(panel({ onDone: () => undefined }));
    expect(tile('tuskback').tagName.toLowerCase()).toBe('div');
  });

  it('ignores the tap that hurried the show: a tile opens its card only once it has landed (review F1)', () => {
    const opened: string[] = [];
    show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }));
    const click = (el: FakeElement, detail: number): void => {
      act(() => {
        el.dispatchEvent(Object.assign(new FakeEvent('click'), { detail }));
      });
    };
    const press = (el: FakeElement): void => {
      act(() => {
        el.dispatchEvent(new FakeEvent('pointerdown'));
      });
    };
    // a tile's place in the grid sets when it lands (rarest first: the skin, then Tuskback, then Pebbler)
    const at = (card: string): number => tileArmMs(container.querySelectorAll('[data-testid="capsule-summary-item"]').indexOf(tile(card)));
    expect(at('pebbler')).toBeGreaterThan(at('tuskback'));
    // right after mount: still flying in, so the tile lets taps through and a click does nothing
    expect(tile('tuskback').getAttribute('data-armed')).toBe('false');
    expect(tile('tuskback').getAttribute('class')).toContain('itemWait');
    press(tile('tuskback'));
    click(tile('tuskback'), 1);
    act(() => tile('tuskback').click());
    act(() => {
      vi.advanceTimersByTime(at('tuskback') - 1);
    });
    click(tile('tuskback'), 1);
    expect(opened).toEqual([]);
    expect(tile('pebbler').getAttribute('data-armed')).toBe('false');
    // landed: armed, but a click whose press began before (on the panel, while the tile was inert) still does nothing
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(tile('tuskback').getAttribute('data-armed')).toBe('true');
    expect(tile('tuskback').getAttribute('class')).not.toContain('itemWait');
    click(tile('tuskback'), 1);
    expect(opened).toEqual([]);
    // a fresh tap on the landed tile opens it; so does the keyboard (a click with no press)
    press(tile('tuskback'));
    click(tile('tuskback'), 1);
    expect(opened).toEqual(['tuskback']);
    act(() => {
      vi.advanceTimersByTime(at('pebbler') - at('tuskback'));
    });
    act(() => tile('pebbler').click());
    expect(opened).toEqual(['tuskback', 'pebbler']);
  });

  it('reads the run of taps the summary comes up in at the player\'s own pace (review F1)', () => {
    // a mash: taps 200 ms apart, the last 100 ms ago
    expect(tapRunOf([1000, 1200, 1400, 1600], 1700)).toEqual({ agoMs: 100, windowMs: TAP_RUN_MIN_MS });
    // one tap per card, 600 ms apart: the run lasts until a pause of half a beat more
    expect(tapRunOf([0, 600, 1200, 1800], 1900)).toEqual({ agoMs: 100, windowMs: 900 });
    // slow taps 900 ms apart: as patient as it gets, no more
    expect(tapRunOf([0, 900, 1800, 2700], 2750)).toEqual({ agoMs: 50, windowMs: TAP_RUN_MAX_MS });
    // one press only: the plain window
    expect(tapRunOf([5000], 5100)).toEqual({ agoMs: 100, windowMs: TAP_RUN_MIN_MS });
    // a pause before the summary, never pressed, or a long gap: no run
    expect(tapRunOf([1000, 1200, 1400], 1400 + TAP_RUN_MIN_MS)).toBeNull();
    expect(tapRunOf([], 100)).toBeNull();
    expect(tapRunOf([0, 3000], 3100)).toEqual({ agoMs: 100, windowMs: TAP_RUN_MIN_MS });
  });

  it('keeps the tiles asleep while the taps that hurried the show go on, however long (review F1)', () => {
    const opened: string[] = [];
    const wait = (ms: number): void => {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    };
    const wrap = () => container.querySelector('[data-testid="capsule-summary"]')!;
    const tapPanel = (): void => {
      act(() => {
        wrap().dispatchEvent(new FakeEvent('pointerdown'));
      });
    };
    for (const pace of [200, 900]) {
      show(null);
      opened.length = 0;
      const windowMs = pace === 200 ? TAP_RUN_MIN_MS : TAP_RUN_MAX_MS;
      // the summary came up 50 ms after a tap, in a run of taps `pace` apart
      show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }, { agoMs: 50, windowMs }));
      expect(wrap().getAttribute('data-calm')).toBe('false');
      // taps keep the pace, well past every tile's landing: the tiles stay asleep, a click does nothing
      for (let ms = 0; ms < 4000; ms += pace) {
        tapPanel();
        wait(pace);
      }
      expect(wrap().getAttribute('data-calm')).toBe('false');
      expect(tile('tuskback').getAttribute('data-armed')).toBe('false');
      act(() => tile('tuskback').click());
      expect(opened).toEqual([]);
      // the run pauses: the tiles wake and the next tap opens the card
      wait(windowMs - pace - 1);
      expect(tile('tuskback').getAttribute('data-armed')).toBe('false');
      wait(1);
      expect(wrap().getAttribute('data-calm')).toBe('true');
      expect(tile('tuskback').getAttribute('data-armed')).toBe('true');
      act(() => tile('tuskback').click());
      expect(opened).toEqual(['tuskback']);
    }
    // no run (a Skip, a pause first): the tiles wake as they land
    show(null);
    show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }, null));
    expect(wrap().getAttribute('data-calm')).toBe('true');
  });

  it('takes the keyboard: Esc is Done and Enter the primary, but not on the key that skipped the show', () => {
    const calls: string[] = [];
    show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }));
    const wrap = container.querySelector('[data-testid="capsule-summary"]')!;
    // the focus moves into the panel (not onto the primary, which a key held from the show would press)
    expect(wrap.getAttribute('tabindex')).toBe('-1');
    expect((globalThis as unknown as { document: { activeElement: unknown } }).document.activeElement).toBe(wrap);
    const esc = keydown(wrap, 'Escape');
    expect(esc.propagationStopped).toBe(true);
    keydown(wrap, 'Enter');
    expect(calls).toEqual([]);
    act(() => {
      vi.advanceTimersByTime(SUMMARY_ARM_MS);
    });
    // Enter on a control is that control's own; on the panel it presses the primary
    const onButton = keydown(actionButtons()[0]!, 'Enter');
    expect(onButton.defaultPrevented).toBe(false);
    expect(calls).toEqual([]);
    act(() => {
      keydown(wrap, 'Enter');
    });
    expect(calls).toEqual(['next']);
    act(() => {
      keydown(actionButtons()[1]!, 'Escape');
    });
    expect(calls).toEqual(['next', 'done']);
  });

  it('has one primary and one quiet Done while capsules wait; Done alone for the last one', () => {
    const calls: string[] = [];
    show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }));
    let btns = actionButtons();
    expect(btns.map((b) => b.getAttribute('data-testid'))).toEqual(['capsule-done', 'capsule-open-next']);
    expect(btns.filter((b) => b.getAttribute('data-primary') !== null).map((b) => text(b))).toEqual([i18n.t('capsule.summary.openNext', { n: 2 })]);
    expect(btns[0]!.getAttribute('data-primary')).toBeNull();
    expect(btns[0]!.getAttribute('class')).not.toBe(btns[1]!.getAttribute('class'));
    act(() => btns[1]!.click());
    act(() => btns[0]!.click());
    expect(calls).toEqual(['next', 'done']);
    expect(container.querySelectorAll('[data-testid="capsule-upgrade"], [data-testid="capsule-open-all"]')).toHaveLength(0);

    show(panel({ onDone: () => undefined, pendingCount: 0, onOpenNext: () => undefined }));
    btns = actionButtons();
    expect(btns.map((b) => b.getAttribute('data-testid'))).toEqual(['capsule-done']);
    expect(btns[0]!.getAttribute('data-primary')).not.toBeNull();
    expect(text(btns[0]!)).toBe(i18n.t('capsule.summary.done'));
  });

  it('opened from the Result: the Result\'s path is the primary and Home the one quiet button', () => {
    show(panel({ onDone: () => undefined, doneLabel: 'Next battle', altLabel: 'Home', onAlt: () => undefined, pendingCount: 0 }));
    const btns = actionButtons();
    expect(btns.map((b) => text(b))).toEqual(['Home', 'Next battle']);
    expect(btns[1]!.getAttribute('data-primary')).not.toBeNull();
    expect(btns[0]!.getAttribute('data-primary')).toBeNull();
  });
});
