/**
 * Item 61, Step 0 (finding 8): no Back button on a tab root. `router.showsBack` is true when the stack within the tab
 * is deeper than one or the top entry came from a cross-tab jump; the four tab-root screens (Army, Capsules, Progress,
 * Customize) pass `onBack` only then. `router.canGoBack` keeps its tab-root meaning, so Esc, the browser and hardware
 * back on a tab root still go to Battle.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createRouter } from '../../router';
import { fixtureResult } from '../fixtures/matches';
import { content } from '@/content';
import { keydown } from './dom';
import { flush, mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

describe('router.showsBack (item 61, finding 8)', () => {
  it('is false on Home and on every tab root, while canGoBack still is true on a tab root', () => {
    const r = createRouter({ id: 'home' });
    r.switchTab('battle', { id: 'home' });
    expect(r.showsBack.value).toBe(false);
    expect(r.canGoBack.value).toBe(false);
    for (const [tab, root] of [
      ['army', { id: 'warPlan' }],
      ['capsules', { id: 'capsules' }],
      ['progress', { id: 'progress' }],
      ['customize', { id: 'customize' }],
    ] as const) {
      r.switchTab(tab, root);
      expect(r.current.value.id).toBe(root.id);
      expect(r.showsBack.value, tab).toBe(false);
      // unchanged (foundations.test.tsx): Back, Esc and the browser on a tab root go to Battle
      expect(r.canGoBack.value, tab).toBe(true);
    }
  });

  it('is true one level down in a tab, and false again after Back', () => {
    const r = createRouter({ id: 'home' });
    r.switchTab('battle', { id: 'home' });
    r.switchTab('army', { id: 'warPlan' });
    r.go({ id: 'collection' });
    expect(r.showsBack.value).toBe(true);
    r.go({ id: 'cardDetail', card: 'bonker' });
    expect(r.showsBack.value).toBe(true);
    r.back();
    r.back();
    expect(r.current.value.id).toBe('warPlan');
    expect(r.showsBack.value).toBe(false);
    // tapping the active tab returns it to its root: no Back
    r.go({ id: 'collection' });
    r.switchTab('army', { id: 'warPlan' });
    expect(r.showsBack.value).toBe(false);
  });

  it('keeps Back on a tab root reached by a cross-tab jump ("Edit army"), even as the only entry of that tab', () => {
    const r = createRouter({ id: 'home' });
    r.switchTab('battle', { id: 'home' });
    r.go({ id: 'warPath' });
    r.jump({ id: 'warPlan', age: 'stone' }, 'army');
    expect(r.tab.value).toBe('army');
    expect(r.stack.value.map((e) => e.route.id)).toEqual(['warPlan']);
    expect(r.showsBack.value).toBe(true);
    expect(r.back()).toBe(true);
    expect(r.tab.value).toBe('battle');
    expect(r.stack.value.map((e) => e.route.id)).toEqual(['home', 'warPath']);
    // a tab switch clears the jump: the Army tab root shows no Back again
    r.switchTab('army', { id: 'warPlan' });
    expect(r.showsBack.value).toBe(false);
  });

  it('keeps Back on a jump into a tab that has a kept stack ("Upgrade" from the Result to Card detail)', () => {
    const r = createRouter({ id: 'home' });
    r.switchTab('battle', { id: 'home' });
    r.switchTab('army', { id: 'warPlan' });
    r.switchTab('battle', { id: 'home' });
    r.go({ id: 'result', info: {} as never });
    r.jump({ id: 'cardDetail', card: 'bonker' }, 'army');
    expect(r.stack.value.map((e) => e.route.id)).toEqual(['warPlan', 'cardDetail']);
    expect(r.showsBack.value).toBe(true);
  });

  it('outside the tab shell it follows the stack', () => {
    const r = createRouter({ id: 'home' });
    expect(r.showsBack.value).toBe(false);
    r.go({ id: 'customize', tab: 'general' });
    expect(r.showsBack.value).toBe(true);
    r.back();
    expect(r.showsBack.value).toBe(false);
  });
});

describe('the tab roots show no Back button (item 61, finding 8)', () => {
  const back = () => m!.q('[data-testid="back"]');

  for (const tab of ['army', 'capsules', 'progress', 'customize'] as const) {
    it(`${tab}: no Back on the tab root; Esc still goes to Battle`, () => {
      m = mount({ state: 'mid', shell: true });
      m.click(`[data-testid="tab-${tab}"]`);
      expect(m.router.tab.value).toBe(tab);
      expect(m.q('[data-testid="tabbar"]')).not.toBeNull();
      expect(back()).toBeNull();
      flush(() => keydown(m!.document.body, 'Escape'));
      expect(m.router.tab.value).toBe('battle');
      expect(m.router.current.value.id).toBe('home');
    });
  }

  it('a screen opened from a tab root keeps its Back (Army, then the Album)', () => {
    m = mount({ state: 'mid', shell: true });
    m.click('[data-testid="tab-army"]');
    flush(() => m!.router.go({ id: 'collection' }));
    expect(back()).not.toBeNull();
    m.click('[data-testid="back"]');
    expect(m.router.current.value.id).toBe('warPlan');
    expect(back()).toBeNull();
  });

  it('a tab root reached by a jump keeps its Back, which returns to the origin ("Edit army" from the Result)', () => {
    m = mount({ state: 'mid', shell: true, routes: [{ id: 'home' }, { id: 'result', info: fixtureResult(content, 'win') }] });
    flush(() => m!.router.jump({ id: 'warPlan', age: 'stone' }, 'army'));
    expect(m.router.current.value.id).toBe('warPlan');
    expect(back()).not.toBeNull();
    m.click('[data-testid="back"]');
    expect(m.router.current.value.id).toBe('result');
  });

  it('a tab-root screen pushed on another stack keeps its Back (Customize from the Profile)', () => {
    m = mount({ state: 'mid', shell: true });
    flush(() => m!.router.go({ id: 'profile' }));
    flush(() => m!.router.go({ id: 'customize', tab: 'general' }));
    expect(back()).not.toBeNull();
    m.click('[data-testid="back"]');
    expect(m.router.current.value.id).toBe('profile');
  });
});
