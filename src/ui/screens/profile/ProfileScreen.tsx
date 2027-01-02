/**
 * Profile (A9 #13, A6.1): the editable auto name, the look (face avatar or a unit portrait, banner,
 * frame, title), stats (trophies and arena, wins and losses by AI tier, favourite card, collection,
 * foils, Codex Level, Conquest stars, fastest win, Future Age reached, Legendaries) and the history
 * of the last 20 matches, each with a replay and an "AI" marker (A7.1). No login, no account.
 *
 * Item 61 (owner 2026-12-27: fewer buttons, as simple as possible): one "Edit" opens a small panel with the name
 * field and "Change look" (both pencils went); a playable match row is the button that opens its replay ("Replay"
 * and a play glyph at its end); the favourite card, results by AI tier and the collection milestones sit in the
 * "More stats" panel, so at phone landscape the page shows identity, key stats and the match list without scrolling
 * (the list scrolls inside its own panel).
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
import { Button } from '../../components/Button';
import { CardTile } from '../../components/CardTile';
import { AiBadge, Pill } from '../../components/Chips';
import { formatClock, formatInt, tierLabel, tierWord, withoutAiPrefix } from '../../components/format';
import { CardsIcon, CastleIcon, CheckIcon, ChevronIcon, CrownIcon, PlayIcon, RobotIcon, StarIcon, SwordsIcon, TrophyIcon } from '../../components/icons';
import { KeyStats, type KeyStat } from '../../components/KeyStats';
import { Empty, Panel, ScreenFrame } from '../../components/Layout';
import { ProgressBar } from '../../components/Meters';
import { Modal } from '../../components/Modal';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { cardTile } from '../model/cards';
import { findItem } from '../model/cosmetics';
import { collectionMilestones, historyRows, profileView, type HistoryRow } from '../model/profile';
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

/**
 * "Edit" (item 61): the name field and "Change look", a jump to Customize › General. A name typed before the jump is
 * kept; an empty one is not saved.
 */
function EditModal(p: { name: string; onSave: (n: string) => void; onLook: (n: string) => void; onClose: () => void }) {
  const { t } = useUi();
  const [v, setV] = useState(p.name);
  const trimmed = v.trim();
  return (
    <Modal
      title={t('ui.profile.editTitle')}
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
      <Button kind="secondary" wide testid="edit-look" class="prof-edit__look" onClick={() => p.onLook(trimmed)}>
        {t('ui.profile.changeLook')}
      </Button>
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

/** A match row's result, opponent (with the AI chip, A7.1), format and length. */
function MatchRowBody(p: { r: HistoryRow; name: string }) {
  const { t } = useUi();
  const { r } = p;
  return (
    <>
      <span class="prof-match__result">{t(RESULT_KEYS[r.result])}</span>
      <span class="prof-match__main">
        <span class="prof-match__opp">
          <span class="prof-match__name">{p.name}</span>
          {r.isAI ? (
            <span class="prof-match__oppAi">
              <AiBadge size="sm" />
            </span>
          ) : null}
        </span>
        <span class="prof-match__meta">
          {/* the AI chip moves down here where the list is too narrow for it beside the name (SMALL-FIXES-5 item 6) */}
          {r.isAI ? (
            <span class="prof-match__metaAi">
              <AiBadge size="sm" />
            </span>
          ) : null}
          {t(formatNameKey(r.format))} · {formatClock(r.durationMs)}
        </span>
      </span>
    </>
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
  const rowName = (r: HistoryRow) => (r.isAI ? withoutAiPrefix(t(r.opponent)) : t(r.opponent));
  const [editing, setEditing] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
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
  /** The favourite card and results by AI tier: in More stats, and on a tall desktop also under the key figures. */
  const favAndTiers = (glance: boolean) => (
    <div class="prof-row">
      {fav ? (
        <div class="prof-fav" data-testid={glance ? undefined : 'profile-favourite'}>
          <span class="prof-sub">{t('ui.profile.favourite')}</span>
          <CardTile card={fav} size="sm" onClick={() => router.go({ id: 'cardDetail', card: fav.id })} />
        </div>
      ) : null}
      <div class="prof-tiers" data-testid={glance ? undefined : 'profile-tiers'}>
        <span class="prof-sub">{t('ui.profile.byTier')}</span>
        {v.byTier.length === 0 ? <p class="ui-muted">{t('ui.profile.noMatches')}</p> : null}
        {v.byTier.map((r) => (
          <div key={r.tier} class="prof-tier">
            <span class="prof-tier__name">
              {/* the heading says "Results by AI tier": one robot per row, not the full AI chip six times (P3a r2 nit 3) */}
              <RobotIcon size={16} /> {tierLabel(r.tier, t)}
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
  );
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
              <span class="prof-avatar" data-testid="profile-avatar">
                <BannerArt id={s.profile.banner} backer class="prof-avatar__banner" />
                <RankSeat size={104} badge={rank ? badgeForRank(rank.index) : null} {...(rank ? { label: rankLabel(t, content, rank) } : {})}>
                  <Avatar spec={s.profile.avatar} size={104} crop="bust" ring={ring} frameColor={FRAME_COLORS[ring] ?? 'var(--ui-gold)'} />
                </RankSeat>
              </span>
              <div class="prof-id__text">
                <div class="prof-id__name" style={{ '--len': Math.max(8, [...s.profile.name].length) }}>
                  <span data-testid="profile-name">{s.profile.name}</span>
                  <Button kind="secondary" size="s" testid="profile-edit" class="prof-edit" onClick={() => setEditing(true)}>
                    {t('ui.profile.edit')}
                  </Button>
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
          {/* Review round 1: on a tall desktop the favourite card and results by AI tier also show here, read-only figures
              and one tile, so the column is not left bare; CSS hides it below 600 px high (the phone page never scrolls) */}
          <div class="prof-glance" data-testid="profile-glance">
            {favAndTiers(true)}
          </div>
          {/* the "More" family's quiet toggle (item 55, T-U7), now opening a panel one tap deeper (item 61) */}
          <button type="button" class="ui-more__toggle prof-more" aria-haspopup="dialog" data-testid="profile-more-toggle" onClick={() => setMoreOpen(true)}>
            <span>{t('ui.profile.moreStats')}</span>
            <ChevronIcon size={18} />
          </button>
        </div>
        <Panel title={t('ui.profile.history')} class="prof-history" testid="profile-history" labelledBy="prof-history-title">
          {rows.length === 0 ? <Empty>{t('ui.profile.noMatches')}</Empty> : null}
          <ol class="prof-matches">
            {rows.map((r) => (
              <li key={r.index} class={`prof-match prof-match--${r.result}${r.playable ? ' is-playable' : ''}`} data-testid={`history-${r.index}`} data-tile="">
                {r.playable ? (
                  // Item 61: the row itself opens its replay (the per-row play button went); "Replay" with a play glyph at
                  // its end says so (P3b review finding 6: Watch replay left the Result, so its new home must be findable)
                  <button
                    type="button"
                    class="prof-match__btn"
                    aria-label={t('ui.profile.watchRow', { result: t(RESULT_KEYS[r.result]), name: rowName(r), format: t(formatNameKey(r.format)) })}
                    data-testid={`watch-${r.index}`}
                    onClick={() => services.watchReplay(r.index)}
                  >
                    <MatchRowBody r={r} name={rowName(r)} />
                    <span class="prof-match__go" aria-hidden="true">
                      <Pill icon={<PlayIcon size={14} />}>{t('ui.profile.replay')}</Pill>
                    </span>
                  </button>
                ) : (
                  <div class="prof-match__btn is-old">
                    <MatchRowBody r={r} name={rowName(r)} />
                    <span class="prof-match__old" title={t('ui.profile.oldReplay')}>
                      {t('ui.profile.oldReplayShort')}
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Panel>
      </div>
      {editing ? (
        <EditModal
          name={s.profile.name}
          onClose={() => setEditing(false)}
          onSave={(name) => {
            services.setProfile({ name });
            setEditing(false);
          }}
          onLook={(name) => {
            if (name.length > 0 && name !== s.profile.name) services.setProfile({ name });
            setEditing(false);
            router.go({ id: 'customize', tab: 'general' });
          }}
        />
      ) : null}
      {moreOpen ? (
        <Modal title={t('ui.profile.moreStats')} size="lg" onClose={() => setMoreOpen(false)} testid="profile-more">
          <div class="prof-morebody">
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
            {favAndTiers(false)}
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
        </Modal>
      ) : null}
    </ScreenFrame>
  );
}
