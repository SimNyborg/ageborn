/**
 * Item 58 change 3 step 6 on VS and in Settings › About with `DEPTH_B_LIVE` mocked on (branch level-step). The test
 * setup (`tests/setup/lazyPacks.ts`) loads the UI before a hoisted `vi.mock` could apply, so the modules are reset and
 * loaded again under the mock, which stays on for the whole file.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Mounted } from '../test/harness';

let L: {
  content: typeof import('@/content').content;
  DEPTH_B_LIVE: boolean;
  fixtureOpponent: typeof import('../fixtures/matches').fixtureOpponent;
  fixtureSave: typeof import('../fixtures/saves').fixtureSave;
  mount: typeof import('../test/harness').mount;
  foundAt: typeof import('./levelStepFixture').foundAt;
  textOf: typeof import('./levelStepFixture').textOf;
};

beforeAll(async () => {
  vi.resetModules();
  vi.doMock('@/core/depthB', () => ({ DEPTH_B_LIVE: true }));
  // one at a time: the mock must be in place before each graph loads
  const { content } = await import('@/content');
  const { DEPTH_B_LIVE } = await import('@/core');
  const { fixtureOpponent } = await import('../fixtures/matches');
  const { fixtureSave } = await import('../fixtures/saves');
  const { mount } = await import('../test/harness');
  const { foundAt, textOf } = await import('./levelStepFixture');
  L = { content, DEPTH_B_LIVE, fixtureOpponent, fixtureSave, mount, foundAt, textOf };
}, 60_000);

afterAll(() => {
  vi.doUnmock('@/core/depthB');
  vi.resetModules();
});

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

describe('the level step on VS and in About, with the switch on', () => {
  it('is mocked on', () => {
    expect(L.DEPTH_B_LIVE).toBe(true);
  });

  it("names a found player's lift above the arena, in the AI card's words", () => {
    const lines = [6, 5, 4, 3].map((level) => {
      m = L.foundAt(L.content, level);
      const line = L.textOf(m, 'vs-foe-level');
      m.unmount();
      m = null;
      return line;
    });
    expect(lines).toEqual(['Average level 6.0 · 2 above the arena', 'Average level 5.0 · 1 above the arena', 'Average level 4.0', 'Average level 3.0']);
  });

  it('puts the gap in its own span, the markup tests/e2e/level-step-vs.spec.ts measures', () => {
    m = L.foundAt(L.content, 6);
    const pill = m.q('[data-testid="vs-foe-level"]')!;
    expect(pill.getAttribute('class')).toBe('vs__level vs__level--gap');
    expect([...pill.children].map((c) => c.getAttribute('class'))).toEqual(['vs__level-n', 'vs__gap']);
    const gap = pill.children[1]!;
    expect(gap.children[0]?.getAttribute('class')).toBe('vs__gap-sep');
    expect(gap.children[0]?.getAttribute('aria-hidden')).toBe('true');
    m.unmount();
    m = L.foundAt(L.content, 4);
    expect(m.q('[data-testid="vs-foe-level"]')!.getAttribute('class')).toBe('vs__level');
    expect(m.q('[data-testid="vs-foe-gap"]')).toBeNull();
  });

  it("keeps item 61's line on a labelled AI, which already names its gap", () => {
    const save = { ...L.fixtureSave(L.content, 'mid'), arenaIndex: 3 };
    const ai = { ...L.fixtureOpponent(L.content, 'commander'), level: 6 };
    m = L.mount({ save, routes: [{ id: 'home' }, { id: 'vs', request: { mode: 'ladder', format: 'short' }, opponent: ai }] });
    expect(L.textOf(m, 'vs-ai-level')).toBe('Tier II · Level 6 · 2 above the arena');
    expect(m.q('[data-testid="vs-foe-level"]')).toBeNull();
  });

  it('says why in Settings › About', () => {
    m = L.mount({ routes: [{ id: 'settings' }] });
    expect(L.textOf(m, 'about-level-step')).toBe("Opponents' card levels can differ from your arena's to keep matches even.");
  });
});
