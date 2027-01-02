/**
 * The Daily Challenge leaderboard on the screens (queue item 41; design item41 6.2), all behind the switch:
 *
 * - with no board service (the switch off: the live game) no screen shows any of it;
 * - the Leaderboard screen: Around you centred on your row, Top 100, the medals, offline, error, empty,
 *   not listed, under 13;
 * - joining: the age question first (unset until touched), under 13 stops there, then the call sign and Done;
 * - Settings › Leaderboard: the board code hidden until shown, Leave with one confirm, the privacy text;
 * - the Result line, the paused-but-running battle, the VS chip and the Daily plate's line;
 * - every string the screens use exists (no raw keys).
 */
import { signal } from '@preact/signals';
import { afterEach, describe, expect, it } from 'vitest';
import { content } from '@/content';
import type { MatchRequest } from '../../router';
import { fixtureBoard } from '../fixtures/board';
import { fixtureOpponent, fixtureResult } from '../fixtures/matches';
import { dailyDifficultyFlags, homeModeFlags } from '../model/homeMode';
import { boardCounts, chanceLine, ordinal } from '../board/model';
import type { BoardUi } from '../board/types';
import { text } from './dom';
import { EN, flush, mount, rawKeyIn, saveFor, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  boardCounts.value = true;
});

/** Lets the fixture's promises resolve, then flushes the renders they cause. */
async function settle(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r, 0));
    flush();
  }
}

const withBoard = (board: BoardUi) => ({ patch: { board } });

describe('with the leaderboard switched off', () => {
  it('shows nothing of it on Progress, Settings, Home or a Daily result', () => {
    m = mount({ routes: [{ id: 'progress' }] });
    expect(m.q('[data-testid="progress-board"]')).toBeNull();
    m.unmount();
    m = mount({ routes: [{ id: 'settings' }] });
    expect(m.q('[data-testid="set-board"]')).toBeNull();
    expect(m.q('[data-testid="about-board"]')).toBeNull();
    m.unmount();
    m = mount({ routes: [{ id: 'leaderboard' }] });
    expect(m.q('[data-testid="board-list"]')).toBeNull();
  });
});

describe('the Leaderboard screen', () => {
  it('opens on Around you with your row marked, and Top 100 lists a hundred rows with medals', () => {
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'joined')) });
    const list = m.q('[data-testid="board-list"]')!;
    expect(list.getAttribute('data-view')).toBe('around');
    const mine = m.qa('.lb-row--mine');
    expect(mine).toHaveLength(1);
    expect(text(mine[0]!)).toContain('Flint Marmot 27');
    expect(text(mine[0]!)).toContain('134th');
    m.click('[data-testid="board-view"] [aria-checked="false"]');
    expect(m.qa('[data-testid="board-list"] .lb-row:not(.lb-row--pinned)')).toHaveLength(100);
    expect(m.qa('.lb-row__medal')).toHaveLength(3);
    // you are not in the top 100: your row is pinned under it
    expect(m.qa('.lb-row--pinned.lb-row--mine')).toHaveLength(1);
  });

  it('labels the opponent as AI and says the leaderboard lists real players', () => {
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'joined')) });
    expect(text(m.q('[data-testid="board-foe"]')!)).toContain('AI General');
    m.click('[data-testid="board-info"]');
    expect(text(m.container)).toContain('Every opponent you fight is still AI.');
  });

  it('asks to join, with no own row, before you have joined', () => {
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'new')) });
    expect(m.q('[data-testid="board-join"]')).not.toBeNull();
    expect(m.qa('.lb-row--mine')).toHaveLength(0);
  });

  it('shows the not-listed row with the local place', () => {
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'notListed')) });
    const row = m.q('.lb-row--pinned')!;
    expect(text(row)).toContain('You (not listed)');
    expect(text(row)).toContain('87th');
    expect(text(row)).toContain('worked out on this device');
  });

  it('has a calm empty state, an offline state and an error state with Retry', () => {
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'empty')) });
    expect(text(m.container)).toContain('No runs yet today.');
    m.unmount();
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'offline')) });
    expect(m.q('[data-testid="board-retry"]')).not.toBeNull();
    m.unmount();
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'error')) });
    expect(text(m.q('[data-testid="board-error"]')!)).toContain('could not be reached');
  });

  it('never offers Join to a player who said they are under 13', () => {
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, 'under13')) });
    expect(m.q('[data-testid="board-join"]')).toBeNull();
    expect(text(m.container)).toContain('worked out on this device only');
    // below a full Top 100 the device cannot know the place
    expect(text(m.q('.lb-row--pinned')!)).toContain('100+');
    expect(text(m.q('.lb-row--pinned')!)).toContain('Outside the Top 100');
  });

  it('switches to the season with the days counted', () => {
    m = mount({ routes: [{ id: 'leaderboard', tab: 'season' }], ...withBoard(fixtureBoard(content, 'joined')) });
    expect(text(m.q('[data-testid="board-myseason"]')!)).toContain('57th');
    expect(m.qa('.lb-days i.is-on')).toHaveLength(8);
  });

  it('uses no raw string keys in any state', () => {
    for (const f of ['joined', 'new', 'notListed', 'empty', 'offline', 'loading', 'error', 'under13', 'full', 'checking', 'held'] as const) {
      m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, f)) });
      expect(rawKeyIn(m.container), f).toBeNull();
      m.unmount();
      m = null;
    }
  });
});

describe('joining', () => {
  it('asks the year first and keeps Next off until it is touched', async () => {
    const board = fixtureBoard(content, 'new');
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(board) });
    m.click('[data-testid="board-join"]');
    expect(m.q('[data-testid="board-join-age"]')).not.toBeNull();
    expect(m.q('[data-testid="board-age-next"]')!.hasAttribute('aria-disabled') || m.q('[data-testid="board-age-next"]')!.hasAttribute('disabled')).toBe(true);
    m.click('[data-testid="board-year-down"]');
    m.click('[data-testid="board-age-next"]');
    expect(board.state.value.ageOk).toBe(true);
    expect(m.q('[data-testid="board-join-sign"]')).not.toBeNull();
    expect(rawKeyIn(m.container)).toBeNull();
    m.click('[data-testid="board-join-go"]');
    await settle();
    expect(board.state.value.joined).not.toBeNull();
    expect(text(m.container)).toContain('now counts');
  });

  it("Home's Join opens the Join sheet at once, and a finished join lands on the board over Home", async () => {
    const board = fixtureBoard(content, 'new');
    const save = saveFor('mid');
    m = mount({ save: { ...save, flags: { ...save.flags, ...homeModeFlags('daily'), ...dailyDifficultyFlags('recruit') } }, routes: [{ id: 'home' }], ...withBoard(board) });
    m.click('[data-testid="home-board-join"]');
    expect(m.router.current.value.id).toBe('home');
    expect(m.q('[data-testid="board-join-age"]')).not.toBeNull();
    m.click('[data-testid="board-year-down"]');
    m.click('[data-testid="board-age-next"]');
    m.click('[data-testid="board-join-go"]');
    await settle();
    m.click('[data-testid="board-join-done-ok"]');
    await settle();
    expect(m.router.current.value.id).toBe('leaderboard');
    expect(m.router.stack.value.map((e) => e.route.id)).toEqual(['home', 'leaderboard']);
    // the rule line is for Home and the run, not the board
    expect(m.q('[data-testid="board-chance"]')).toBeNull();
  });

  it('stops at the age step for a birth year under 13, and remembers it on this device only', () => {
    const board = fixtureBoard(content, 'new');
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(board) });
    m.click('[data-testid="board-join"]');
    for (let i = 0; i < 30; i++) m.click('[data-testid="board-year-up"]');
    m.click('[data-testid="board-age-next"]');
    expect(board.state.value.ageOk).toBe(false);
    expect(m.q('[data-testid="board-join-under13"]')).not.toBeNull();
    expect(m.q('[data-testid="board-join-sign"]')).toBeNull();
  });
});

describe('Settings › Leaderboard', () => {
  it('hides the board code until shown, and leaves after one confirm', async () => {
    const board = fixtureBoard(content, 'joined');
    m = mount({ routes: [{ id: 'settings' }], ...withBoard(board) });
    expect(m.q('[data-testid="set-board"]')).not.toBeNull();
    expect(text(m.q('[data-testid="board-code"]')!)).not.toContain('K7MPQ');
    m.click('[data-testid="board-code-show"]');
    expect(text(m.q('[data-testid="board-code"]')!)).toContain('K7MPQ-4XRTD');
    m.click('[data-testid="board-leave"]');
    expect(board.state.value.joined).not.toBeNull();
    m.click('[data-testid="board-leave-yes"]');
    await settle();
    expect(board.state.value.joined).toBeNull();
    expect(m.q('[data-testid="board-code"]')).toBeNull();
  });

  it('a reset leaves the leaderboard before it wipes, and keeps the save when it cannot', async () => {
    const board = fixtureBoard(content, 'joined');
    const leave = board.leave;
    let offline = true;
    let leaves = 0;
    board.leave = () => {
      leaves += 1;
      return offline ? Promise.resolve({ ok: false, reason: 'offline' }) : leave();
    };
    const start = saveFor('mid');
    m = mount({ save: start, routes: [{ id: 'settings' }], ...withBoard(board) });
    const reset = async () => {
      m!.click('[data-testid="reset"]');
      m!.click('[data-testid="reset-next"]');
      expect(m!.q('[data-testid="reset-board"]')).not.toBeNull();
      m!.click('[data-testid="reset-yes"]');
      await settle();
    };
    await reset();
    // offline: nothing wiped, the place stays joined, and the toast says why
    expect(leaves).toBe(1);
    expect(m.save.value.matchesPlayed).toBe(start.matchesPlayed);
    expect(board.state.value.joined).not.toBeNull();
    expect(text(m.container)).toContain('No connection. Leaving needs the leaderboard to answer.');
    expect(m.q('[data-testid="reset-2"]')).not.toBeNull();
    m.click('[data-testid="reset-2"] [aria-label="Close"]');
    offline = false;
    await reset();
    expect(leaves).toBe(2);
    expect(board.state.value.joined).toBeNull();
    expect(m.save.value.matchesPlayed).toBeLessThan(start.matchesPlayed);
    expect(m.router.current.value.id).toBe('home');
  });

  it('asks the birth year before a board code, and offers no code under 13', async () => {
    const board = fixtureBoard(content, 'new');
    m = mount({ routes: [{ id: 'settings' }], ...withBoard(board) });
    m.click('[data-testid="board-code-enter"]');
    expect(m.q('[data-testid="board-enter-modal"]')).toBeNull();
    expect(m.q('[data-testid="board-join-age"]')).not.toBeNull();
    m.click('[data-testid="board-year-down"]');
    m.click('[data-testid="board-age-next"]');
    expect(board.state.value.ageOk).toBe(true);
    expect(m.q('[data-testid="board-enter-modal"]')).not.toBeNull();
    m.unmount();
    m = mount({ routes: [{ id: 'settings' }], ...withBoard(fixtureBoard(content, 'under13')) });
    expect(m.q('[data-testid="board-code-enter"]')).toBeNull();
    expect(m.q('[data-testid="board-settings-open"]')).toBeNull();
  });

  it('warns that a save code also moves the leaderboard place', () => {
    m = mount({ routes: [{ id: 'settings' }], ...withBoard(fixtureBoard(content, 'joined')) });
    m.click('[data-testid="export-code"]');
    expect(text(m.q('[data-testid="export-board"]')!)).toContain('moves your leaderboard place');
  });

  it('shows the privacy text, the About line and the For parents line', () => {
    m = mount({ routes: [{ id: 'settings' }], ...withBoard(fixtureBoard(content, 'joined')) });
    expect(m.q('[data-testid="about-board"]')).not.toBeNull();
    m.click('[data-testid="board-privacy"]');
    expect(text(m.container)).toContain('Your age answer never leaves your device.');
    m.click('[data-testid="board-privacy-modal"] [aria-label="Close"]');
    m.click('[data-testid="parents"]');
    expect(text(m.q('[data-testid="parents-modal"]')!)).toContain('Daily leaderboard');
    expect(text(m.q('[data-testid="parents-modal"]')!)).not.toContain('No data leaves this device');
    expect(rawKeyIn(m.container)).toBeNull();
  });
});

describe('before the Field and Fort slots open', () => {
  const opens = () => EN('ui.board.opensAt', { unlock: EN('army.fortSlot.locked') });
  for (const f of ['closed', 'closedJoined'] as const) {
    it(`the Leaderboard screen says when runs open and invites nothing (${f})`, () => {
      m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(fixtureBoard(content, f)) });
      expect(text(m.q('[data-testid="board-chance"]')!)).toBe(opens());
      expect(m.q('[data-testid="board-join"]')).toBeNull();
      expect(m.q('[data-testid="board-play"]')).toBeNull();
      expect(m.q('[data-testid="board-army"]')).toBeNull();
      expect(m.q('.lb-day__foe-army')).toBeNull();
      expect(m.q('[data-testid="leaderboard"]')).not.toBeNull();
      expect(rawKeyIn(m.container)).toBeNull();
    });
  }

  it('a closed board is not shown to a player who has not joined; a joined player keeps the card and the panel, without Join', () => {
    m = mount({ routes: [{ id: 'progress' }], ...withBoard(fixtureBoard(content, 'closed')) });
    expect(m.q('[data-testid="progress-board"]')).toBeNull();
    m.unmount();
    m = mount({ routes: [{ id: 'home' }, { id: 'settings' }], ...withBoard(fixtureBoard(content, 'closed')) });
    expect(m.q('[data-testid="set-board"]')).toBeNull();
    expect(m.q('[data-testid="about-board"]')).toBeNull();
    m.unmount();
    m = mount({ routes: [{ id: 'progress' }], ...withBoard(fixtureBoard(content, 'closedJoined')) });
    const row = m.q('[data-testid="progress-board"]');
    expect(row).not.toBeNull();
    expect(text(row!)).not.toContain(EN('ui.board.cardJoin'));
    m.unmount();
    m = mount({ routes: [{ id: 'home' }, { id: 'settings' }], ...withBoard(fixtureBoard(content, 'closedJoined')) });
    expect(m.q('[data-testid="set-board"]')).not.toBeNull();
  });

  it('the closed Season tab shows the opening line instead of the season rule', () => {
    m = mount({ routes: [{ id: 'leaderboard', tab: 'season' }], ...withBoard(fixtureBoard(content, 'closedJoined')) });
    expect(text(m.q('[data-testid="board-season-rule"]')!)).toBe(opens());
  });

  it('the opening line names the Fort slot unlock', () => {
    expect(chanceLine({ kind: 'practice', why: 'slots' }, true, EN, { locale: 'en' })?.text).toBe('Leaderboard runs open at War Path Bronze 4 or 400 trophies.');
  });
});

describe('around the battle', () => {
  const dailySave = () => {
    const s = saveFor('mid');
    const flags = { ...s.flags, ...homeModeFlags('daily'), ...dailyDifficultyFlags('recruit') };
    return { ...s, flags, settings: { ...s.settings, reduceMotion: true } };
  };

  it('before the Field and Fort slots open, the Daily card is the card without the leaderboard and Play asks no server', async () => {
    m = mount({ save: dailySave(), routes: [{ id: 'home' }] });
    const off = text(m.q('[data-testid="home-format-desc"]')!);
    m.unmount();
    const board = fixtureBoard(content, 'closedJoined');
    const asked: string[] = [];
    board.startRun = (d) => {
      asked.push(d);
      return Promise.reject(new Error('not asked'));
    };
    m = mount({ save: dailySave(), routes: [{ id: 'home' }], ...withBoard(board) });
    expect(m.q('[data-testid="home-board-line"]')).toBeNull();
    expect(m.q('[data-testid="home-board-army"]')).toBeNull();
    expect(text(m.q('[data-testid="home-format-desc"]')!)).toBe(off);
    m.click('[data-testid="play"]');
    await settle();
    expect(asked).toEqual([]);
  });

  it("deals a counting Daily from the server before VS, and plays practice when it cannot", async () => {
    // joined; today's veteran run is done, the recruit run is still to play
    const board = fixtureBoard(content, 'joined');
    const asked: string[] = [];
    const startRun = board.startRun;
    board.startRun = (d) => {
      asked.push(d);
      return startRun(d);
    };
    m = mount({ save: dailySave(), routes: [{ id: 'home' }], ...withBoard(board) });
    expect(m.q('[data-testid="home-board-counts"]')).not.toBeNull();
    m.click('[data-testid="play"]');
    await settle();
    expect(asked).toEqual(['recruit']);
    const top = m.router.current.value;
    expect(top.id).toBe('vs');
    expect(top.id === 'vs' && top.request.mode === 'daily' ? top.request.board?.attempt : null).toBe('fx');
    m.unmount();

    // the switch off: a warm-up, nothing asked of the server
    asked.length = 0;
    boardCounts.value = false;
    m = mount({ save: dailySave(), routes: [{ id: 'home' }], ...withBoard(board) });
    m.click('[data-testid="play"]');
    await settle();
    expect(asked).toEqual([]);
    const top2 = m.router.current.value;
    expect(top2.id === 'vs' && top2.request.mode === 'daily' ? (top2.request.board ?? null) : 'x').toBeNull();
  });

  it('a double tap on Play asks the server once, and Play shows it is loading meanwhile', async () => {
    const board = fixtureBoard(content, 'joined');
    const startRun = board.startRun;
    const asked: string[] = [];
    let answer: () => void = () => undefined;
    board.startRun = (d) => {
      asked.push(d);
      return new Promise((res) => (answer = () => void startRun(d).then(res)));
    };
    m = mount({ save: dailySave(), routes: [{ id: 'home' }], ...withBoard(board) });
    m.click('[data-testid="play"]');
    m.click('[data-testid="play"]');
    flush();
    expect(m.q('[data-testid="play"]')!.getAttribute('aria-busy')).toBe('true');
    m.click('[data-testid="play"]');
    await settle();
    expect(asked).toEqual(['recruit']);
    expect(m.router.current.value.id).toBe('home');
    answer();
    await settle();
    expect(asked).toEqual(['recruit']);
    expect(m.router.current.value.id).toBe('vs');
  });

  it('shows Checking, then the place, on the result of a leaderboard run', () => {
    const board = fixtureBoard(content, 'checking');
    const info = { ...fixtureResult(content, 'win'), board: { attempt: 'a1' } };
    m = mount({ routes: [{ id: 'home' }, { id: 'result', info }], ...withBoard(board) });
    expect(text(m.q('[data-testid="result-board"]')!)).toBe('Checking your run');
    m.unmount();
    m = mount({ routes: [{ id: 'home' }, { id: 'result', info }], ...withBoard(fixtureBoard(content, 'joined')) });
    expect(text(m.q('[data-testid="result-board"]')!)).toBe('134th today · Veteran');
    m.click('[data-testid="result-board"]');
    expect(m.router.current.value.id).toBe('leaderboard');
  });

  it('marks a leaderboard run on VS', () => {
    const request: MatchRequest = {
      mode: 'daily',
      difficulty: 'veteran',
      board: { attempt: 'fx', token: 'fx', nonce: 1, seed: 1, date: '2027-03-14', difficulty: 'veteran', deadline: 0 },
    };
    m = mount({ routes: [{ id: 'home' }, { id: 'vs', request, opponent: fixtureOpponent(content, 'daily') }], ...withBoard(fixtureBoard(content, 'joined')) });
    expect(text(m.q('[data-testid="vs-board"]')!)).toBe('Leaderboard run');
  });

  it('titles the pause menu of a running leaderboard run and drops its frozen clock', () => {
    m = mount({ routes: [{ id: 'home' }, { id: 'pause', info: { mode: 'daily', clockMs: 61_000, scouted: [], canRetreat: true, retreatAfterMs: 0, running: true } }] });
    expect(text(m.container)).toContain('The battle keeps running');
    expect(text(m.container)).toContain('Back to the battle');
    expect(text(m.container)).not.toContain('1:01');
    // its Retreat says what it costs; a practice run keeps the normal line
    m.click('[data-testid="pause-retreat"]');
    expect(text(m.q('[data-testid="retreat-confirm"]')!)).toContain(EN('ui.board.retreatBody'));
    m.unmount();
    m = mount({ routes: [{ id: 'home' }, { id: 'pause', info: { mode: 'daily', clockMs: 61_000, scouted: [], canRetreat: true, retreatAfterMs: 0 } }] });
    m.click('[data-testid="pause-retreat"]');
    expect(text(m.q('[data-testid="retreat-confirm"]')!)).toContain(EN('ui.pause.retreatBody'));
  });

  it("Play checks the player's War Plan while runs are closed, and leads Today's army (no check) once open", async () => {
    const broken = () => {
      const s = dailySave();
      const age = content.formats[content.dailyModifiers.challenge.format]!.ages[0]!;
      const plan = s.warPlans[0]!;
      const l = plan.loadouts[age]!;
      s.warPlans[0] = { ...plan, loadouts: { ...plan.loadouts, [age]: { ...l, units: l.units.map(() => null) } } };
      return s;
    };
    m = mount({ save: broken(), routes: [{ id: 'home' }], ...withBoard(fixtureBoard(content, 'closedJoined')) });
    m.click('[data-testid="play"]');
    await settle();
    expect(m.q('[data-testid="plan-blocked"]')).not.toBeNull();
    m.unmount();
    const board = fixtureBoard(content, 'joined');
    const asked: string[] = [];
    const startRun = board.startRun;
    board.startRun = (d) => {
      asked.push(d);
      return startRun(d);
    };
    m = mount({ save: broken(), routes: [{ id: 'home' }], ...withBoard(board) });
    m.click('[data-testid="play"]');
    await settle();
    expect(m.q('[data-testid="plan-blocked"]')).toBeNull();
    expect(asked).toEqual(['recruit']);
  });
});

describe('a stale board', () => {
  it('the open screen loads a view again when it turns stale', async () => {
    const base = fixtureBoard(content, 'joined');
    const views = signal(base.views.value);
    const loads: string[] = [];
    const board: BoardUi = { ...base, views, load: (k) => void loads.push(JSON.stringify(k)) };
    m = mount({ routes: [{ id: 'leaderboard' }], ...withBoard(board) });
    await settle();
    const first = loads.length;
    expect(first).toBeGreaterThan(0);
    const id = Object.keys(views.value).find((k) => k.startsWith('day:') && k.endsWith(':veteran'))!;
    flush(() => (views.value = { ...views.value, [id]: { ...views.value[id]!, stale: true } }));
    await settle();
    expect(loads.length).toBe(first + 1);
  });
});

describe('the shared words', () => {
  it('ordinals read 1st 2nd 3rd 4th 11th 12th 13th 21st 102nd', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 102].map((n) => ordinal(n, EN, 'en'))).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '102nd']);
  });

  it('says whether a run counts, or why it is practice', () => {
    const o = { locale: 'en' };
    expect(chanceLine({ kind: 'counts', oneMore: false }, true, EN, o)?.text).toContain('No pause');
    expect(chanceLine({ kind: 'counts', oneMore: false }, false, EN, o)?.text).toContain('Warm-up');
    expect(chanceLine({ kind: 'done', record: { date: '2027-03-14', difficulty: 'veteran', attempt: 'a1', status: 'listed' } }, true, EN, o)?.text).toContain('Practice');
  });
});
