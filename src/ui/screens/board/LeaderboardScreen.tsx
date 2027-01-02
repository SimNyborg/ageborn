/**
 * The Leaderboard (queue item 41, design 4.4, 6.2): a sub-screen of the Progress tab. Today and Season tabs in the
 * header; on the left the day's setup (the date, the AI General, Today's army, the modifier) and the Recruit,
 * Veteran and Warlord segments; on the right Around you or the Top 100, your row highlighted and kept in view, the
 * "You (not listed)" row, and calm empty, loading, offline and error states. Join is the one primary until the
 * player has joined; then "Play the Daily" is, while today's run at that difficulty is still open.
 *
 * Shown only while the leaderboard is switched on (`services.board`).
 */
import './leaderboard.css';
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Button, IconButton } from '../../components/Button';
import { Segmented } from '../../components/Controls';
import { AgeGlyph, CalendarIcon, CrownIcon, InfoIcon, PlayIcon, RobotIcon } from '../../components/icons';
import { ScreenFrame } from '../../components/Layout';
import { GeneralPortrait } from '../../components/Avatar';
import { Sheet } from '../../components/Modal';
import { Tabs } from '../../components/Tabs';
import { formatInt } from '../../components/format';
import type { DailyDifficulty, RouteOf } from '../../router';
import { useUi } from '../context';
import { dailyDifficulty, dailyDifficultyFlags, homeModeFlags } from '../model/homeMode';
import { JoinSheet } from './JoinSheet';
import { ageText, boardCounts, chanceLine, dayLabel, dayLines, generalName, monthLabel, ordinal, rowResult, signAge, signText } from './model';
import { boardKeyId, type BoardKey, type BoardRowView, type BoardUi, type BoardViewState } from './types';

const DIFFS: readonly DailyDifficulty[] = ['recruit', 'veteran', 'warlord'];
const DIFF_KEY: Readonly<Record<DailyDifficulty, string>> = { recruit: 'ui.mode.daily.recruit', veteran: 'ui.mode.daily.veteran', warlord: 'ui.mode.daily.warlord' };

type Tab = 'today' | 'season';
type View = 'around' | 'top';

export function LeaderboardScreen(p: { route: RouteOf<'leaderboard'> }) {
  const { t, router, services } = useUi();
  const board = services.board;
  if (!board) {
    // switched off while open (never in practice): nothing of the board shows
    return <ScreenFrame id="leaderboard" title={t('ui.board.title')} onBack={() => router.back()}>{null}</ScreenFrame>;
  }
  return <Leaderboard board={board} route={p.route} />;
}

function Leaderboard(p: { board: BoardUi; route: RouteOf<'leaderboard'> }) {
  const { t, router, save, content, locale, now, services } = useUi();
  const board = p.board;
  const st = board.state.value;
  const day = useMemo(() => board.today(), [board]);
  const month = useMemo(() => board.season(), [board]);
  const [tab, setTab] = useState<Tab>(p.route.tab ?? 'today');
  const [diff, setDiff] = useState<DailyDifficulty>(p.route.difficulty ?? dailyDifficulty(save.value, content));
  const [view, setView] = useState<View>('around');
  const [joining, setJoining] = useState(false);
  const [info, setInfo] = useState(false);

  const key: BoardKey = tab === 'today' ? { kind: 'day', date: day.date, difficulty: diff } : { kind: 'season', month };
  const id = boardKeyId(key);
  const v = board.views.value[id] ?? null;
  // a copy made stale (you joined, a run landed) loads again while the screen is open
  const stale = v?.stale === true;
  useEffect(() => board.load(key), [id, stale]);
  const listed = !!v?.around?.some((r) => r.mine);
  // Around you needs a row of your own; without one the Top 100 is the view
  const shown: View = listed ? view : 'top';

  // before the Field and Fort slots are both open the boards can be read, and the status line says when runs open;
  // nothing invites a run or a Join yet, and Today's army is not shown (the player's Daily is still their own)
  const open = board.runsOpen();
  const chance = tab === 'today' ? board.chance(diff) : null;
  const canPlay = !!st.joined && chance?.kind === 'counts';
  const lines = dayLines(day, content, t);

  const playDaily = () => {
    services.setUiFlags({ ...homeModeFlags('daily'), ...dailyDifficultyFlags(diff) });
    router.switchTab('battle', { id: 'home' });
  };

  const primary = !open ? null : !st.joined && st.ageOk !== false ? (
    <Button kind="primary" size="l" icon={<CrownIcon size={22} />} testid="board-join" onClick={() => setJoining(true)} pulse={!v || v.status !== 'loading'}>
      {t('ui.board.join')}
    </Button>
  ) : canPlay ? (
    <Button kind="primary" size="l" icon={<PlayIcon size={22} />} testid="board-play" onClick={playDaily}>
      {t('ui.board.playDaily')}
    </Button>
  ) : null;

  return (
    <ScreenFrame
      id="leaderboard"
      title={t('ui.board.title')}
      onBack={() => router.back()}
      right={
        <Tabs
          label={t('ui.board.title')}
          value={tab}
          onChange={setTab}
          items={[
            { value: 'today', label: t('ui.board.today'), testid: 'board-tab-today' },
            { value: 'season', label: t('ui.board.season'), testid: 'board-tab-season' },
          ]}
          testid="board-tabs"
        />
      }
      actions={{
        tertiary: <IconButton icon={<InfoIcon size={22} />} label={t('ui.board.howItWorks')} kind="tertiary" testid="board-info" onClick={() => setInfo(true)} />,
        ...(primary ? { primary } : {}),
        secondary: st.joined ? <span class="lb-me" data-testid="board-me"><SignPlate sign={st.joined.sign} /></span> : st.ageOk === false && open ? <span class="lb-note">{t('ui.board.under13Short')}</span> : undefined,
      }}
    >
      <div class="lb" data-testid="leaderboard" data-tab={tab}>
        <aside class="lb-side">
          {tab === 'today' ? (
            <>
              <div class="lb-day">
                <span class="lb-day__date"><CalendarIcon size={18} />{dayLabel(day.date, locale)}</span>
                <span class="lb-day__mod">{lines.modifier}</span>
              </div>
              <div class="lb-day__foe" data-testid="board-foe">
                {day.opponent ? <GeneralPortrait generalId={day.opponent} size={52} label={lines.opponent} /> : null}
                <span class="lb-day__foe-text">
                  <span class="lb-ai"><RobotIcon size={14} />{t('ui.ai.general')}</span>
                  <span class="lb-day__foe-name">{lines.opponent}</span>
                  {/* short screens: the army line joins the General block (the row below hides) */}
                  {open ? <span class="lb-day__foe-army">{lines.army}</span> : null}
                </span>
              </div>
              {open ? (
                <div class="lb-day__army" data-testid="board-army">
                  {day.army ? <GeneralPortrait generalId={day.army} size={34} label={generalName(content, day.army, t)} /> : null}
                  <span>{lines.army}</span>
                </div>
              ) : null}
              <Segmented
                label={t('ui.mode.daily.difficulty')}
                value={diff}
                onChange={setDiff}
                options={DIFFS.map((d) => ({ value: d, label: t(DIFF_KEY[d]) }))}
                testid="board-difficulty"
                size="sm"
              />
              {/* one status line: the day's result when there is one, else whether the next run counts or why not */}
              {dayRun(board, diff, day.date) ? <MyDay board={board} diff={diff} date={day.date} /> : <ChanceNote board={board} diff={diff} />}
            </>
          ) : (
            <>
              <div class="lb-day">
                <span class="lb-day__date"><CalendarIcon size={18} />{monthLabel(month, locale)}</span>
              </div>
              {/* while runs are closed no day of the player's adds up yet: the opening line instead of the rule */}
              <p class="lb-day__rule" data-testid="board-season-rule">{open ? t('ui.board.seasonRule') : t('ui.board.opensAt', { unlock: t('army.fortSlot.locked') })}</p>
              <MySeason board={board} month={month} />
            </>
          )}
        </aside>
        <section class="lb-main">
          <div class="lb-main__head">
            {listed ? (
              <Segmented
                label={t('ui.board.view')}
                value={view}
                onChange={setView}
                options={[
                  { value: 'around' as const, label: t('ui.board.aroundYou') },
                  { value: 'top' as const, label: t('ui.board.top') },
                ]}
                testid="board-view"
                size="sm"
              />
            ) : (
              <span class="lb-main__label">{t('ui.board.top')}</span>
            )}
            <Freshness v={v} onRetry={() => board.load(key, { force: true })} />
          </div>
          <BoardList v={v} view={shown} tab={tab} onRetry={() => board.load(key, { force: true })} now={now()} />
        </section>
      </div>
      {joining ? <JoinSheet board={board} onClose={() => setJoining(false)} /> : null}
      {info ? (
        <Sheet title={t('ui.board.howItWorks')} onClose={() => setInfo(false)} testid="board-info-sheet" info>
          <p class="lb-info">{t('ui.board.info')}</p>
          <p class="lb-info lb-info--small">{t('ui.ai.boardReal')}</p>
        </Sheet>
      ) : null}
    </ScreenFrame>
  );
}

/** The call sign on its small plate: the first word's age emblem, the words and the number. */
export function SignPlate(p: { sign: { a: string; b: string; n?: number }; size?: 'sm' | 'md' }) {
  const { t } = useUi();
  const age = signAge(p.sign);
  return (
    <span class={`lb-sign lb-sign--${p.size ?? 'sm'}`}>
      {age ? (
        <span class="lb-sign__emblem" data-age={age} aria-hidden="true">
          <AgeGlyph age={age} size={p.size === 'md' ? 22 : 17} />
        </span>
      ) : null}
      <span class="lb-sign__text">{signText(p.sign, t)}</span>
    </span>
  );
}

/** The player's own line for the day: placed, checking, not listed, or nothing yet. */
/** The day's leaderboard run at this difficulty that has a result to show (sent, checking, listed or held). */
function dayRun(board: BoardUi, diff: DailyDifficulty, date: string) {
  return board.runs.value.find((r) => r.date === date && r.difficulty === diff && r.status !== 'started' && r.status !== 'practice') ?? null;
}

function MyDay(p: { board: BoardUi; diff: DailyDifficulty; date: string }) {
  const { t, locale } = useUi();
  const run = dayRun(p.board, p.diff, p.date);
  if (!run) return null;
  const text =
    run.status === 'listed' && run.place
      ? t('ui.board.placedShort', { place: ordinal(run.place, t, locale), points: formatInt(run.points ?? 0, locale) })
      : run.status === 'held' || run.status === 'unchecked'
        ? t('ui.board.held')
        : t('ui.board.checking');
  return (
    <p class={`lb-mine lb-mine--${run.status}`} data-testid="board-myday">
      {text}
    </p>
  );
}

/** Whether the next Daily at this difficulty counts, or why it is practice (the line Home shows too). */
function ChanceNote(p: { board: BoardUi; diff: DailyDifficulty }) {
  const { t, locale } = useUi();
  const st = p.board.state.value;
  // the opening line shows joined or not; every other line is for a player who joined
  if (!st.joined && p.board.runsOpen()) return null;
  const line = chanceLine(p.board.chance(p.diff), boardCounts.value, t, { locale, ...(st.full ? { resetsAt: st.full.resetsAt } : {}) });
  // "No pause, even in another tab." belongs where the run starts (Home) and in the run, not beside the board
  if (!line || line.key === 'rules') return null;
  return (
    <p class={`lb-chance${line.tone === 'go' ? ' is-counts' : ''}`} data-testid="board-chance">
      {line.text}
    </p>
  );
}

function MySeason(p: { board: BoardUi; month: string }) {
  const { t, locale } = useUi();
  const v = p.board.views.value[boardKeyId({ kind: 'season', month: p.month })];
  const me = v?.around?.find((r) => r.mine);
  if (!me) return null;
  const days = Math.min(SEASON_DAYS, me.days ?? 0);
  return (
    <div class="lb-mine lb-mine--listed lb-mine--season" data-testid="board-myseason">
      <span class="lb-days" role="img" aria-label={t('ui.board.days', { n: days })}>
        {Array.from({ length: SEASON_DAYS }, (_, i) => (
          <i key={i} class={i < days ? 'is-on' : ''} style={{ '--i': i }} />
        ))}
      </span>
      {t('ui.board.placedShort', { place: ordinal(me.place, t, locale), points: formatInt(me.points, locale) })}
    </div>
  );
}

/** A season adds up a player's best 10 days (design 3.3; meta SEASON_BEST_DAYS, which ui may not import). */
const SEASON_DAYS = 10;

/** "Updated 3 min ago" while the copy is good; the offline line and Retry when the last fetch failed. */
function Freshness(p: { v: BoardViewState | null; onRetry: () => void }) {
  const { t, locale, now } = useUi();
  const v = p.v;
  if (!v || v.fetchedAt === null) return null;
  if (v.status === 'loading') return <span class="lb-fresh">{t('ui.board.loading')}</span>;
  if (v.error)
    return (
      <span class="lb-fresh lb-fresh--off" data-testid="board-offline">
        {v.error === 'offline' ? t('ui.board.offlineCopy', { age: ageText(v.fetchedAt, now(), t, locale) }) : t('ui.board.staleCopy', { age: ageText(v.fetchedAt, now(), t, locale) })}
        <button type="button" class="lb-retry" onClick={p.onRetry} data-testid="board-retry">
          {t('ui.board.retry')}
        </button>
      </span>
    );
  return <span class="lb-fresh">{ageText(v.fetchedAt, now(), t, locale)}</span>;
}

function BoardList(p: { v: BoardViewState | null; view: View; tab: Tab; onRetry: () => void; now: number }) {
  const { t, locale } = useUi();
  const v = p.v;
  const listRef = useRef<HTMLOListElement>(null);
  // Around you opens with your row in the middle of the list, not pinned under rows you cannot see
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>('.lb-row--mine:not(.lb-row--pinned)');
    if (!list || !row) return;
    // Your row is sticky, so its own offsetTop is where it sticks; the row above it gives where it sits.
    // The list is position: relative, so offsets are measured from the list itself.
    const prev = row.previousElementSibling as HTMLElement | null;
    const top = prev ? prev.offsetTop + prev.offsetHeight + 4 : 0;
    list.scrollTop = top - (list.clientHeight - row.offsetHeight) / 2;
  }, [p.view, p.tab, v?.fetchedAt]);
  if (!v || (v.status === 'loading' && v.fetchedAt === null)) {
    return (
      <ol class="lb-list lb-list--loading" aria-busy="true" data-testid="board-loading">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} class="lb-row lb-row--ghost" style={{ '--i': i }} />
        ))}
      </ol>
    );
  }
  if (v.status === 'error' && v.fetchedAt === null) {
    return (
      <div class="lb-empty" data-testid="board-error">
        <p>{v.error === 'offline' ? t('ui.board.offlineNone') : t('ui.board.errorNone')}</p>
        <Button kind="secondary" size="m" onClick={p.onRetry} testid="board-retry">
          {t('ui.board.retry')}
        </Button>
      </div>
    );
  }
  const rows = p.view === 'around' && v.around ? v.around : v.top;
  const mine = v.around?.find((r) => r.mine) ?? null;
  const mineInList = !!mine && rows.some((r) => r.rid === mine.rid);
  if (rows.length === 0 && !v.notListed) {
    return (
      <div class="lb-empty" data-testid="board-empty">
        <span class="lb-empty__icon"><CrownIcon size={40} /></span>
        <p>{p.tab === 'today' ? t('ui.board.empty') : t('ui.board.emptySeason')}</p>
      </div>
    );
  }
  let pinned: ComponentChildren = null;
  if (mine && !mineInList) pinned = <Row row={mine} i={0} pinned />;
  else if (!mine && v.notListed)
    pinned = (
      <li class="lb-row lb-row--ghostme lb-row--pinned" data-testid="board-notlisted">
        <span class="lb-row__place ui-num">{v.notListed.place === null ? t('ui.board.outsidePlace') : ordinal(v.notListed.place, t, locale)}</span>
        <span class="lb-row__who">
          <span class="lb-row__name">{t('ui.board.notListed')}</span>
          <span class="lb-row__res">{v.notListed.place === null ? t('ui.board.outsideTop') : t('ui.board.notListedWhy')}</span>
        </span>
        <span class="lb-row__pts ui-num">{formatInt(v.notListed.points, locale)}</span>
      </li>
    );
  return (
    <ol class="lb-list" data-testid="board-list" data-view={p.view} key={`${p.view}`} ref={listRef}>
      {rows.map((r, i) => (
        <Row key={r.rid} row={r} i={i} />
      ))}
      {pinned}
    </ol>
  );
}

function Row(p: { row: BoardRowView; i: number; pinned?: boolean }) {
  const { t, locale } = useUi();
  const r = p.row;
  const medal = r.place <= 3 ? ` lb-row--m${r.place}` : '';
  return (
    <li
      class={`lb-row${medal}${r.mine ? ' lb-row--mine' : ''}${p.pinned ? ' lb-row--pinned' : ''}`}
      style={{ '--i': Math.min(p.i, 12) }}
      data-testid={r.mine ? 'board-row-mine' : 'board-row'}
      aria-current={r.mine ? 'true' : undefined}
    >
      <span class="lb-row__place ui-num">{r.place <= 3 ? <span class="lb-row__medal">{formatInt(r.place, locale)}</span> : ordinal(r.place, t, locale)}</span>
      <span class="lb-row__who">
        <span class="lb-row__name">
          <SignPlate sign={r.sign} />
          {r.mine ? <span class="lb-row__you">{t('ui.board.you')}</span> : null}
        </span>
        <span class="lb-row__res">{rowResult(r, t, locale)}</span>
      </span>
      <span class="lb-row__pts ui-num">{formatInt(r.points, locale)}</span>
    </li>
  );
}
