/**
 * Profile's Rank card (queue item 9; design item9-item1 6.1, 6.11): the badge, the rank and its army, "13 of 40", the
 * bar to the next rank, the nine service frames as a strip, the info panel and the list of all ranks. Shown only while
 * the ranks switch is on.
 */
import { useState } from 'preact/hooks';
import { Avatar } from '../../components/Avatar';
import { IconButton, Button } from '../../components/Button';
import { InfoIcon } from '../../components/icons';
import { Panel } from '../../components/Layout';
import { ProgressBar } from '../../components/Meters';
import { Modal } from '../../components/Modal';
import { RankBadge } from '../../components/ranks/RankBadge';
import { badgeForRank } from '../../components/ranks/rankBadgeArt';
import { FRAME_COLORS } from '../../components/avatar/ProfileArt';
import { formatInt } from '../../components/format';
import { useUi } from '../context';
import { rankCardView, rankLabel, toNextText } from '../model/ranks';

export function RankCard() {
  const { save, content, t, locale } = useUi();
  const s = save.value;
  const v = rankCardView(s, content);
  const [info, setInfo] = useState(false);
  const [all, setAll] = useState(false);
  const army = t(content.ranks.armyKeys[v.rank.army]);
  return (
    <Panel
      class="prof-rank"
      title={t('ui.rank.title')}
      testid="profile-rank"
      labelledBy="prof-rank-title"
      actions={<IconButton kind="tertiary" icon={<InfoIcon size={22} />} label={t('ui.rank.infoLabel')} testid="rank-info" onClick={() => setInfo(true)} />}
    >
      <div class="prof-rank__head">
        <RankBadge {...badgeForRank(v.rank.index)} size={64} label={rankLabel(t, content, v.rank)} class="prof-rank__badge" testid="rank-badge" />
        <div class="prof-rank__text">
          <b class="prof-rank__name" data-testid="rank-name">
            {t(v.rank.nameKey)}
          </b>
          <span class="prof-rank__army">
            {army} · {t('ui.rank.ofTotal', { n: v.rank.index, max: v.max })}
          </span>
          <small class="prof-rank__line">{t(v.rank.lineKey)}</small>
        </div>
      </div>
      <div class="prof-rank__next" data-testid="rank-next">
        {v.next ? <ProgressBar value={v.into} max={v.span} tone="gold" label={toNextText(t, v)} /> : null}
        <span class="prof-rank__left ui-num">{toNextText(t, v)}</span>
      </div>
      <div class="prof-rank__frames" aria-label={t('ui.rank.frames')} role="list" data-testid="rank-frames">
        {v.frames.map((f) => {
          const name = t(f.def.nameKey);
          const lock = t('ui.rank.locked', { n: f.rank.index, name: t(f.rank.nameKey) });
          return (
            <span key={f.def.id} role="listitem" class={`prof-rank__frame${f.owned ? ' is-owned' : ''}`} title={f.owned ? name : `${name}. ${lock}`} data-testid={`rank-frame-${f.def.id}`}>
              <Avatar spec={s.profile.avatar} size={40} crop="head" ring={f.def.id} frameColor={FRAME_COLORS[f.def.id] ?? FRAME_COLORS.none!} label={f.owned ? name : `${name}. ${lock}`} />
            </span>
          );
        })}
      </div>
      <Button kind="secondary" size="s" class="prof-rank__all" testid="rank-all" onClick={() => setAll(true)}>
        {t('ui.rank.seeAll')}
      </Button>
      {info ? (
        <Modal title={t('ui.rank.title')} size="sm" onClose={() => setInfo(false)} testid="rank-info-modal" icon={<InfoIcon size={28} />}>
          <p>{t('ui.rank.info')}</p>
        </Modal>
      ) : null}
      {all ? (
        <Modal title={t('ui.rank.all')} size="md" onClose={() => setAll(false)} testid="rank-all-modal">
          <ol class="rank-list">
            {content.ranks.list.flatMap((r, i) => {
              const head = i === 0 || content.ranks.list[i - 1]!.army !== r.army;
              const mine = r.index === v.rank.index;
              const reached = r.index <= v.rank.index;
              const row = (
                <li key={r.id} class={`rank-list__row${mine ? ' is-mine' : ''}${reached ? ' is-reached' : ''}`} data-testid={`rank-row-${r.id}`}>
                  <RankBadge {...badgeForRank(r.index)} size={32} label={rankLabel(t, content, r)} />
                  <span class="rank-list__name">
                    <b>{t(r.nameKey)}</b>
                    {mine ? <small class="rank-list__yours">{t('ui.rank.yours')}</small> : null}
                  </span>
                  <span class="rank-list__wins ui-num">{t('ui.rank.wins', { n: formatInt(r.wins, locale) })}</span>
                </li>
              );
              return head
                ? [
                    <li key={`army-${r.army}`} class="rank-list__army">
                      {t(content.ranks.armyKeys[r.army])}
                    </li>,
                    row,
                  ]
                : [row];
            })}
          </ol>
        </Modal>
      ) : null}
    </Panel>
  );
}
