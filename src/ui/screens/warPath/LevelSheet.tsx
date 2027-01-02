/**
 * Level preview (S2a, ui-plan 4.1): everything about one level before you play it, in the side panel.
 *
 * Top: the General (portrait 72, AI badge, name, tier and how the General plays, its signature line), the
 * level name and role. Then one row each: objective, ages, rules (modifiers), and a highlighted row
 * for a boss's disclosed base. Then the goals and reward strip (★ win, ★★ the goal, ★★★ the goal on
 * Hard; the ★★ and ★★★ captions once the level is beaten or from L5) with the first-clear reward at
 * its end, the difficulty control (same rule), a tip for what the level teaches, and "Edit army".
 *
 * Action bar: "Play level N" / "Replay level N" (gold). A locked level has no primary: a padlock line
 * "Beat level 4 first" and "Go to my level" (secondary). MR-46: the tier label flips when the
 * difficulty changes and the ★★★ line lights up on Hard or harder.
 */
import { ageNameKey, capsuleTierNameKey, modifierNameKey } from '@/content/keys';
import type { WarPathLevel } from '@/content';
import { CONQUEST_FOLD_LIVE, carriedStars, conquerorTrack, isConquerorLevel } from '@/content/conquestFold';
import type { WarPathDifficulty } from '@/contracts';
import { GeneralPortrait } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { AiBadge } from '../../components/Chips';
import { Segmented } from '../../components/Controls';
import { formatInt, tierWord } from '../../components/format';
import { AmberIcon, CapsuleIcon, CardsIcon, CastleIcon, CrownIcon, FlagIcon, InfoIcon, LockIcon, ScrollIcon, StarIcon, SwordsIcon } from '../../components/icons';
import { tierCrests } from '../../components/capsuleLook';
import { Sheet } from '../../components/Modal';
import { useUi } from '../context';
import { DIFFICULTY_NAME_KEYS } from '../model/progress';
import { goalsShown, goalText, hardMarked, levelNameKey, levelTier, progressOf, regionNameKey, type MapNode, sideRewardCard } from '../model/warPath';

/**
 * Roles that mean something to a player (the others are the designer's pacing words, U9). Not `puzzle`: those levels
 * hold no puzzle, only a ★★ goal (item 55, design-5), so they are tagged with that goal instead (`constraintTagKey`).
 */
const SHOWN_ROLES: ReadonlySet<string> = new Set(['boss', 'lieutenant', 'relief']);

/** The header tag of a level whose ★★ goal is a real constraint on how to play it, or null. */
export function constraintTagKey(level: Pick<WarPathLevel, 'role' | 'goal2'>): string | null {
  if (SHOWN_ROLES.has(level.role)) return null;
  return level.goal2.kind === 'noEconomy' ? 'campaign.level.tag.noEconomy' : null;
}

export function LevelSheet(p: {
  node: MapNode;
  /** The current level's number, for the locked line and "Go to my level". */
  current: MapNode | null;
  onClose(): void;
  onPlay(difficulty: WarPathDifficulty): void;
  onGoMine(): void;
}) {
  const { save, content, t, locale, services, router } = useUi();
  const s = save.value;
  const n = p.node;
  const level = n.level;
  const g = content.generals.list[level.general];
  const diff = progressOf(s).difficulty;
  const tier = levelTier(content, level, diff);
  const shown = goalsShown(s, content, level);
  const locked = n.state === 'locked';
  const boss = level.role === 'boss';
  const fmt = content.formats[level.format];
  const ages = (fmt?.ages ?? [level.region]).map((a) => t(ageNameKey(a)));
  const goal = goalText(level.goal2);
  const hard = content.warPath.difficulty.order.indexOf(diff) >= content.warPath.difficulty.order.indexOf(content.warPath.threeStarFrom);
  const reward = level.reward;
  const card = reward.card ? (content.units[reward.card] ?? content.turrets[reward.card]) : null;
  const cleared = n.state === 'beaten';
  const prevRegionBoss = locked && level.index === 1 && n.i > 0 && !level.side;
  // X0 side nodes: open once the level they hang off is beaten; they grant a power or a fort variant.
  const sideCard = sideRewardCard(content, level);
  const sideDef = sideCard ? (content.powers[sideCard] ?? content.forts[sideCard]) : null;
  const lockLine = locked && level.side
    ? t('warPath.ui.sideLocked', { n: level.side.after })
    : locked
    ? prevRegionBoss
      ? t('warPath.ui.lockedRegion', { region: t(regionNameKey(content.warPath.levels[content.warPath.order[n.i - 1]!]!.region)) })
      : t('warPath.ui.locked', { n: content.warPath.levels[content.warPath.order[n.i - 1] ?? '']?.index ?? 1 })
    : null;
  const roleKey = `warPath.role.${level.role}`;
  const constraintKey = shown ? constraintTagKey(level) : null;
  // Item 55 design-8: the nine Conqueror levels carry Conquest's track (A18.7.10).
  const conqueror = CONQUEST_FOLD_LIVE && isConquerorLevel(content, level.id);
  const track = conquerorTrack(s, content);
  const carriedHere = conqueror ? (carriedStars(s, content)[level.id] ?? 0) : 0;

  const primary = locked ? undefined : (
    <Button kind="primary" size="l" icon={<SwordsIcon size={24} />} testid="level-play" autofocus onClick={() => p.onPlay(diff)}>
      {level.side ? t('warPath.ui.playSide') : cleared ? t('warPath.ui.replay', { n: level.index }) : t('warPath.ui.play', { n: level.index })}
    </Button>
  );

  return (
    <Sheet
      title={t(levelNameKey(level.id))}
      onClose={p.onClose}
      testid="level-sheet"
      icon={boss ? <CrownIcon size={24} /> : <FlagIcon size={22} />}
      actions={{
        primary,
        secondary: locked ? (
          <Button kind="secondary" size="m" testid="level-go-mine" onClick={p.onGoMine}>
            {t('warPath.ui.goMine')}
          </Button>
        ) : (
          <Button
            kind="secondary"
            size="m"
            icon={<ScrollIcon size={20} />}
            testid="level-edit-army"
            onClick={() => {
              p.onClose();
              router.jump({ id: 'warPlan', age: level.region }, 'army');
            }}
          >
            {t('warPath.ui.editArmy')}
          </Button>
        ),
        ...(lockLine
          ? {
              tertiary: (
                <span class="lv-lock" data-testid="level-locked">
                  <LockIcon size={18} /> {lockLine}
                </span>
              ),
            }
          : {}),
      }}
    >
      <div class={`lv${locked ? ' is-locked' : ''}`} data-testid="level-preview" data-level={level.id}>
        <header class="lv-head">
          <span class="lv-head__portrait">
            <GeneralPortrait generalId={level.general} size={72} label={g ? t(g.nameKey) : level.general} />
            <span class="lv-head__ai">
              <AiBadge size="sm" />
            </span>
          </span>
          <span class="lv-head__text">
            <span class="lv-head__role" data-clip-check="">
              {level.side ? t('warPath.ui.sideN') : t('warPath.ui.levelN', { n: level.index })}
              {SHOWN_ROLES.has(level.role) ? ` · ${t(roleKey)}` : constraintKey ? ` · ${t(constraintKey)}` : ''}
              {hardMarked(level) ? (
                <span class="lv-tag" data-tag="">
                  {t('warPath.ui.hard')}
                </span>
              ) : null}
            </span>
            <span class="lv-head__general">{g ? t(g.nameKey) : level.general}</span>
            {/* Item 15 7.1: a boss with its own quote says it on its level (Lady Angler's "Ah, a nibble."). */}
            {boss && g?.quoteKey ? (
              <q class="lv-head__quote" data-testid="level-quote">
                {t(g.quoteKey)}
              </q>
            ) : null}
            <span class="lv-head__tier" key={tier} data-testid="level-tier">
              {t('warPath.ui.tierLine', { tier: tierWord(tier, t) })}
              {/* How this General plays (HELD-LINE-TIP), in the place of "Plays by the same rules as you", which the VS
                  screen before every War Path battle still says (the honesty line, DESIGN A7.1) */}
              {g ? (
                <>
                  {' · '}
                  <span data-testid="level-plays">{t(g.signatureKey)}</span>
                </>
              ) : null}
            </span>
          </span>
        </header>

        {shown && !locked ? (
          <div class="lv-diff" data-testid="level-diff">
            <Segmented
              label={t('warPath.ui.difficulty')}
              value={diff}
              size="sm"
              testid="level-difficulty"
              onChange={(d) => services.setWarPathDifficulty(d)}
              options={content.warPath.difficulty.order.map((d) => ({ value: d, label: t(DIFFICULTY_NAME_KEYS[d]) }))}
            />
          </div>
        ) : null}

        <ul class="lv-rows">
          <li class="lv-row">
            <CastleIcon size={20} />
            <span class="lv-row__label">{t('warPath.ui.objective')}</span>
            <span class="lv-row__value">{t('warPath.ui.objectiveBase')}</span>
          </li>
          <li class="lv-row">
            <FlagIcon size={20} />
            <span class="lv-row__label">{t('warPath.ui.window')}</span>
            <span class="lv-row__value">{ages.join(' · ')}</span>
          </li>
          <li class="lv-row" data-testid="level-modifiers">
            <InfoIcon size={20} />
            <span class="lv-row__label">{t('warPath.ui.modifiers')}</span>
            <span class="lv-row__value">{level.modifiers.length ? level.modifiers.map((m) => t(modifierNameKey(m))).join(', ') : t('warPath.ui.noModifiers')}</span>
          </li>
          {conqueror ? (
            <li class="lv-row" data-testid="level-conqueror">
              <CastleIcon size={20} />
              <span class="lv-row__label">{t('campaign.level.conqueror.label')}</span>
              <span class="lv-row__value">
                {track.next
                  ? t('campaign.level.conqueror.track', { n: formatInt(track.stars, locale), max: formatInt(track.max, locale), next: formatInt(track.next.stars, locale) })
                  : t('campaign.level.conqueror.done', { max: formatInt(track.max, locale) })}
              </span>
            </li>
          ) : null}
          {carriedHere > 0 && n.stars === 0 ? (
            <li class="lv-row" data-testid="level-carried">
              <StarIcon size={20} />
              <span class="lv-row__label">{t('campaign.level.carried.label')}</span>
              <span class="lv-row__value">{t(carriedHere === 1 ? 'campaign.level.carried.one' : 'campaign.level.carried.many', { n: carriedHere })}</span>
            </li>
          ) : null}
          {level.boss ? (
            <li class="lv-row lv-row--boss" data-testid="level-boss">
              <CrownIcon size={20} />
              <span class="lv-row__value">{t('warPath.disclosure.boss')}</span>
            </li>
          ) : null}
        </ul>

        <div class={`lv-goals${hard ? ' is-hard' : ''}`} data-testid="level-goals">
          <ol class="lv-goals__list">
            <li class={`lv-goal${n.stars >= 1 ? ' is-got' : ''}`}>
              <Stars n={1} />
              <span>{t('warPath.goal.win')}</span>
            </li>
            {shown ? (
              <>
                <li class={`lv-goal${n.stars >= 2 ? ' is-got' : ''}`}>
                  <Stars n={2} />
                  <span>{t(goal.key, goal.params)}</span>
                </li>
                <li class={`lv-goal lv-goal--hard${n.stars >= 3 ? ' is-got' : ''}`}>
                  <Stars n={3} />
                  <span>{t('warPath.goal.onHard')}</span>
                </li>
              </>
            ) : (
              <li class="lv-goal lv-goal--hidden">
                <Stars n={3} dim />
                <span>{t('warPath.goal.hidden')}</span>
              </li>
            )}
          </ol>
          <div class={`lv-reward${cleared ? ' is-done' : ''}`} data-testid="level-reward">
            <span class="lv-reward__label">{cleared ? t('warPath.ui.rewardDone') : t('warPath.ui.reward')}</span>
            <span class="lv-reward__items">
              {reward.amber > 0 ? (
                <span class="lv-reward__item">
                  <AmberIcon size={22} /> <b class="ui-num">{formatInt(reward.amber, locale)}</b>
                </span>
              ) : null}
              {reward.capsule ? (
                <span class="lv-reward__item" title={t(capsuleTierNameKey(reward.capsule))}>
                  <CapsuleIcon tier={reward.capsule} crests={tierCrests(content.capsules, reward.capsule)} size={30} />
                </span>
              ) : null}
              {card ? (
                <span class={`lv-reward__item lv-reward__card lv-reward__card--${card.rarity}`} title={t(card.nameKey)}>
                  <CardsIcon size={22} />
                </span>
              ) : null}
              {sideDef ? (
                <span class={`lv-reward__item lv-reward__card lv-reward__card--${sideDef.rarity}`} data-testid="level-side-reward" title={t(sideDef.nameKey)}>
                  <CardsIcon size={22} /> <span class="lv-reward__name">{t(sideDef.nameKey)}</span>
                </span>
              ) : null}
              {reward.amber === 0 && !reward.capsule && !card && !sideDef ? <StarIcon size={20} /> : null}
            </span>
          </div>
        </div>

        {level.side ? (
          <p class="lv-tip" data-testid="level-side-tip">
            <b>{t('warPath.ui.tip')}</b> {t('warPath.ui.sideTip')}
          </p>
        ) : null}
        {level.teaches ? (
          <p class="lv-tip" data-testid="level-tip">
            <b>{t('warPath.ui.tip')}</b> {t(`warPath.teach.${level.teaches}`)}
          </p>
        ) : null}
      </div>
    </Sheet>
  );
}

function Stars(p: { n: number; dim?: boolean }) {
  return (
    <span class={`lv-stars${p.dim ? ' is-dim' : ''}`} aria-hidden="true">
      {[1, 2, 3].map((k) => (
        <i key={k} class={k <= p.n ? 'is-on' : ''}>
          <StarIcon size={14} filled={k <= p.n && !p.dim} />
        </i>
      ))}
    </span>
  );
}
