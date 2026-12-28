/**
 * Item 61 P3a (finding 15): VS cuts text lines only. Mode and length share one pill, the AI's tier and level share
 * one, "Plan Lv" reads "Average level", the timed wars' crumble banner is gone (Last Base Standing keeps its row), and
 * the AI's level shows on every AI VS; where an arena level applies (Ladder vs AI, Quick Battle) a level that differs
 * from the arena's says by how much (owner item 58 Q3).
 */
import { content } from '@/content';
import type { OpponentSpec, SaveDoc } from '@/contracts';
import type { MatchRequest } from '../../router';
import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import { fixtureOpponent, fixtureRequest } from '../fixtures/matches';
import { fixtureSave } from '../fixtures/saves';
import { aiLevelLine } from '../vs/VsScreen';
import { text } from './dom';
import { mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const t = (k: string, p?: Record<string, string | number>) => i18n.t(k, p);
const ARENA = 3;
const arenaLevel = content.arenas.list[ARENA]!.botLevel;

function vs(request: MatchRequest, opponent: OpponentSpec, save?: SaveDoc): Mounted {
  const s = save ?? { ...fixtureSave(content, 'mid'), arenaIndex: ARENA };
  return mount({ save: s, routes: [{ id: 'home' }, { id: 'vs', request, opponent }] });
}
const line = () => text(m!.q('[data-testid="vs-ai-level"]')!);
const pills = () => m!.qa('.vs__chips .ui-pill').map((e) => text(e));

describe('the AI level line (item 61; owner item 58 Q3)', () => {
  it('reads tier and level in one, a scripted General only its level, and names a gap to the arena', () => {
    expect(aiLevelLine(t, 'Tier III', 4, null)).toBe('Tier III · Level 4');
    expect(aiLevelLine(t, 'Tier III', 4, 4)).toBe('Tier III · Level 4');
    expect(aiLevelLine(t, null, 1, null)).toBe('Level 1');
    expect(aiLevelLine(t, 'Tier III', 5, 4)).toBe('Tier III · Level 5 · 1 above the arena');
    expect(aiLevelLine(t, 'Tier III', 6, 4)).toBe('Tier III · Level 6 · 2 above the arena');
    expect(aiLevelLine(t, 'Rookie', 3, 4)).toBe('Rookie · Level 3 · 1 below the arena');
    expect(aiLevelLine(t, null, 2, 4)).toBe('Level 2 · 2 below the arena');
  });

  it('Ladder vs AI: the gap shows when the level differs from the arena, and only then', () => {
    const o = fixtureOpponent(content, 'commander');
    m = vs({ mode: 'ladder', format: 'short' }, { ...o, level: arenaLevel + 1 });
    expect(line()).toBe(`Tier II · Level ${arenaLevel + 1} · 1 above the arena`);
    m.unmount();
    m = vs({ mode: 'ladder', format: 'short' }, { ...o, level: arenaLevel - 2 });
    expect(line()).toBe(`Tier II · Level ${arenaLevel - 2} · 2 below the arena`);
    m.unmount();
    m = vs({ mode: 'ladder', format: 'short' }, { ...o, level: arenaLevel });
    expect(line()).toBe(`Tier II · Level ${arenaLevel}`);
  });

  it('Quick Battle names a gap; a picked Skirmish, Conquest, the Daily and War Path never do', () => {
    const o = { ...fixtureOpponent(content, 'general'), level: arenaLevel + 1 };
    const options = { generalId: 'kettle', tier: 3, format: 'short' as const, standardLevels: false };
    m = vs({ mode: 'skirmish', options, speed: 1, quick: true }, o);
    expect(line()).toBe(`Tier III · Level ${arenaLevel + 1} · 1 above the arena`);
    expect(pills()[0]).toBe('Quick Battle · Medium War');
    m.unmount();
    m = vs({ mode: 'skirmish', options, speed: 1 }, o);
    expect(line()).toBe(`Tier III · Level ${arenaLevel + 1}`);
    m.unmount();
    m = vs(fixtureRequest('warden'), fixtureOpponent(content, 'warden'));
    expect(line()).toBe('Tier X · Level 8');
    m.unmount();
    m = vs(fixtureRequest('daily'), fixtureOpponent(content, 'daily'));
    expect(line()).toBe('Tier IV · Level 7');
    m.unmount();
    const level = content.warPath.order[0]!;
    m = vs({ mode: 'warPath', level, difficulty: 'normal' }, { ...o, level: arenaLevel + 2 });
    expect(line()).toBe(`Tier III · Level ${arenaLevel + 2}`);
  });

  it('shows on every AI VS but the training matches, which show no level on either side', () => {
    for (const which of ['general', 'commander', 'warmUp', 'warden', 'daily', 'echo'] as const) {
      m = vs(fixtureRequest(which), fixtureOpponent(content, which));
      expect(m.q('[data-testid="vs-ai-level"]'), which).not.toBeNull();
      m.unmount();
    }
    m = vs(fixtureRequest('grogg'), fixtureOpponent(content, 'grogg'));
    expect(m.q('[data-testid="vs-ai-level"]')).toBeNull();
    expect(m.q('[data-testid="vs-plan-level"]')).toBeNull();
    // the training match keeps its single format pill; no mode
    expect(pills()).toEqual([i18n.t('format.tutorial.name')]);
    m.unmount();
    m = vs({ mode: 'tutorial', match: 2 }, { ...fixtureOpponent(content, 'commander'), generalId: 'pip', tier: 0, level: 1 });
    expect(m.q('[data-testid="vs-ai-level"]')).toBeNull();
  });
});

describe('VS text lines (item 61, finding 15)', () => {
  it('mode and length in one pill; War Path names its level after the mode', () => {
    m = vs(fixtureRequest('general'), fixtureOpponent(content, 'general'));
    expect(pills()[0]).toBe('Ladder · Medium War');
    expect(m.qa('[data-testid="vs-format"]')).toHaveLength(1);
    m.unmount();
    const id = content.warPath.order[0]!;
    m = vs({ mode: 'warPath', level: id, difficulty: 'normal' }, fixtureOpponent(content, 'general'));
    expect(text(m.q('[data-testid="vs-level"]')!)).toMatch(/^War Path · Level \d+ · \S/);
    expect(m.q('[data-testid="vs-format"]')).toBeNull();
  });

  it('no crumble banner on a timed war; Last Base Standing keeps its row', () => {
    for (const format of ['short', 'standard', 'full'] as const) {
      m = vs({ mode: 'ladder', format }, { ...fixtureOpponent(content, 'general'), format });
      expect(content.formats[format]!.escalation, format).toBeDefined();
      expect(m.q('[data-testid="vs-rope"]'), format).toBeNull();
      expect(text(m.container), format).not.toContain('Push past the middle');
      m.unmount();
    }
    m = vs({ mode: 'ladder', format: 'last' }, { ...fixtureOpponent(content, 'general'), format: 'last' });
    expect(m.q('[data-testid="vs-last"]')).not.toBeNull();
  });

  it('"Average level" on your side and on the found player\'s; Ranked shows no AI tier or level', () => {
    m = vs(fixtureRequest('player'), fixtureOpponent(content, 'player'));
    expect(text(m.q('[data-testid="vs-plan-level"]')!)).toMatch(/^Average level \d+\.\d$/);
    expect(text(m.q('[data-testid="vs-foe-level"]')!)).toMatch(/^Average level \d+\.\d$/);
    expect(m.q('[data-testid="vs-ai-level"]')).toBeNull();
    expect(pills()[0]).toBe('Ranked · Short War');
    expect(text(m.container)).not.toContain('Lv ');
  });

  it('keeps the disclosures, Warm-up, Standard levels and the Daily modifier', () => {
    m = vs(fixtureRequest('warmUp'), fixtureOpponent(content, 'warmUp'));
    expect(m.q('[data-testid="vs-warmup"]')).not.toBeNull();
    m.unmount();
    m = vs(fixtureRequest('daily'), fixtureOpponent(content, 'daily'));
    expect(m.q('[data-testid="vs-standard"]')).not.toBeNull();
    expect(m.q('[data-testid="vs-mod-gold_rush"]')).not.toBeNull();
    m.unmount();
    m = vs(fixtureRequest('warden'), fixtureOpponent(content, 'warden'));
    expect(m.q('[data-testid="vs-disclosures"]')).not.toBeNull();
    expect(m.q('[data-testid="vs-line"]')).not.toBeNull();
  });
});
