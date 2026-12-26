/**
 * Item 55, design-5's code: the level sheet no longer calls a level a "Puzzle" (those levels hold no puzzle); a level
 * whose ★★ goal constrains how it is played says so ("No Economy research").
 */
import { content } from '@/content';
import { afterEach, describe, expect, it } from 'vitest';
import { text } from '../../test/dom';
import { mount, type Mounted } from '../../test/harness';
import { constraintTagKey } from '../LevelSheet';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const levels = content.warPath.order.map((id) => content.warPath.levels[id]!).filter((l) => l !== undefined);

describe('the level sheet tag (design-5)', () => {
  it('tags every puzzle level with its real constraint and no other level', () => {
    const puzzles = levels.filter((l) => l.role === 'puzzle');
    expect(puzzles.length).toBeGreaterThan(0);
    for (const l of puzzles) expect(constraintTagKey(l), l.id).toBe('campaign.level.tag.noEconomy');
    for (const l of levels.filter((x) => x.role !== 'puzzle' && x.goal2.kind !== 'noEconomy')) expect(constraintTagKey(l), l.id).toBeNull();
    // The roles a player understands keep their own word.
    for (const l of levels.filter((x) => x.role === 'boss' || x.role === 'lieutenant' || x.role === 'relief')) expect(constraintTagKey(l)).toBeNull();
  });

  it('shows "No Economy research", not "Puzzle", on a puzzle level', () => {
    const id = levels.find((l) => l.role === 'puzzle' && l.region === 'bronze')!.id;
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'warPath' }] });
    m.click(`[data-testid="wp-node-${id}"]`);
    const sheet = m.q(`[data-testid="level-preview"][data-level="${id}"]`);
    expect(sheet).not.toBeNull();
    const head = text(sheet!.querySelector('.lv-head__role')!);
    expect(head).toContain('No Economy research');
    expect(head).not.toContain('Puzzle');
    expect(text(sheet!)).toContain('Win without Economy research');
  });
});
