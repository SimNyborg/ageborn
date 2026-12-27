/**
 * Profile (A9 #13, A6.1): the editable auto name, the look (face avatar or a unit portrait, banner,
 * frame, title), stats (trophies and arena, wins and losses by AI tier, favourite card, collection,
 * foils, Codex Level, Conquest stars, fastest win, Future Age reached, Legendaries) and the history
 * of the last 20 matches, each with a replay and an "AI" marker (A7.1). No login, no account.
 */
import './profile.css';
import { formatNameKey, titleNameKey, titleUnlockKey } from '@/content/keys';
import { CONQUEST_FOLD_LIVE, conquerorTrack } from '@/content/conquestFold';
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { avatar as avatarTables } from '@/content/raw/avatar';
import { Avatar } from '../../components/Avatar';
import { AvatarItemArt, useCosmeticImage } from '../../components/cosmeticArt';
import { ClothFlag } from '../../components/ClothFlag';
import { useKit } from '../../components/kit';
import { BannerArt, FRAME_COLORS, TitleRibbon, titleTier } from '../../components/avatar/ProfileArt';
import { Button, IconButton } from '../../components/Button';
import { CardTile } from '../../components/CardTile';
import { AiBadge, Pill } from '../../components/Chips';
import { formatClock, formatInt, tierLabel, tierWord, withoutAiPrefix } from '../../components/format';
import { CardsIcon, CastleIcon, CheckIcon, CrownIcon, PencilIcon, ReplayIcon, RobotIcon, StarIcon, SwordsIcon, TrophyIcon } from '../../components/icons';
import { KeyStats, More, type KeyStat } from '../../components/KeyStats';
import { Empty, Panel, ScreenFrame } from '../../components/Layout';
import { ProgressBar } from '../../components/Meters';
import { Modal } from '../../components/Modal';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { cardTile } from '../model/cards';
import { findItem } from '../model/cosmetics';
import { collectionMilestones, historyRows, profileView } from '../model/profile';
import { isTesterProfile } from '../model/tester';
import { rankLabel, rankProgress, ranksOn } from '../model/ranks';
import { RankSeat } from '../../components/ranks/RankBadge';
import { badgeForRank } from '../../components/ranks/rankBadgeArt';
import { RankCard } from './RankCard';
import { isFounderTitle, wornFrame } from '../founder/lazy';
import { FounderCardSlot } from '../founder/slots';

const RESULT_KEYS = { win: 'ui.profile.win', loss: 'ui.profile.loss', draw: 'ui.profile.draw' } as const;

/** The named Legendary wearable a collection milestone's title also earns (AUDIT §6.5). */
function milestoneWearable(title: string): { id: string; nameKey: string } | undefined {
  return avatarTables.parts.find((x) => x.source.kind === 'title' && x.source.title === title);
}

function NameModal(p: { name: string; onSave: (n: string) => void; onClose: () => void }) {
  const { t } = useUi();
  const [v, setV] = useState(p.name);
  const trimmed = v.trim();
  return (
    <Modal
      title={t('ui.profile.editName')}
      size="sm"
      onClose={p.onClose}
      testid="edit-name"
      footer={
        <Button kind="progress" disabled={trimmed.length === 0} testid="name-save" onClick={() => p.onSave(trimmed)}>
          {t('ui.common.done')}
        </Button>
      }
    >
      <label class="ui-field">
        <span>{t('ui.profile.name')}</span>
        <input
          class="ui-input"
          value={v}
          maxLength={20}
          data-autofocus=""
          onInput={(e) => setV((e.currentTarget as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && trimmed.length > 0) p.onSave(trimmed);
          }}
        />
      </label>
    </Modal>
  );
}

/**
 * The flag the player flies, waving on a small pole at the corner of the profile card, with the Flag
 * Atlas count under it (PLAN 2d "Profile header"). A tap opens the Atlas on that flag; with no flag yet
 * an empty dashed cloth invites the first pick.
 */
function ProfileFlag(p: { reduce: boolean }) {
  const { t, locale, router, services, content } = useUi();
  const art = useCosmeticImage();
  // the game's Reduce motion or the OS's (the kit has both): the cloth rests still
  const kit = useKit();
  const still = p.reduce || kit.reduceMotion;
  const atlas = services.flagAtlasProgress();
  const key = atlas.equipped;
  const item = key ? findItem(content, key) : undefined;
  const url = key && art ? art(key, { size: 'big' }) : null;
  const name = item ? t(item.nameKey) : t('cosmetic.flagAtlas.profileNone');
  const count = t('cosmetic.flagAtlas.profileAtlas', { n: formatInt(atlas.owned, locale), max: formatInt(atlas.total, locale) });
  return (
    <button
      type="button"
      class={`prof-flag${url ? '' : ' is-empty'}${p.reduce ? ' is-still' : ''}`}
      data-testid="profile-flag"
      data-flag={key ?? ''}
      aria-label={`${name}, ${count}`}
      onClick={() => router.go(key ? { id: 'flagAtlas', flag: key } : { id: 'flagAtlas' })}
    >
      <span class="prof-flag__pole" aria-hidden="true" />
      <span class="prof-flag__cloth" aria-hidden="true">
        {/* the flag waves like the lane's cloth (queue item 37); still under Reduce motion */}
        {url ? <ClothFlag src={url} aspect={3 / 4} widthPx={48} still={still} outline /> : <span class="prof-flag__plus">+</span>}
      </span>
      <span class="prof-flag__count ui-num" aria-hidden="true">
        {formatInt(atlas.owned, locale)}/{formatInt(atlas.total, locale)}
      </span>
    </button>
  );
}

/** One row of "More stats": the label, then the figure; the icon only where the game has one for it. */
function Stat(p: { label: string; value: string; icon?: ComponentChildren; testid?: string }) {
  return (
    <div class="prof-stat" data-testid={p.testid}>
      <span class="prof-stat__icon" aria-hidden="true">
        {p.icon}
      </span>
      <span class="prof-stat__label">{p.label}</span>
      <span class="prof-stat__value ui-num">{p.value}</span>
    </div>
  );
}

export function ProfileScreen(_p: { route: RouteOf<'profile'> }) {
  const { save, content, t, locale, router, services } = useUi();
  const s = save.value;
  const v = profileView(s, content);
  const rows = historyRows(services.matchHistory(), content.hash);
  const [editName, setEditName] = useState(false);
  const fav = v.favourite ? cardTile(s, content, v.favourite, t) : null;
  const winRate = v.matches > 0 ? Math.round((v.wins * 100) / v.matches) : 0;
  // Queue item 35: the founder frame is worn too (not a `cosmetics.frames` row)
  const ring = wornFrame(s, content);
  const maxTier = Math.max(1, ...v.byTier.map((r) => r.wins + r.losses));
  const milestones = collectionMilestones(s, content);
  // design-8: with Conquest folded into the War Path, the stat counts the nine Conqueror levels.
  const conqueror = CONQUEST_FOLD_LIVE ? conquerorTrack(s, content) : null;
  // Queue item 9: the service rank, only while the ranks switch is on
  const rank = ranksOn(content) ? rankProgress(s, content).rank : null;
  const keyItems: KeyStat[] = [
    { id: 'best', icon: <TrophyIcon size={30} />, label: t('ui.profile.best'), value: formatInt(v.best, locale), testid: 'stat-best' },
    {
      id: 'record',
      icon: <SwordsIcon size={30} />,
      label: t('ui.profile.record'),
      value: t('ui.profile.recordValue', { w: formatInt(v.wins, locale), l: formatInt(v.losses, locale), d: formatInt(v.draws, locale) }),
      testid: 'stat-record',
    },
    {
      id: 'collection',
      icon: <CardsIcon size={30} />,
      label: t('ui.profile.collection'),
      value: t('ui.profile.percent', { n: v.collection.total ? Math.round((v.collection.owned * 100) / v.collection.total) : 0 }),
      testid: 'stat-collection',
    },
  ];

  return (
    <ScreenFrame id="profile" title={t('ui.nav.profile')} onBack={() => router.back()}>
      <div class="prof">
        <div class="prof-left">
          <Panel class="prof-card" tone="default">
            <ProfileFlag reduce={s.settings.reduceMotion} />
            <div class="prof-id">
              <button
                type="button"
                class="prof-avatar"
                onClick={() => router.go({ id: 'customize', tab: 'general' })}
                aria-label={t('avatar.ui.edit')}
                data-testid="edit-look"
              >
                <BannerArt id={s.profile.banner} backer class="prof-avatar__banner" />
                <RankSeat size={104} badge={rank ? badgeForRank(rank.index) : null} {...(rank ? { label: rankLabel(t, content, rank) } : {})}>
                  <Avatar spec={s.profile.avatar} size={104} crop="bust" ring={ring} frameColor={FRAME_COLORS[ring] ?? 'var(--ui-gold)'} />
                </RankSeat>
                <span class="prof-avatar__edit">
                  <PencilIcon size={18} />
                </span>
              </button>
              <div class="prof-id__text">
                <div class="prof-id__name" style={{ '--len': Math.max(8, [...s.profile.name].length) }}>
                  <span data-testid="profile-name">{s.profile.name}</span>
                  <IconButton
                    icon={<PencilIcon size={20} />}
                    label={t('ui.profile.editName')}
                    onClick={() => setEditName(true)}
                    testid="edit-name-btn"
                  />
                </div>
                {/* the ribbon shows how the title was earned (PLAN 2a: parchment, metal caps, wax seal, gold leaf) */}
                {s.profile.title ? (
                  <TitleRibbon
                    class="prof-id__title"
                    text={t(titleNameKey(s.profile.title))}
                    tier={isFounderTitle(content, s.profile.title) ? 'ochre' : titleTier(content.cosmetics.titles.find((x) => x.id === s.profile.title))}
                    testid="profile-title"
                  />
                ) : null}
                {rank ? (
                  <span class="prof-id__rank" data-testid="profile-rank-name">
                    {t(rank.nameKey)}
                  </span>
                ) : null}
                <span class="prof-id__pills">
                  <Pill tone="gold" icon={<TrophyIcon size={16} />}>
                    {formatInt(v.trophies, locale)}
                  </Pill>
                  <Pill tone="blue">{t(v.arenaNameKey)}</Pill>
                  {isTesterProfile(s) ? (
                    <Pill tone="neutral" testid="tester-chip" title={t('tester.chipNote')}>
                      {t('tester.chip')}
                    </Pill>
                  ) : null}
                </span>
              </div>
            </div>
          </Panel>
          {rank ? <RankCard /> : null}
          {/* Queue item 35: the Founders' Wall, only for a Founder while the switch is on */}
          <FounderCardSlot />
          {/* The three figures that say who you are, large; the rest behind "More" (item 55, T-U7). */}
          <KeyStats items={keyItems} label={t('ui.card.stats')} testid="profile-keystats" class="prof-keystats" />
          <More label={t('ui.profile.moreStats')} lessLabel={t('ui.common.less')} testid="profile-more" class="prof-more">
            <div class="prof-stats" data-testid="profile-stats">
              <Stat
                testid="stat-peak"
                icon={<RobotIcon size={20} />}
                label={t('ui.profile.highestTier')}
                value={v.highestTierBeaten === null ? t('ui.profile.none') : tierWord(v.highestTierBeaten, t)}
              />
              <Stat testid="stat-winrate" label={t('ui.profile.winRate')} value={t('ui.profile.percent', { n: winRate })} />
              <Stat icon={<StarIcon size={20} />} label={t('ui.profile.codex')} value={formatInt(v.codexLevel, locale)} />
              <Stat label={t('ui.profile.foils')} value={formatInt(v.foils, locale)} />
              <Stat
                icon={<CrownIcon size={20} />}
                label={t('ui.profile.legendaries')}
                value={t('ui.common.progress', { n: v.legendaries, max: v.legendariesTotal })}
              />
              {conqueror ? (
                <Stat
                  testid="stat-conqueror"
                  icon={<CastleIcon size={20} />}
                  label={t('campaign.profile.conquerorStars')}
                  value={t('ui.common.progress', { n: conqueror.stars, max: conqueror.max })}
                />
              ) : (
                <Stat
                  icon={<CastleIcon size={20} />}
                  label={t('ui.profile.conquestStars')}
                  value={t('ui.common.progress', { n: v.conquestStars, max: v.conquestMax })}
                />
              )}
              <Stat label={t('ui.profile.fastestWin')} value={v.fastestWinMs === null ? '-' : formatClock(v.fastestWinMs)} />
              <Stat label={t('ui.profile.futureReached')} value={formatInt(v.futureReached, locale)} />
            </div>
          </More>
          <div class="prof-row">
            {fav ? (
              <div class="prof-fav" data-testid="profile-favourite">
                <span class="prof-sub">{t('ui.profile.favourite')}</span>
                <CardTile card={fav} size="sm" onClick={() => router.go({ id: 'cardDetail', card: fav.id })} />
              </div>
            ) : null}
            <div class="prof-tiers" data-testid="profile-tiers">
              <span class="prof-sub">{t('ui.profile.byTier')}</span>
              {v.byTier.length === 0 ? <p class="ui-muted">{t('ui.profile.noMatches')}</p> : null}
              {v.byTier.map((r) => (
                <div key={r.tier} class="prof-tier">
                  <span class="prof-tier__name">
                    <AiBadge size="sm" /> {tierLabel(r.tier, t)}
                  </span>
                  <ProgressBar
                    value={r.wins}
                    max={Math.max(1, r.wins + r.losses)}
                    tone="green"
                    thin
                    label={tierLabel(r.tier, t)}
                  />
                  <span class="prof-tier__wl ui-num" style={{ opacity: 0.6 + (0.4 * (r.wins + r.losses)) / maxTier }}>
                    {t('ui.profile.wl', { w: r.wins, l: r.losses })}
                  </span>
                </div>
              ))}
            </div>
          </div>
          {milestones.length > 0 ? (
            <div class="prof-goals" data-testid="profile-milestones">
              <span class="prof-sub">{t('ui.profile.milestones')}</span>
              {milestones.map((m) => (
                <div key={m.id} class={`prof-goal${m.done ? ' is-done' : ''}`} data-testid={`milestone-${m.id}`}>
                  <span class="prof-goal__mark" aria-hidden="true">
                    {m.done ? <CheckIcon size={16} /> : <CardsIcon size={18} />}
                  </span>
                  <span class="prof-goal__text">
                    <b>{t(titleNameKey(m.id))}</b>
                    <small>{t(titleUnlockKey(m.id))}</small>
                  </span>
                  <ProgressBar value={m.n} max={m.max} tone={m.done ? 'green' : 'gold'} thin label={t(titleNameKey(m.id))} />
                  {milestoneWearable(m.id) ? (
                    <span class={`prof-goal__reward${m.done ? ' is-done' : ''}`} title={t(milestoneWearable(m.id)!.nameKey)}>
                      <AvatarItemArt item={`avatar.${milestoneWearable(m.id)!.id}`} size={40} />
                    </span>
                  ) : null}
                  <span class="prof-goal__n ui-num">{t('ui.common.progress', { n: formatInt(m.n, locale), max: formatInt(m.max, locale) })}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <Panel title={t('ui.profile.history')} class="prof-history" testid="profile-history" labelledBy="prof-history-title">
          {rows.length === 0 ? <Empty>{t('ui.profile.noMatches')}</Empty> : null}
          <ol class="prof-matches">
            {rows.map((r) => (
              <li key={r.index} class={`prof-match prof-match--${r.result}`} data-testid={`history-${r.index}`} data-tile="">
                <span class="prof-match__result">{t(RESULT_KEYS[r.result])}</span>
                <span class="prof-match__main">
                  <span class="prof-match__opp">
                    <span class="prof-match__name">{r.isAI ? withoutAiPrefix(t(r.opponent)) : t(r.opponent)}</span>
                    {r.isAI ? <AiBadge size="sm" /> : null}
                  </span>
                  <span class="prof-match__meta">
                    {t(formatNameKey(r.format))} · {formatClock(r.durationMs)}
                  </span>
                </span>
                {r.playable ? (
                  <IconButton
                    icon={<ReplayIcon size={26} />}
                    label={t('ui.profile.watch')}
                    onClick={() => services.watchReplay(r.index)}
                    testid={`replay-${r.index}`}
                  />
                ) : (
                  <span class="prof-match__old" title={t('ui.profile.oldReplay')}>
                    {t('ui.profile.oldReplayShort')}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </Panel>
      </div>
      {editName ? (
        <NameModal
          name={s.profile.name}
          onClose={() => setEditName(false)}
          onSave={(name) => {
            services.setProfile({ name });
            setEditName(false);
          }}
        />
      ) : null}
    </ScreenFrame>
  );
}
