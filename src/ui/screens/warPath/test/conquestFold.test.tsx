/**
 * Item 55 design-8 in the UI: with Conquest folded into the War Path, a Conqueror level's sheet shows the Conqueror
 * track and the stars carried from Conquest, the map shows carried stars on a node not beaten yet, Home and Mode
 * select have no Conquest entry, Profile counts Conqueror stars and Arena 3's gate names its bigger capsules.
 */
import { content } from '@/content';
import type { SaveDoc } from '@/contracts';
import { CONQUEST_FOLD_LIVE, carriedStars, conquerorTrack } from '@/content/conquestFold';
import { afterEach, describe, expect, it } from 'vitest';
import { midGameSave } from '../../fixtures/saves';
import { text } from '../../test/dom';
import { mount, type Mounted } from '../../test/harness';

let m: Mounted | null = null;

/** Taps a node until its sheet opens: the first tap may only end a map ceremony (a new region, a stamp). */
function openSheet(id: string): void {
  for (let i = 0; i < 3 && !m!.q(`[data-testid="level-preview"][data-level="${id}"]`); i++) m!.click(`[data-testid="wp-node-${id}"]`);
}
afterEach(() => {
  m?.unmount();
  m = null;
});

const PIP = 'wp.stone.l10';

/** The mid save with only Stone L1-L9 beaten: the Stone boss is the current node. */
function atStoneBoss(): SaveDoc {
  const s = midGameSave(content);
  const stars = Object.fromEntries(content.warPath.regions[0]!.levels.slice(0, 9).map((id) => [id, 2]));
  return { ...s, warPath: { ...s.warPath, stars, crowns: {}, legacy: false } };
}

describe('Conquest folded into the War Path (design-8)', () => {
  it('runs with the switch on', () => {
    expect(CONQUEST_FOLD_LIVE).toBe(true);
  });

  it('a Conqueror level not beaten yet shows the track and its carried stars; the map shows them outlined', () => {
    // Stone L1-L9 beaten, so the Stone boss (Pip: 3 Conquest stars) is the current node and on screen.
    const s = atStoneBoss();
    expect(carriedStars(s, content)[PIP]).toBe(3);
    const track = conquerorTrack(s, content);
    m = mount({ save: s, routes: [{ id: 'home' }, { id: 'warPath' }] });
    const node = m.q(`[data-testid="wp-node-${PIP}"]`);
    expect(node).toBeTruthy();
    const row = node!.querySelector('.wp-node__stars');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('class')?.includes('is-carried')).toBe(true);
    expect(row?.getAttribute('data-carried')).toBe('3');
    expect(row?.querySelectorAll('.wp-star.is-on')).toHaveLength(3);
    openSheet(PIP);
    const sheet = m.q(`[data-testid="level-preview"][data-level="${PIP}"]`);
    expect(sheet).toBeTruthy();
    expect(text(m.q('[data-testid="level-conqueror"]')!)).toContain(`${track.stars}/27 stars · next chest at ${track.next!.stars}`);
    expect(text(m.q('[data-testid="level-carried"]')!)).toContain('3 stars carried over. The first-clear reward still waits.');
    // Carried stars are no clear: the boss's own reward is still on offer.
    expect(m.q('[data-testid="level-reward"]')?.getAttribute('class')?.includes('is-done')).toBe(false);
  });

  it('a beaten Conqueror level keeps the track row but drops the carried note', () => {
    const s0 = atStoneBoss();
    const s = { ...s0, warPath: { ...s0.warPath, stars: { ...s0.warPath.stars, [PIP]: 1 } } };
    m = mount({ save: s, routes: [{ id: 'home' }, { id: 'warPath' }] });
    openSheet(PIP);
    expect(m.q('[data-testid="level-conqueror"]')).toBeTruthy();
    expect(m.q('[data-testid="level-carried"]')).toBeFalsy();
    // The node shows the larger count, in full gold now that it is beaten.
    const row = m.q(`[data-testid="wp-node-${PIP}"]`)!.querySelector('.wp-node__stars');
    expect(row?.getAttribute('class')?.includes('is-carried')).toBe(false);
    expect(row?.querySelectorAll('.wp-star.is-on')).toHaveLength(3);
  });

  it('a level that is no Conqueror level has neither row', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'warPath' }] });
    const id = 'wp.bronze.l08';
    openSheet(id);
    expect(m.q(`[data-testid="level-preview"][data-level="${id}"]`)).not.toBeNull();
    expect(m.q('[data-testid="level-conqueror"]')).toBeNull();
    expect(m.q('[data-testid="level-carried"]')).toBeNull();
  });

  it('a full track says every chest is claimed', () => {
    const s0 = atStoneBoss();
    const all = Object.fromEntries(content.generals.conquest.board.map((b) => [b.general, [true, true, true] as [boolean, boolean, boolean]]));
    const s = { ...s0, conquest: { stars: all, milestonesClaimed: content.generals.conquest.milestones.map((x) => x.stars) } };
    m = mount({ save: s, routes: [{ id: 'home' }, { id: 'warPath' }] });
    openSheet(PIP);
    expect(text(m.q('[data-testid="level-conqueror"]')!)).toContain('All 27 stars · every chest claimed');
  });

  it('Home has no Conquest entry; Profile counts Conqueror stars', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }] });
    expect(m.q('[data-testid="nav-conquest"]')).toBeNull();
    m.unmount();
    const s = midGameSave(content);
    m = mount({ save: s, routes: [{ id: 'home' }, { id: 'profile' }] });
    m.click('[data-testid="profile-more-toggle"]');
    const stat = m.q('[data-testid="stat-conqueror"]');
    expect(stat).not.toBeNull();
    expect(text(stat!)).toContain('Conqueror stars');
    expect(text(stat!)).toContain(`${conquerorTrack(s, content).stars}/27`);
    expect(text(m.container)).not.toContain('Conquest stars');
  });

  it('Arena 3’s gate names its bigger capsules, not Conquest', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'trophyRoad' }] });
    const all = text(m.container);
    expect(all).toContain('Bigger capsules: more cards and Amber');
    expect(all).not.toContain('Conquest opens');
  });
});
