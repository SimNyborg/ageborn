/**
 * Item 58 change 3 step 6 on VS and in Settings › About (branch level-step), with `DEPTH_B_LIVE` off as it ships and
 * mocked on. A labelled AI's card already names its gap to the arena's level (item 61, `aiLevelLine`); the level step
 * adds the same words to a found player's card when its cards sit above the arena's level, and one line to About.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OpponentSpec, SaveDoc } from '@/contracts';
import { i18n } from '@/i18n';
import { foundLevelLine } from './VsScreen';
import type { Mounted } from '../test/harness';

const t = (k: string, p?: Record<string, string | number>) => i18n.t(k, p);

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

/** The UI modules, loaded with the switch at `on`. */
async function load(on: boolean) {
  vi.resetModules();
  vi.doMock('@/core/depthB', () => ({ DEPTH_B_LIVE: on }));
  const { content } = await import('@/content');
  const harness = await import('../test/harness');
  const dom = await import('../test/dom');
  const fixtures = await import('../fixtures/matches');
  const saves = await import('../fixtures/saves');
  vi.doUnmock('@/core/depthB');
  return { content, ...harness, ...dom, ...fixtures, ...saves };
}

type Loaded = Awaited<ReturnType<typeof load>>;

/** A found player whose plan cards all play at `level`, on Ranked from an Arena 4 save (bot level 4). */
function foundAt(l: Loaded, level: number): Mounted {
  const save: SaveDoc = { ...l.fixtureSave(l.content, 'mid'), arenaIndex: 3 };
  const base = l.fixtureOpponent(l.content, 'player');
  const levels = Object.fromEntries(Object.keys(base.side.levels).map((id) => [id, level]));
  const opponent: OpponentSpec = { ...base, level, side: { ...base.side, levels } };
  return l.mount({ save, routes: [{ id: 'home' }, { id: 'vs', request: l.fixtureRequest('player'), opponent }] });
}

describe("the found player's level line", () => {
  it('names a gap above the arena in the AI card\'s words, from the rounded true mean', () => {
    expect(foundLevelLine(t, 3.875, null, 'en')).toBe('Average level 3.9');
    expect(foundLevelLine(t, 5.4, null, 'en')).toBe('Average level 5.4');
    expect(foundLevelLine(t, 4.4, 4, 'en')).toBe('Average level 4.4');
    expect(foundLevelLine(t, 4.6, 4, 'en')).toBe('Average level 4.6 · 1 above the arena');
    expect(foundLevelLine(t, 5.9, 4, 'en')).toBe('Average level 5.9 · 2 above the arena');
    // below the arena: no gap (only cards above the arena's level are named, item 58 3.3)
    expect(foundLevelLine(t, 2.1, 4, 'en')).toBe('Average level 2.1');
  });
});

describe('the level step on VS and in About', () => {
  it('with the switch off (as it ships): no gap on a found player and no About line', async () => {
    const l = await load(false);
    m = foundAt(l, 6);
    expect(l.text(m.q('[data-testid="vs-foe-level"]')!)).toBe('Average level 6.0');
    m.unmount();
    m = l.mount({ routes: [{ id: 'settings' }] });
    expect(m.q('[data-testid="about-level-step"]')).toBeNull();
  });

  it("with the switch on: the found player's card names a lift, and About says why", async () => {
    const l = await load(true);
    m = foundAt(l, 6);
    expect(l.text(m.q('[data-testid="vs-foe-level"]')!)).toBe('Average level 6.0 · 2 above the arena');
    m.unmount();
    m = foundAt(l, 5);
    expect(l.text(m.q('[data-testid="vs-foe-level"]')!)).toBe('Average level 5.0 · 1 above the arena');
    m.unmount();
    m = foundAt(l, 4);
    expect(l.text(m.q('[data-testid="vs-foe-level"]')!)).toBe('Average level 4.0');
    m.unmount();
    m = foundAt(l, 3);
    expect(l.text(m.q('[data-testid="vs-foe-level"]')!)).toBe('Average level 3.0');
    m.unmount();
    // a labelled AI keeps item 61's line, which already names its gap both ways
    const save: SaveDoc = { ...l.fixtureSave(l.content, 'mid'), arenaIndex: 3 };
    const ai = { ...l.fixtureOpponent(l.content, 'commander'), level: 6 };
    m = l.mount({ save, routes: [{ id: 'home' }, { id: 'vs', request: { mode: 'ladder', format: 'short' }, opponent: ai }] });
    expect(l.text(m.q('[data-testid="vs-ai-level"]')!)).toBe('Tier II · Level 6 · 2 above the arena');
    expect(m.q('[data-testid="vs-foe-level"]')).toBeNull();
    m.unmount();
    m = l.mount({ routes: [{ id: 'settings' }] });
    expect(l.text(m.q('[data-testid="about-level-step"]')!)).toBe("Opponents' card levels can differ from your arena's to keep matches even.");
  });
});
