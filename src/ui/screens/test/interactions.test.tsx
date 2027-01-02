/**
 * Behaviour of the screens: keyboard navigation (DESIGN C2/WP9 DoD), the War Plan builder (A3),
 * staged result rewards (A9 #7), the VS timer (A9 #4), Pause (A9 #6) and the service calls each
 * screen makes.
 */
import { unmergedContent } from '@/content/drops';
import { i18n } from '@/i18n';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fixtureOpponent, fixturePause, fixtureRequest, fixtureResult } from '../fixtures/matches';
import { midGameSave, newPlayerSave } from '../fixtures/saves';
import { searchDelayMs } from '../home/ranked';
import { VS_MS } from '../vs/VsScreen';
import { REWARD_STEP_MS } from '../model/result';
import { createRouter } from '../../router';
import { createPreviewServices } from '../fixtures/services';
import { signal } from '@preact/signals';
import { input, keydown, text, type FakeElement } from './dom';
import { flush, mount, type Mounted } from './harness';
import { act } from 'preact/test-utils';
import { primeWarPathSeen } from '../warPath/WarPathScreen';
import { nodeKind } from '../model/warPath';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

// Item 55 design-8 folds Conquest into the War Path (`CONQUEST_FOLD_LIVE`, on). The board's own tests switch it off
// for their case only; the getter reads the flag on every use.
const fold = vi.hoisted(() => ({ live: true }));
vi.mock('@/content/conquestFold', async (orig) => {
  const mod = await orig<typeof import('@/content/conquestFold')>();
  return {
    ...mod,
    get CONQUEST_FOLD_LIVE() {
      return fold.live;
    },
  };
});

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  vi.useRealTimers();
  fold.live = true;
});

const calls = (name: string) => m!.log.calls.filter((c) => c.name === name);
const i18nText = (key: string) => i18n.t(key);

describe('keyboard navigation', () => {
  it('focuses Play on Home and the title elsewhere', () => {
    m = mount({ content, state: 'mid' });
    expect(m.document.activeElement?.getAttribute('data-testid')).toBe('play');
    flush(() => m!.router.go({ id: 'collection' }));
    expect(m.document.activeElement?.localName).toBe('h1');
  });

  it('Escape goes back from a screen and does nothing on Home', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'collection' }] });
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.router.current.value.id).toBe('home');
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.router.current.value.id).toBe('home');
  });

  it('Escape on Pause resumes the battle', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
        { id: 'pause', info: fixturePause('late') },
      ],
    });
    expect(m.q('[data-testid="battle-slot"]')).not.toBeNull();
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.router.current.value.id).toBe('battle');
    expect(calls('resume')).toHaveLength(1);
  });

  it('arrow keys step the Army age stepper', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    const stepper = m.q('[data-testid="age-stepper"]')!;
    expect(stepper.getAttribute('data-age')).toBe('stone');
    flush(() => keydown(stepper, 'ArrowRight'));
    // A17.8: Bronze follows Stone
    expect(m.q('[data-testid="age-stepper"]')!.getAttribute('data-age')).toBe('bronze');
    flush(() => keydown(m!.q('[data-testid="age-stepper"]')!, 'ArrowLeft'));
    expect(m.q('[data-testid="age-stepper"]')!.getAttribute('data-age')).toBe('stone');
  });

  it('arrow keys move through a card grid', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'collection' }] });
    const first = m.q('[data-testid="card-bonker"]')!;
    flush(() => first.focus());
    flush(() => keydown(first, 'ArrowRight'));
    expect(m.document.activeElement).toBe(m.q('[data-testid="card-pebbler"]'));
    flush(() => keydown(m!.document.activeElement as FakeElement, 'Home'));
    expect(m.document.activeElement).toBe(first);
  });

  it('a modal traps Tab, closes on Escape without leaving the screen, and restores focus', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'capsules' }] });
    // Item 61: the stage's Odds button is the tab's one Odds entry.
    const info = m.q('[data-testid="odds-open-stage"]')!;
    flush(() => info.focus());
    m.click('[data-testid="odds-open-stage"]');
    const modal = m.q('[data-testid="odds-modal"]')!;
    expect(modal).not.toBeNull();
    const close = modal.querySelector('.ui-modal__close')!;
    expect(m.document.activeElement).toBe(close);
    // Only one focusable element: Tab and Shift+Tab stay on it.
    const e = keydown(close, 'Tab');
    expect(e.defaultPrevented).toBe(true);
    expect(m.document.activeElement).toBe(close);
    flush(() => keydown(close, 'Escape'));
    expect(m.q('[data-testid="odds-modal"]')).toBeNull();
    expect(m.router.current.value.id).toBe('capsules');
    expect(m.document.activeElement).toBe(info);
  });

  it('segmented controls work with the arrow keys', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    const on = m.q('[data-testid="set-preset"] [aria-checked="true"]')!;
    flush(() => keydown(on, 'ArrowRight'));
    expect(m.save.value.settings.graphics).toBe('high');
  });
});

/** A save on its very first launch: the training match next, nothing earned (ui-plan 2.6). */
function firstLaunch() {
  const n = newPlayerSave(content);
  return {
    ...n,
    currencies: { amber: 0, dust: 0 },
    matchesPlayed: 0,
    stats: { ...n.stats, wins: 0, losses: 0, matches: 0 },
    tutorial: { step: 0, hintsShown: {} },
    warPath: { ...n.warPath, stars: {}, crowns: {} },
    flags: {},
  };
}

/** Right after match 1 (one win; match 2 vs Pip is next). */
function afterMatch1() {
  const n = firstLaunch();
  return { ...n, matchesPlayed: 1, stats: { ...n.stats, wins: 1, matches: 1 }, tutorial: { step: 2, hintsShown: {} }, warPath: { ...n.warPath, stars: { 'wp.stone.l01': 1 } } };
}

describe('Home: the Battle hub (owner decision 2026-09-30, ui-plan 2.3)', () => {
  beforeEach(() => primeWarPathSeen(null));

  it('Battle is the one primary and starts a ranked Ladder match: search, found, VS, in one tap (U2, owner decision 2026-10-07)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true });
    expect(m.qa('[data-primary]')).toHaveLength(1);
    expect(text(m.q('[data-testid="play"]')!)).toBe('Battle');
    // Online ranked play: the opponent is not known yet, so the plate is the neutral silhouette, no AI.
    const plate = m.q('[data-testid="home-opponent"]')!;
    expect(plate.querySelector('[data-testid="ai-badge"]')).toBeNull();
    expect(text(plate)).toContain('A player');
    expect(m.q('[data-testid="ranked-online"]')).not.toBeNull();
    expect(m.q('[data-testid="home-trophies"]')).not.toBeNull();
    expect(m.q('[data-testid="home-campaign"]')).not.toBeNull();
    m.click('[data-testid="play"]');
    const req = calls('prepareMatch')[0]!.args[0] as { mode: string; format: string; online?: boolean };
    expect(req).toEqual({ mode: 'ladder', format: 'short', online: true });
    // The search: the radar, the time counting up, the trophy window; Battle is Cancel.
    expect(m.router.current.value.id).toBe('home');
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ranked-search');
    expect(text(m.q('[data-testid="play"]')!)).toBe('Cancel');
    expect(m.qa('[data-primary]')).toHaveLength(0);
    expect(m.q('[data-testid="ranked-window"]')).not.toBeNull();
    flush(() => vi.advanceTimersByTime(1600));
    expect(text(m.q('[data-testid="online-elapsed"]')!)).toBe('0:01');
    expect(m.q('[data-testid="home-modes"]')!.getAttribute('aria-disabled')).toBe('true');
    // After a natural few seconds (at most 12.5 s) the plate finds the player: their tag, the Player chip, no AI.
    flush(() => vi.advanceTimersByTime(11_000));
    const found = m.q('[data-testid="home-opponent"]')!;
    expect(found.getAttribute('data-state')).toBe('ranked-found');
    expect(text(m.q('[data-testid="ranked-name"]')!)).toBe('Kenji_77');
    expect(found.querySelector('[data-testid="player-chip"]')).not.toBeNull();
    expect(found.querySelector('[data-testid="ai-badge"]')).toBeNull();
    expect(text(m.q('[data-testid="ranked-trophies"]')!)).toContain('1,064');
    // Then VS with the same opponent.
    flush(() => vi.advanceTimersByTime(2000));
    expect(m.router.current.value.id).toBe('vs');
    const vs = m.router.current.value as { opponent: { side: { online?: { name: string } } } };
    expect(vs.opponent.side.online?.name).toBe('Kenji_77');
  });

  it('the ranked search cancels at once: Cancel, Esc and back (owner decision 2026-10-07)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true });
    m.click('[data-testid="play"]');
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ranked-search');
    // the same press landing twice (a tap held up by a long task) is never a Cancel (review M S7)
    m.click('[data-testid="play"]');
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ranked-search');
    flush(() => vi.advanceTimersByTime(700));
    m.click('[data-testid="play"]');
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ladder');
    expect(text(m.q('[data-testid="play"]')!)).toBe('Battle');
    // Nothing is found after a cancel.
    flush(() => vi.advanceTimersByTime(15_000));
    expect(m.router.current.value.id).toBe('home');
    expect(m.q('[data-testid="ranked-found"]')).toBeNull();
    // Esc cancels too.
    m.click('[data-testid="play"]');
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ladder');
    flush(() => vi.advanceTimersByTime(15_000));
    expect(m.router.current.value.id).toBe('home');
  });

  it('a tap on Battle while the found card shows skips the beat to VS', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true });
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(12_600));
    expect(m.q('[data-testid="ranked-found"]')).not.toBeNull();
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(m.router.current.value.id).toBe('vs');
    expect(calls('prepareMatch')).toHaveLength(1);
  });

  it('the search takes a natural 2-9 s, now and then a little longer', () => {
    const seq = (xs: number[]) => {
      let i = 0;
      return () => xs[i++ % xs.length]!;
    };
    expect(searchDelayMs(seq([0, 0]))).toBe(2000);
    expect(searchDelayMs(seq([0.71, 1]))).toBe(5500);
    expect(searchDelayMs(seq([0.8, 0.5]))).toBe(7250);
    expect(searchDelayMs(seq([0.99, 0.999]))).toBeLessThanOrEqual(12_500);
    for (let i = 0; i < 400; i++) {
      const ms = searchDelayMs();
      expect(ms).toBeGreaterThanOrEqual(2000);
      expect(ms).toBeLessThanOrEqual(12_500);
    }
  });

  it("the Result's Next battle after a ranked match goes back into the search", () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true, routes: [{ id: 'home' }, { id: 'result', info: fixtureResult(content, 'player') }] });
    m.click('[data-testid="result-skip"]');
    m.click('[data-testid="result-next"]');
    expect(m.router.current.value.id).toBe('home');
    expect(m.q('[data-testid="home-opponent"]')!.getAttribute('data-state')).toBe('ranked-search');
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'short', online: true });
  });

  it('the length picker sets the length Battle plays and remembers it (Short, Medium, Long, No clock)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true });
    // Item 61: one chip names the length; its popover lists the four lengths in words, each with its ages and minutes.
    expect(text(m.q('[data-testid="home-format"]')!)).toContain('Short War');
    expect(m.q('[data-testid="home-format-menu"]')).toBeNull();
    m.click('[data-testid="home-format"]');
    const opts = m.qa('[data-testid="home-format-menu"] [role="menuitemradio"]');
    expect(opts.map((el) => el.getAttribute('data-value'))).toEqual(['short', 'standard', 'full', 'last']);
    expect(opts.map((el) => text(el.querySelector('.hub-pop__name')!))).toEqual(['Short War', 'Medium War', 'Long War', 'Last Base Standing']);
    expect(text(opts[1]!)).toContain('5 ages · up to 12½ min');
    expect(opts[0]!.getAttribute('aria-checked')).toBe('true');
    act(() => opts[1]!.click());
    expect(m.save.value.flags['ui-ladderFormat.standard']).toBe(true);
    // A pick closes the popover; the chip names the new length and the line under it quotes the upper bound.
    expect(m.q('[data-testid="home-format-menu"]')).toBeNull();
    expect(text(m.q('[data-testid="home-format"]')!)).toContain('Medium War');
    expect(text(m.q('[data-testid="home-format-desc"]')!)).toContain('5 ages · up to 12½ min');
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'standard', online: true });
  });

  it('the deck switch on the plate picks the deck Battle plays, next to Battle (owner request 2026-10-07)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true });
    const decks = m.qa('[data-testid="home-decks"] [role="radio"]');
    expect(decks.map((el) => text(el))).toEqual(m.save.value.warPlans.map((p) => p.name));
    expect(decks[m.save.value.activePlan]!.getAttribute('aria-checked')).toBe('true');
    // Its one-time hint shows on Home too (no unlock moment or caption is due in this save).
    expect(m.q('[data-testid="home-decks"] [data-testid="deck-hint"]')).not.toBeNull();
    m.click('[data-testid="home-deck-1"]');
    expect(m.save.value.activePlan).toBe(1);
    expect(m.q('[data-testid="home-deck-1"]')!.getAttribute('aria-checked')).toBe('true');
    expect(m.q('[data-testid="deck-hint"]')).toBeNull();
    // Still one primary (U2): the switch is secondary.
    expect(m.qa('[data-primary]')).toHaveLength(1);
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'short', online: true });
    // The deck stays at the foot during the search, inert (no deck change mid-search).
    expect(m.q('[data-testid="home-decks"]')!.closest('[inert]')).not.toBeNull();
  });

  it('the deck hint waits while the No clock caption is due (one caption at a time, U8)', () => {
    const s = midGameSave(content);
    m = mount({ content, save: { ...s, flags: { ...s.flags, 'ui-ladderFormat.last': true } }, shell: true });
    expect(m.q('[data-testid="caption-last"]')).not.toBeNull();
    expect(m.q('[data-testid="deck-hint"]')).toBeNull();
  });

  it('no deck switch on Home before the onboarding is done', () => {
    m = mount({ content, save: afterMatch1() });
    expect(m.q('[data-testid="home-decks"]')).toBeNull();
  });

  it('Last Base Standing: no clock, the win chip, an info panel; Battle plays it (A2.10.1, ranked since 2026-10-03)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', shell: true });
    m.click('[data-testid="home-format"]');
    act(() => m!.q('[data-testid="home-format-last"]')!.click());
    expect(m.save.value.flags['ui-ladderFormat.last']).toBe(true);
    // One short line (no layout jump) with the win chip, as the timed lengths have; the rest is in the info panel.
    expect(text(m.q('[data-testid="home-format-desc"] span')!)).toBe('7 ages · no clock');
    expect(text(m.q('[data-testid="home-format-win"]')!)).toBe('+48');
    // The chip names it as its menu row does (item 61 review: one name for one choice); the rules open from that row.
    expect(text(m.q('[data-testid="home-format"]')!)).toContain('Last Base Standing');
    expect(text(m.q('[data-testid="home-format"]')!)).not.toContain('No clock');
    expect(m.q('[data-testid="home-last-info"]')).toBeNull();
    m.click('[data-testid="home-format"]');
    m.click('[data-testid="home-last-info"]');
    expect(m.q('[data-testid="home-format-menu"]')).toBeNull();
    expect(text(m.q('[data-testid="last-info"]')!)).toContain('Closing the game ends the war');
    expect(text(m.q('[data-testid="last-info"]')!)).toContain('Ranked: a win pays +48 trophies and 47 Amber');
    expect(text(m.q('[data-testid="last-info"]')!)).toContain('A loss costs 20 trophies from 400 trophies');
    expect(text(m.q('[data-testid="last-info"]')!)).not.toContain('No trophies');
    expect(text(m.q('[data-testid="last-info"]')!)).toContain('Every finished war claims a ready Sundial capsule');
    m.click('[data-testid="last-info"] .ui-modal__close');
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'last', online: true });
  });

  it('a locked length keeps its place and says which arena opens it (U12)', () => {
    // Every length is open from Arena 1 (owner decision 2026-10-03); the lock stays for an arena table
    // that gates one, here Long War and No clock from Arena 3 (the rule before 2026-10-03).
    const gated = { ...content, arenas: { ...content.arenas, list: content.arenas.list.map((a) => ({ ...a, ladderFormats: a.index < 3 ? a.ladderFormats.filter((f) => f === 'short' || f === 'standard') : a.ladderFormats })) } };
    const s = midGameSave(content);
    m = mount({ content: gated, save: { ...s, trophies: { ...s.trophies, current: 220, best: 220 }, arenaIndex: 1 }, shell: true });
    m.click('[data-testid="home-format"]');
    const long = m.q('[data-testid="home-format-full"]')!;
    expect(long.getAttribute('aria-disabled')).toBe('true');
    expect(text(long)).toContain('Unlocks in Arena 3');
    act(() => long.click());
    expect(m.save.value.flags['ui-ladderFormat.full']).toBeUndefined();
    expect(text(m.q('[data-testid="toast"]')!)).toContain('Arena 3');
  });

  it('first launch shows only the arena, Battle and the gear; Battle starts the training match vs an AI', () => {
    vi.useFakeTimers();
    m = mount({ content, save: firstLaunch(), shell: true });
    expect(m.q('[data-testid="tabbar"]')).toBeNull();
    expect(m.q('[data-testid="home-amber"]')).toBeNull();
    expect(m.q('[data-testid="home-modes"]')).toBeNull();
    expect(m.q('[data-testid="home-profile"]')).toBeNull();
    expect(m.q('[data-testid="home-campaign"]')).toBeNull();
    expect(m.q('[data-testid="home-trophies"]')).toBeNull();
    expect(m.q('[data-testid="nav-settings"]')).not.toBeNull();
    expect(text(m.q('[data-testid="wp-start"]')!)).toBe('Win your first battle');
    expect(text(m.q('[data-testid="home-opponent"]')!)).toContain('Old Grogg');
    expect(m.q('[data-testid="home-opponent"] [data-testid="ai-badge"]')).not.toBeNull();
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'tutorial', match: 1 });
  });

  it('while match 2 is next, Battle starts the onboarding match vs Pip', () => {
    vi.useFakeTimers();
    m = mount({ content, save: afterMatch1() });
    expect(text(m.q('[data-testid="home-opponent"]')!)).toContain('Pip');
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'tutorial', match: 2 });
  });

  it('the Campaign card opens the War Path map; Back returns Home', () => {
    m = mount({ content, state: 'mid', shell: true });
    // One name for it everywhere: the War Path (a solo campaign).
    expect(text(m.q('[data-testid="home-campaign"]')!)).toContain('War Path');
    // The AI label as a chip (owner request 2026-10-07); the full words stay in the card's label.
    expect(m.q('[data-testid="home-campaign"] .ui-ai')).not.toBeNull();
    expect(m.q('[data-testid="home-campaign"]')!.getAttribute('aria-label')).toContain('Solo campaign vs AI');
    m.click('[data-testid="home-campaign"]');
    expect(m.router.current.value.id).toBe('warPath');
    expect(m.q('[data-testid="tabbar"]')).toBeNull();
    m.click('[data-testid="back"]');
    expect(m.router.current.value.id).toBe('home');
  });

  it('Home has no capsule slots (item 61: the Capsules tab and its badge are the one home for capsules)', () => {
    m = mount({ content, state: 'mid', shell: true });
    expect(m.q('[data-testid="capsule-tray"]')).toBeNull();
    expect(m.q('[data-testid^="drum-"]')).toBeNull();
    expect(m.q('[data-testid="tab-capsules"] [data-badge="ready"]')).not.toBeNull();
  });

  it('Quick Battle: the difficulty chip lists five difficulties with their AI tier and General; Battle plays the pick', () => {
    vi.useFakeTimers();
    const s = midGameSave(content);
    m = mount({ content, save: { ...s, flags: { ...s.flags, 'ui-homeMode.quick': true } } });
    expect(text(m.q('[data-testid="home-difficulty"]')!)).toContain('Normal');
    expect(m.q('[data-testid="home-diff-prev"]')).toBeNull();
    m.click('[data-testid="home-difficulty"]');
    const rows = m.qa('[data-testid="home-difficulty-menu"] [role="menuitemradio"]');
    expect(rows.map((el) => text(el.querySelector('.hub-pop__name')!))).toEqual(['Easy', 'Normal', 'Hard', 'Expert', 'Legendary']);
    expect(text(rows[1]!)).toContain('Tier IV');
    act(() => rows[4]!.click());
    expect(m.save.value.flags['ui-difficulty.legendary']).toBe(true);
    expect(text(m.q('[data-testid="home-opponent-tier"]')!)).toContain('Tier X');
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toMatchObject({ mode: 'skirmish', options: { tier: 10, format: 'short', standardLevels: false } });
  });

  it('Daily: the difficulty chip picks Recruit, Veteran or Warlord; Battle plays it', () => {
    vi.useFakeTimers();
    const s = midGameSave(content);
    m = mount({ content, save: { ...s, flags: { ...s.flags, 'ui-homeMode.daily': true, 'ui-dailyDiff.recruit': true } } });
    expect(text(m.q('[data-testid="home-daily-difficulty"]')!)).toContain('Recruit');
    m.click('[data-testid="home-daily-difficulty"]');
    m.click('[data-testid="home-daily-difficulty-warlord"]');
    expect(m.save.value.flags['ui-dailyDiff.warlord']).toBe(true);
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'daily', difficulty: 'warlord' });
  });

  it('the chip popover closes on Escape with nothing changed and gives focus back to the chip', () => {
    m = mount({ content, state: 'mid' });
    m.click('[data-testid="home-format"]');
    const row = m.q('[data-testid="home-format-full"]')!;
    flush(() => keydown(row, 'ArrowDown'));
    flush(() => keydown(row, 'Escape'));
    expect(m.q('[data-testid="home-format-menu"]')).toBeNull();
    expect(m.save.value.flags['ui-ladderFormat.full']).toBeUndefined();
    expect(m.router.current.value.id).toBe('home');
    expect(m.document.activeElement).toBe(m.q('[data-testid="home-format"]'));
  });

  it('the mode switcher selects a mode (never starts one); Battle then plays it (spec 1.3)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid' });
    // The Ladder is online ranked play (owner decision 2026-10-07): "Ranked · Online", never "vs AI".
    expect(text(m.q('[data-testid="home-modes"]')!)).toContain('Ranked');
    expect(text(m.q('[data-testid="home-modes"]')!)).toContain('Online');
    expect(text(m.q('[data-testid="home-modes"]')!)).not.toContain('vs AI');
    m.click('[data-testid="home-modes"]');
    expect(m.q('[data-testid="modes-sheet"]')).not.toBeNull();
    // Ranked is a card (the default, selected) under "vs players"; no locked Friend Duel card (item 55, ui-12).
    expect(m.q('[data-testid="mode-ladder"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(text(m.q('[data-testid="mode-ladder"]')!)).toContain('Ranked');
    expect(m.q('[data-testid="mode-ladder"]')!.closest('.md-list')!.getAttribute('aria-label')).toBe('vs players');
    expect(m.q('[data-testid="mode-quick"]')!.closest('.md-list')!.getAttribute('aria-label')).toBe('vs AI');
    expect(m.q('[data-testid="mode-friend"]')).toBeNull();
    m.click('[data-testid="mode-quick"]');
    flush(() => vi.advanceTimersByTime(400));
    expect(calls('prepareMatch')).toHaveLength(0);
    expect(m.save.value.flags['ui-homeMode.quick']).toBe(true);
    expect(m.q('[data-testid="modes-sheet"]')).toBeNull();
    expect(text(m.q('[data-testid="home-modes"]')!)).toContain('Quick');
    // The plate shows exactly what Battle does: the Quick General, labelled AI, and a difficulty.
    expect(m.q('[data-testid="home-opponent"] [data-testid="ai-badge"]')).not.toBeNull();
    expect(m.q('[data-testid="home-difficulty"]')).not.toBeNull();
    m.click('[data-testid="play"]');
    flush(() => vi.advanceTimersByTime(300));
    const req = calls('prepareMatch')[0]!.args[0] as { mode: string; options: { format: string } };
    expect(req.mode).toBe('skirmish');
    expect(req.options.format).toBe('short');
    expect(m.router.current.value.id).toBe('vs');
  });

  it('the No clock caption waits behind a currency caption already on screen (one at a time, U8)', () => {
    vi.useFakeTimers();
    const s = midGameSave(content);
    const fresh = { ...s, flags: { ...s.flags, 'ui-seen.amber': false, 'ui-seen.dust': true, 'ui-seen.lastBase': false, 'ui-ladderFormat.last': true } };
    m = mount({ content, save: fresh, shell: true });
    expect(m.q('[data-testid="caption-amber"]')).not.toBeNull();
    expect(m.q('[data-testid="caption-last"]')).toBeNull();
    flush(() => vi.advanceTimersByTime(4100));
    expect(m.q('[data-testid="caption-amber"]')).toBeNull();
    expect(text(m.q('[data-testid="caption-last"]')!)).toBe('No clock: the war ends when a base falls, by about 25½ min.');
  });

  it('Home has one mode button; the panel it opens leads with vs players (queue item 50)', () => {
    m = mount({ content, state: 'mid' });
    // One button chooses the mode: no separate Friend Duel chip beside it (owner request 2026-11-01).
    expect(m.q('[data-testid="home-friend-soon"]')).toBeNull();
    expect(m.qa('.wp-playRow .ui-btn').map((b) => b.getAttribute('data-testid'))).toEqual(['home-modes', 'play']);
    expect(text(m.q('[data-testid="home-modes"]')!)).toContain('Ranked');
    m.click('[data-testid="home-modes"]');
    // vs players leads the panel; nothing was selected or started.
    const groups = m.qa('[data-testid="modes-sheet"] .md-group').map(text);
    expect(groups[0]).toBe('vs players');
    expect(m.save.value.flags['ui-homeMode.friend']).toBeUndefined();
    expect(calls('prepareMatch')).toHaveLength(0);
  });

  it('no locked Friend Duel card until online play works (item 55, ui-12); no helper lines under mode names', () => {
    m = mount({ content, state: 'mid' });
    m.click('[data-testid="home-modes"]');
    expect(m.q('[data-testid="mode-friend"]')).toBeNull();
    expect(text(m.q('[data-testid="modes-sheet"]')!)).not.toContain('Coming with online play');
    expect(text(m.q('[data-testid="modes-sheet"]')!)).not.toContain('Friend Duel');
    // Owner request 2026-10-07: no helper line and no description under each mode name.
    expect(m.q('.md-hint')).toBeNull();
    expect(text(m.q('[data-testid="mode-ladder"]')!)).not.toContain('Climb the arenas');
    // Nothing in the panel is locked as a promise: every card can be tapped.
    expect(m.qa('[data-testid="modes-sheet"] [aria-disabled="true"]')).toHaveLength(0);
  });

  it('tabs: locked tabs say when they open, open ones switch, at most 2 ready badges (2.2, 2.6)', () => {
    m = mount({ content, state: 'new', shell: true });
    expect(m.q('[data-testid="tab-progress"]')!.getAttribute('aria-disabled')).toBe('true');
    m.click('[data-testid="tab-progress"]');
    expect(m.router.current.value.id).toBe('home');
    m.click('[data-testid="tab-capsules"]');
    expect(m.router.current.value.id).toBe('capsules');
    expect(m.router.tab.value).toBe('capsules');
    flush(() => keydown(m!.document.body, 'Escape'));
    expect(m.router.current.value.id).toBe('home');
    m.unmount();
    m = mount({ content, state: 'maxed', shell: true });
    expect(m.qa('[data-badge="ready"]').length).toBeLessThanOrEqual(2);
  });

  it('a feature that just opened plays its unlock pointer once (MR-40)', () => {
    m = mount({ content, save: afterMatch1(), shell: true });
    expect(m.q('[data-testid="unlock-army"]')).not.toBeNull();
    expect(m.save.value.flags['ui-unlock.army']).toBe(true);
    expect(text(m.q('[data-testid="unlock-army"]')!).split(/\s+/).length).toBeLessThanOrEqual(9);
  });

  it('when the onboarding ends, the Ladder opens alone, after the first upgrade; the War Path card comes with its own moment next visit (U8, U13; item 61)', () => {
    const n = afterMatch1();
    const ended = { ...n, matchesPlayed: 2, stats: { ...n.stats, wins: 2, matches: 2 }, tutorial: { step: 4, hintsShown: {} }, flags: { 'ui-unlock.army': true } };
    // The forced first upgrade is still to come (the app shows it over Home): no unlock moment is used up.
    if (ended.collection['bonker']?.level === 1) {
      m = mount({ content, save: ended, shell: true });
      expect(m.q('.wp-unlock')).toBeNull();
      expect(m.save.value.flags['ui-unlock.ladder']).toBeUndefined();
      m.unmount();
    }
    const done = { ...ended, flags: { ...ended.flags, 'tutorial.firstUpgrade': true } };
    m = mount({ content, save: done, shell: true });
    const moment = m.q('[data-testid="unlock-ladder"]');
    expect(moment).not.toBeNull();
    expect(text(moment!)).not.toContain('War Path');
    expect(m.save.value.flags['ui-unlock.ladder']).toBe(true);
    expect(m.save.value.flags['ui-unlock.campaign']).toBeUndefined();
    // One new thing per visit: the War Path card is not drawn yet.
    expect(m.q('[data-testid="home-campaign"]')).toBeNull();
    m.unmount();
    // The next visit: the War Path card arrives with its own ring (before Capsules, which opens with the same wins).
    m = mount({ content, save: { ...done, flags: { ...done.flags, 'ui-unlock.ladder': true } }, shell: true });
    expect(m.q('[data-testid="home-campaign"]')).not.toBeNull();
    expect(m.save.value.flags['ui-unlock.campaign']).toBe(true);
    expect(m.save.value.flags['ui-unlock.capsules']).toBeUndefined();
    expect(m.q('[data-testid="unlock-campaign"]')).not.toBeNull();
    expect(text(m.q('[data-testid="unlock-campaign"]')!)).toContain('War Path: solo battles, earn cards');
  });

  it('Amber and Dust info panels say what they are for, with no slogan (A15.3, owner request 2026-10-07)', () => {
    m = mount({ content, state: 'mid' });
    m.click('[data-testid="home-amber"]');
    const info = text(m.q('[data-testid="currency-info-amber"]')!);
    expect(info).toContain('Spend it on card upgrades.');
    expect(info).not.toMatch(/bought|money|earned by playing/i);
  });
});

describe('the War Path map (S2c, ui-plan 4.1, 6.4)', () => {
  beforeEach(() => primeWarPathSeen(null));
  const wp = () => [{ id: 'home' as const }, { id: 'warPath' as const }];

  it('Play is the one primary and starts the next level through VS, in one tap (U2)', () => {
    vi.useFakeTimers();
    m = mount({ content, state: 'mid', routes: wp() });
    expect(m.qa('[data-primary]')).toHaveLength(1);
    expect(text(m.q('[data-testid="wp-play"]')!)).toBe('Play level 7');
    expect(text(m.q('.wp-top__long')!)).toBe('Bronze Age · Level 7 of 10');
    m.click('[data-testid="wp-play"]');
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'warPath', level: 'wp.bronze.l07', difficulty: 'normal' });
    expect(m.router.current.value.id).toBe('vs');
  });

  it('nodes come in kinds: battle, elite, treasure, story and boss', () => {
    m = mount({ content, state: 'new', routes: wp() });
    const kind = (id: string) => m!.q(`[data-testid="wp-node-${id}"]`)!.getAttribute('data-kind');
    expect(kind('wp.stone.l03')).toBe('treasure');
    expect(kind('wp.stone.l04')).toBe('story');
    expect(kind('wp.stone.l05')).toBe('elite');
    // Nodes far off screen are not drawn; the model names their kinds.
    expect(nodeKind(content.warPath.levels['wp.stone.l10']!)).toBe('boss');
    expect(nodeKind(content.warPath.levels['wp.bronze.l02']!)).toBe('battle');
  });

  it('a node opens the Level preview; a locked node says what to beat and has no primary', () => {
    m = mount({ content, state: 'mid', routes: wp() });
    m.click('[data-testid="wp-node-wp.bronze.l09"]');
    expect(m.q('[data-testid="level-sheet"]')).not.toBeNull();
    expect(text(m.q('[data-testid="level-locked"]')!)).toContain('Beat level 8 first');
    expect(m.q('[data-testid="level-play"]')).toBeNull();
    m.unmount();
    m = mount({ content, state: 'mid', routes: wp() });
    m.click('[data-testid="level-plate"]');
    expect(text(m.q('[data-testid="level-play"]')!)).toBe('Play level 7');
    expect(text(m.q('[data-testid="level-preview"]')!)).toContain('AI');
  });

  it('a boss node discloses its base, and a beaten level offers Replay and the difficulty', () => {
    m = mount({ content, state: 'mid', routes: wp() });
    m.click('[data-testid="wp-node-wp.bronze.l10"]');
    expect(text(m.q('[data-testid="level-boss"]')!)).toContain('+50% HP');
    m.unmount();
    m = mount({ content, state: 'mid', routes: wp() });
    m.click('[data-testid="wp-node-wp.bronze.l03"]');
    expect(text(m.q('[data-testid="level-play"]')!)).toBe('Replay level 3');
    const hard = m.qa('[data-testid="level-difficulty"] [role="radio"]').find((el) => text(el) === 'Hard')!;
    act(() => hard.click());
    expect(calls('setWarPathDifficulty')[0]!.args).toEqual(['hard']);
    expect(m.save.value.warPath.difficulty).toBe('hard');
  });

  it('the level-complete ceremony plays once after a clear and Play finishes it at once (MR-41)', () => {
    vi.useFakeTimers();
    const mid = midGameSave(content);
    const before = { ...mid.warPath.stars };
    delete before['wp.bronze.l06'];
    primeWarPathSeen(before);
    m = mount({ content, save: mid, routes: wp() });
    expect(m.q('.wp-home.is-ceremony')).not.toBeNull();
    // The next node waits locked until it drops in.
    expect(m.q('[data-testid="wp-node-wp.bronze.l07"]')!.getAttribute('data-state')).toBe('locked');
    m.click('[data-testid="wp-play"]');
    expect(m.q('.wp-home.is-ceremony')).toBeNull();
    flush(() => vi.advanceTimersByTime(300));
    expect(calls('prepareMatch')[0]!.args[0]).toMatchObject({ mode: 'warPath', level: 'wp.bronze.l07' });
    m.unmount();
    m = mount({ content, save: mid, routes: wp() });
    expect(m.q('.wp-home.is-ceremony')).toBeNull();
  });
});

describe('Capsules and Progress tabs (ui-plan 2.2, 4.1b, 4.6)', () => {
  it('opens the best capsule and opens all', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'capsules' }] });
    m.click('[data-testid="open-one"]');
    expect(calls('openCapsule')[0]!.args).toEqual(['cap-mid-5']);
    m.click('[data-testid="open-all"]');
    expect(calls('openAllCapsules')).toHaveLength(1);
  });

  it('claims a finished quest and rerolls another', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'progress' }] });
    m.click('[data-testid="quest-claim-0"]');
    expect(m.save.value.quests.daily[0]!.claimed).toBe(true);
    // Item 61: Swap takes two taps (the first arms it and says what it costs, rule 14).
    m.click('[data-testid="quest-reroll-1"]');
    expect(m.save.value.quests.rerollUsed).toBe(false);
    expect(text(m.q('[data-testid="quest-reroll-1"]')!)).toBe('Swap?1 left today');
    m.click('[data-testid="quest-reroll-1"]');
    expect(m.save.value.quests.rerollUsed).toBe(true);
    expect(m.q('[data-testid="quest-reroll-1"]')).toBeNull();
  });

  it('the Trophy Road bar shows the next reward (A9 #2)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'progress' }] });
    // Mid-game best is 1,080: the next node is 1,100, which pays 100 Dust (A6.3 road table) and the
    // War Path fallback power Boarding Nets (A2.9.8).
    expect(content.trophyRoad.nodes.find((n) => n.trophies === 1100)!.rewards).toEqual([
      { kind: 'dust', amount: 100 },
      { kind: 'power', card: 'boarding_nets' },
    ]);
    expect(text(m.q('[data-testid="home-road"]')!)).toContain('Next reward at 1,100');
    expect(text(m.q('[data-testid="home-road-next"]')!)).toBe('100Boarding Nets');
    // Compact, the power shows as its medal (the name is its tooltip and hidden by CSS; 2026-10-07).
    expect(m.q('[data-testid="home-road-next"] .road-rw--power')!.getAttribute('title')).toBe('Boarding Nets');
  });

  it('the Sundial card says in one sentence how many battles bring a capsule (item 61; A6.3, A15.3)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'capsules' }] });
    expect(text(m.q('[data-testid="sundial-status"]')!)).toBe('Your next 5 battles each bring a capsule, win or lose.');
    expect(m.q('[data-testid="sundial-next"]')).toBeNull();
    // Owner request 2026-10-07: no rule line under the count (the info panel has it).
    expect(text(m.q('[data-testid="sundial"]')!)).not.toContain('Finish any battle');
  });

  it('an empty Sundial says when the next capsule comes, as a clock time, never a countdown', () => {
    const mid = midGameSave(content);
    m = mount({ content, save: { ...mid, capsules: { ...mid.capsules, charges: 0, freeCapsulesLeft: 0 } }, routes: [{ id: 'capsules' }] });
    const line = text(m.q('[data-testid="sundial-status"]')!);
    expect(line).toMatch(/^Next Sundial capsule (\S+ )?at \d{1,2}[:.]\d{2}/);
    expect(line).not.toMatch(/\d+\s*[hms]\b|:\d{2}:\d{2}/);
  });

  it('Home has no Sundial mark and no time; the Capsules tab in the menu carries the ready count (A15.13, queue item 49)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }], shell: true });
    // The owner (2026-11-01): the top-right Sundial button did what the Capsules tab below does.
    expect(m.q('[data-testid="home-sundial"]')).toBeNull();
    const home = text(m.container);
    expect(home).not.toContain('Sundial');
    expect(home).not.toMatch(/\/34\b/);
    expect(home).not.toContain('Next one');
    expect(home).not.toMatch(/\b\d{1,2}:\d{2}\b/);
    const s = m.save.value;
    const badge = m.q('[data-testid="tab-capsules"] [data-badge="ready"]')!;
    expect(text(badge)).toBe(String(s.capsules.pending.length + s.capsules.wardrobe.length));
    m.click('[data-testid="tab-capsules"]');
    expect(m.q('[data-testid="sundial"]')).not.toBeNull();
  });

  it('the one-time Sundial notice shows in the Capsules tab for a save that has it, and closes', () => {
    const mid = midGameSave(content);
    m = mount({ content, save: { ...mid, flags: { ...mid.flags, 'notice.sundial': true } }, routes: [{ id: 'capsules' }] });
    expect(text(m.q('[data-testid="sundial-notice"]')!)).toContain('one every 5 hours, up to 34');
    m.unmount();
    m = mount({ content, state: 'mid', routes: [{ id: 'capsules' }] });
    expect(m.q('[data-testid="sundial-notice"]')).toBeNull();
  });

  it('shows the Supply line only while an allowance is banked (A15.4)', () => {
    const n = newPlayerSave(content);
    m = mount({ content, save: { ...n, pity: { ...n.pity, opened: 3 }, matchesPlayed: 4, capsules: { ...n.capsules, dailyBank: 2 } }, routes: [{ id: 'capsules' }] });
    expect(text(m.q('[data-testid="supply"]')!)).toContain('Supply allowance left: 2 · 2 more matches');
    m.unmount();
    m = mount({ content, save: { ...n, pity: { ...n.pity, opened: 3 }, capsules: { ...n.capsules, dailyBank: 0 } }, routes: [{ id: 'capsules' }] });
    expect(m.q('[data-testid="supply"]')).toBeNull();
  });

  it('shows the War Chest bar where the weekly quest was, and only 3 active quests (A15.5, A15.13)', () => {
    const mid = midGameSave(content);
    const extra = [...mid.quests.daily, ...mid.quests.daily].map((q) => ({ ...q, claimed: false }));
    m = mount({ content, save: { ...mid, quests: { ...mid.quests, daily: extra, weekly: { ...mid.quests.weekly, progress: 13 } } }, routes: [{ id: 'progress' }] });
    expect(text(m.q('[data-testid="war-chest"]')!)).toContain(`War Chest 13/${content.quests.weekly.target}`);
    expect(m.qa('[data-testid^="quest-"][data-testid$="0"], [data-testid="quest-1"], [data-testid="quest-2"]').length).toBeGreaterThan(0);
    expect(m.q('[data-testid="quest-3"]')).toBeNull();
    // The queue rule (A15.3) stays one tap away (owner 2026-10-07: no caption lines); item 61 made the
    // panel's title that tap instead of a separate "i".
    expect(text(m.q('[data-testid="home-quests"]')!)).not.toContain('Up to 21');
    m.click('[data-testid="quest-info"]');
    expect(text(m.q('[data-testid="toast"]')!)).toBe('New quests arrive each day. Up to 21 can wait. When full, it stops filling.');
  });

  it('the capsule info panel states each bank cap (A15.3)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'capsules' }] });
    m.click('[data-testid="odds-open-stage"]');
    const info = text(m.q('[data-testid="capsule-info"]')!);
    expect(info).toContain('When full, it stops filling.');
    // Owner request 2026-10-07: no reassurance slogans; the caps and odds say what is true.
    expect(text(m.q('[data-testid="odds-modal"]')!)).not.toContain('Nothing you have earned is ever taken away.');
  });
});

describe('Skirmish setup (item 61: the "Choose a battle" screen is only the Skirmish setup now)', () => {
  it('has no mode cards, no speed row and no Conquest; Back and one Play', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'modeSelect' }] });
    expect(m.q('[data-testid="skirmish-setup"]')).not.toBeNull();
    for (const id of ['mode-ladder', 'mode-quick', 'mode-daily', 'mode-conquest', 'ladder-start', 'quick-start', 'daily-start', 'skirmish-open']) expect(m.q(`[data-testid="${id}"]`), id).toBeNull();
    expect(text(m.q('[data-testid="skirmish-setup"]')!)).not.toContain('Speed');
    expect(m.qa('[data-primary]')).toHaveLength(1);
    expect(m.q('[data-testid="back"]')).not.toBeNull();
  });

  it('sets up a Skirmish with Echo, difficulty, format and standard levels; it plays at the default speed and selects Skirmish on Home', () => {
    const s = midGameSave(content);
    m = mount({ content, save: { ...s, settings: { ...s.settings, defaultSpeed: 1.5 } }, routes: [{ id: 'home' }, { id: 'modeSelect' }] });
    m.click('[data-testid="skirmish-general-echo"]');
    const expert = m.qa('[data-testid="skirmish-difficulty"] [role="radio"]').find((el) => text(el).startsWith('Expert'))!;
    flush(() => expert.click());
    m.click('[data-testid="skirmish-standard"]');
    m.click('[data-testid="skirmish-start"]');
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({
      mode: 'skirmish',
      options: { generalId: 'echo', tier: 8, format: 'short', standardLevels: true },
      speed: 1.5,
    });
    // The pick is remembered for the next visit (Quick Battle and Skirmish share it), and Home's switcher shows Skirmish.
    expect(m.save.value.flags['ui-difficulty.expert']).toBe(true);
    expect(m.save.value.flags['ui-homeMode.skirmish']).toBe(true);
    expect(m.save.value.flags['ui-skirmish.g.echo']).toBe(true);
  });

  it('opens on the last setup that was played', () => {
    const s = midGameSave(content);
    m = mount({ content, save: { ...s, flags: { ...s.flags, 'ui-skirmish.set': true, 'ui-skirmish.g.boomsworth': true, 'ui-skirmish.f.full': true, 'ui-skirmish.std': true } }, routes: [{ id: 'home' }, { id: 'modeSelect' }] });
    expect(m.q('[data-testid="skirmish-general-boomsworth"]')!.getAttribute('aria-checked')).toBe('true');
    expect(text(m.q('[data-testid="skirmish-format"] [aria-checked="true"]')!)).toBe('Long War');
    m.click('[data-testid="skirmish-start"]');
    expect(calls('prepareMatch')[0]!.args[0]).toMatchObject({ options: { generalId: 'boomsworth', format: 'full', standardLevels: true } });
  });

  it('notes the ages that still wait for their Anti-armor card (A3)', () => {
    const n = { ...newPlayerSave(content), matchesPlayed: 3 };
    m = mount({ content, save: n, routes: [{ id: 'home' }, { id: 'modeSelect' }] });
    expect(m.q('[data-testid^="skirmish-note-"]')).toBeNull();
    const full = m.qa('[data-testid="skirmish-format"] [role="radio"]').find((el) => text(el) === 'Long War')!;
    flush(() => full.click());
    expect(m.qa('[data-testid^="skirmish-note-"]').map((el) => el.getAttribute('data-testid'))).toEqual([
      'skirmish-note-industrial',
      'skirmish-note-modern',
      'skirmish-note-future',
    ]);
  });

  it('refuses to start with a War Plan below the minimum to play and opens the builder (A3)', () => {
    const save = midGameSave(content);
    const plan = save.warPlans[0]!;
    save.warPlans[0] = { ...plan, loadouts: { ...plan.loadouts, medieval: { ...plan.loadouts.medieval, turrets: [null, null] } } };
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'modeSelect' }] });
    m.click('[data-testid="skirmish-start"]');
    expect(calls('prepareMatch')).toHaveLength(0);
    expect(m.router.current.value.id).toBe('modeSelect');
    const dialog = m.q('[data-testid="plan-blocked"]')!;
    expect(text(dialog)).toContain("Your War Plan can't play Short War yet:");
    expect(text(dialog)).toContain('Medieval Age needs a turret.');
    m.click('[data-testid="plan-blocked-fix"]');
    expect(m.router.current.value).toEqual({ id: 'warPlan', age: 'medieval' });
  });

  it('warnings never block a match (A3)', () => {
    const save = midGameSave(content);
    const plan = save.warPlans[0]!;
    const medieval = { ...plan.loadouts.medieval, units: [plan.loadouts.medieval.units[0]!, plan.loadouts.medieval.units[1]!, plan.loadouts.medieval.units[2]!, null, null] };
    save.warPlans[0] = { ...plan, loadouts: { ...plan.loadouts, medieval } };
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'modeSelect' }] });
    m.click('[data-testid="skirmish-start"]');
    expect(m.q('[data-testid="plan-blocked"]')).toBeNull();
    expect(m.router.current.value.id).toBe('vs');
  });
});

describe('VS (2 s, skippable)', () => {
  beforeEach(() => vi.useFakeTimers());

  it('begins the battle after 2 s', () => {
    m = mount({ content, routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') }],
    });
    flush(() => vi.advanceTimersByTime(VS_MS - 10));
    expect(calls('beginBattle')).toHaveLength(0);
    flush(() => vi.advanceTimersByTime(20));
    expect(calls('beginBattle')).toHaveLength(1);
  });

  it('a tap skips, and only one battle starts', () => {
    m = mount({ content, routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') }],
    });
    m.click('[data-screen="vs"]');
    flush(() => vi.advanceTimersByTime(VS_MS * 2));
    expect(calls('beginBattle')).toHaveLength(1);
  });

  it("the preview's `hold` keeps the VS up (the screens page's &hold=1, darkMode.spec)", () => {
    const vs = { id: 'vs' as const, request: fixtureRequest('player'), opponent: fixtureOpponent(content, 'player') };
    for (const hold of [true, false]) {
      const router = createRouter({ id: 'home' });
      router.go(vs);
      createPreviewServices({ save: signal(midGameSave(content)), content, router, hold }).beginBattle(vs.request, vs.opponent);
      expect(router.current.value.id).toBe(hold ? 'vs' : 'result');
    }
  });
});

describe('VS personality', () => {
  it("shows a procedural commander's personality", () => {
    m = mount({ content, routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('commander'), opponent: fixtureOpponent(content, 'commander') }],
    });
    const foe = text(m.q('[data-testid="vs-foe"]')!);
    expect(foe).toContain(i18nText(content.generals.list.kettle.personalityKey));
    // The quote line belongs to the named General, not to a commander.
    expect(m.q('[data-testid="vs-line"]')).toBeNull();
  });
});

describe('Result (rewards staged, each skippable)', () => {
  beforeEach(() => vi.useFakeTimers());
  const route = () => [{ id: 'home' as const }, { id: 'result' as const, info: fixtureResult(content, 'win') }];

  it('reveals rewards one at a time', () => {
    m = mount({ content, routes: route() });
    const count = () => m!.qa('.result-reward').length;
    expect(count()).toBe(0);
    flush(() => vi.advanceTimersByTime(REWARD_STEP_MS + 260));
    expect(count()).toBe(1);
    flush(() => vi.advanceTimersByTime(REWARD_STEP_MS + 10));
    expect(count()).toBe(2);
  });

  it('a tap reveals the next reward; Skip reveals all', () => {
    m = mount({ content, routes: route() });
    m.click('[data-testid="result-rewards"]');
    expect(m.qa('.result-reward').length).toBe(1);
    m.click('[data-testid="result-skip"]');
    // A15.13: trophies, the main reward and one progress bar; the rest in one summary row.
    expect(m.qa('.result-reward').length).toBe(3);
    expect(m.q('[data-testid="result-skip"]')).toBeNull();
    expect(m.q('[data-testid="result-summary"]')).not.toBeNull();
    m.click('[data-testid="result-summary-toggle"]');
    expect(m.qa('.result-reward').length).toBe(6);
  });

  it('shows everything at once with reduce motion', () => {
    const first = mount({ content, state: 'mid' });
    const save = first.save.value;
    first.unmount();
    m = mount({ content, save: { ...save, settings: { ...save.settings, reduceMotion: true } }, routes: route() });
    expect(m.qa('.result-reward').length).toBe(3);
    expect(m.q('[data-testid="ui-root"]')!.getAttribute('data-reduce-motion')).toBe('true');
  });

  it('Last Base Standing: the reason line says how the war ended, and the trophy row is ranked (A2.10.1)', () => {
    m = mount({ content, routes: [{ id: 'home' as const }, { id: 'result' as const, info: fixtureResult(content, 'lastWin') }] });
    expect(text(m.q('[data-testid="result-reason"]')!)).toBe('Their walls crumbled at 23:41');
    m.click('[data-testid="result-skip"]');
    // Ranked since 2026-10-03: a plain trophy row with the win's +48, no "Unranked" note.
    expect(text(m.q('[data-testid="reward-trophies"]')!)).toContain('+48');
    expect(text(m.q('[data-testid="reward-trophies"]')!)).not.toContain('Unranked');
    // A timed war is ranked; with its Siege rope (A2.10.2) it has a reason line too (won at 5:31, before Siege).
    m.unmount();
    m = mount({ content, routes: route() });
    m.click('[data-testid="result-skip"]');
    expect(text(m.q('[data-testid="result-reason"]')!)).toBe('Their base fell at 5:31');
  });

  it('a Retreat says plainly that it gives no rewards; other results do not (A6.3, 2026-10-03)', () => {
    m = mount({ content, routes: [{ id: 'home' as const }, { id: 'result' as const, info: fixtureResult(content, 'retreat') }] });
    expect(text(m.q('[data-testid="result-retreat-none"]')!)).toBe('Retreat: no rewards');
    expect(text(m.q('[data-testid="result-reason"]')!)).toBe('You retreated at 1:05');
    m.click('[data-testid="result-skip"]');
    expect(m.q('[data-testid="reward-amber"]')).toBeNull();
    m.unmount();
    m = mount({ content, routes: [{ id: 'home' as const }, { id: 'result' as const, info: fixtureResult(content, 'loss') }] });
    expect(m.q('[data-testid="result-retreat-none"]')).toBeNull();
  });

  it('hides "Open capsule" once the earned capsule has been opened', () => {
    const save = midGameSave(content);
    save.capsules.pending = save.capsules.pending.filter((c) => c.id !== 'cap-mid-1');
    m = mount({ content, save, routes: route() });
    expect(m.q('[data-testid="result-open"]')).toBeNull();
    expect(m.q('[data-testid="result-next"]')).not.toBeNull();
  });

  it('starts the next battle of the same mode; Watch replay is not on the Result (item 61)', () => {
    m = mount({ content, routes: route() });
    // A ladder win with a capsule: Open capsule is the primary, Next battle one tap away (4.9).
    expect(m.q('[data-testid="result-open"]')!.getAttribute('data-primary')).toBe('');
    expect(m.q('[data-testid="result-next"]')!.getAttribute('data-primary')).toBeNull();
    expect(m.q('[data-testid="result-replay"]')).toBeNull();
    m.click('[data-testid="result-next"]');
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'standard' });
    expect(m.router.stack.value.map((e) => e.route.id)).toEqual(['home', 'vs']);
  });

  it('opens the earned capsule, and after it the Result continues its path instead of coming back (2.5)', () => {
    m = mount({ content, routes: route() });
    m.click('[data-testid="result-open"]');
    expect(calls('openCapsule')[0]!.args).toEqual(['cap-mid-1']);
    // The capsule is opened; the Result goes on to the next battle of the same mode.
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'ladder', format: 'standard' });
    expect(m.router.stack.value.map((e) => e.route.id)).toEqual(['home', 'vs']);
  });
});

describe('Pause', () => {
  it('Retreat is open from the start, with no lock and no "unlocks at" line (owner decision 2026-10-07)', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
        { id: 'pause', info: fixturePause('early') },
      ],
    });
    expect(m.q('[data-testid="pause-retreat"]')!.getAttribute('aria-disabled')).toBeNull();
    expect(m.q('[data-testid="pause-retreat-locked"]')).toBeNull();
    expect(text(m.q('[data-testid="pause-actions"]')!)).not.toContain('unlocks');
    m.click('[data-testid="pause-retreat"]');
    expect(m.q('[data-testid="retreat-confirm"]')).not.toBeNull();
    expect(m.q('[data-testid="pause-quit"]')).toBeNull();
  });

  it('the Tutorial format has no Retreat at all', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('grogg'), opponent: fixtureOpponent(content, 'grogg') },
        { id: 'pause', info: fixturePause('tutorial') },
      ],
    });
    expect(m.q('[data-testid="pause-retreat"]')).toBeNull();
    expect(m.q('[data-testid="pause-retreat-locked"]')).toBeNull();
  });

  it('Retreat asks first and counts as a loss', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
        { id: 'pause', info: fixturePause('late') },
      ],
    });
    m.click('[data-testid="pause-retreat"]');
    // A15 in short form (owner request 2026-10-07: no long explanations): a loss, and no rewards.
    expect(text(m.q('[data-testid="retreat-confirm"]')!)).toContain('Counts as a loss. No rewards.');
    m.click('[data-testid="retreat-yes"]');
    expect(calls('retreat')).toHaveLength(1);
  });

  it('Settings opens over the pause menu; Skirmish has one way out, Retreat (item 61: Quit went)', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('echo'), opponent: fixtureOpponent(content, 'echo') },
        { id: 'pause', info: fixturePause('skirmish') },
      ],
    });
    expect(m.q('[data-testid="pause-quit"]')).toBeNull();
    expect(m.q('[data-testid="pause-retreat"]')).not.toBeNull();
    m.click('[data-testid="pause-settings"]');
    expect(m.q('[data-screen="settings"]')).not.toBeNull();
    expect(m.q('[data-testid="battle-slot"]')).not.toBeNull();
    expect(m.q('[data-screen="pause"]')).not.toBeNull();
  });

  it('lists the scouted cards without levels', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
        { id: 'pause', info: fixturePause('late') },
      ],
    });
    const scouted = m.q('[data-testid="pause-scouted"]')!;
    expect(text(scouted)).toContain('Enemy cards seen (5)');
    expect(scouted.querySelectorAll('.ui-card__level')).toHaveLength(0);
  });

  it('a training match leaves by Leave battle, which asks once and does not count (item 61)', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('grogg'), opponent: fixtureOpponent(content, 'grogg') },
        { id: 'pause', info: fixturePause('tutorial') },
      ],
    });
    m.click('[data-testid="quit"]');
    expect(text(m.q('[data-testid="quit-confirm"]')!)).toContain("It won't count. You'll play it again next time.");
    m.click('[data-testid="quit-yes"]');
    expect(calls('quitSkirmish')).toHaveLength(1);
    expect(calls('retreat')).toHaveLength(0);
  });

  it('the first two training matches leave out the cards seen (item 61)', () => {
    m = mount({ content, routes: [
        { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
        { id: 'pause', info: { ...fixturePause('late'), matchNumber: 2 } },
      ],
    });
    expect(m.q('[data-testid="pause-scouted"]')).toBeNull();
  });

  it('every pause card has at most three actions: Resume, Settings and one way out', () => {
    for (const state of ['early', 'late', 'skirmish', 'tutorial'] as const) {
      m = mount({ content, routes: [
          { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
          { id: 'pause', info: fixturePause(state) },
        ],
      });
      const buttons = m.q('[data-testid="pause-actions"]')!.querySelectorAll('button');
      expect(buttons.length, state).toBeLessThanOrEqual(3);
      m.unmount();
      m = null;
    }
  });
});

describe('Army: the deck builder (ui-plan 4.2, 6.6; owner request 2026-09-30)', () => {
  const stone = () => m!.save.value.warPlans[m!.save.value.activePlan]!.loadouts.stone;
  const army = (): Mounted => mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
  /** The section a card sits in: 'battle' (a slot), 'free' (Available), 'locked', or ''. */
  const sectionOf = (id: string): string => {
    if (m!.q(`[data-testid="army-battle"] [data-card-id="${id}"]`)) return 'battle';
    if (m!.q(`[data-testid="army-group-free"] [data-army-cell="${id}"]`)) return 'free';
    if (m!.q(`[data-testid="army-group-locked"] [data-army-cell="${id}"]`)) return 'locked';
    return '';
  };

  it('equips with a card and Use (2 taps); a filled slot is removed from its own bar', () => {
    m = army();
    expect(stone().units[4]).toBe('drum_shaman');
    m.click('[data-testid="slot-unit-4"] .ui-card');
    expect(m.q('[data-testid="slot-actions"]')).not.toBeNull();
    m.click('[data-testid="remove-unit-4"]');
    expect(stone().units[4]).toBeNull();
    // Tap a card: it lifts and its bar offers Use and Info; Use takes the first empty slot.
    m.click('[data-testid="cand-mammoth_matriarch"]');
    expect(m.q('[data-testid="card-actions"]')).not.toBeNull();
    expect(m.q('[data-testid="card-info"]')).not.toBeNull();
    m.click('[data-testid="card-use"]');
    expect(stone().units[4]).toBe('mammoth_matriarch');
    expect(m.q('[data-testid="card-actions"]')).toBeNull();
    // The card left Available and sits in the In battle band (U4).
    expect(sectionOf('mammoth_matriarch')).toBe('battle');
    expect(m.q('[data-testid="cand-mammoth_matriarch"]')).toBeNull();
  });

  it('shows three sections top to bottom: In battle, Available, Locked; an equip moves a card between them', () => {
    m = army();
    const band = m.q('[data-testid="army-battle"]')!;
    const free = m.q('[data-testid="army-group-free"]')!;
    const locked = m.q('[data-testid="army-group-locked"]')!;
    expect(band).not.toBeNull();
    expect(free).not.toBeNull();
    expect(locked).not.toBeNull();
    // Every card in the Stone loadout is in the band and nowhere else; the pool holds the rest.
    const inArmy = [...stone().units, ...stone().turrets, stone().powers.home].filter((c): c is string => !!c);
    for (const id of inArmy) expect(sectionOf(id), id).toBe('battle');
    for (const id of inArmy) expect(m.q(`[data-army-cell="${id}"]`), id).toBeNull();
    expect(sectionOf('mammoth_matriarch')).toBe('free');
    // Counts per section (recognition over recall).
    const troops = stone().units.filter((u) => !!u).length;
    expect(text(m.q('[data-testid="band-unit"]')!)).toBe(`Troops ${troops}/7`);
    expect(text(free.querySelector('.army-sec-title') as FakeElement)).toMatch(/^Available · \d+$/);
    expect(text(m.q('[data-testid="army-owned-count"]')!)).toMatch(new RegExp(`All ${albumOfAge('stone')} found|\\d+/${albumOfAge('stone')} found`));
    m.click('[data-testid="slot-unit-4"] .ui-card');
    m.click('[data-testid="remove-unit-4"]');
    expect(sectionOf('drum_shaman')).toBe('free');
    expect(text(m.q('[data-testid="band-unit"]')!)).toBe(`Troops ${troops - 1}/7`);
    m.click('[data-testid="cand-mammoth_matriarch"]');
    m.click('[data-testid="card-use"]');
    expect(sectionOf('mammoth_matriarch')).toBe('battle');
    expect(sectionOf('drum_shaman')).toBe('free');
  });

  it('shows the cards not found yet as locked silhouettes with where they come from', () => {
    m = mount({ content, state: 'new',
      routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }],
    });
    expect(sectionOf('mammoth_matriarch')).toBe('locked');
    expect(m.q('[data-testid="cand-mammoth_matriarch"]')!.getAttribute('class')).toContain('is-locked');
    expect(text(m.q('[data-testid="src-mammoth_matriarch"]')!)).toBe('Time Capsules');
    expect(text(m.q('[data-testid="army-owned-count"]')!)).toMatch(new RegExp(`\\d+/${albumOfAge('stone')} found`));
    // A locked card says so and offers Info; it cannot be used.
    m.click('[data-testid="cand-mammoth_matriarch"]');
    expect(m.q('[data-testid="card-use"]')).toBeNull();
    expect(text(m.q('[data-testid="card-actions"]')!)).toContain('Not found yet');
  });

  it('tap-tap both ways: a selected card goes into the tapped slot, a selected slot takes the tapped card', () => {
    m = army();
    m.click('[data-testid="cand-mammoth_matriarch"]');
    // The slots it fits light up green (U5).
    expect(m.q('[data-drop="unit-0"]')!.getAttribute('class')).toContain('is-drop-valid');
    expect(m.q('[data-drop="turret-0"]')!.getAttribute('class')).not.toContain('is-drop-valid');
    const was = stone().units[0]!;
    m.click('[data-testid="slot-unit-0"] .ui-card');
    expect(stone().units[0]).toBe('mammoth_matriarch');
    // The card it replaced goes back to Available.
    expect(sectionOf(was)).toBe('free');
    // Select a slot first: the pool narrows to what fits, and the tapped card goes in.
    m.click('[data-testid="slot-turret-1"] .ui-card');
    expect(m.q('[data-testid="chip-slot"]')).not.toBeNull();
    expect(m.q('[data-testid="cand-bonker"]')).toBeNull();
    m.click('[data-testid="cand-log_roller"]');
    expect(stone().turrets[1]).toBe('log_roller');
    // Moving a card inside the band swaps two slots: never a duplicate.
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="slot-unit-5"] .ui-card');
    expect(stone().units[5]).toBe('mammoth_matriarch');
    expect(stone().units.filter((u) => u === 'mammoth_matriarch')).toHaveLength(1);
  });

  it('the header Undo reverses every change of this visit, one at a time', () => {
    m = army();
    const before = stone();
    // item 61: Undo appears only after a change.
    expect(m.q('[data-testid="army-undo"]')).toBeNull();
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    m.click('[data-testid="cand-mammoth_matriarch"]');
    m.click('[data-testid="card-use"]');
    expect(stone().units[0]).toBe('mammoth_matriarch');
    m.click('[data-testid="army-undo"]');
    expect(stone().units[0]).toBeNull();
    m.click('[data-testid="army-undo"]');
    expect(stone()).toEqual(before);
    expect(m.q('[data-testid="army-undo"]')).toBeNull();
  });

  it('shows advisor warnings for the selected age and says what is open under its name', () => {
    const save = midGameSave(content);
    const plan = save.warPlans[0]!;
    const modern = { ...plan.loadouts.modern, units: ['trench_raider', 'rifleman', 'tankette', null, null] };
    save.warPlans[0] = { ...plan, loadouts: { ...plan.loadouts, modern } };
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'warPlan', age: 'modern' }] });
    expect(m.q('[data-testid="issue-onlyThreeUnits"]')).not.toBeNull();
    expect(m.q('[data-testid="issue-noAntiArmor"]')).not.toBeNull();
    // The band's chip is short (the age is the selected tab); the full sentence is its label (review 3).
    expect(text(m.q('[data-testid="issue-noAntiArmor"]')!)).toBe('No anti-heavy');
    expect(m.q('[data-testid="issue-noAntiArmor"] button')!.getAttribute('aria-label')).toBe('Modern Age has no anti-heavy.');
    // The In battle mark: "!" while the advisor flags something.
    expect(m.q('[data-testid="army-band-mark"]')!.getAttribute('data-mark')).toBe('warn');
    // item 61: the line under the age name says what is open first (two empty troop slots an owned card could fill).
    expect(text(m.q('[data-testid="age-sub"]')!)).toMatch(/^\d+ empty slots$/);
    m.click('[data-testid="issue-onlyThreeUnits"] button');
    expect(m.q('[data-testid="army-advice-sheet"]')).not.toBeNull();
  });

  it('auto-fills with one short line, and switches the army in use from the deck switch at the top', () => {
    // item 61: Auto-fill shows only while an owned card could fill an empty slot.
    m = army();
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    expect(m.q('[data-testid="auto-fill"]')).not.toBeNull();
    m.click('[data-testid="auto-fill"]');
    expect(calls('autoFill')).toHaveLength(1);
    expect(m.save.value.warPlans[0]!.name).toBe('Rush');
    expect(m.qa('[data-testid="toast"]')).toHaveLength(1);
    // Owner request 2026-10-07: the three decks are a switch at the top of Army, by name.
    const decks = m.qa('[data-testid="army-decks"] [role="radio"]');
    expect(decks.map((el) => text(el))).toEqual(m.save.value.warPlans.map((p) => p.name));
    expect(decks[0]!.getAttribute('aria-checked')).toBe('true');
    m.click('[data-testid="deck-1"]');
    expect(m.save.value.activePlan).toBe(1);
    expect(m.q('[data-testid="deck-1"]')!.getAttribute('aria-checked')).toBe('true');
    expect(m.q('[data-testid="deck-sheet"]')).toBeNull();
  });

  it('decks are added in order: choosing C first stores B too, each a copy of the deck in use (meta.setWarPlan)', () => {
    const save = { ...midGameSave(content) };
    save.warPlans = [save.warPlans[0]!];
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    expect(m.qa('[data-testid="army-decks"] [role="radio"]').map((el) => text(el))).toEqual(['Rush', 'B', 'C']);
    m.click('[data-testid="deck-2"]');
    expect(calls('setWarPlan:rejected')).toHaveLength(0);
    expect(m.save.value.warPlans.map((p) => p.name)).toEqual(['Rush', 'B', 'C']);
    expect(m.save.value.warPlans[2]!.loadouts).toEqual(save.warPlans[0]!.loadouts);
    expect(m.save.value.activePlan).toBe(2);
  });

  it('More renames the deck in use, or copies another deck into it with Undo', () => {
    vi.useFakeTimers();
    m = army();
    m.click('[data-testid="deck-0"]');
    expect(m.q('[data-testid="deck-sheet"]')).toBeNull();
    m.click('[data-testid="army-more"]');
    m.click('[data-testid="army-rename"]');
    flush(() => vi.advanceTimersByTime(1000));
    expect(m.q('[data-testid="deck-sheet"]')).not.toBeNull();
    flush(() => input(m!.q('[data-testid="deck-name"]')!, 'Blitz'));
    m.click('[data-testid="deck-save"]');
    expect(m.save.value.warPlans[0]!.name).toBe('Blitz');
    expect(m.q('[data-testid="deck-sheet"]')).toBeNull();
    // Copy from: deck A takes deck B's cards and keeps its own name; Undo puts its cards back.
    const before = m.save.value.warPlans[0]!.loadouts;
    const other = m.save.value.warPlans[1]!;
    m.click('[data-testid="army-more"]');
    expect(m.q('[data-testid="army-copy-0"]')).toBeNull();
    m.click('[data-testid="army-copy-1"]');
    flush(() => vi.advanceTimersByTime(1000));
    expect(m.save.value.warPlans[0]!.name).toBe('Blitz');
    expect(m.save.value.warPlans[0]!.loadouts).toEqual(other.loadouts);
    expect(m.save.value.warPlans[0]!.loadouts.stone.units).not.toBe(other.loadouts.stone.units);
    expect(m.qa('[data-testid="toast"]').some((el) => text(el).includes(`Copied ${other.name}`))).toBe(true);
    m.click('[data-testid="army-undo"]');
    expect(m.save.value.warPlans[0]!.loadouts).toEqual(before);
  });

  it('the deck switch shows a one-time hint: a tap on a deck closes it for good', () => {
    const save = midGameSave(content);
    expect(save.flags['ui-seen.decks']).toBeUndefined();
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    expect(text(m.q('[data-testid="deck-hint"]')!)).toBe('New: 3 decks. Tap one to switch.');
    m.click('[data-testid="deck-1"]');
    expect(m.q('[data-testid="deck-hint"]')).toBeNull();
    expect(m.save.value.flags['ui-seen.decks']).toBe(true);
    const seen = m.save.value;
    m.unmount();
    m = mount({ content, save: seen, routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    expect(m.q('[data-testid="deck-hint"]')).toBeNull();
  });

  it('the deck hint shows for 5 s on at most three visits, unless a deck switch ends it sooner (item 61)', () => {
    vi.useFakeTimers();
    let save = midGameSave(content);
    for (let visit = 1; visit <= 3; visit++) {
      m = mount({ content, save, routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
      expect(m.q('[data-testid="deck-hint"]'), `visit ${visit}`).not.toBeNull();
      flush(() => vi.advanceTimersByTime(5100));
      expect(m.q('[data-testid="deck-hint"]')).toBeNull();
      expect(m.save.value.flags['ui-seen.decks']).toBeUndefined();
      save = m.save.value;
      m.unmount();
    }
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    expect(m.q('[data-testid="deck-hint"]')).toBeNull();
  });

  it('no deck switch before the onboarding is done', () => {
    m = mount({ content, save: afterMatch1(), routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    expect(m.q('[data-testid="army-decks"]')).toBeNull();
  });

  it('groups Available under class headings with their counts, NEW cards first (owner request 2026-10-07)', () => {
    m = army();
    const groups = m.qa('[data-testid="army-groups"] section');
    expect(groups.length).toBeGreaterThan(0);
    let total = 0;
    for (const g of groups) {
      const cells = g.querySelectorAll('[data-army-cell]');
      total += cells.length;
      expect(text(g.querySelector('.army-group__count')!)).toBe(String(cells.length));
      expect(g.querySelector('.ui-class-icon')).not.toBeNull();
    }
    expect(total).toBe(m.qa('[data-testid="army-group-free"] [data-army-cell]').length);
    expect(text(m.q('[data-testid="army-group-free"] .army-sec-title')!)).toBe(`Available · ${total}`);
  });

  it('Info opens Card detail; Upgrade opens it with the upgrade already armed', () => {
    m = army();
    // An owned Stone card in Available whose copies are ready for the next level.
    const ready = Array.from(m.qa('[data-testid="army-group-free"] [data-army-cell]'))
      .map((el) => el.getAttribute('data-army-cell')!)
      .find((id) => m!.q(`[data-army-cell="${id}"] .ui-card.is-ready`));
    expect(ready).toBeTruthy();
    m.click(`[data-testid="cand-${ready}"]`);
    m.click('[data-testid="card-upgrade"]');
    expect(m.router.current.value).toEqual({ id: 'cardDetail', card: ready, upgrade: true });
    expect(text(m.q('[data-testid="card-upgrade-btn"]')!)).toContain('Confirm');
    flush(() => m!.router.back());
    // Info from a slot in the band.
    const first = stone().units[0]!;
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="slot-info"]');
    expect(m.router.current.value).toEqual({ id: 'cardDetail', card: first });
  });

  it('opens the Card Album at the age from Locked (review 2)', () => {
    m = mount({ content, state: 'new', routes: [{ id: 'home' }, { id: 'warPlan', age: 'stone' }] });
    m.click('[data-testid="army-album"]');
    expect(m.router.current.value).toEqual({ id: 'collection', tab: 'cards', age: 'stone', own: 'missing' });
  });

  it('marks In battle with a check only when every slot is filled and nothing is flagged (review 3)', () => {
    m = army();
    const full = stone().units.every((u) => !!u) && stone().turrets.every((u) => !!u);
    expect(m.q('[data-testid="army-band-mark"]')!.getAttribute('data-mark')).toBe(full ? 'ok' : 'open');
    m.click('[data-testid="slot-unit-0"] .ui-card');
    m.click('[data-testid="remove-unit-0"]');
    expect(m.q('[data-testid="army-band-mark"]')!.getAttribute('data-mark')).not.toBe('ok');
  });

  it('shows only reached ages and says how the rest unlock', () => {
    const save = newPlayerSave(content);
    save.flags = { ...save.flags, 'ui-seen.army': true };
    m = mount({ content, save, routes: [{ id: 'home' }, { id: 'warPlan' }] });
    // item 61: at the last reached age the next arrow names the next age, read-only, and says how it opens.
    const at = () => m!.q('[data-testid="age-stepper"]')!.getAttribute('data-age')!;
    const seen: string[] = [at()];
    for (let i = 0; i < content.order.ages.length && !m.q('[data-testid="age-next-reason"]'); i++) {
      m.click('[data-testid="age-next"]');
      if (at() !== seen[seen.length - 1]) seen.push(at());
    }
    expect(seen.length).toBeLessThan(content.order.ages.length);
    expect(seen).toEqual(content.order.ages.slice(0, seen.length));
    const nextName = i18nText(`age.${content.order.ages[seen.length]}.name`);
    expect(m.q('[data-testid="age-next"]')!.getAttribute('aria-label')).toContain(nextName);
    expect(text(m.q('[data-testid="age-next-reason"]')!)).toBe(`${nextName} opens as you win War Path levels or climb arenas`);
  });
});

/** Album cards in all and per age (troops, turrets, powers; a content wave adds to them once released). */
const ALBUM_TOTAL = content.order.units.length + content.order.turrets.length + content.order.powers.length;
const albumOfAge = (age: string): number =>
  [...content.order.units.map((id) => content.units[id]), ...content.order.turrets.map((id) => content.turrets[id]), ...content.order.powers.map((id) => content.powers[id])].filter((c) => c?.age === age).length;

describe('Collection and card detail', () => {
  it('the Card Album lists every card by age, numbered, and filters by Have / Missing, rarity and class', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'collection' }] });
    const cards = () => m!.qa('[data-testid="dex"] .dex-tile').length;
    expect(cards()).toBe(ALBUM_TOTAL);
    expect(m.qa('[data-testid="dex"] .dex-age')).toHaveLength(content.order.ages.length);
    expect(text(m.q('[data-testid="dex-bonker"] .dex-tile__no')!)).toBe('No. 001');
    const missing = m.qa('[data-testid="dex"] .dex-tile.is-missing').length;
    expect(missing).toBeGreaterThan(0);
    expect(text(m.q('[data-testid="dex-total"]')!)).toContain(`${ALBUM_TOTAL - missing}/${ALBUM_TOTAL} found`);
    // Missing only (in the Filters sheet since item 61): every tile left is a "?" silhouette with its source.
    expect(m.q('[data-testid="dex-own"]')).toBeNull();
    m.click('[data-testid="dex-filters"]');
    flush(() => (m!.qa('[data-testid="dex-own"] [role="radio"]')[2] as FakeElement).click());
    expect(cards()).toBe(missing);
    expect(m.qa('[data-testid="dex"] .dex-tile__src').length).toBe(missing);
    expect(text(m.q('[data-testid="dex-filters"]')!)).toBe('Filters · 1');
    // Every card again, then Legendary only.
    flush(() => (m!.qa('[data-testid="dex-own"] [role="radio"]')[0] as FakeElement).click());
    flush(() => (m!.qa('[data-testid="dex-rarity"] [role="radio"]')[4] as FakeElement).click());
    // one Legendary troop per age, plus any a content wave adds
    expect(cards()).toBe(content.order.units.filter((id) => content.units[id]!.rarity === 'legendary').length);
    m.click('[data-testid="dex-filter-clear"]');
    m.click('[data-testid="dex-class-turret"]');
    expect(cards()).toBe(content.order.turrets.length);
  });

  it('the Progress tab has no Card Album or War Path stars row: each has its own home (item 61, finding 13)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'progress' }] });
    expect(m.q('[data-testid="progress-album"]')).toBeNull();
    expect(m.q('[data-testid="progress-warpath"]')).toBeNull();
    expect(m.q('[data-testid="progress-feats"]')).not.toBeNull();
  });

  it('the Card Album opens at an age, on Missing, when Army asks (review 2)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'collection', tab: 'cards', age: 'bronze', own: 'missing' }] });
    const missing = m.qa('[data-testid="dex"] .dex-tile.is-missing').length;
    expect(m.qa('[data-testid="dex"] .dex-tile').length).toBe(missing);
    // the age picker names the age it opened at
    expect(m.q('[data-testid="dex-agepick-wrap"]')!.getAttribute('data-dex-in-view')).toBe('bronze');
    expect(text(m.q('[data-testid="dex-agepick"]')!)).toMatch(/^Bronze Age · \d+\/\d+$/);
  });

  it('the Card Album shows each age with its completion, and the age picker lists every age by name', () => {
    m = mount({ content, state: 'new', routes: [{ id: 'home' }, { id: 'collection' }] });
    m.click('[data-testid="dex-agepick"]');
    for (const age of content.order.ages) {
      expect(m.q(`[data-testid="dex-age-${age}"]`), age).not.toBeNull();
      expect(text(m.q(`[data-testid="dex-count-${age}"]`)!)).toMatch(new RegExp(`\\d+/${albumOfAge(age)}$`));
      expect(text(m.q(`[data-testid="dex-age-opt-${age}"]`)!), age).toMatch(new RegExp(`Age.*\\d+/${albumOfAge(age)}$`));
    }
    expect(m.q('[data-testid="dex-mammoth_matriarch"]')!.getAttribute('class')).toContain('is-missing');
    expect(text(m.q('[data-testid="dex-src-mammoth_matriarch"]')!)).toBe('Time Capsules');
  });

  it('shows silhouettes for unowned cards', () => {
    m = mount({ content, state: 'new', routes: [{ id: 'home' }, { id: 'collection' }] });
    expect(m.q('[data-testid="card-mammoth_matriarch"]')!.getAttribute('class')).toContain('is-locked');
    expect(m.q('[data-testid="card-mammoth_matriarch"] .ui-art.is-silhouette')).not.toBeNull();
  });

  it('upgrades a ready card in two taps (confirm, then spend) and crafts a missing one the same way', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'pikeman' }] });
    const before = m.save.value.collection['pikeman']!.level;
    const btn = '[data-testid="card-upgrade-btn"]';
    // The Upgrade button lives in the fixed action bar and is the screen's one primary.
    expect(m.q(`[data-testid="action-bar"] ${btn}`)).not.toBeNull();
    expect(m.q(btn)!.getAttribute('data-primary')).toBe('');
    expect(text(m.q(btn)!)).toContain('Upgrade');
    m.click(btn);
    // First tap: the confirm state, nothing spent yet (U10, MR-38b).
    expect(m.save.value.collection['pikeman']!.level).toBe(before);
    expect(text(m.q(btn)!)).toContain('Confirm');
    m.click(btn);
    expect(m.save.value.collection['pikeman']!.level).toBe(before + 1);
    // The ceremony plays on the card (MR-39), not in a toast across the screen.
    expect(m.q('[data-testid="card-stage"]')!.getAttribute('class')).toContain('is-charge');
    // A third fast tap cannot spend again: the button re-arms only after 600 ms (UA-08).
    m.click(btn);
    m.click(btn);
    expect(m.save.value.collection['pikeman']!.level).toBe(before + 1);
    m.unmount();
    // item 61: Craft copy shows only while copies are what the next level waits for (bonker's are short).
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'bonker' }] });
    m.click('[data-testid="card-craft"]');
    expect(m.save.value.currencies.dust).toBe(820);
    m.click('[data-testid="card-craft"]');
    expect(m.save.value.currencies.dust).toBe(820 - content.rarities.cards.common.craftCopyDust);
  });

  it('opening a NEW card clears its badge', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'gyrocopter' }] });
    expect(calls('markSeen')[0]!.args).toEqual(['gyrocopter']);
    expect(m.save.value.collection['gyrocopter']!.isNew).toBe(false);
  });

  it('a failed craft names the real reason', () => {
    m = mount({ content, state: 'mid',
      routes: [{ id: 'home' }, { id: 'cardDetail', card: 'bonker' }],
      patch: { craft: () => ({ ok: false, reason: 'maxLevel' }) },
    });
    m.click('[data-testid="card-craft"]');
    m.click('[data-testid="card-craft"]');
    expect(text(m.q('[data-testid="toast"]')!)).toBe("That didn't work. Try again.");
  });

  it('shows the max level for maxed cards and the road source of a locked power', () => {
    m = mount({ content, state: 'maxed', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'bonker' }] });
    expect(m.q('[data-testid="card-max"]')).not.toBeNull();
    m.unmount();
    m = mount({ content, state: 'new', routes: [{ id: 'home' }, { id: 'cardDetail', card: 'meteor_shower' }] });
    expect(text(m.q('[data-testid="action-bar"]')!)).toBe('Unlocks on the Trophy Road at 100');
  });
});

describe('Trophy Road, Conquest, Profile, Settings', () => {
  it('claims a road node', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'trophyRoad' }] });
    m.click('[data-testid="road-claim-950"]');
    expect(m.save.value.trophies.roadClaimed).toContain(950);
    expect(m.q('[data-testid="road-node-950"]')!.getAttribute('class')).toContain('is-claimed');
    expect(m.q('[data-testid="road-marker"]')).not.toBeNull();
  });

  it('opens a General and starts a Full War conquest match', () => {
    fold.live = false;
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'conquest' }] });
    m.click('[data-testid="cq-gen-ledger"]');
    m.click('[data-testid="cq-fight"]');
    expect(calls('prepareMatch')[0]!.args[0]).toEqual({ mode: 'conquest', general: 'ledger' });
    expect(m.router.current.value.id).toBe('vs');
  });

  it('the Conquest route lands on the War Path while Conquest is folded into it', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'conquest' }] });
    expect(m.q('[data-screen="warPath"]')).not.toBeNull();
    expect(m.q('[data-testid="cq-board"]')).toBeNull();
    expect(m.router.current.value.id).toBe('warPath');
  });

  it('locked Generals cannot be fought', () => {
    fold.live = false;
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'conquest' }] });
    m.click('[data-testid="cq-gen-rook"]');
    expect(m.q('[data-testid="cq-fight"]')).toBeNull();
  });

  it('renames the profile', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'profile' }] });
    // item 61: one Edit opens the name field and Change look
    m.click('[data-testid="profile-edit"]');
    flush(() => input(m!.q('[data-testid="edit-name"] input')!, 'Chief Bonk'));
    m.click('[data-testid="name-save"]');
    expect(text(m.q('[data-testid="profile-name"]')!)).toBe('Chief Bonk');
  });

  it('changes settings at once', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    m.click('[data-testid="set-reduce-motion"]');
    expect(m.save.value.settings.reduceMotion).toBe(true);
    flush(() => input(m!.q('[data-testid="vol-music"] input')!, '40'));
    expect(m.save.value.settings.volume.music).toBeCloseTo(0.4, 5);
    m.click('[data-testid="set-hitstop"]');
    expect(m.save.value.settings.hitstop).toBe(false);
    // English only until Danish ships: no language row that promises a choice it cannot give (item 55 ui-12)
    expect(m.q('[data-testid="set-language"]')).toBeNull();
  });

  it('has one switch for both voices with their Voice volume; the credits name how each voice was made (queue item 39, P7)', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    expect(m.q('[data-testid="set-narrator"]')!.getAttribute('aria-checked')).toBe('true');
    expect(text(m.q('[data-testid="set-audio"]')!)).toContain('Announces battles and reads tips aloud');
    flush(() => input(m!.q('[data-testid="vol-voice"] input')!, '60'));
    expect(m.save.value.settings.volume.voice).toBeCloseTo(0.6, 5);
    expect(m.save.value.settings.volume.music).toBe(1);
    m.click('[data-testid="set-narrator"]');
    expect(m.save.value.settings.narrator).toBe(false);
    // the Voice slider shows only while the voices are on; its level is kept
    expect(m.q('[data-testid="vol-voice"]')).toBeNull();
    m.click('[data-testid="set-narrator"]');
    expect(m.save.value.settings.narrator).toBe(true);
    expect(String(m.q('[data-testid="vol-voice"] input')!.value)).toBe('60');
    m.click('[data-testid="credits"]');
    expect(text(m.q('[data-testid="credits-voice"]')!)).toContain('Kokoro');
    expect(text(m.q('[data-testid="credits-voice"]')!)).toContain('Apache 2.0');
    expect(text(m.q('[data-testid="credits-announcer"]')!)).toContain('ElevenLabs');
  });

  it('shows the backup reminder and exports a code that imports again', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    expect(m.q('[data-testid="backup-reminder"]')).not.toBeNull();
    m.click('[data-testid="export-code"]');
    const code = m.q('[data-testid="export-text"]')!.value;
    expect(code.length).toBeGreaterThan(20);
    flush(() => keydown(m!.q('[data-testid="export-modal"]')!, 'Escape'));
    m.click('[data-testid="import"]');
    flush(() => input(m!.q('[data-testid="import-text"]')!, code));
    m.click('[data-testid="import-go"]');
    expect(text(m.q('[data-testid="toasts"]')!)).toContain('Save imported');
  });

  it('reset needs two confirmations', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    m.click('[data-testid="reset"]');
    m.click('[data-testid="reset-next"]');
    expect(m.save.value.trophies.current).toBe(1020);
    m.click('[data-testid="reset-yes"]');
    expect(m.save.value.trophies.current).toBe(0);
  });

  it('shows the odds overview with the bag state and pity counters', () => {
    m = mount({ content, state: 'mid', routes: [{ id: 'home' }, { id: 'settings' }] });
    m.click('[data-testid="odds-overview"]');
    const sheet = m.q('[data-testid="odds-sheet"]')!;
    expect(text(sheet.querySelector('[data-testid="odds-aeon-line"]')!)).toBe('Exactly 1 Aeon and 7 Gold in every 200 Sundial Capsules.');
    expect(text(sheet.querySelector('[data-testid="odds-bag-silver"]')!)).toContain('34 left');
    expect(sheet.querySelector('[data-testid="odds-bag-jade"]')).toBeNull();
    expect(text(sheet.querySelector('[data-testid="odds-pity-legendary"]')!)).toContain('Next capsule you earn: 45%');
  });
});
