/**
 * Result (A9 #7, ui-plan 4.9): one design for every mode, the onboarding matches included (the app
 * renders its onboarding variant with {@link ResultLayout}). Left: the Victory, Defeat or Draw banner
 * and the recap (MVP card, time, units trained and killed, base damage). Right: the rewards staged
 * one at a time (each skippable with a tap) and one summary row. The fixed action bar holds the one
 * primary bottom-right, in the same spot as Home's Play, chosen by {@link resultActions}: Continue,
 * Try again, Next battle, Open capsule or Home; the next battle is always at most one tap away.
 */
import { ordinal } from '../board/model';
import type { BoardUi } from '../board/types';
import './result.css';
import { ResultCrest, ResultHero } from './ResultCrest';
import { ageNameKey, arenaNameKey, frameNameKey, questNameKey, skinNameKey, titleNameKey } from '@/content/keys';
import type { Content, QuestDef } from '@/content/types';
import type { AgeId, CapsuleTier, MatchResultInput, MatchStats, RewardStep, SkinId } from '@/contracts';
import { fnv1a32, TICK_MS } from '@/core';
import { goalMet, goalText, levelNameKey } from '../model/warPath';
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Button } from '../../components/Button';
import { ActionBar, type ActionBarProps } from '../../components/Layout';
import { CardArt, CardTile } from '../../components/CardTile';
import { AiBadge } from '../../components/Chips';
import { formatClock, formatInt, formatSigned, withoutAiPrefix } from '../../components/format';
import { StakesCause, stakesCauseKind } from './StakesCause';
import {
  AmberIcon,
  CapsuleIcon,
  CheckIcon,
  CopyIcon,
  CrateIcon,
  CrownIcon,
  DustIcon,
  FlagIcon,
  HomeIcon,
  InfoIcon,
  ReplayIcon,
  RoadIcon,
  ShieldBrokenIcon,
  StarIcon,
  SwordsIcon,
  TowerIcon,
  TrophyIcon,
} from '../../components/icons';
import { pendingCrests, pendingNameKey, visibleTier } from '../../components/capsuleLook';
import { starPitchBp, useKit } from '../../components/kit';
import { useCollect } from '../../components/collect';
import { ClayMeter, ProgressBar } from '../../components/Meters';
import type { ResultCard, RouteOf } from '../../router';
import { useUi } from '../context';
import { cardDef, cardGlyph, cardTile } from '../model/cards';
import { onlineOf, opponentName } from '../model/opponent';
import { PlayerChip } from '../home/online';
import { requestRankedSearch } from '../home/ranked';
import {
  COUNT_UP_MS,
  dailyResultLine,
  earnedCapsule,
  resultKind,
  resultPlan,
  REWARD_STEP_MS,
  resultActions,
  type ResultActions,
  type ResultActionId,
  type ResultProgress,
  type ResultStage,
} from '../model/result';
import { useMatchStarter } from '../shared/MatchStarter';
import { Avatar, generalLook, resolveLook } from '../../components/Avatar';
import { FrameSwap, RankBadge } from '../../components/ranks/RankBadge';
import { badgeForRank } from '../../components/ranks/rankBadgeArt';
import { BannerArt, FRAME_COLORS, TitleRibbon } from '../../components/avatar/ProfileArt';
import { FounderSkinPickSlot as FounderSkinPick, FounderWallSlot as FounderWall } from '../founder/slots';
import { FRAME_ON_DELAY_MS, FRAME_SWAP_MS, FRAME_SWAP_REDUCED_MS, opensArmy, RANK_SOUNDS, rankById, rankLabel, rankProgress, ranksOn } from '../model/ranks';
import { hudTeamColors } from '../../hud/model';
import { MomentSlot } from './victory/MomentSlot';
import { Legend, StoryRecap } from './story/StoryLedger';
import { lastMove, momentFlags, momentPreview, moveById, pickMove, type VictoryMoveDef } from './victory/moves';

const BANNER_KEYS = { win: 'ui.result.victory', loss: 'ui.result.defeat', draw: 'ui.result.draw' } as const;

/**
 * The victory moment of each Result (owner request 2026-10-07, MR-129): picked once per match (a
 * re-opened Result shows the same move) and played once (a return from Card detail does not replay it).
 */
const MOMENT_OF = new WeakMap<object, VictoryMoveDef | null>();
const MOMENT_PLAYED = new WeakSet<object>();

/** Results whose Amber and Dust have flown into the wallet (queue item 48): once, never again on a return. */
const COLLECTED = new WeakSet<object>();

/** When the wallet moment starts after the summary row: once its pills have risen in (`ui-enter`, 320 ms). */
export const RESULT_COLLECT_DELAY_MS = 360;

/** The Amber and the Dust a Result shows as earned: its Amber and Dust steps, each found feat's and each promotion's Dust. */
export function resultCurrency(rewards: readonly RewardStep[], content: Content): { amber: number; dust: number } {
  let amber = 0;
  let dust = 0;
  for (const r of rewards) {
    if (r.kind === 'amber') amber += Math.max(0, r.amount);
    else if (r.kind === 'dust') dust += Math.max(0, r.amount);
    else if (r.kind === 'feat') dust += Math.max(0, content.feats.list[r.featId]?.dust ?? 0);
    else if (r.kind === 'rank') dust += Math.max(0, r.dust);
    else if (r.kind === 'founder') {
      amber += Math.max(0, r.amber);
      dust += Math.max(0, r.dust);
    }
  }
  return { amber, dust };
}

/**
 * The War Path level badge on the Result (4.9, 2.7 "a star stamps onto the level badge"): the level's
 * number and name, its three sockets with the best stars, the new ones stamping in one by one
 * (MR-41 timing, 200 ms apart), and the ★★ goal with whether this match met it.
 */
function LevelBadge(p: { level: string; rewards: readonly RewardStep[]; stats: MatchStats; won: boolean; difficulty: string }) {
  const { t, content, save } = useUi();
  const kit = useKit();
  return <LevelBadgeView content={content} t={t} sound={kit.sound} best={save.peek().warPath?.stars[p.level] ?? 0} level={p.level} rewards={p.rewards} stats={p.stats} won={p.won} />;
}

/**
 * The level badge without the screen context, so the app's onboarding Result (levels 1 and 2) shows
 * the same badge (4.9: one Result design for every mode).
 */
export function LevelBadgeView(p: {
  content: Content;
  t: (k: string, p?: Record<string, string | number>) => string;
  sound?: ((id: string, o?: { pitchBp?: number }) => void) | undefined;
  best: number;
  level: string;
  rewards: readonly RewardStep[];
  stats: MatchStats;
  won: boolean;
}) {
  const { t, content, best } = p;
  const level = content.warPath.levels[p.level];
  const fresh = p.rewards.filter((r): r is Extract<RewardStep, { kind: 'pathStar' }> => r.kind === 'pathStar').map((r) => r.star);
  const first = fresh.length ? Math.min(...fresh) : best + 1;
  useEffect(() => {
    if (!fresh.length) return;
    const ids = fresh.map((star, i) => setTimeout(() => p.sound?.('star_stamp', { pitchBp: starPitchBp(star) }), 700 + i * 200));
    return () => ids.forEach(clearTimeout);
  }, []);
  if (!level) return null;
  const goal = goalText(level.goal2);
  const met = p.won && goalMet(level.goal2, p.stats);
  return (
    <div class="result-level" data-testid="result-level" data-stars={best}>
      <span class="result-level__disc" aria-hidden="true">
        {level.index}
      </span>
      <span class="result-level__main">
        <span class="result-level__name">{t(levelNameKey(level.id))}</span>
        <span class="result-level__stars" aria-label={t('warPath.ui.stars', { n: best, max: 3 })}>
          {[1, 2, 3].map((k) => (
            <i key={k} class={`result-level__star${k <= best ? ' is-on' : ''}${k >= first && fresh.includes(k as 1 | 2 | 3) ? ' is-new' : ''}`} style={{ animationDelay: `${600 + (k - first) * 200}ms` }}>
              <StarIcon size={26} filled={k <= best} />
            </i>
          ))}
        </span>
        <span class={`result-level__goal${met ? ' is-met' : ''}`}>
          {met ? <CheckIcon size={16} /> : null} {t(goal.key, goal.params)}
        </span>
      </span>
    </div>
  );
}

/**
 * Results whose capsule was opened from the Result. When the capsule summary closes, the Result
 * does not come back: it continues its own path at once (ui-plan 2.5, "the summary never returns
 * to the Result").
 */
const OPENED_HERE = new WeakSet<object>();

/**
 * The capsule summary was left for a card's detail (item 61: a tap on a card's tile) instead of being closed: when
 * the player comes back, the Result shows again (its next battle one tap away) instead of going on by itself.
 */
export function resultStaysAfterCapsule(info: object): void {
  OPENED_HERE.delete(info);
}

/** The player came back to that summary with Back (item 61): closing it continues the Result's path again. */
export function resultContinuesAfterCapsule(info: object): void {
  OPENED_HERE.add(info);
}

/**
 * Whether a War Path loss offers Try Easy (A8: after `tryEasyAfter` losses in a row, unless already on Easy). The
 * Result's bar and the capsule summary opened from it read the same rule.
 */
export function resultOffersTryEasy(
  info: { input: { mode: string; warPath?: { difficulty?: string } | undefined } },
  save: { warPath?: { lossStreak?: number } | undefined },
  content: { warPath: { tryEasyAfter: number } },
): boolean {
  return info.input.mode === 'warPath' && (save.warPath?.lossStreak ?? 0) >= content.warPath.tryEasyAfter && info.input.warPath?.difficulty !== 'easy';
}

/**
 * The Result's path after its capsule: what the summary's primary does and says (2.5, 4.9). With `tryEasy` a War Path
 * loss keeps the bar's Try Easy (P3b review nit 2), so opening the capsule does not take the easier retry away.
 */
export function resultPathAfterCapsule(
  info: { input: { mode: string; outcome: { winner: 0 | 1 | null }; mySide: 0 | 1 }; daily?: unknown; card?: unknown },
  tryEasy = false,
): ResultActionId {
  const outcome = info.input.outcome.winner === null ? 'draw' : info.input.outcome.winner === info.input.mySide ? 'win' : 'loss';
  const a = resultActions({
    mode: info.input.mode,
    outcome,
    capsule: true,
    daily: !!info.daily,
    stop: !!info.card,
    tryEasy,
  });
  return a.secondary.find((x) => x === 'continue' || x === 'next' || x === 'tryAgain' || x === 'tryEasy') ?? 'home';
}

/** The i18n key of a Result action's label. */
export function resultActionKey(id: ResultActionId): string {
  return RESULT_ACTION_KEY[id];
}

/** Counts from `from` to `to` over `ms` once `active`. */
function useCountUp(from: number, to: number, ms: number, active: boolean): number {
  const [v, setV] = useState(active ? from : to);
  useEffect(() => {
    if (!active || from === to) {
      setV(to);
      return;
    }
    const steps = Math.max(1, Math.round(ms / 33));
    let i = 0;
    const id = setInterval(() => {
      i++;
      setV(Math.round(from + ((to - from) * i) / steps));
      if (i >= steps) clearInterval(id);
    }, ms / steps);
    return () => clearInterval(id);
  }, [from, to, ms, active]);
  return v;
}

function RewardRow(p: {
  icon: ComponentChildren;
  label: string;
  value?: ComponentChildren;
  tone?: 'good' | 'bad' | 'gold';
  children?: ComponentChildren;
  testid: string;
  /** Amber or Dust: the row's icon is where the collect moment's pieces burst from (queue item 48). */
  currency?: 'amber' | 'dust';
  /** The value sits on the title line, so the lines under it get the row's whole width (the Promoted step). */
  valueOnTitle?: boolean;
}) {
  const value = p.value !== undefined ? <span class="result-reward__value">{p.value}</span> : null;
  return (
    <li class={`result-reward result-reward--${p.tone ?? 'gold'}`} data-testid={p.testid}>
      <span class="result-reward__icon" data-currency={p.currency}>
        {p.icon}
      </span>
      <span class="result-reward__main">
        {p.valueOnTitle ? (
          <span class="result-reward__head">
            <span class="result-reward__label">{p.label}</span>
            {value}
          </span>
        ) : (
          <span class="result-reward__label">{p.label}</span>
        )}
        {p.children}
      </span>
      {p.valueOnTitle ? null : value}
    </li>
  );
}

function TrophyReward(p: { delta: number; total: number; animate: boolean }) {
  const { t, locale } = useKit();
  const shown = useCountUp(p.total - p.delta, p.total, COUNT_UP_MS, p.animate);
  return (
    <RewardRow
      testid="reward-trophies"
      icon={<TrophyIcon size={34} />}
      label={t('ui.currency.trophies')}
      tone={p.delta > 0 ? 'good' : p.delta < 0 ? 'bad' : 'gold'}
      value={formatSigned(p.delta, locale)}
    >
      <span class="result-reward__sub ui-num">{formatInt(shown, locale)}</span>
    </RewardRow>
  );
}

/**
 * The capsule a match claims (the Sundial's, A6.3) gets its own chime as its row lands (audit
 * 2026-10-01: it was a silent row). Renders nothing.
 */
function CapsuleClaimSound(p: { animate: boolean }): null {
  const kit = useKit();
  useEffect(() => {
    if (!p.animate) return undefined;
    const id = setTimeout(() => kit.sound?.('sundial_claim'), CAPSULE_CLAIM_SOUND_MS);
    return () => clearTimeout(id);
  }, []);
  return null;
}

/** When the claim chime plays after the reward list mounts (after the trophy count-up starts). */
const CAPSULE_CLAIM_SOUND_MS = 450;

function Reward(p: { r: RewardStep; animate: boolean }) {
  const { t, locale, content, save } = useUi();
  const r = p.r;
  switch (r.kind) {
    case 'trophies':
      return <TrophyReward delta={r.delta} total={save.value.trophies.current} animate={p.animate} />;
    case 'amber':
      return (
        <RewardRow
          testid="reward-amber"
          currency="amber"
          icon={<AmberIcon size={34} shine />}
          label={t('ui.currency.amber')}
          value={formatSigned(r.amount, locale)}
          tone="good"
        />
      );
    case 'dust':
      return (
        <RewardRow
          testid="reward-dust"
          currency="dust"
          icon={<DustIcon size={34} shine />}
          label={t('ui.currency.dust')}
          value={formatSigned(r.amount, locale)}
          tone="good"
        />
      );
    case 'capsule': {
      const cap = save.value.capsules.pending.find((c) => c.id === r.capsuleId);
      return (
        <>
          <CapsuleClaimSound animate={p.animate} />
          <RewardRow
            testid="reward-capsule"
            icon={cap ? <CapsuleIcon tier={visibleTier(content.capsules, cap)} crests={pendingCrests(content.capsules, cap)} size={44} /> : <CapsuleIcon tier="bronze" size={44} />}
            label={cap ? t(pendingNameKey(content.capsules, cap)) : t('ui.result.capsule')}
            value={<CheckIcon size={26} />}
          />
        </>
      );
    }
    case 'crate':
      return (
        <RewardRow testid="reward-crate" icon={<CrateIcon size={40} />} label={t('ui.result.chestCrate')} value={<CheckIcon size={26} />} />
      );
    case 'clayPip': {
      const max = content.capsules.clayMeterPips;
      const pips = Math.min(r.meter, max);
      return (
        <RewardRow
          testid="reward-clay"
          icon={<CapsuleIcon tier="clay" size={40} />}
          label={pips >= max ? t('ui.result.clayFull') : t('ui.result.chip.clay', { n: formatInt(pips, locale), max: formatInt(max, locale) })}
        >
          <ClayMeter pips={pips} max={max} caption={false} />
        </RewardRow>
      );
    }
    case 'codex':
      return (
        <RewardRow
          testid="reward-codex"
          icon={<StarIcon size={34} />}
          label={r.levelUp ? t('ui.result.codexUp') : t('ui.profile.codex')}
          value={t('ui.result.codexPoints', { n: formatInt(r.points, locale) })}
          tone="good"
        />
      );
    case 'quest': {
      const def: QuestDef | undefined =
        content.quests.daily.find((q) => q.id === r.questId) ??
        (content.quests.weekly.id === r.questId ? content.quests.weekly : undefined);
      const target = def?.target ?? 1;
      const name = def ? t(questNameKey(def.id), { n: formatInt(target, locale) }) : r.questId;
      return (
        <RewardRow
          testid={`reward-quest-${r.questId}`}
          icon={<FlagIcon size={30} />}
          label={name}
          value={r.done ? <CheckIcon size={26} /> : undefined}
          tone={r.done ? 'good' : 'gold'}
        >
          <ProgressBar value={Math.min(r.progress, target)} max={target} tone={r.done ? 'green' : 'blue'} thin label={name} />
        </RewardRow>
      );
    }
    case 'star': {
      const g = content.generals.list[r.generalId as 'pip'];
      return (
        <RewardRow
          testid={`reward-star-${r.star}`}
          icon={<StarIcon size={36} />}
          label={t('ui.result.star', { n: r.star, name: g ? t(g.nameKey) : r.generalId })}
          value={<CheckIcon size={26} />}
          tone="good"
        />
      );
    }
    case 'arena': {
      const arena = content.arenas.list[r.arenaIndex] ?? content.arenas.list.find((a) => a.index === r.arenaIndex);
      return (
        <RewardRow testid="reward-arena" icon={<CrownIcon size={36} />} label={t('ui.result.newArena')} tone="good">
          <span class="result-reward__sub">{arena ? t(arenaNameKey(arena.id)) : ''}</span>
        </RewardRow>
      );
    }
    case 'title':
      return (
        <RewardRow testid="reward-title" icon={<CrownIcon size={36} />} label={t('ui.result.newTitle')} tone="good">
          <span class="result-reward__sub">{t(titleNameKey(r.title))}</span>
        </RewardRow>
      );
    case 'pathStar':
      return (
        <RewardRow testid={`reward-pathstar-${r.star}`} icon={<StarIcon size={34} />} label={t('warPath.ui.starGot', { n: r.star })} value={<CheckIcon size={26} />} tone="good" />
      );
    case 'card': {
      // A18.7.8: a named card from a War Path first clear (MR-44).
      const tile = cardTile(save.value, content, r.card, t);
      const def = content.units[r.card] ?? content.turrets[r.card];
      const name = def ? t(def.nameKey) : r.card;
      return (
        <RewardRow
          testid="reward-card"
          icon={tile ? <CardTile card={tile} size="xs" /> : <StarIcon size={34} />}
          label={r.copies > 0 ? t('warPath.ui.cardCopy', { name }) : t('warPath.ui.cardNew', { name })}
          tone="good"
        />
      );
    }
  }
}

const CONFETTI_COLORS = ['#ffcf3a', '#3b8cff', '#3cc46b', '#ef5a4a', '#b066d9', '#22b8cf'];

/** A short burst of confetti for a victory (off under reduce motion via the theme). */
function Confetti() {
  return (
    <div class="result__confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animationDelay: `${((i * 53) % 900) / 1000}s`,
            animationDuration: `${2.2 + ((i * 29) % 12) / 10}s`,
            '--spin': `${(i % 2 ? 1 : -1) * (240 + ((i * 47) % 360))}deg`,
            '--drift': `${((i * 61) % 80) - 40}px`,
          }}
        />
      ))}
    </div>
  );
}

/** Step 3: the one progress bar closest to done (A15.13). */
function ProgressStage(p: { progress: ResultProgress }) {
  const { t, locale } = useKit();
  const g = p.progress;
  const label =
    g.kind === 'road'
      ? t('ui.result.progress.road', { n: formatInt(g.next ?? g.max, locale) })
      : g.kind === 'warChest'
        ? g.done
          ? t('ui.result.progress.warChestDone')
          : t('ui.result.progress.warChest', { n: formatInt(g.value, locale), max: formatInt(g.max, locale) })
        : g.kind === 'conqueror'
          ? t('campaign.result.conqueror', { n: formatInt(g.value, locale), max: formatInt(g.max, locale) })
          : t('ui.result.progress.conquest', { n: formatInt(g.value, locale), max: formatInt(g.max, locale) });
  const icon = g.kind === 'road' ? <RoadIcon size={32} /> : g.kind === 'warChest' ? <CrateIcon size={34} /> : <StarIcon size={32} />;
  if (g.kind === 'warPath') {
    const wl = t('warPath.ui.progressStars', { region: t(`warPath.region.${g.region ?? 'stone'}`), n: formatInt(g.value, locale), max: formatInt(g.max, locale) });
    return (
      <RewardRow testid="reward-progress-warPath" icon={icon} label={wl} tone="gold">
        <ProgressBar value={g.value} max={g.max} tone="gold" label={wl} />
      </RewardRow>
    );
  }
  return (
    <RewardRow testid={`reward-progress-${g.kind}`} icon={icon} label={label} tone={g.done ? 'good' : 'gold'}>
      <ProgressBar value={g.value} max={g.max} tone={g.done ? 'green' : 'gold'} label={label} />
    </RewardRow>
  );
}

function FeatStage(p: { featId: string }) {
  const { t, content, locale } = useUi();
  const def = content.feats.list[p.featId];
  return (
    <RewardRow
      testid={`reward-feat-${p.featId}`}
      icon={<StarIcon size={36} />}
      label={t('ui.result.featFound', { name: def ? t(def.nameKey) : p.featId })}
      value={
        def ? (
          <span class="result-reward__dust" data-currency="dust">
            <DustIcon size={22} /> {formatSigned(def.dust, locale)}
          </span>
        ) : undefined
      }
      tone="good"
    />
  );
}

/**
 * A promotion (queue item 9; design item9-item1 6.11): the new badge stamps in, then the rank's name and its line;
 * the first rank of an army adds "Called up", and a rank with a frame shows it with Wear it (or Wearing it, when the
 * promotion already put it on).
 */
function RankStage(p: { step: Extract<RewardStep, { kind: 'rank' }>; animate: boolean }) {
  const { t, content, locale, save, services } = useUi();
  const r = rankById(content, p.step.rank);
  const s = save.value;
  const frame = p.step.frame ? content.cosmetics.frames.find((f) => f.id === p.step.frame) : undefined;
  const worn = frame !== undefined && s.profile.frame === frame.id;
  // The call-up (design 6.10): the old frame drops away and the new one slams on. It plays when the promotion put the
  // frame on (from the army before's service frame) and when the player taps Wear it (from what they wore).
  const [wornAt, setWornAt] = useState<string | null>(() => (r && worn && p.animate ? previousServiceFrame(content, r.index) : null));
  const kit = useKit();
  const top = r !== undefined && r.index === content.ranks.list.length;
  // The stamp's sound plays with the stamp (design 6.10); its impact is timed inside the sound.
  useEffect(() => {
    if (r && p.animate) kit.sound?.(top ? RANK_SOUNDS.top : RANK_SOUNDS.up);
  }, []);
  // The frame's slam sounds when the new frame lands (at once under Reduce motion, where it fades in); once the swap
  // has played, the plain framed avatar takes its place again (the swap draws the avatar with a coloured rim under it).
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (wornAt === null) return undefined;
    setSettled(false);
    const sound = setTimeout(() => kit.sound?.(RANK_SOUNDS.frameOn), kit.reduceMotion ? 0 : FRAME_ON_DELAY_MS);
    const settle = setTimeout(() => setSettled(true), kit.reduceMotion ? FRAME_SWAP_REDUCED_MS : FRAME_SWAP_MS);
    return () => {
      clearTimeout(sound);
      clearTimeout(settle);
    };
  }, [wornAt]);
  if (!r) return null;
  return (
    <RewardRow
      testid={`reward-rank-${r.id}`}
      icon={<RankBadge {...badgeForRank(r.index)} size={46} label={rankLabel(t, content, r)} {...(p.animate ? { stamp: top ? 'grand' : 'rank' } : {})} />}
      label={t('ui.rank.promoted')}
      value={
        p.step.dust > 0 ? (
          <span class="result-reward__dust" data-currency="dust">
            <DustIcon size={22} /> {formatSigned(p.step.dust, locale)}
          </span>
        ) : undefined
      }
      tone="good"
      valueOnTitle
    >
      <span class="result-rank__name">{t(r.nameKey)}</span>
      {opensArmy(content, r) ? <span class="result-rank__call">{t('ui.rank.calledUp', { army: t(content.ranks.armyKeys[r.army]) })}</span> : <span class="result-rank__line">{t(r.lineKey)}</span>}
      {frame ? (
        <span class="result-rank__frame" data-testid="reward-rank-frame">
          {wornAt !== null && !settled ? (
            <FrameSwap from={wornAt} to={frame.id} size={40} testid="reward-rank-swap">
              <Avatar spec={s.profile.avatar} size={40} crop="head" frameColor={FRAME_COLORS[frame.id] ?? FRAME_COLORS.none!} label={t(frame.nameKey)} />
            </FrameSwap>
          ) : (
            <Avatar spec={s.profile.avatar} size={40} crop="head" ring={frame.id} frameColor={FRAME_COLORS[frame.id] ?? FRAME_COLORS.none!} label={t(frame.nameKey)} />
          )}
          <span class="result-rank__frame-text">
            <small>{t('ui.rank.newFrame')}</small>
            <b>{t(frame.nameKey)}</b>
          </span>
          {worn ? (
            <span class="result-rank__worn" data-testid="reward-rank-worn">
              <CheckIcon size={16} /> {t('ui.rank.worn')}
            </span>
          ) : (
            <Button
              kind="secondary"
              size="s"
              testid="reward-rank-wear"
              onClick={(e: Event) => {
                e.stopPropagation();
                setWornAt(s.profile.frame);
                services.setProfile({ frame: frame.id });
              }}
            >
              {t('ui.rank.wear')}
            </Button>
          )}
        </span>
      ) : null}
    </RewardRow>
  );
}

/**
 * A hand of the Founders' Wall (queue item 35, design item35 6.4.2): the hand presses onto its place on the wall, then
 * the gift shows: the banner unfurls with the Founder title (hand 1), the frame (hand 2), or the skin pick opens
 * (hand 3). Hands 1 and 2 offer Wear it; the Amber joins the summary like any Amber.
 */
function FounderStage(p: { step: Extract<RewardStep, { kind: 'founder' }>; animate: boolean }) {
  const { t, content, locale, save, services } = useUi();
  const kit = useKit();
  const s = save.value;
  const st = p.step;
  const total = content.founder.hands.length;
  const [pick, setPick] = useState(false);
  const [wornAt, setWornAt] = useState<string | null>(null);
  // The press lands about 600 ms in: a soft puff then; the frame's slam when it goes on
  useEffect(() => {
    if (!p.animate) return undefined;
    const id = setTimeout(() => kit.sound?.('ui_stamp'), kit.reduceMotion ? 0 : 600);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (wornAt === null) return undefined;
    const id = setTimeout(() => kit.sound?.(RANK_SOUNDS.frameOn), kit.reduceMotion ? 0 : FRAME_ON_DELAY_MS);
    return () => clearTimeout(id);
  }, [wornAt]);
  const wearing = (st.banner === null || s.profile.banner === st.banner) && (st.title === null || s.profile.title === st.title) && (st.frame === null || s.profile.frame === st.frame);
  const wear = (e: Event) => {
    e.stopPropagation();
    if (st.frame) setWornAt(s.profile.frame);
    services.setProfile({ ...(st.banner ? { banner: st.banner } : {}), ...(st.title ? { title: st.title } : {}), ...(st.frame ? { frame: st.frame } : {}) });
  };
  const pending = s.founder?.skin === 'pending';
  const chosen = st.skinPick && s.founder && s.founder.skin !== 'pending' && s.founder.skin !== 'dust' && s.founder.skin !== null ? s.founder.skin : null;
  // The step's one action must be seen: bring the whole row into the panel when it lands (on a notched phone the
  // Rewards panel is short, and the step comes in below the rows before it), and again once its gift has popped in.
  const stepRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const show = () => stepRef.current?.closest('li')?.scrollIntoView?.({ block: 'nearest', behavior: kit.reduceMotion ? 'auto' : 'smooth' });
    const a = setTimeout(show, 60);
    const b = setTimeout(show, kit.reduceMotion ? 200 : 1650);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  return (
    <RewardRow
      testid={`reward-founder-${st.hand}`}
      icon={<FounderWall hands={1} total={1} size="mini" press={p.animate ? 0 : null} />}
      label={t('founder.result.hand', { n: st.hand, total })}
      value={
        st.amber > 0 ? (
          <span class="result-reward__amber" data-currency="amber">
            <AmberIcon size={20} /> {formatSigned(st.amber, locale)}
          </span>
        ) : st.dust > 0 ? (
          <span class="result-reward__dust" data-currency="dust">
            <DustIcon size={20} /> {formatSigned(st.dust, locale)}
          </span>
        ) : undefined
      }
      tone="gold"
      valueOnTitle
    >
      <span class="fd-step" ref={stepRef}>
        <FounderWall hands={st.hand} total={total} size="step" press={p.animate ? st.hand - 1 : null} label={t('founder.profile.wallLabel', { n: st.hand, total })} testid="reward-founder-wall" />
        <span class="fd-step__gift" data-testid="reward-founder-gift">
          {st.banner || st.frame || chosen ? (
            <span class="fd-step__looks">
              {st.banner ? <BannerArt id={st.banner} width={26} class="fd-step__banner" /> : null}
              {st.title ? <TitleRibbon text={t(titleNameKey(st.title))} tier="ochre" /> : null}
              {st.frame ? (
                wornAt !== null ? (
                  <FrameSwap from={wornAt} to={st.frame} size={34} testid="reward-founder-swap">
                    <Avatar spec={s.profile.avatar} size={34} crop="head" frameColor={FRAME_COLORS[st.frame] ?? FRAME_COLORS.none!} label={t(frameNameKey(st.frame))} />
                  </FrameSwap>
                ) : (
                  <Avatar spec={s.profile.avatar} size={34} crop="head" ring={st.frame} frameColor={FRAME_COLORS[st.frame] ?? FRAME_COLORS.none!} label={t(frameNameKey(st.frame))} />
                )
              ) : null}
              {st.frame ? <b class="fd-step__name">{t(frameNameKey(st.frame))}</b> : null}
              {chosen ? <FounderChosenSkin id={chosen} /> : null}
            </span>
          ) : null}
          {st.banner || st.frame ? (
            wearing ? (
              <span class="result-rank__worn" data-testid="reward-founder-worn">
                <CheckIcon size={16} /> {t('founder.result.worn')}
              </span>
            ) : (
              <Button kind="secondary" size="s" testid="reward-founder-wear" onClick={wear}>
                {t('founder.result.wear')}
              </Button>
            )
          ) : null}
          {st.skinPick && pending ? (
            <Button
              kind="secondary"
              size="s"
              testid="reward-founder-pick"
              onClick={(e: Event) => {
                e.stopPropagation();
                setPick(true);
              }}
            >
              {t('founder.profile.pick')}
            </Button>
          ) : null}
          {chosen ? (
            <span class="result-rank__worn" data-testid="reward-founder-worn">
              <CheckIcon size={16} /> {t('founder.result.worn')}
            </span>
          ) : null}
        </span>
      </span>
      {pick ? <FounderSkinPick onClose={() => setPick(false)} /> : null}
    </RewardRow>
  );
}

/** The hand-3 skin once picked: its card art in the skin and its name, where the pick button was. */
function FounderChosenSkin(p: { id: SkinId }) {
  const { t, content } = useUi();
  const skin = content.skins[p.id];
  if (!skin) return null;
  const target = cardDef(content, skin.target);
  const baseAge = skin.target.startsWith('base.') ? (skin.target.slice(5) as AgeId) : null;
  return (
    <span class="fd-step__skin" data-testid="reward-founder-chosen">
      <CardArt card={skin.target} age={target?.age ?? baseAge ?? 'stone'} glyph={target ? cardGlyph(target) : 'heavy'} size={34} skin={p.id} />
      <b class="fd-step__name">{t(skinNameKey(p.id))}</b>
    </span>
  );
}

/** The service frame of the last rank before `index` that has one ('none' for the first army). */
function previousServiceFrame(content: Content, index: number): string {
  let id = 'none';
  for (const r of content.ranks.list) if (r.index < index && r.frame) id = r.frame;
  return id;
}

function Stage(p: { stage: ResultStage; animate: boolean }) {
  const st = p.stage;
  switch (st.kind) {
    case 'trophies':
    case 'main':
      return <Reward r={st.step} animate={p.animate} />;
    case 'progress':
      return <ProgressStage progress={st.progress} />;
    case 'feat':
      return <FeatStage featId={st.featId} />;
    case 'rank':
      return <RankStage step={st.step} animate={p.animate} />;
    case 'founder':
      return <FounderStage step={st.step} animate={p.animate} />;
  }
}

/** A compact chip for the summary row. */
function SummaryChip(p: { r: RewardStep }) {
  const { t, locale, content, save } = useUi();
  const r = p.r;
  switch (r.kind) {
    case 'capsule': {
      // A second capsule (Supply, a War Chest Age Capsule, a Conquest milestone): never hidden.
      const cap = save.value.capsules.pending.find((c) => c.id === r.capsuleId);
      return (
        <span class="result-sum__chip is-done" data-testid="sum-capsule">
          <CapsuleIcon tier={cap ? visibleTier(content.capsules, cap) : 'bronze'} crests={cap ? pendingCrests(content.capsules, cap) : 0} size={18} />{' '}
          {cap ? t(pendingNameKey(content.capsules, cap)) : t('ui.result.capsule')}
        </span>
      );
    }
    case 'crate':
      return (
        <span class="result-sum__chip is-done" data-testid="sum-crate">
          <CrateIcon size={18} /> {t('ui.result.crate')}
        </span>
      );
    case 'clayPip':
      return (
        <span class="result-sum__chip" data-testid="sum-clay">
          <CapsuleIcon tier="clay" size={18} />{' '}
          {t('ui.result.chip.clay', { n: formatInt(Math.min(r.meter, content.capsules.clayMeterPips), locale), max: formatInt(content.capsules.clayMeterPips, locale) })}
        </span>
      );
    case 'amber':
      return (
        <span class="result-sum__chip" data-currency="amber" data-testid="sum-amber">
          <AmberIcon size={18} /> {t('ui.result.chip.amber', { n: formatInt(r.amount, locale) })}
        </span>
      );
    case 'dust':
      return (
        <span class="result-sum__chip" data-currency="dust" data-testid="sum-dust">
          <DustIcon size={18} /> {t('ui.result.chip.dust', { n: formatInt(r.amount, locale) })}
        </span>
      );
    case 'codex':
      return (
        <span class="result-sum__chip">
          <StarIcon size={18} /> {t('ui.result.codexPoints', { n: formatInt(r.points, locale) })}
        </span>
      );
    case 'quest': {
      const def = content.quests.daily.find((q) => q.id === r.questId) ?? (content.quests.weekly.id === r.questId ? content.quests.weekly : undefined);
      return (
        <span class={`result-sum__chip${r.done ? ' is-done' : ''}`} data-testid="sum-quest">
          {r.done ? <CheckIcon size={16} /> : <FlagIcon size={16} />}{' '}
          {r.done
            ? t('ui.result.chip.questDone')
            : t('ui.result.chip.quest', { n: formatInt(Math.min(r.progress, def?.target ?? r.progress), locale), max: formatInt(def?.target ?? 1, locale) })}
        </span>
      );
    }
    case 'arena':
      return (
        <span class="result-sum__chip is-done">
          <CrownIcon size={16} /> {t('ui.result.newArena')}
        </span>
      );
    case 'title':
      // The title's own name, never a row of identical "New title!" chips (review).
      return (
        <span class="result-sum__chip is-done">
          <CrownIcon size={16} /> {t(titleNameKey(r.title))}
        </span>
      );
    case 'star':
      return (
        <span class="result-sum__chip is-done" data-testid="sum-star">
          <StarIcon size={16} /> {t('ui.result.chip.star', { n: formatInt(r.star, locale) })}
        </span>
      );
    case 'card':
      return (
        <span class="result-sum__chip is-done" data-testid="sum-card">
          <StarIcon size={16} /> {t('warPath.ui.newCard')}
        </span>
      );
    default:
      return null;
  }
}

/**
 * The loss tip (A9.2), always in view at the top of the Rewards column (review 2026-09-30: inside the
 * collapsed "Also earned" row nobody saw it). The Anti-heavy tip names a card and an age and offers
 * that age's Army tab, where the card can be added; the wave tip has no variables and no button.
 */
function ResultTip(p: { tipKey: string; tipCard?: string; tipAge?: string; tipAtMs?: number }) {
  const { t, content, router } = useUi();
  const cardKey = p.tipCard ? content.units[p.tipCard]?.nameKey : undefined;
  const age = p.tipAge as AgeId | undefined;
  const tipVars = { card: cardKey ? t(cardKey) : '', age: age ? t(ageNameKey(age)) : '', time: p.tipAtMs !== undefined ? formatClock(p.tipAtMs) : '' };
  // queue item 58 change 2: the defeat's real cause takes the tip's place, with its own look
  const cause = stakesCauseKind(p.tipKey);
  if (cause) return <StakesCause kind={cause} text={t(p.tipKey, tipVars)} />;
  return (
    <div class="result-tip" data-testid="result-tip" onClick={(e) => e.stopPropagation()}>
      <span class="result-tip__icon" aria-hidden="true">
        <InfoIcon size={20} />
      </span>
      <span class="result-tip__text">{t(p.tipKey, tipVars)}</span>
      {age && p.tipCard ? (
        <Button kind="secondary" size="m" icon={<SwordsIcon size={18} />} testid="result-tip-army" onClick={() => router.jump({ id: 'warPlan', age }, 'army')}>
          {t('ui.result.tipArmy')}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * Everything that is not a staged step (A15.13) as reward pills right under the steps (owner request
 * 2026-10-07: no "Also earned" heading or box, just what you won: +47 Amber, a quest at 3/5). A tap on
 * the pills lists each one with its name.
 */
function SummaryRow(p: { steps: RewardStep[] }) {
  const { t } = useUi();
  const [open, setOpen] = useState(false);
  if (p.steps.length === 0) return null;
  // Several titles at once read as one chip ("3 new titles"); the open list names each.
  const titles = p.steps.filter((r) => r.kind === 'title').length;
  // Two finished quests read as one chip ("2 quests done"), not two identical "Quest done" chips (P3b review nit 1).
  const questsDone = p.steps.filter((r) => r.kind === 'quest' && r.done).length;
  const chips = p.steps.filter((r) => !(titles > 1 && r.kind === 'title') && !(questsDone > 1 && r.kind === 'quest' && r.done));
  return (
    <div class={`result-sum${open ? ' is-open' : ''}`} data-testid="result-summary">
      <button
        type="button"
        class="result-sum__row"
        aria-expanded={open}
        aria-label={t('ui.result.rewards')}
        data-testid="result-summary-toggle"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <span class="result-sum__chips">
          {chips.map((r, i) => (
            <SummaryChip key={i} r={r} />
          ))}
          {questsDone > 1 ? (
            <span class="result-sum__chip is-done" data-testid="sum-quests">
              <CheckIcon size={16} /> {t('ui.result.chip.questsDone', { n: questsDone })}
            </span>
          ) : null}
          {titles > 1 ? (
            <span class="result-sum__chip is-done" data-testid="sum-titles">
              <CrownIcon size={16} /> {t('ui.result.newTitles', { n: titles })}
            </span>
          ) : null}
        </span>
        <span class="result-sum__caret" aria-hidden="true" />
      </button>
      {open ? (
        <ul class="result__list result-sum__list">
          {p.steps.map((r, i) => (
            <Reward key={i} r={r} animate={false} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * Where the Rewards column scrolls to bring a stopping card into view (A15.6): the card's bottom meets the column's
 * bottom, then the row cut at the top edge is either hidden whole or shown whole, so no sliver of a reward row is left
 * above the card (item 61 P3b review nit 3). Null when the card is already in view. The result can pass the column's
 * scroll end by the few pixels a hidden row needs; the caller adds that room below the card.
 */
export function stopCardScroll(col: HTMLElement, card: HTMLElement): number | null {
  const c = col.getBoundingClientRect();
  const k = card.getBoundingClientRect();
  // first the card into view (its bottom on the column's bottom, or its top on the column's top if it was above)
  let delta = k.bottom > c.bottom ? k.bottom - c.bottom : k.top < c.top ? k.top - c.top : 0;
  for (const row of Array.from(col.querySelectorAll<HTMLElement>('.result__list > li, .result-sum__row'))) {
    const r = row.getBoundingClientRect();
    const top = r.top - delta;
    const bottom = r.bottom - delta;
    if (top >= c.top || bottom <= c.top) continue;
    // Hide the cut row if the card still fits below it; otherwise show it whole.
    delta = k.top - delta - (bottom - c.top) >= c.top ? delta + (bottom - c.top) : delta - (c.top - top);
    break;
  }
  if (Math.abs(delta) < 1) return null;
  return Math.max(0, Math.round(col.scrollTop + delta));
}

/**
 * The stopping cards (A15.6): tilt, break or wrap, in a few words each (owner request 2026-10-07: no
 * "everything is saved" lines). Never blocks input or advances by itself.
 */
function StopCard(p: { card: ResultCard; onDismiss: () => void }) {
  const { t, locale, services, save } = useUi();
  const c = p.card;
  // The card lands under the rewards: bring it into the column's view (on a phone it sat below the fold).
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current as (HTMLDivElement & { scrollIntoView?: (o?: ScrollIntoViewOptions) => void }) | null;
    if (!el) return;
    const behavior: ScrollBehavior = save.peek().settings.reduceMotion ? 'auto' : 'smooth';
    const col = el.closest<HTMLElement>('.result__rewards');
    if (!col) {
      el.scrollIntoView?.({ block: 'nearest', behavior });
      return;
    }
    const place = () => {
      const to = stopCardScroll(col, el);
      if (to === null || typeof col.scrollTo !== 'function') return;
      // Hiding the cut row may need a few pixels past the column's end: room below the card, never a sliver above.
      const max = col.scrollHeight - col.clientHeight;
      if (to > max) col.style.paddingBottom = `${(parseFloat(getComputedStyle(col).paddingBottom) || 0) + Math.ceil(to - max)}px`;
      col.scrollTo({ top: to, behavior });
    };
    place();
    // again once the last reward step has settled (its own scroll into view runs up to 1.65 s after it lands)
    const again = setTimeout(place, 1800);
    return () => clearTimeout(again);
  }, []);
  return (
    <div ref={ref} class={`result-card result-card--${c.kind}`} data-testid={`result-card-${c.kind}`} role="note">
      {c.kind === 'tilt' ? <p class="result-card__text">{t('ui.result.tilt')}</p> : null}
      {c.kind === 'break' ? <p class="result-card__text">{t('ui.result.break')}</p> : null}
      {c.kind === 'wrap' ? (
        <>
          <p class="result-card__title">{t('ui.result.wrapTitle')}</p>
          <p class="result-card__text">
            {t('ui.result.wrapSummary', { wins: formatInt(c.wins, locale), losses: formatInt(c.losses, locale), cards: formatInt(c.newCards, locale) })}
          </p>
        </>
      ) : null}
      {/* Home is the action bar's primary while a card shows; the card only adds its own options. */}
      {c.kind !== 'wrap' ? (
        <div class="result-card__actions">
          {c.kind === 'tilt' && c.watchIndex !== null ? (
            <Button kind="secondary" size="s" icon={<ReplayIcon size={20} />} testid="result-card-watch" onClick={() => services.watchReplay(c.watchIndex!)}>
              {t('ui.result.watch')}
            </Button>
          ) : null}
          {/* The tilt card's Warm-up match is the action bar's Next battle, relabelled (item 61: never two). */}
          {c.kind === 'break' ? (
            <Button kind="secondary" size="s" testid="result-card-keep" onClick={p.onDismiss}>
              {t('ui.result.keepPlaying')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * The reason line of a war with Siege steps: Last Base Standing (A2.10.1; spec 2.4) and the Siege rope
 * of Short, Medium and Long War (A2.10.2). How and when it ended, whether the walls crumbled (the base
 * fell in a Crumble step) and, in a timed war, who led at the Final Bell. Null for a format without steps.
 */
export function lastBaseReason(input: Pick<MatchResultInput, 'outcome' | 'mySide' | 'opponent'>, content: Content, t: (k: string, v?: Record<string, string | number>) => string): string | null {
  const f = content.formats[input.opponent.format];
  const rope = f?.kind !== 'untimed' && (f?.escalation?.length ?? 0) > 0 && f?.finalBellMs !== null;
  if (!f || (f.kind !== 'untimed' && !rope)) return null;
  const ms = input.outcome.tick * TICK_MS;
  const time = formatClock(ms);
  const o = input.outcome;
  if (o.reason === 'retreat') return t(o.winner === input.mySide ? 'ui.result.lastReason.theyRetreated' : 'ui.result.lastReason.retreated', { time });
  if (o.reason === 'finalBell') return t(o.winner === null ? 'ui.result.bellReason.even' : o.winner === input.mySide ? 'ui.result.bellReason.won' : 'ui.result.bellReason.lost');
  if (o.reason === 'bothDestroyed' || o.winner === null) return t('ui.result.lastReason.both', { time });
  const crumble = (f.escalation ?? []).find((x) => x.crumbleBpPerSec > 0);
  const crumbled = !!crumble && ms >= crumble.atMs;
  const won = o.winner === input.mySide;
  if (crumbled) return t(won ? 'ui.result.lastReason.theirCrumbled' : 'ui.result.lastReason.yoursCrumbled', { time });
  return t(won ? 'ui.result.lastReason.theirFell' : 'ui.result.lastReason.yoursFell', { time });
}

export function ResultScreen(p: { route: RouteOf<'result'> }) {
  const { save, content, t, locale, router, services, toasts } = useUi();
  const info = p.route.info;
  const kind = resultKind(info.input);
  // The plan is fixed when the screen opens (the save moves on while it is up).
  const pathLevel = info.input.warPath?.level ?? (info.rewards.find((r) => r.kind === 'pathStar') as { level?: string } | undefined)?.level ?? null;
  const plan = useMemo(() => resultPlan(info.rewards, save.peek(), content, { mode: info.input.mode, level: pathLevel }), [info, content, save]);
  const stages = plan.stages;
  const reduce = save.value.settings.reduceMotion;
  const [shown, setShown] = useState(reduce ? stages.length : 0);
  const [cardOpen, setCardOpen] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Only offer "Open capsule" while the earned capsule is still unopened in the tray.
  const earned = earnedCapsule(info.rewards);
  const capsule = earned !== null && save.value.capsules.pending.some((c) => c.id === earned) ? earned : null;
  const earnedCap = capsule !== null ? save.value.capsules.pending.find((c) => c.id === capsule) : undefined;
  const capsuleTier: CapsuleTier = earnedCap ? visibleTier(content.capsules, earnedCap) : 'silver';
  const stats = info.input.stats;
  const opp = info.input.opponent;
  const oppOnline = onlineOf(opp);
  // Last Base Standing (A2.10.1): the reason line (the trophy row is a plain ranked row since 2026-10-03).
  const lastReason = lastBaseReason(info.input, content, t);
  // A Retreat gives no rewards (A6.3, owner decision 2026-10-03); the Rewards column says so plainly (A15).
  const retreated = info.input.outcome.reason === 'retreat' && kind === 'loss';

  // The victory moment (owner request 2026-10-07, MR-129): your General beats the opponent's (a win), takes
  // a gentle pie or rain cloud (a loss) or shrugs (a draw). The move comes from the match seed and never
  // repeats the previous match's move; a Retreat has none. It plays in the left column while the rewards
  // stage in on the right, then the recap comes back.
  const preview = momentPreview.value;
  const moment = useMemo((): VictoryMoveDef | null => {
    if (preview) return moveById(preview.move) ?? null;
    if (retreated) return null;
    if (MOMENT_OF.has(info)) return MOMENT_OF.get(info) ?? null;
    const m = pickMove(kind, opp.seed, lastMove(save.peek().flags));
    MOMENT_OF.set(info, m);
    return m;
  }, [info, preview]);
  const [momentOn, setMomentOn] = useState(() => moment !== null && !MOMENT_PLAYED.has(info));
  const [celebrated, setCelebrated] = useState(() => !momentOn);
  useEffect(() => {
    if (moment && !preview) services.setUiFlags(momentFlags(moment.id));
  }, [moment]);
  const looks = useMemo(
    () => ({
      me: resolveLook(save.peek().profile.avatar),
      foe: oppOnline ? resolveLook(oppOnline.avatar) : generalLook(opp.generalId, fnv1a32(`${opp.generalId}|${opp.displayName}`)),
    }),
    [info],
  );
  const endMoment = (): void => {
    MOMENT_PLAYED.add(info);
    setMomentOn(false);
    setCelebrated(true);
  };
  const settings = save.value.settings;
  const foeName = oppOnline ? oppOnline.name : withoutAiPrefix(opponentName(opp, content, t));

  useEffect(() => {
    if (shown >= stages.length) return;
    timer.current = setTimeout(() => setShown((n) => Math.min(stages.length, n + 1)), shown === 0 ? REWARD_STEP_MS + 250 : REWARD_STEP_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [shown, stages.length]);

  const skipOne = () => setShown((n) => Math.min(stages.length, n + 1));
  const done = shown >= stages.length;

  // Queue item 48: once the rewards are all in, what was earned flies into the wallet: the Amber and Dust
  // pills burst, the pieces arc to the counter (a wallet chip that drops in at the top right, where Home keeps
  // it) and it counts up to the save's total. The Result has no header bar, so the wallet plays inside the Rewards
  // panel (its root), in the empty end of the panel's heading row, and never lands on a reward row. Once per match;
  // presentation only (the save already holds it).
  const collect = useCollect();
  const rewardsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!done || retreated || COLLECTED.has(info)) return undefined;
    const earned = resultCurrency(info.rewards, content);
    if (earned.amber <= 0 && earned.dust <= 0) return undefined;
    COLLECTED.add(info);
    const id = setTimeout(() => {
      const box = rewardsRef.current;
      const wallet = save.peek().currencies;
      const at = (kind: 'amber' | 'dust') => (box ? Array.from(box.querySelectorAll(`[data-currency="${kind}"]`)) : []);
      if (earned.amber > 0) {
        const from = at('amber');
        if (from.length) collect({ kind: 'amber', amount: earned.amber, from, total: wallet.amber, root: box });
      }
      if (earned.dust > 0) {
        const from = at('dust');
        if (from.length) collect({ kind: 'dust', amount: earned.dust, from, total: wallet.dust, delay: earned.amber > 0 ? 260 : 0, root: box });
      }
    }, RESULT_COLLECT_DELAY_MS);
    return () => clearTimeout(id);
  }, [done]);
  const mvp = stats.mvpCard ? cardTile(save.value, content, stats.mvpCard, t) : null;
  const card = done && cardOpen ? (info.card ?? null) : null;
  // A stopping card makes Home the primary button (A15.6).
  const homePrimary = !!info.card;

  const starter = useMatchStarter();

  function nextBattle() {
    const req = info.request;
    // No request (a replay or a dev route): Home, where Battle starts the selected mode. Mode select is
    // the Skirmish setup alone since item 61, so it is not "the next battle".
    if (!req) {
      router.reset({ id: 'home' });
      return;
    }
    // A ranked Ladder match goes back into the search, like a real online game (owner decision
    // 2026-10-07): Home opens with the plate already searching for the next opponent.
    if (req.mode === 'ladder' && req.online) {
      requestRankedSearch();
      router.reset({ id: 'home' });
      return;
    }
    starter.start(req, { resetToHome: true });
  }

  /**
   * "Continue" returns to where the match came from: the Conquest board, or the War Path map (a
   * sub-screen of Home since the owner decision of 2026-09-30), where the level-complete ceremony plays.
   */
  function continueOn() {
    router.reset({ id: 'home' });
    if (info.input.mode === 'conquest') router.go({ id: 'conquest' });
    else if (info.input.mode === 'warPath') router.go({ id: 'warPath' });
  }

  function copyDaily() {
    const d = info.daily;
    if (!d) return;
    const line = dailyResultLine({
      dateKey: d.dateKey,
      modifier: d.modifier,
      difficulty: d.difficulty,
      outcome: t(kind === 'win' ? 'ui.result.outcomeWon' : kind === 'loss' ? 'ui.result.outcomeLost' : 'ui.result.outcomeDraw'),
      time: formatClock(stats.durationMs),
      basePercent: stats.ownBaseHpBpAtEnd / 100,
      lost: kind === 'loss',
      t,
    });
    const ok = () => toasts.show(t('ui.result.copied'), { tone: 'good' });
    const fail = () => toasts.show(line, { tone: 'info' });
    try {
      const clip = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
      if (clip) void clip.writeText(line).then(ok, fail);
      else fail();
    } catch {
      fail();
    }
  }

  const recap: { id: string; icon: ComponentChildren; label: string; value: string }[] = [
    { id: 'time', icon: <FlagIcon size={22} />, label: t('ui.result.time'), value: formatClock(stats.durationMs) },
    { id: 'trained', icon: <SwordsIcon size={22} />, label: t('ui.result.trained'), value: formatInt(stats.trained, locale) },
    { id: 'kills', icon: <CrownIcon size={22} />, label: t('ui.result.kills'), value: formatInt(stats.kills, locale) },
    { id: 'turretKills', icon: <TowerIcon size={22} />, label: t('ui.result.turretKills'), value: formatInt(stats.turretKills, locale) },
    {
      id: 'baseDamage',
      icon: <ShieldBrokenIcon size={22} />,
      label: t('ui.result.baseDamage'),
      value: formatInt(stats.baseDamage, locale),
    },
    { id: 'evolves', icon: <StarIcon size={22} />, label: t('ui.result.evolves'), value: formatInt(stats.evolves, locale) },
  ];

  // Back from the capsule summary: continue the Result's path instead of showing it again.
  const offersTryEasy = resultOffersTryEasy(info, save.value, content);
  const after = OPENED_HERE.has(info) && capsule === null ? resultPathAfterCapsule(info, offersTryEasy) : null;
  useEffect(() => {
    if (!after) return;
    OPENED_HERE.delete(info);
    if (after === 'tryEasy') run.tryEasy();
    else if (after === 'next' || after === 'tryAgain') nextBattle();
    else if (after === 'continue') continueOn();
    else router.reset({ id: 'home' });
  }, [after]);

  const actions = resultActions({
    mode: info.input.mode,
    outcome: kind,
    capsule: capsule !== null,
    daily: !!info.daily,
    stop: homePrimary,
    tryEasy: offersTryEasy,
  });
  const run: Record<ResultActionId, () => void> = {
    continue: continueOn,
    openCapsule: () => {
      if (!capsule) return;
      OPENED_HERE.add(info);
      services.openCapsule(capsule);
    },
    tryAgain: nextBattle,
    tryEasy: () => {
      const req = info.request;
      services.setWarPathDifficulty('easy');
      if (req && req.mode === 'warPath') starter.start({ ...req, difficulty: 'easy' }, { resetToHome: true });
      else nextBattle();
    },
    next: nextBattle,
    home: () => router.reset({ id: 'home' }),
    copy: copyDaily,
  };
  // A15.6: on the tilt card the next battle is the Warm-up match (one button, in the bar).
  const labels: Partial<Record<ResultActionId, string>> = info.card?.kind === 'tilt' ? { next: 'ui.result.warmUp' } : {};

  // Queue item 9 (behind the ranks switch): the portrait's rank badge, after this match's count.
  const heroRankDef = ranksOn(content) ? rankProgress(save.value, content).rank : null;
  const heroRank = heroRankDef ? { index: heroRankDef.index, label: rankLabel(t, content, heroRankDef) } : null;

  // Leaving for the next step: draw nothing for the frame before the effect runs.
  if (after) return <section class="ui-screen result" data-screen="result" aria-hidden="true" />;
  return (
    <ResultLayout
      kind={kind}
      title={t(BANNER_KEYS[kind])}
      hero={<ResultHero key={momentOn ? 'wait' : 'show'} spec={save.value.profile.avatar} kind={kind} reduce={reduce || MOMENT_PLAYED.has(info)} waiting={momentOn} rank={heroRank} />}
      confetti={celebrated}
      revealed={!momentOn && MOMENT_PLAYED.has(info)}
      moment={
        momentOn && moment ? (
          <MomentSlot
            move={moment.id}
            kind={moment.kind}
            seed={opp.seed}
            me={looks.me}
            foe={looks.foe}
            team={hudTeamColors(settings.teamPreset, 0)}
            hitstop={settings.hitstop}
            shake={settings.shake}
            lite={settings.graphics === 'lite'}
            label={t(moment.lineKey, { foe: foeName })}
            {...(preview?.hold ? { hold: true } : {})}
            onCelebrate={() => setCelebrated(true)}
            onDone={endMoment}
          />
        ) : null
      }
      badge={pathLevel ? <LevelBadge level={pathLevel} rewards={info.rewards} stats={stats} won={kind === 'win'} difficulty={info.input.warPath?.difficulty ?? 'normal'} /> : null}
      vs={
        <>
          {/* The ranked Ladder's found online player keeps their name and the Player chip (owner decision 2026-10-07). */}
          {oppOnline ? (
            <>
              {t('ui.result.vs', { name: oppOnline.name })} <PlayerChip />
            </>
          ) : (
            <>
              {t('ui.result.vs', { name: withoutAiPrefix(opponentName(opp, content, t)) })} <AiBadge size="sm" />
            </>
          )}
          {lastReason ? (
            <span class="result__reason" data-testid="result-reason">
              {lastReason}
            </span>
          ) : null}
          {info.board && services.board ? <BoardResultLine board={services.board} attempt={info.board.attempt} /> : null}
        </>
      }
      recap={
        <section class="result__recap" aria-labelledby="result-recap-title" data-testid="result-recap">
          {info.story ? (
            <div class="result__hRow">
              <h2 class="result__h" id="result-recap-title">
                {t('ui.result.recap')}
              </h2>
              <Legend colors={hudTeamColors(settings.teamPreset, 0)} />
            </div>
          ) : (
            <h2 class="result__h" id="result-recap-title">
              {t('ui.result.recap')}
            </h2>
          )}
          <div class="result__recapBody">
            {mvp ? (
              <div class="result__mvp" data-testid="result-mvp">
                <span class="result__mvpLabel">{t('ui.result.mvp')}</span>
                <CardTile card={mvp} size="md" />
              </div>
            ) : null}
            {/* Queue item 58 change 6 (behind MATCH_STORY_RELEASED): the war ledger stands in for the stats rows. */}
            {info.story ? (
              <StoryRecap story={info.story} colors={hudTeamColors(settings.teamPreset, 0)} play={!momentOn} />
            ) : (
              <ul class="result__stats">
                {recap.map((r) => (
                  <li key={r.id} data-testid={`recap-${r.id}`}>
                    <span class="result__statIcon">{r.icon}</span>
                    <span class="ui-grow">{r.label}</span>
                    <b class="ui-num">{r.value}</b>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      }
      rewards={
        <section
          class="result__rewards"
          aria-labelledby="result-rewards-title"
          data-testid="result-rewards"
          data-stages={stages.length}
          data-scroll=""
          aria-live="polite"
          onClick={skipOne}
          ref={rewardsRef}
        >
          {info.tipKey ? <ResultTip tipKey={info.tipKey} tipCard={info.tipCard} tipAge={info.tipAge} tipAtMs={info.tipAtMs} /> : null}
          <h2 class="result__h" id="result-rewards-title">
            {t('ui.result.rewards')}
          </h2>
          {retreated ? (
            <p class="result__retreat" data-testid="result-retreat-none">
              <InfoIcon size={18} />
              <span>{t('ui.result.retreatNoRewards')}</span>
            </p>
          ) : null}
          <ul class="result__list">
            {stages.slice(0, shown).map((st, i) => (
              <Stage key={i} stage={st} animate={!reduce} />
            ))}
          </ul>
          {done ? <SummaryRow steps={plan.summary} /> : null}
          {card ? <StopCard card={card} onDismiss={() => setCardOpen(false)} /> : null}
          {!done ? (
            <button
              type="button"
              class="result__tap"
              data-testid="result-skip"
              onClick={(e) => {
                e.stopPropagation();
                setShown(stages.length);
              }}
            >
              {t('ui.result.tapToSkip')}
            </button>
          ) : null}
        </section>
      }
      actions={resultBar(actions, run, t, done, {}, capsuleTier, labels)}
    >
      {starter.dialog}
    </ResultLayout>
  );
}

/**
 * A leaderboard run's verdict inside step 1 (queue item 41, design 6.2): "Checking your run" until the server has
 * replayed it, then the place (which opens the board at your row) or "Not listed". No staged step of its own.
 */
function BoardResultLine(p: { board: BoardUi; attempt: string }) {
  const { t, locale, router } = useUi();
  const run = p.board.runs.value.find((r) => r.attempt === p.attempt);
  if (!run) return null;
  const diff = t(`ui.mode.daily.${run.difficulty}`);
  if (run.status === 'listed' && run.place)
    return (
      <button type="button" class="result__board is-listed" data-testid="result-board" onClick={() => router.go({ id: 'leaderboard', difficulty: run.difficulty })}>
        <CrownIcon size={16} />
        {t('ui.board.placed', { place: ordinal(run.place, t, locale), difficulty: diff })}
      </button>
    );
  if (run.status === 'held' || run.status === 'unchecked')
    return (
      <span class="result__board" data-testid="result-board">
        {t('ui.board.held')}
      </span>
    );
  if (run.status === 'practice')
    return (
      <span class="result__board" data-testid="result-board">
        {t('ui.board.practiceResult')}
      </span>
    );
  return (
    <span class="result__board is-checking" data-testid="result-board" role="status">
      <span class="result__boardSpin" aria-hidden="true" />
      {t('ui.board.checking')}
    </span>
  );
}

/** Test ids of the actions (kept from the earlier Result, so specs and tools keep working). */
export const RESULT_ACTION_TESTID: Readonly<Record<ResultActionId, string>> = {
  continue: 'result-continue',
  openCapsule: 'result-open',
  tryAgain: 'result-again',
  tryEasy: 'result-try-easy',
  next: 'result-next',
  home: 'result-home',
  copy: 'result-copy',
};

const RESULT_ACTION_KEY: Readonly<Record<ResultActionId, string>> = {
  continue: 'ui.result.continue',
  openCapsule: 'ui.result.openCapsule',
  tryAgain: 'ui.result.tryAgain',
  tryEasy: 'warPath.ui.tryEasy',
  next: 'ui.result.next',
  home: 'ui.result.home',
  copy: 'ui.result.copy',
};

function actionIcon(id: ResultActionId, size: number, capsuleTier: CapsuleTier): ComponentChildren {
  switch (id) {
    case 'continue':
      return <RoadIcon size={size} />;
    case 'openCapsule':
      return <CapsuleIcon tier={capsuleTier} size={size + 2} />;
    case 'tryAgain':
    case 'tryEasy':
    case 'next':
      return <SwordsIcon size={size} />;
    case 'home':
      return <HomeIcon size={size} />;
    case 'copy':
      return <CopyIcon size={size} />;
  }
}

/**
 * Builds the Result action bar from the action table: the primary (gold, size L, bottom-right, the
 * pulse once the rewards are in) and the secondaries (slate). Watch replay is not here: Profile › Last matches is
 * its one home (item 61). The app's onboarding Result passes its own handlers and test ids.
 */
export function resultBar(
  a: ResultActions,
  run: Partial<Record<ResultActionId, () => void>>,
  t: (k: string, p?: Record<string, string | number>) => string,
  settled: boolean,
  testids: Partial<Record<ResultActionId, string>> = {},
  /** The tier Open capsule shows: the capsule's visible tier (a Win Capsule's start tier, never its rolled one). */
  capsuleTier: CapsuleTier = 'silver',
  /** A different label key for an action (the tilt card's "Warm-up match" on Next battle, A15.6). */
  labels: Partial<Record<ResultActionId, string>> = {},
): ActionBarProps {
  const label = (x: ResultActionId) => t(labels[x] ?? RESULT_ACTION_KEY[x]);
  const id = (x: ResultActionId) => testids[x] ?? RESULT_ACTION_TESTID[x];
  return {
    primary: (
      <Button kind="primary" size="l" icon={actionIcon(a.primary, 26, capsuleTier)} testid={id(a.primary)} autofocus pulse={settled} onClick={() => run[a.primary]?.()}>
        {label(a.primary)}
      </Button>
    ),
    secondary: a.secondary.length ? (
      <>
        {a.secondary.map((x) => (
          <Button key={x} kind="secondary" size="m" icon={actionIcon(x, 22, capsuleTier)} testid={id(x)} onClick={() => run[x]?.()}>
            {label(x)}
          </Button>
        ))}
      </>
    ) : null,
  };
}

/**
 * The Result frame shared by every mode and the app's onboarding variant: rays and confetti behind,
 * the banner and recap on the left, the rewards on the right, the fixed action bar at the bottom.
 */
export function ResultLayout(p: {
  kind: 'win' | 'loss' | 'draw';
  title: string;
  vs?: ComponentChildren;
  recap?: ComponentChildren;
  rewards: ComponentChildren;
  actions: ActionBarProps;
  children?: ComponentChildren;
  onTap?: () => void;
  /** The War Path level badge whose stars stamp in (4.9, MR-94). */
  badge?: ComponentChildren;
  /** Your General reacting (AUDIT #11), right of the banner. */
  hero?: ComponentChildren;
  /** The victory moment's stage (MR-129): it stands in for the badge and the recap while it plays. */
  moment?: ComponentChildren;
  /** The recap and badge rise back in after the moment. */
  revealed?: boolean;
  /** A win's confetti (default on; the moment starts it on its celebration beat). */
  confetti?: boolean;
}) {
  return (
    <section
      class={`ui-screen result result--${p.kind}`}
      data-screen="result"
      data-testid="result"
      data-result={p.kind}
      aria-labelledby="result-title"
      onClick={p.onTap}
    >
      <div class="result__rays" aria-hidden="true" />
      {p.kind === 'win' && p.confetti !== false ? <Confetti /> : null}
      <div class="result__body">
        <div class={`result__left${p.moment ? ' has-moment' : ''}${p.revealed ? ' is-revealed' : ''}`}>
          <header class={`result__banner${p.hero ? ' has-hero' : ''}`}>
            <span class="result__bannerIcon">
              <ResultCrest kind={p.kind} />
            </span>
            <span class="result__bannerText">
              <h1 class="result__title" id="result-title" data-testid="result-title" data-outcome={p.kind}>
                {p.title}
              </h1>
              {p.vs ? <p class="result__vs">{p.vs}</p> : null}
            </span>
            {p.hero ?? null}
          </header>
          {p.moment ?? null}
          {p.badge}
          {p.recap}
        </div>
        <div class="result__right">{p.rewards}</div>
      </div>
      <div class="result__bar" onClick={(e) => e.stopPropagation()}>
        <ActionBar {...p.actions} testid="result-actions" />
      </div>
      {p.children}
    </section>
  );
}
