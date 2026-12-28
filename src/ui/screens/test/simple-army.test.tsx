/**
 * Item 61, P4 (simplicity plan, findings 4, 14, 17): Army's age stepper and header, its first open, the card detail
 * action bar without odds, and the Card Album's one age picker. The age count is read from content, so these
 * tests also run a five-age and a nine-age order through the stepper's rules.
 */
import { content } from '@/content';
import type { AgeId } from '@/contracts';
import type { Content } from '@/content/types';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { midGameSave, newPlayerSave } from '../fixtures/saves';
import { ageSteps, fillableSlots, normalizeLoadout, reachedAges } from '../model/plan';
import { text } from './dom';
import { flush, mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  vi.useRealTimers();
});

/** A content stand-in with only an age order: all `ageSteps` reads. */
const withAges = (ages: string[]): Content => ({ ...content, order: { ...content.order, ages: ages as AgeId[] } });
const FIVE = ['a1', 'a2', 'a3', 'a4', 'a5'];
const NINE = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9'];

describe('the age stepper rules (ageSteps)', () => {
  it.each([
    ['five', FIVE],
    ['nine', NINE],
  ])('walks %s ages one at a time and names the next locked age at the last reached one', (_, order) => {
    const c = withAges(order);
    const reached = order.slice(0, 3) as AgeId[];
    expect(ageSteps(c, reached, reached[0]!)).toEqual({ prev: null, next: order[1], locked: null });
    expect(ageSteps(c, reached, reached[1]!)).toEqual({ prev: order[0], next: order[2], locked: null });
    expect(ageSteps(c, reached, reached[2]!)).toEqual({ prev: order[1], next: null, locked: order[3] });
  });

  it.each([
    ['five', FIVE],
    ['nine', NINE],
  ])('has nothing locked once all %s ages are reached', (_, order) => {
    const c = withAges(order);
    const all = order as AgeId[];
    expect(ageSteps(c, all, all[all.length - 1]!)).toEqual({ prev: all[all.length - 2], next: null, locked: null });
  });
});

describe('Army header (item 61)', () => {
  const stone = () => m!.save.value.warPlans[m!.save.value.activePlan]!.loadouts.stone;
  const army = (): Mounted => mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });

  it('counts the empty slots an owned card could fill', () => {
    const save = midGameSave(content);
    const l = normalizeLoadout(save.warPlans[0]!.loadouts.stone);
    const base = fillableSlots(save, content, 'stone', l);
    const units = [...l.units];
    units[0] = null;
    expect(fillableSlots(save, content, 'stone', { ...l, units })).toBe(base + 1);
  });

  it('steps through every reached age, in content order, with the arrows', () => {
    m = army();
    const reached = reachedAges(m.save.value, content);
    const at = () => m!.q('[data-testid="age-stepper"]')!.getAttribute('data-age');
    for (const age of reached.slice(1)) {
      m.click('[data-testid="age-next"]');
      expect(at()).toBe(age);
    }
    for (const age of [...reached].reverse().slice(1)) {
      m.click('[data-testid="age-prev"]');
      expect(at()).toBe(age);
    }
    expect(text(m.q('[data-testid="age-name"] .army-step__age')!)).toBe('Stone Age');
  });

  it('shows Undo only after a change and Auto-fill only while a slot could be filled', () => {
    m = army();
    expect(m.q('[data-testid="army-undo"]')).toBeNull();
    // only the age on screen counts (review round 1: a tap must not change only ages out of view)
    const fillable = fillableSlots(m.save.value, content, 'stone', normalizeLoadout(stone())) > 0;
    expect(m.q('[data-testid="auto-fill"]') !== null).toBe(fillable);
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    expect(stone().units[0]).toBeNull();
    expect(m.q('[data-testid="army-undo"]')).not.toBeNull();
    expect(m.q('[data-testid="auto-fill"]')).not.toBeNull();
    expect(text(m.q('[data-testid="age-sub"]')!)).toMatch(/empty slot/);
    m.click('[data-testid="army-undo"]');
    expect(m.q('[data-testid="army-undo"]')).toBeNull();
  });

  it('Auto-fill\'s toast names the other ages when it filled slots there too (P4 r2 nit B)', () => {
    m = army();
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    m.click('[data-testid="age-next"]');
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    m.click('[data-testid="age-prev"]');
    m.click('[data-testid="auto-fill"]');
    expect(text(m.q('[data-testid="toast"]')!)).toMatch(/^Auto-filled \d+ slots across [2-9] ages$/);
  });

  it('keeps the deck switch without a pencil, and puts the legend, rename and copy under More', () => {
    vi.useFakeTimers();
    m = army();
    expect(m.q('[data-testid="army-decks"]')).not.toBeNull();
    expect(m.q('[data-testid="army-decks"] .deck-switch__pen')).toBeNull();
    expect(m.q('[data-testid="army-legend"]')).toBeNull();
    m.click('[data-testid="army-more"]');
    expect(m.q('[data-testid="army-more-sheet"]')).not.toBeNull();
    expect(m.q('[data-testid="army-legend"]')).not.toBeNull();
    expect(m.q('[data-testid="army-rename"]')).not.toBeNull();
    // Copy from lists the other decks only.
    expect(m.q('[data-testid="army-copy-0"]')).toBeNull();
    expect(m.q('[data-testid="army-copy-1"]')).not.toBeNull();
    m.click('[data-testid="army-legend"]');
    flush(() => vi.advanceTimersByTime(1000));
    expect(m.q('[data-testid="army-more-sheet"]')).toBeNull();
    expect(m.q('[data-testid="army-legend-sheet"]')).not.toBeNull();
  });

  it('says the average level in words and has one Album row with the found count', () => {
    m = army();
    expect(text(m.q('[data-testid="loadout-avg"]')!)).toMatch(/^Average level \d+(\.\d)?$/);
    expect(text(m.q('[data-testid="army-owned-count"]')!)).toMatch(/^Album · \d+\/\d+ found$/);
    m.click('[data-testid="army-album"]');
    expect(m.router.current.value.id).toBe('collection');
  });

  it('first open, before onboarding is done: board, hint and tabs only, until the first change', () => {
    const save = newPlayerSave(content);
    save.tutorial = { ...save.tutorial, step: 2 };
    m = mount({ save, routes: [{ id: 'warPlan', age: 'stone' }] });
    for (const id of ['age-stepper', 'army-more', 'auto-fill', 'army-undo', 'army-decks', 'army-album']) {
      expect(m.q(`[data-testid="${id}"]`), id).toBeNull();
    }
    expect(m.q('[data-testid="slot-unit-0"]')).not.toBeNull();
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    expect(m.q('[data-testid="age-stepper"]')).not.toBeNull();
    expect(m.q('[data-testid="army-undo"]')).not.toBeNull();
    expect(m.save.value.flags['ui-seen.army']).toBe(true);
  });
});

describe('Card detail action bar (item 61)', () => {
  it('has no odds link; an owned card shows Craft copy only while copies are short', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'pikeman' }] });
    expect(m.q('[data-testid="card-odds"]')).toBeNull();
    expect(m.q('[data-testid="card-upgrade-btn"]')).not.toBeNull();
    expect(m.q('[data-testid="card-craft"]')).toBeNull();
    m.unmount();
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'bonker' }] });
    expect(m.q('[data-testid="card-craft"]')).not.toBeNull();
  });

  it('a card not found yet: Craft is the primary, with where it is found', () => {
    const save = midGameSave(content);
    delete save.collection['spear_hunter'];
    m = mount({ save, routes: [{ id: 'home' }, { id: 'cardDetail', card: 'spear_hunter' }] });
    const craft = m.q('[data-testid="card-craft"]')!;
    expect(craft.getAttribute('data-primary')).toBe('');
    expect(text(m.q('[data-testid="card-source-bar"]')!)).toMatch(/^Found in /);
    expect(m.q('[data-testid="card-odds"]')).toBeNull();
  });
});

describe('Card Album bar (item 61)', () => {
  it('one age picker and Filters; Have / Missing lives in Filters', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'collection' }] });
    expect(m.qa('[data-testid^="dex-chip-"]')).toHaveLength(0);
    expect(m.q('[data-testid="dex-own"]')).toBeNull();
    expect(m.q('[data-testid="dex-agepick"]')).not.toBeNull();
    m.click('[data-testid="dex-agepick"]');
    expect(m.qa('[data-testid^="dex-age-opt-"]')).toHaveLength(content.order.ages.length);
  });
});
