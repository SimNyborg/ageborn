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
import { installDom, text, type FakeElement } from '../../ui/screens/test/dom';
import { barFull, SummaryPanel, type SummaryActions } from '../summary';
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
const panel = (actions: SummaryActions) => <SummaryPanel model={model()} art={art} i18n={i18n} catalog={catalog} title="Silver Capsule" actions={actions} />;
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
    expect(ready!.getAttribute('aria-label')).toBe(i18n.t('capsule.upgradeReady'));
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
    act(() => tile('pebbler').click());
    expect(opened).toEqual(['pebbler']);
    const skin = container.querySelectorAll('[data-testid="capsule-summary-item"]').find((el) => text(el).includes(i18n.t('capsule.skinStamp')));
    expect(skin).toBeDefined();
    expect(skin!.tagName.toLowerCase()).toBe('div');
    // without the app's way to a card (onboarding, tests) every tile is a picture
    show(panel({ onDone: () => undefined }));
    expect(tile('tuskback').tagName.toLowerCase()).toBe('div');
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
