/**
 * The Modes panel (S2b, ui-plan 4.1), reworked on 2026-10-01 into the **mode switcher's chooser**
 * (spec "online-first Battle hub" 1.3): one card per row (icon, name, the reward and a check on the
 * selected card; owner request 2026-10-07: no helper line and no description under each name, those
 * stay in the card's tooltip and label). A tap **selects** the mode and closes the panel; it never
 * starts a match: Battle on Home plays the selected mode (MR-120: the card's icon flies into the switcher).
 *
 * - **vs players** (first): Ranked, the Ladder as online ranked play (the default; owner decision
 *   2026-10-07: Battle searches and finds a player, the match is played against the AI). Online Battle and
 *   Friend Duel join when online play works (M4); the dev mock shows them. Friend Duel's locked "coming with
 *   online play" card left on 2026-12-25 (item 55, ui-12: a greyed-out promise is a roadmap shipped as UI).
 * - **vs AI**: Ladder · vs AI (the same Ladder against the labelled AI General, no search; item 61), Quick
 *   Battle, Daily Challenge (opens at 6 wins), Skirmish (the first time its row opens the setup; once a setup
 *   has been played it selects it, and the plate's Change opens the setup), Conquest (opens its board, until
 *   A18.7.10 folds it into the map).
 *
 * Item 61 (finding 9): every row is one tap and nothing else; the "All options" screen and the rows' side
 * buttons are gone, so the sheet is the one place a mode is chosen.
 *
 * No timers, no countdowns, no player counts. Mode cards use neutral surfaces (U5).
 */
import { CONQUEST_FOLD_LIVE } from '@/content/conquestFold';
import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { AiBadge } from '../../components/Chips';
import { AmberIcon, CalendarIcon, CapsuleIcon, CastleIcon, CheckIcon, FriendsIcon, GlobeIcon, LockIcon, QuickBattleIcon, SkirmishIcon, SwordsIcon, TrophyIcon } from '../../components/icons';
import { Sheet } from '../../components/Modal';
import { useUi } from '../context';
import type { SwitcherMode } from '../home/switcher';
import { skirmishSetup } from '../model/homeMode';
import { unlocks } from '../model/progress';
import { featureOpen } from '../model/warPath';

interface Card {
  id: SwitcherMode | 'conquest';
  icon: ComponentChildren;
  title: string;
  desc: string;
  reward?: ComponentChildren;
  /** Why it cannot be picked yet (its line replaces the description). */
  lock?: string | null;
  /** The AI chip beside the name (a row whose name alone does not say it is played against the AI). */
  ai?: boolean;
  /** More words that a tap on a locked card reveals (Friend Duel). */
  more?: string;
}

export function ModesSheet(p: {
  selected: SwitcherMode;
  onSelect(mode: SwitcherMode, icon: Element | null): void;
  onClose(): void;
  /** The dev mock of online play (spec 1.8): Online Battle and Friend Duel are pickable. */
  online?: boolean;
  /** A card whose note opens with the panel (Home's Friend Duel chip opens it on Friend Duel). */
  focus?: SwitcherMode | null;
}) {
  const { save, content, t, router } = useUi();
  const s = save.value;
  const u = unlocks(s, content);
  const dailyOpen = featureOpen(s, content, 'daily');
  const hasSetup = skirmishSetup(s, content) !== null;
  const close = useRef<(() => void) | null>(null);
  const [more, setMore] = useState<string | null>(p.focus ?? null);

  const setUp = () => {
    p.onClose();
    router.go({ id: 'modeSelect', focus: 'skirmish' });
  };

  // The Ladder is online ranked play (owner decision 2026-10-07): its card leads "vs players".
  const ranked: Card = {
    id: 'ladder',
    icon: <TrophyIcon size={30} />,
    title: t('warPath.ui.ladder'),
    desc: t('ui.modesPanel.ladderDesc'),
    reward: (
      <>
        <TrophyIcon size={16} /> {t('ui.modesPanel.ladderReward')}
      </>
    ),
  };
  const ai: Card[] = [
    // Item 61: the Ladder without the search, against the labelled AI General (A7.1: the AI chip on the row).
    ...(featureOpen(s, content, 'ladder')
      ? [
          {
            id: 'ladderAi' as const,
            icon: <TrophyIcon size={30} />,
            title: t('ui.mode.ladder.title'),
            desc: t('ui.switcher.ladderAi'),
            ai: true,
            reward: (
              <>
                <TrophyIcon size={16} /> {t('ui.modesPanel.ladderReward')}
              </>
            ),
          },
        ]
      : []),
    {
      id: 'quick',
      icon: <QuickBattleIcon size={30} />,
      title: t('warPath.ui.quick'),
      desc: t('warPath.ui.quickDesc'),
      reward: (
        <>
          <AmberIcon size={16} /> {t('warPath.ui.quickReward')}
        </>
      ),
    },
    {
      id: 'daily',
      icon: <CalendarIcon size={28} />,
      title: t('warPath.ui.daily'),
      desc: t('warPath.ui.dailyDesc'),
      reward: (
        <>
          <CapsuleIcon tier="silver" size={18} /> {t('warPath.ui.dailyReward')}
        </>
      ),
      lock: dailyOpen ? null : t('warPath.ui.modeLocked', { n: content.warPath.unlocks.daily }),
    },
    {
      id: 'skirmish',
      icon: <SkirmishIcon size={30} />,
      title: t('warPath.ui.skirmish'),
      desc: t('warPath.ui.skirmishDesc'),
      reward: (
        <>
          <AmberIcon size={16} /> {t('ui.mode.skirmish.reward', { n: content.arenas.ladder.skirmishWinAmber })}
        </>
      ),
    },
    // Item 55 design-8: Conquest folds into the War Path (A18.7.10); its card leaves with the switch on.
    ...(u.conquest && !CONQUEST_FOLD_LIVE
      ? [
          {
            id: 'conquest' as const,
            icon: <CastleIcon size={28} />,
            title: t('warPath.ui.conquest'),
            desc: t('warPath.ui.conquestDesc'),
          },
        ]
      : []),
  ];
  const players: Card[] = [
    ranked,
    ...(p.online
      ? [
          {
            id: 'online' as const,
            icon: <GlobeIcon size={30} />,
            title: t('ui.modesPanel.online'),
            desc: t('ui.modesPanel.onlineDesc'),
            reward: (
              <>
                <AmberIcon size={16} /> {t('ui.modesPanel.onlineReward')}
              </>
            ),
          },
        ]
      : []),
    // Item 55, ui-12: no locked "coming with online play" card; Friend Duel shows only where it can be played.
    ...(p.online
      ? [
          {
            id: 'friend' as const,
            icon: <FriendsIcon size={30} />,
            title: t('ui.modesPanel.friend'),
            desc: t('ui.modesPanel.friendDesc'),
            more: t('ui.modesPanel.friendInfo'),
          },
        ]
      : []),
  ];

  function tap(c: Card, el: HTMLElement) {
    if (c.lock) {
      setMore((m) => (m === c.id ? null : c.id));
      return;
    }
    if (c.id === 'conquest') {
      p.onClose();
      router.go({ id: 'conquest' });
      return;
    }
    if (c.id === 'skirmish' && !hasSetup) {
      setUp();
      return;
    }
    p.onSelect(c.id, el.querySelector('.md-card__icon svg'));
    close.current?.();
  }

  const row = (c: Card) => {
    const on = c.id === p.selected;
    const open = more === c.id;
    return (
      <li key={c.id} class="md-row">
        <button
          type="button"
          aria-pressed={c.lock ? undefined : on}
          aria-disabled={c.lock ? 'true' : undefined}
          aria-expanded={c.lock && c.more ? open : undefined}
          aria-label={`${c.title}. ${c.lock ?? c.desc}`}
          title={c.desc}
          class={`md-card${on ? ' is-on' : ''}${c.lock ? ' is-locked' : ''}`}
          data-testid={`mode-${c.id}`}
          onClick={(e) => tap(c, e.currentTarget)}
        >
          <span class="md-card__icon">
            {c.icon}
            {c.lock ? (
              <span class="md-card__lock">
                <LockIcon size={16} />
              </span>
            ) : null}
          </span>
          <span class="md-card__text">
            <span class="md-card__title">
              {c.title}
              {c.ai ? <AiBadge size="sm" /> : null}
            </span>
            {c.lock ? <span class="md-card__desc is-lock">{c.lock}</span> : null}
            {c.reward && !c.lock ? <span class="md-card__reward">{c.reward}</span> : null}
          </span>
          {on ? (
            <span class="md-card__check" aria-hidden="true">
              <CheckIcon size={20} />
            </span>
          ) : null}
        </button>
        {open && c.more ? (
          <p class="md-card__more" role="note" data-testid={`mode-${c.id}-more`} ref={(el) => el?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })}>
            {c.more}
          </p>
        ) : null}
      </li>
    );
  };

  return (
    <Sheet
      title={t('warPath.ui.modesTitle')}
      onClose={p.onClose}
      closeRef={close}
      testid="modes-sheet"
      icon={<SwordsIcon size={24} />}
    >
      {/* vs players leads: the game is built for 2-player online battles (owner request 2026-10-01). */}
      {(['players', 'ai'] as const).map((g) => (
        <div key={g}>
          <h3 class="md-group" data-tag="">
            {t(g === 'ai' ? 'ui.modesPanel.groupAi' : 'ui.modesPanel.groupPlayers')}
          </h3>
          <ul class="md-list" aria-label={t(g === 'ai' ? 'ui.modesPanel.groupAi' : 'ui.modesPanel.groupPlayers')}>
            {(g === 'ai' ? ai : players).map(row)}
          </ul>
        </div>
      ))}
    </Sheet>
  );
}
