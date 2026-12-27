/**
 * Item 61, P2 (findings 3 and 9): Home, the modes and the navigation, simpler. Ladder · vs AI is the Ladder against the
 * labelled AI with no search; the Modes panel only selects (no "All options", no side buttons); one unlock moment per
 * visit. The locked-tab progress ("2/4 wins") is covered in components/test/foundations.test.tsx.
 */
import { content } from '@/content';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { midGameSave } from '../fixtures/saves';
import { battleRequest, homeMode, homeModeFlags, ladderFormat, modeOpen } from '../model/homeMode';
import { UNLOCK_ORDER } from '../model/warPath';
import { text } from './dom';
import { flush, mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  vi.useRealTimers();
});

const calls = (name: string) => m!.log.calls.filter((c) => c.name === name);
const mid = () => midGameSave(content);
const withFlags = (f: Record<string, boolean>) => {
  const s = mid();
  return { ...s, flags: { ...s.flags, ...f } };
};

describe('Ladder · vs AI (item 61)', () => {
  it('is a mode of its own, saved in the existing flags, and builds a Ladder request with no `online`', () => {
    const s = withFlags(homeModeFlags('ladderAi'));
    expect(modeOpen(s, content, 'ladderAi')).toBe(true);
    expect(homeMode(s, content)).toBe('ladderAi');
    expect(battleRequest(s, content, 1)).toEqual({ mode: 'ladder', format: ladderFormat(s, content) });
    expect(s.flags['ui-homeMode.ladder']).toBe(false);
    // Ranked still searches.
    expect(battleRequest(mid(), content, 1)).toEqual({ mode: 'ladder', format: ladderFormat(mid(), content), online: true });
  });

  it('Battle starts it at once with no search, against the General the plate shows', () => {
    vi.useFakeTimers();
    m = mount({ save: withFlags(homeModeFlags('ladderAi')) });
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ladderAi');
    const shown = m.services.previewOpponent('short')!;
    expect(text(m.q('[data-testid="home-opponent"]')!)).toContain('Captain Kettle');
    expect(shown.generalId).toBe('kettle');
    expect(text(m.q('[data-testid="home-opponent-tier"]')!)).toContain('Tier');
    expect(m.q('[data-testid="home-format"]')).not.toBeNull();
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'short' });
    expect(m.router.current.value.id).toBe('vs');
    expect(m.q('[data-testid="ranked-search"]')).toBeNull();
  });
});

describe('the Modes panel only selects (finding 9)', () => {
  it('lists Ranked, then Ladder · vs AI, Quick Battle, Daily Challenge and Skirmish, with no All options and no side buttons', () => {
    m = mount({ state: 'mid' });
    m.click('[data-testid="home-modes"]');
    const rows = m.qa('[data-testid="modes-sheet"] .md-card').map((el) => el.getAttribute('data-testid'));
    expect(rows).toEqual(['mode-ladder', 'mode-ladderAi', 'mode-quick', 'mode-daily', 'mode-skirmish']);
    expect(m.q('[data-testid="modes-all"]')).toBeNull();
    expect(m.q('[data-testid="skirmish-open"]')).toBeNull();
    expect(m.q('[data-testid="modes-sheet"] .md-card__side')).toBeNull();
    // Nothing in the panel starts a match.
    expect(m.q('[data-testid="modes-sheet"] [data-primary]')).toBeNull();
  });

  it('a tap on Ladder · vs AI selects it and closes the panel; the switcher reads "Ladder · vs AI"', () => {
    vi.useFakeTimers();
    m = mount({ state: 'mid' });
    m.click('[data-testid="home-modes"]');
    m.click('[data-testid="mode-ladderAi"]');
    flush(() => vi.advanceTimersByTime(400));
    expect(calls('prepareMatch')).toHaveLength(0);
    expect(m.save.value.flags['ui-homeMode.ladderAi']).toBe(true);
    expect(m.q('[data-testid="modes-sheet"]')).toBeNull();
    expect(text(m.q('[data-testid="home-modes"]')!)).toContain('Ladder');
    expect(text(m.q('[data-testid="home-modes"]')!)).toContain('vs AI');
  });

  it('Skirmish: the first time its row opens the setup; once a setup was played it selects, and Change opens the setup', () => {
    vi.useFakeTimers();
    m = mount({ state: 'mid' });
    m.click('[data-testid="home-modes"]');
    m.click('[data-testid="mode-skirmish"]');
    flush(() => vi.advanceTimersByTime(400));
    expect(m.router.current.value.id).toBe('modeSelect');
    m.unmount();
    m = mount({ save: withFlags({ 'ui-skirmish.set': true, 'ui-skirmish.g.moss': true, 'ui-skirmish.f.short': true }) });
    m.click('[data-testid="home-modes"]');
    m.click('[data-testid="mode-skirmish"]');
    flush(() => vi.advanceTimersByTime(400));
    expect(m.router.current.value.id).toBe('home');
    expect(m.save.value.flags['ui-homeMode.skirmish']).toBe(true);
    m.click('[data-testid="home-skirmish-change"]');
    expect(m.router.current.value.id).toBe('modeSelect');
  });
});

describe('one new thing per Home visit (finding 3)', () => {
  it('the War Path card has its own moment right after the Ladder, before Capsules', () => {
    expect(UNLOCK_ORDER.indexOf('campaign')).toBe(UNLOCK_ORDER.indexOf('ladder') + 1);
    expect(UNLOCK_ORDER.indexOf('capsules')).toBeGreaterThan(UNLOCK_ORDER.indexOf('campaign'));
  });
});
