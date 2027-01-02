/**
 * The Progress tab (S13, ui-plan 4.1b): every long-term goal in one home. Goals (the quests with their
 * Claim and Swap, the queue rule as a caption, and the War Chest) on the left, and on the right the other
 * long-term records as rows that open their screens: Trophy Road (from Ladder, War Path level 6), the
 * Leaderboard (item 41, while it is on), Feats and the Record (Profile). Item 61 (finding 13) took out the
 * War Path stars and Card Album rows: the War Path map and Army's Album are their homes.
 */
import '../home/home.css';
import './progress.css';
import type { ComponentChildren } from 'preact';
import { ScreenFrame } from '../../components/Layout';
import { CrownIcon, ProfileIcon, RoadIcon, TrophyIcon } from '../../components/icons';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { boardShown, ordinal } from '../board/model';
import type { BoardUi } from '../board/types';
import { QuestsPanel, RoadBar } from '../home/parts';
import { featureOpen } from '../model/warPath';

function Row(p: { icon: ComponentChildren; title: string; value?: string; onClick: () => void; testid: string }) {
  return (
    <button type="button" class="prog-row" data-testid={p.testid} onClick={p.onClick}>
      <span class="prog-row__icon">{p.icon}</span>
      <span class="prog-row__title">{p.title}</span>
      {p.value ? <span class="prog-row__value ui-num">{p.value}</span> : null}
      <svg class="prog-row__chev" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
  );
}

/** The Leaderboard card: today's best place or the season's, or Join (design 6.2). */
function BoardRow(p: { board: BoardUi }) {
  const { t, router, locale } = useUi();
  const st = p.board.state.value;
  const today = p.board.today().date;
  const best = p.board.runs.value
    .filter((r) => r.date === today && r.status === 'listed' && r.place)
    .reduce<number | null>((m, r) => (m === null || r.place! < m ? r.place! : m), null);
  // no Join before the Field and Fort slots open: there is nothing to join for yet
  const value = !st.joined ? (p.board.runsOpen() ? t('ui.board.cardJoin') : undefined) : best !== null ? t('ui.board.cardPlaced', { place: ordinal(best, t, locale) }) : undefined;
  return <Row testid="progress-board" icon={<CrownIcon size={26} />} title={t('ui.board.card')} {...(value ? { value } : {})} onClick={() => router.go({ id: 'leaderboard' })} />;
}

export function ProgressScreen(_p: { route: RouteOf<'progress'> }) {
  const { t, router, save, content, services } = useUi();
  const s = save.value;
  // Queue item 41: the Leaderboard card, with the Daily (6 wins), only while the leaderboard is switched on
  // and only once it is of use: runs open, or joined (BOARD-SLOTS-3)
  const board = boardShown(services.board) && featureOpen(s, content, 'daily') ? services.board : null;
  return (
    <ScreenFrame id="progress" title={t('warPath.ui.progressTitle')} onBack={router.showsBack.value ? () => router.back() : undefined}>
      <div class="prog" data-testid="progress-tab">
        <div class="prog__goals">
          <QuestsPanel />
        </div>
        <div class="prog__side">
          {featureOpen(s, content, 'ladder') ? <RoadBar /> : null}
          {board ? <BoardRow board={board} /> : null}
          <Row testid="progress-feats" icon={<TrophyIcon size={26} />} title={t('warPath.ui.feats')} onClick={() => router.go({ id: 'collection', tab: 'feats' })} />
          <Row testid="progress-record" icon={<ProfileIcon size={26} />} title={t('warPath.ui.record')} onClick={() => router.go({ id: 'profile' })} />
          {featureOpen(s, content, 'ladder') ? null : (
            <Row testid="progress-road" icon={<RoadIcon size={26} />} title={t('warPath.ui.trophyRoad')} onClick={() => router.go({ id: 'trophyRoad' })} />
          )}
        </div>
      </div>
    </ScreenFrame>
  );
}
