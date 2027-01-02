/**
 * A leaderboard in memory for the dev screen gallery and tests (queue item 41): every state the screens draw
 * (not joined, listed, not listed, empty, offline, loading, an error, under 13, full, a season), with made-up call
 * signs built from the real word lists. Actions answer at once, locally.
 */
import { computed, signal } from '@preact/signals';
import type { BoardDifficulty, BoardRunRecord } from '@/contracts';
import { CALL_SIGN_FIRST, CALL_SIGN_SECOND, type Content } from '@/content';
import { boardKeyId, type BoardDay, type BoardKey, type BoardRowView, type BoardState, type BoardUi, type BoardViewState, type CallSign, type RunChance } from '../board/types';
import { FIXTURE_NOW } from './saves';

/** `closed` and `closedJoined`: the Field and Fort slots are not both open yet (not joined, joined on another device). */
export type BoardFixture = 'new' | 'joined' | 'notListed' | 'empty' | 'offline' | 'loading' | 'error' | 'under13' | 'full' | 'checking' | 'held' | 'closed' | 'closedJoined';

export const BOARD_FIXTURES: readonly BoardFixture[] = ['new', 'joined', 'notListed', 'empty', 'offline', 'loading', 'error', 'under13', 'full', 'checking', 'held', 'closed', 'closedJoined'];

export const FIXTURE_DATE = '2027-03-14';
const MONTH = FIXTURE_DATE.slice(0, 7);
const ME: CallSign = { a: 'flint', b: 'marmot', n: 27 };

/** A small deterministic generator, so the gallery shows the same rows every time. */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1_664_525) + 1_013_904_223) >>> 0;
    return s / 4_294_967_296;
  };
}

function signAt(rand: () => number): CallSign {
  const firsts = Object.keys(CALL_SIGN_FIRST);
  return {
    a: firsts[Math.floor(rand() * firsts.length)]!,
    b: CALL_SIGN_SECOND[Math.floor(rand() * CALL_SIGN_SECOND.length)]!,
    n: 10 + Math.floor(rand() * 89),
  };
}

/** A day board's rows from `from` (place) down, points falling, wins first; ties share a place. */
function dayRows(from: number, count: number, topPts: number, seed: number): BoardRowView[] {
  const rand = lcg(seed);
  const out: BoardRowView[] = [];
  let pts = topPts;
  let place = from;
  for (let i = 0; i < count; i += 1) {
    const step = i === 0 ? 0 : Math.floor(rand() * 9);
    pts -= step;
    if (step > 0 || i === 0) place = from + i;
    const won = pts > 150;
    out.push({
      place,
      rid: `r${seed}-${i}`,
      sign: signAt(rand),
      points: pts,
      r: won ? 'w' : 'l',
      tick: won ? 6_800 + Math.floor(rand() * 6_000) : 15_000,
      base: won ? 8 + Math.floor(rand() * 85) : 0,
      foe: won ? 0 : Math.max(0, 100 - pts * 2),
    });
  }
  return out;
}

function seasonRows(from: number, count: number, topPts: number, seed: number): BoardRowView[] {
  return dayRows(from, count, topPts, seed).map((r) => ({ place: r.place, rid: r.rid, sign: r.sign, points: r.points * 9, days: 10 }));
}

function view(o: Partial<BoardViewState>): BoardViewState {
  return { status: 'ready', top: [], around: null, notListed: null, fetchedAt: FIXTURE_NOW - 3 * 60_000, error: null, ...o };
}

/** Five rows above yours (more points), yours, five below (fewer). */
function aroundWithMe(seed: number, at: number, points: number, season = false): BoardRowView[] {
  const above = dayRows(at - 5, 5, points + 5 + 4 * 6, seed).map((r, i, all) => ({ ...r, points: points + (all.length - i) * 5 - (i % 2), place: at - 5 + i }));
  const below = dayRows(at + 1, 5, points - 3, seed + 1).map((r, i) => ({ ...r, points: points - 3 - i * 4, place: at + 1 + i }));
  const me: BoardRowView = season ? { place: at, rid: 'me', sign: ME, points, days: 8, mine: true } : { place: at, rid: 'me', sign: ME, points, r: 'w', tick: 9_020, base: 48, mine: true };
  const strip = (r: BoardRowView): BoardRowView => (season ? { place: r.place, rid: r.rid, sign: r.sign, points: r.points, days: 10 } : r);
  return [...above.map(strip), me, ...below.map(strip)];
}

export function fixtureBoard(content: Content, fixture: BoardFixture = 'joined'): BoardUi {
  const joined = fixture === 'joined' || fixture === 'offline' || fixture === 'full' || fixture === 'checking' || fixture === 'held' || fixture === 'empty' || fixture === 'error' || fixture === 'loading' || fixture === 'closedJoined';
  const open = fixture !== 'closed' && fixture !== 'closedJoined';
  const draw = content.dailyModifiers;
  const generals = content.generals.order.filter((g) => !content.generals.list[g].scripted && !content.generals.list[g].mirror);
  // the gallery's Daily opponent is the fixture General (`fixtureOpponent('general')`, Captain Kettle), so the board's
  // day names the same foe and leads another General's army, as the real day never pairs a General with itself
  const foe = generals.includes('kettle') ? 'kettle' : (generals[0] ?? '');
  const day: BoardDay = {
    date: FIXTURE_DATE,
    opponent: foe,
    army: generals.find((g) => g !== foe && g !== generals[1]) ?? generals.find((g) => g !== foe) ?? '',
    modifier: draw.order[2] ?? draw.order[0] ?? '',
  };
  const state = signal<BoardState>({
    joined: joined ? { sign: ME, joinedAt: FIXTURE_NOW - 20 * 86_400_000 } : null,
    ageOk: fixture === 'under13' ? false : joined ? true : null,
    online: fixture === 'offline' ? false : true,
    full: fixture === 'full' ? { joins: true, runs: true, resetsAt: FIXTURE_NOW + 5 * 3_600_000 } : null,
    needsReload: false,
  });
  const runList: BoardRunRecord[] =
    fixture === 'joined'
      ? [{ date: FIXTURE_DATE, difficulty: 'veteran', attempt: 'a1', status: 'listed', points: 398, place: 134 }]
      : fixture === 'checking'
        ? [{ date: FIXTURE_DATE, difficulty: 'veteran', attempt: 'a1', status: 'checking' }]
        : fixture === 'held'
          ? [{ date: FIXTURE_DATE, difficulty: 'veteran', attempt: 'a1', status: 'held' }]
          : [];
  const runs = signal<readonly BoardRunRecord[]>(runList);

  const views: Record<string, BoardViewState> = {};
  for (const [i, d] of (['recruit', 'veteran', 'warlord'] as const).entries()) {
    const id = boardKeyId({ kind: 'day', date: FIXTURE_DATE, difficulty: d });
    const top = dayRows(1, 100, [318, 452, 489][i]!, 11 + i);
    if (fixture === 'empty') views[id] = view({ top: [] });
    else if (fixture === 'loading') views[id] = view({ status: 'loading', fetchedAt: null });
    else if (fixture === 'error') views[id] = view({ status: 'error', fetchedAt: null, error: 'serverError' });
    else if (fixture === 'offline') views[id] = view({ top, around: d === 'veteran' ? aroundWithMe(40 + i, 134, 398) : null, error: 'offline', fetchedAt: FIXTURE_NOW - 42 * 60_000 });
    else if (fixture === 'notListed' || fixture === 'under13') views[id] = view({ top, notListed: d === 'veteran' ? (fixture === 'under13' ? { points: 241, place: null } : { points: 412, place: 87 }) : null });
    else if (fixture === 'new') views[id] = view({ top });
    else views[id] = view({ top, around: d === 'veteran' ? aroundWithMe(40 + i, 134, 398) : null });
  }
  const sTop = seasonRows(1, 100, 470, 77);
  views[boardKeyId({ kind: 'season', month: MONTH })] =
    fixture === 'empty' || fixture === 'loading' || fixture === 'error'
      ? views[boardKeyId({ kind: 'day', date: FIXTURE_DATE, difficulty: 'veteran' })]!
      : view({ top: sTop, around: joined && fixture !== 'offline' ? aroundWithMe(78, 57, 2_884, true) : null, frozen: false, last: null });
  const viewSig = signal<Record<string, BoardViewState>>(views);

  const chance = (difficulty: BoardDifficulty): RunChance => {
    if (!open) return { kind: 'practice', why: 'slots' };
    const st = state.peek();
    if (!st.joined) return { kind: 'practice', why: st.ageOk === false ? 'under13' : 'notJoined' };
    if (fixture === 'offline') return { kind: 'practice', why: 'offline' };
    if (fixture === 'full') return { kind: 'practice', why: 'full' };
    const done = runs.peek().find((r) => r.date === FIXTURE_DATE && r.difficulty === difficulty && r.status !== 'started');
    return done ? { kind: 'done', record: done } : { kind: 'counts', oneMore: false };
  };

  let rolls = 0;
  return {
    runsOpen: () => open,
    state: computed(() => state.value),
    runs: computed(() => runs.value),
    views: computed(() => viewSig.value),
    today: () => day,
    season: () => MONTH,
    load: (_k: BoardKey) => undefined,
    chance,
    startRun: async (difficulty) => ({ ok: true, ticket: { attempt: 'fx', token: 'fx', nonce: 1, seed: 1, date: FIXTURE_DATE, difficulty, deadline: FIXTURE_NOW + 3_600_000 } }),
    setAge: (ok) => (state.value = { ...state.peek(), ageOk: ok }),
    join: async (a, b) => {
      state.value = { ...state.peek(), joined: { sign: { a, b, n: 27 }, joinedAt: FIXTURE_NOW } };
      return { ok: true };
    },
    rename: async (a, b) => {
      const j = state.peek().joined;
      if (j) state.value = { ...state.peek(), joined: { ...j, sign: { a, b, n: 41 } } };
      return { ok: true };
    },
    leave: async () => {
      state.value = { ...state.peek(), joined: null };
      return { ok: true };
    },
    code: () => (state.peek().joined ? 'K7MPQ-4XRTD-9HWNB-3CZEF-UVG2A' : null),
    enterCode: async () => (state.peek().ageOk ? { ok: false, reason: 'badCode' } : { ok: false, reason: 'age' }),
    myData: async () => ({
      ok: true,
      data: { sign: state.peek().joined?.sign ?? ME, joinedAt: FIXTURE_NOW - 20 * 86_400_000, lastRunAt: FIXTURE_NOW - 3_600_000, runs: runList.map((r) => ({ date: r.date, difficulty: r.difficulty, status: r.status, ...(r.points !== undefined ? { points: r.points } : {}) })), rows: 2 },
    }),
    roll: () => {
      const rand = lcg(900 + rolls++);
      const s = signAt(rand);
      return { a: s.a, b: s.b };
    },
  };
}
