/**
 * VS (A9 #4): your card against the AI General's card for 2 s, skippable. Discloses everything the
 * honesty rules ask for (A7.1): the AI badge and "AI General", tier and levels ("Average level 3.4" against
 * "Tier III · Level 4"), mode and format in one pill, the personality line, Daily Challenge modifiers, warm-up
 * (A6.3) and boss or training disclosures (A7.4). Then the app starts the battle.
 *
 * Item 61 (owner 2026-12-27: as simple as possible): text lines only, VS has no controls. The timed wars' crumble
 * banner is gone (the battle's clock schedule and the Siege call carry the rule; Last Base Standing keeps its row),
 * mode and length share one pill, the AI's tier and level share one, and "Plan Lv" reads "Average level". The AI's
 * level shows on every AI VS but the training matches (no level on either side there); where an arena level applies (Ladder vs AI, Quick Battle) a level that differs from the
 * arena's says by how much (owner item 58 Q3: "may differ ... by up to two levels, always shown on VS").
 *
 * The ranked Ladder from Home's Battle (owner decision 2026-10-07): the opponent is the online player
 * the simulated search found (`side.online`), so their card mirrors yours: banner, avatar, name, the
 * Player chip, trophies and arena, plan level, connection bars and flags; no AI chip, "AI General",
 * tier or General lines. Like an online VS it is not skipped by a tap; it starts by itself.
 *
 * Each half shows what its half of the lane opens with (round 3): your scene for the opening age under
 * your sky and your base in that age's skin (a Legendary model in its aura, with its ambient layer),
 * and the opponent's own look's scene, sky and base (AI Generals keep the classic scene and sky).
 */
import './vs.css';
import { modifierDescKey, modifierNameKey } from '@/content/keys';
import type { AgeId, CardId, OpponentSpec } from '@/contracts';
import { DEPTH_B_LIVE } from '@/core';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Avatar, GeneralPortrait } from '../../components/Avatar';
import { RankSeat } from '../../components/ranks/RankBadge';
import { badgeForRank } from '../../components/ranks/rankBadgeArt';
import { onlineFrame, onlineRank, rankLabel, rankProgress, ranksOn } from '../model/ranks';
import { BannerArt } from '../../components/avatar/ProfileArt';
import { AiBadge, Pill } from '../../components/Chips';
import { BackdropLook, LookFlags } from '../../components/cosmeticArt';
import { formatDec, formatInt, tierLabel } from '../../components/format';
import type { Translate } from '../../components/kit';
import { CrownIcon, SignalIcon, TrophyIcon } from '../../components/icons';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { hudTeamColors } from '../../hud/model';
import { PlayerChip } from '../home/online';
import { SkinnedBase } from '../home/skinnedBase';
import { equippedOf, findItem, owns } from '../model/cosmetics';
import { generalOf, onlineOf, opponentName, personalityOf } from '../model/opponent';
import { activePlan, formatAges, formatName, planAvgLevel } from '../model/plan';
import { arenaOf } from '../model/progress';
import { featureOpen, levelNameKey } from '../model/warPath';
import { minutesText } from '../model/homeMode';
import { loadMoment } from '../result/victory/MomentSlot';

/** A9 #4: the VS screen shows for 2 s. */
export const VS_MS = 2000;
/** The ranked Ladder's VS against the found online player: a little longer, and not skipped by a tap. */
export const VS_ONLINE_MS = 2600;
/** When the slam sound starts (the CSS `vs-slam` runs 260-780 ms and peaks near 450 ms). */
const VS_SLAM_SOUND_MS = 300;
/** Both Generals turn determined on the slam (AUDIT §4: the mood swaps on the impact). */
const VS_MOOD_MS = 460;

/**
 * The VS shield (AUDIT #10): an embossed steel heater shield split in both team colours, with two
 * crossed swords behind it and the VS lettering on top. It slams in, holds 60 ms and kicks up dust.
 */
function VsShield(p: { label: string }) {
  return (
    <div class="vs__emblem" aria-hidden="true">
      <svg class="vs__shield" viewBox="0 0 120 132">
        <g class="vs__blades">
          <path d="M14 10L22 6L92 104L86 110Z" fill="#c7d0da" stroke="#505357" stroke-width="3" stroke-linejoin="round" />
          <path d="M106 10L98 6L28 104L34 110Z" fill="#c7d0da" stroke="#505357" stroke-width="3" stroke-linejoin="round" />
          <path d="M17 9.4L21 7.4L87 99" stroke="#e9ecf0" stroke-width="2" fill="none" stroke-linecap="round" />
          <path d="M103 9.4L99 7.4L33 99" stroke="#e9ecf0" stroke-width="2" fill="none" stroke-linecap="round" />
          <path d="M76 100L98 118M44 100L22 118" stroke="#5d4717" stroke-width="10" stroke-linecap="round" />
          <path d="M76 100L98 118M44 100L22 118" stroke="#e8b23a" stroke-width="6" stroke-linecap="round" />
          <path d="M70 108L88 94M50 108L32 94" stroke="#5d4717" stroke-width="7" stroke-linecap="round" />
          <path d="M70 108L88 94M50 108L32 94" stroke="#c9a227" stroke-width="3.6" stroke-linecap="round" />
          <circle cx="101" cy="121" r="6" fill="#e8b23a" stroke="#5d4717" stroke-width="2.6" />
          <circle cx="19" cy="121" r="6" fill="#e8b23a" stroke="#5d4717" stroke-width="2.6" />
        </g>
        <path d="M60 18L100 28V64C100 92 82 108 60 118C38 108 20 92 20 64V28Z" fill="#81878e" stroke="#2a2c30" stroke-width="4" stroke-linejoin="round" />
        <path d="M60 25L93 33.6V64C93 87.6 78 101.6 60 110.6Z" fill="var(--ui-team-foe)" />
        <path d="M60 25L27 33.6V64C27 87.6 42 101.6 60 110.6Z" fill="var(--ui-team-me)" />
        <path d="M60 25L93 33.6V64C93 87.6 78 101.6 60 110.6C42 101.6 27 87.6 27 64V33.6ZM60 25L93 33.6V58C93 82 78 95 60 104C42 95 27 82 27 58V33.6Z" fill-rule="evenodd" fill="rgb(0 0 0 / .28)" />
        <path d="M30 36L60 28.4L90 36" stroke="rgb(255 255 255 / .55)" stroke-width="3" fill="none" stroke-linecap="round" />
        <path d="M60 25V110.6" stroke="#2a2c30" stroke-width="2.4" />
        <circle cx="34" cy="36" r="2.2" fill="#e9ecf0" />
        <circle cx="86" cy="36" r="2.2" fill="#e9ecf0" />
        <circle cx="60" cy="104" r="2.2" fill="#e9ecf0" />
      </svg>
      <span class="vs__vs">{p.label}</span>
      <i class="vs__dust vs__dust--a" />
      <i class="vs__dust vs__dust--b" />
      <i class="vs__dust vs__dust--c" />
      <i class="vs__dust vs__dust--d" />
    </div>
  );
}

/** "No clock · Siege rises every 2½ min from 14:30 · Crumble from 22:00" (A2.10.1), from the format's steps. */
function lastBaseRow(steps: readonly { atMs: number; crumbleBpPerSec: number }[], t: (k: string, p?: Record<string, string | number>) => string): string {
  const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;
  const crumble = steps.find((x) => x.crumbleBpPerSec > 0);
  const every = steps.length > 1 ? minutesText(steps[1]!.atMs - steps[0]!.atMs) : '';
  return t('ui.vs.lastRow', { every, from: clock(steps[0]?.atMs ?? 0), crumble: clock(crumble?.atMs ?? 0) });
}

/**
 * The AI's level line (item 61; owner item 58 Q3): "Tier III · Level 4", "Level 1" for a scripted General (no tier),
 * and where an arena level applies, the gap when the level differs from it ("Tier III · Level 5 · 1 above the arena").
 * `arenaLevel` is null where no arena level applies (Conquest, the Daily, War Path, a picked Skirmish, the tutorial).
 */
export function aiLevelLine(t: Translate, tier: string | null, level: number, arenaLevel: number | null): string {
  const d = arenaLevel === null ? 0 : level - arenaLevel;
  if (d === 0) return tier === null ? t('ui.vs.levelN', { n: level }) : t('ui.vs.tierLevel', { tier, n: level });
  const gap = Math.abs(d);
  const key = d > 0 ? (gap === 1 ? 'ui.vs.levelAboveOne' : 'ui.vs.levelAbove') : gap === 1 ? 'ui.vs.levelBelowOne' : 'ui.vs.levelBelow';
  const line = t(key, { n: level, d: gap });
  return tier === null ? line : t('ui.vs.tierGap', { tier, level: line });
}

/**
 * A found player's level line (item 55 design-1; item 58 change 3 step 6): "Average level 5.4", and where the level
 * step put its cards above the arena's level, the gap in the AI card's words ("1 above the arena"), shown after a
 * " · " or, where the card's half is narrow, on its own line (level-step round 1). The gap is the true mean's,
 * rounded, so it never contradicts the decimal beside it; `arenaLevel` null names none. Only a gap upward is named
 * (item 58 3.3: "a bot whose cards are above the arena's level").
 */
export function foundLevelParts(t: Translate, mean: number, arenaLevel: number | null, locale: string): { level: string; gap: string | null } {
  const level = t('ui.vs.avgLevel', { n: formatDec(mean, 1, locale) });
  const d = arenaLevel === null ? 0 : Math.round(mean - arenaLevel);
  if (d <= 0) return { level, gap: null };
  return { level, gap: d === 1 ? t('ui.vs.gapAboveOne') : t('ui.vs.gapAbove', { d }) };
}

/** The found player's level pill: the level, and the gap in its own span (its separator hides when it wraps). */
function FoundLevel(p: { level: string; gap: string | null }) {
  return (
    <span class={`vs__level${p.gap ? ' vs__level--gap' : ''}`} data-testid="vs-foe-level">
      <span class="vs__level-n">{p.level}</span>
      {p.gap ? (
        <span class="vs__gap" data-testid="vs-foe-gap">
          <span class="vs__gap-sep" aria-hidden="true">
            {' · '}
          </span>
          {p.gap}
        </span>
      ) : null}
    </span>
  );
}

/**
 * The true mean card level of an opponent's plan over the war's ages (item 55 design-1): the levels it plays,
 * the same way the player's own card counts its cards (troops and turrets). A found player's cards spread around
 * its level, so the mean is rarely whole; with no cards, the spec's level.
 */
export function opponentPlanLevel(o: OpponentSpec, ages: readonly AgeId[]): number {
  const cards = ages.flatMap((a) => [...(o.side.loadouts[a]?.units ?? []), ...(o.side.loadouts[a]?.turrets ?? [])]).filter((c): c is CardId => c !== null);
  if (cards.length === 0) return o.level;
  return cards.reduce((n, c) => n + (o.side.levels[c] ?? o.level), 0) / cards.length;
}

/** Mode chips; the Tutorial format already reads "Training", so it has none. */
const MODE_KEYS = {
  ladder: 'ui.vs.mode.ladder',
  conquest: 'ui.vs.mode.conquest',
  skirmish: 'ui.vs.mode.skirmish',
  daily: 'ui.vs.mode.daily',
  warPath: 'ui.vs.mode.warPath',
} as const;

export function VsScreen(p: { route: RouteOf<'vs'> }) {
  const { save, content, t, locale, services, sound } = useUi();
  const { opponent: o, request } = p.route;
  const s = save.value;
  // The ranked Ladder's found player (owner decision 2026-10-07), else null for a labelled AI.
  const online = onlineOf(o);
  const ms = online ? VS_ONLINE_MS : VS_MS;
  // Queue item 9 (behind the ranks switch): both cards wear their rank badge and frame on a ranked VS.
  const ranked = ranksOn(content) && online !== null;
  const myRank = ranked ? rankProgress(s, content).rank : null;
  const foeRank = ranked ? onlineRank(content, online) : null;
  const foeFrame = ranked ? onlineFrame(content, online) : 'none';
  const started = useRef(false);
  const begin = () => {
    if (started.current) return;
    started.current = true;
    services.beginBattle(request, o);
  };
  const beginRef = useRef(begin);
  beginRef.current = begin;
  /** A tap skips an AI's VS; an online VS starts by itself, as it would against a person. */
  const tapBegin = () => {
    if (!online) begin();
  };

  const [clash, setClash] = useState(false);
  useEffect(() => {
    // The battle's opening art (both sides' base skin models and scenes) loads while VS shows, so the
    // first frame never swaps the tint or the painted layers for them (review 1).
    services.warmMatch?.(request, o);
    // The Result's victory moment loads while the battle plays, so it never waits (MR-129).
    loadMoment().catch(() => undefined);
    const id = setTimeout(() => beginRef.current(), ms);
    const mood = setTimeout(() => setClash(true), VS_MOOD_MS);
    // The plates slide in on a whoosh and meet on a slam (audit 2026-10-01: the VS was silent). The
    // slam sound has its own 150 ms run-in, timed so its impact lands with the CSS `vs-slam` peak.
    sound?.('ui_whoosh');
    const slam = setTimeout(() => sound?.('vs_slam'), VS_SLAM_SOUND_MS);
    return () => {
      clearTimeout(id);
      clearTimeout(slam);
      clearTimeout(mood);
    };
  }, []);

  const general = generalOf(content, o.generalId);
  const persona = personalityOf(o, content);
  const plan = activePlan(s, content).plan;
  // Daily Challenge and Skirmish "Standard levels" put every card on both sides at the same level
  // (A9.1, A6.8), so the player's side shows that level, not the owned levels.
  const std = o.standardLevels === true;
  const avg = std ? o.level : planAvgLevel(s, content, plan, formatAges(content, o.format));
  const name = opponentName(o, content, t);
  // Item 61: the arena's bot level, where one sets the AI's level (Ladder vs AI, Quick Battle; A6.8 "bot level follows
  // the arena"). Standard levels put every card at one level, so there is no gap to name.
  const arenaApplies = !std && ((request.mode === 'ladder' && !online) || (request.mode === 'skirmish' && request.quick === true));
  const arenaLevel = arenaApplies ? arenaOf(s, content).botLevel : null;
  // Item 58 step 6 (behind DEPTH_B_LIVE): the level step may lift a found player's cards above the arena's level, and
  // its card then names the gap as the AI card does (a labelled AI's gap is already in `aiLevelLine`).
  const foundArenaLevel = DEPTH_B_LIVE && online && request.mode === 'ladder' ? arenaOf(s, content).botLevel : null;
  const modeName = request.mode === 'tutorial' ? null : t(online ? 'ui.vs.mode.ranked' : request.mode === 'skirmish' && request.quick ? 'ui.vs.mode.quick' : MODE_KEYS[request.mode]);
  const wpDef = request.mode === 'warPath' ? content.warPath.levels[request.level] : undefined;
  const wpLevel = request.mode === 'warPath' && wpDef ? t('ui.vs.level', { n: wpDef.index, name: t(levelNameKey(request.level)) }) : null;
  // A18.9.4: both sides' flags, in their team colours (only owned items for the player)
  const teams = hudTeamColors(s.settings.teamPreset, 0);
  const hex = (c: string) => Number.parseInt(c.replace('#', ''), 16);
  const eq = content.cosmetics.collections ? equippedOf(s, content) : null;
  const mine = (k: string | null | undefined) => (k && owns(s, content, k) ? k : null);
  const foeLook = o.side.look;
  const tutorial = request.mode === 'tutorial';
  const firstAge = formatAges(content, o.format)[0] ?? 'stone';
  // What your half of the lane will open with, as the battle draws it (meta's `sideLook`: owned and
  // released items, a scene or base skin only on its own age): your sky over your scene for the opening
  // age (round 3; VS showed no scene before), and your base in that age's skin, the troop-system skin
  // (Crystal Spire) first, as `baseSkinsOf` resolves it.
  const shown = (k: string | null | undefined, age?: AgeId): string | null => {
    const key = mine(k);
    if (!key) return null;
    const x = findItem(content, key);
    if (x && (x.released === false || (age && x.age !== undefined && x.age !== age))) return null;
    return key;
  };
  const backdrop = eq ? shown(eq.backdrop) : null;
  const scene = eq ? shown(eq.scenes[firstAge], firstAge) : null;
  const troopBase = s.skins.equipped[`base.${firstAge}`];
  const myBase = troopBase && s.skins.owned.includes(troopBase) && content.skins[troopBase]?.released !== false ? `baseSkin.${troopBase}` : eq ? shown(eq.baseSkins[firstAge], firstAge) : null;
  // The opponent's half shows what its look has, as its half of the lane does: a found player's scene
  // and sky when it has them; AI Generals keep the classic scene and sky (A18.9.4).
  const foeTroop = o.side.skins?.[`base.${firstAge}`];
  const foeBase = foeTroop ? `baseSkin.${foeTroop}` : (foeLook?.baseSkins?.[firstAge] ?? null);
  const foeScene = foeLook?.scenes?.[firstAge] ?? null;
  const foeSky = foeLook?.backdrop ?? null;
  const reduce = s.settings.reduceMotion;
  // The bases' ambient layer and a Legendary aura move unless Reduce motion or Lite graphics is on.
  const stillBases = reduce || s.settings.graphics === 'lite';

  return (
    <section
      class={`ui-screen vs${online ? ' is-online' : ''}`}
      data-screen="vs"
      aria-labelledby="vs-title"
      onClick={tapBegin}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tapBegin();
        }
      }}
    >
      <h1 id="vs-title" class="ui-sr">
        {t('ui.vs.title', { name })}
      </h1>
      <div class={`vs__half vs__half--me${backdrop || scene ? ' has-backdrop' : ''}`}>
        {/* Each side stands in its own half of the lane: its scene under its sky (your equipped scene
            for the opening age and your sky, else the age's classic scene and sky), its ground and its
            base (AUDIT #10). */}
        <span class="vs__backdrop" data-testid="vs-backdrop" data-skin={backdrop ?? ''} data-scene={scene ?? ''} data-age={firstAge}>
          <BackdropLook skin={backdrop} scene={scene} age={firstAge} animate={!reduce} />
        </span>
        <span class="vs__ground" aria-hidden="true" />
        <span class="vs__base vs__base--me" aria-hidden="true">
          {/* the base's ambient fx and a Legendary model's aura live here too (still under Reduce motion and Lite) */}
          <SkinnedBase age={firstAge} skin={myBase} animate={!stillBases} testid="vs-base-me" />
        </span>
        <div class="vs__card vs__card--me" data-testid="vs-me">
          <span class="vs__bust">
            <BannerArt id={s.profile.banner} width={186} class="vs__banner" />
            {myRank ? (
              <RankSeat size={150} badge={badgeForRank(myRank.index)} label={rankLabel(t, content, myRank)} class="vs__seat" testid="vs-rank-me">
                <Avatar spec={s.profile.avatar} size={150} crop="bust" mood={clash ? 'determined' : 'neutral'} ring={s.profile.frame} frameColor="var(--ui-team-me)" />
              </RankSeat>
            ) : (
              <Avatar spec={s.profile.avatar} size={150} crop="bust" mood={clash ? 'determined' : 'neutral'} frameColor="var(--ui-team-me)" />
            )}
          </span>
          <span class="vs__name">{s.profile.name}</span>
          {myRank ? (
            <span class="vs__rank" data-testid="vs-rank-name-me">
              {t(myRank.nameKey)}
            </span>
          ) : null}
          {/* 2.6: trophies only once the Ladder is open; no plan level in the scripted first matches. */}
          {featureOpen(s, content, 'ladder') ? (
            <span class="vs__row vs__row--stat">
              <TrophyIcon size={20} />
              {formatInt(s.trophies.current, locale)}
              {online ? (
                <span class="vs__bars" title={t('ui.online.vs.connection', { n: 3 })} data-testid="vs-bars-me">
                  <SignalIcon size={18} bars={3} />
                </span>
              ) : null}
            </span>
          ) : null}
          {tutorial ? null : (
            <span class="vs__level" data-testid="vs-plan-level">
              {avg === null ? t('ui.vs.avgLevelNone') : t('ui.vs.avgLevel', { n: formatDec(avg, 1, locale) })}
            </span>
          )}
          {eq ? <LookFlags baseFlag={mine(eq.baseFlag)} nationalFlag={mine(eq.nationalFlag)} team={hex(teams.me)} testid="vs-flags-me" still={s.settings.reduceMotion} large /> : null}
        </div>
      </div>
      <div class="vs__half vs__half--foe">
        <span class="vs__backdrop vs__backdrop--foe" data-testid="vs-backdrop-foe" data-skin={foeSky ?? ''} data-scene={foeScene ?? ''}>
          <BackdropLook skin={foeSky} scene={foeScene} age={firstAge} animate={false} />
        </span>
        <span class="vs__ground" aria-hidden="true" />
        <span class="vs__base vs__base--foe" aria-hidden="true">
          <SkinnedBase age={firstAge} skin={foeBase} animate={!stillBases} side={1} testid="vs-base-foe" />
        </span>
        {online ? (
          // The found online player's card mirrors yours (owner decision 2026-10-07).
          <div class="vs__card vs__card--foe is-player" data-testid="vs-foe">
            <span class="vs__bust">
              <BannerArt id={online.banner} width={186} class="vs__banner" />
              {ranked ? (
                <RankSeat size={150} badge={foeRank ? badgeForRank(foeRank.index) : null} {...(foeRank ? { label: rankLabel(t, content, foeRank) } : {})} class="vs__seat" testid="vs-rank-foe">
                  <Avatar spec={online.avatar} size={150} crop="bust" mood={clash ? 'determined' : 'neutral'} ring={foeFrame} frameColor="var(--ui-team-foe)" label={name} />
                </RankSeat>
              ) : (
                <Avatar spec={online.avatar} size={150} crop="bust" mood={clash ? 'determined' : 'neutral'} frameColor="var(--ui-team-foe)" label={name} />
              )}
            </span>
            <PlayerChip />
            <span class="vs__name">{name}</span>
            {foeRank ? (
              <span class="vs__rank" data-testid="vs-rank-name-foe">
                {t(foeRank.nameKey)}
              </span>
            ) : null}
            <span class="vs__row vs__row--stat">
              <TrophyIcon size={20} />
              {formatInt(online.trophies, locale)}
              <span class={`vs__arena${foeRank ? ' vs__arena--ranked' : ''}`}>{t('ui.home.arenaN', { n: online.arena })}</span>
              <span class="vs__bars" title={t('ui.online.vs.connection', { n: online.bars })} data-testid="vs-bars-foe">
                <SignalIcon size={18} bars={online.bars} />
              </span>
            </span>
            {/* Item 55 design-1: the true mean of the levels it plays, one decimal like yours; item 58: any lift. */}
            <FoundLevel {...foundLevelParts(t, opponentPlanLevel(o, formatAges(content, o.format)), foundArenaLevel, locale)} />
            {foeLook ? <LookFlags baseFlag={foeLook.baseFlag} nationalFlag={foeLook.nationalFlag} team={hex(teams.foe)} testid="vs-flags-foe" still={s.settings.reduceMotion} large /> : null}
          </div>
        ) : (
          <div class="vs__card vs__card--foe" data-testid="vs-foe">
            <span class="vs__bust">
              <GeneralPortrait generalId={o.generalId} name={o.displayName} size={150} crop="bust" mood={clash ? 'determined' : 'neutral'} />
            </span>
            <AiBadge general />
            <span class="vs__name">{name}</span>
            <span class="vs__row">
              {/* Item 61: tier and level in one plate, on every AI VS but the training matches (owner item 58 Q3), with the gap
                  to the arena's level; the training matches show no level on either side, before levels are taught */}
              {tutorial ? null : (
                // `--gapped`: the line also names the gap to the arena ("1 below the arena"), too long for the epithet beside it
                <span class={`vs__level${arenaLevel !== null && o.level !== arenaLevel ? ' vs__level--gapped' : ''}`} data-testid="vs-ai-level">
                  {aiLevelLine(t, general?.scripted ? null : tierLabel(o.tier, t), o.level, arenaLevel)}
                </span>
              )}
              {/* Release review F7: the epithet wraps to its own line under the chips, or sits beside them where
                  the screen is short (phones), so it shows at every size without making the card taller. */}
              {persona ? (
                <span class="vs__personality" data-testid="vs-personality">
                  {t(persona.personalityKey)}
                </span>
              ) : null}
            </span>
            {general ? (
              <q class="vs__line" data-testid="vs-line">
                {t(general.lineKey)}
              </q>
            ) : null}
            {/* Item 15 7.1: a boss's own quote (Lady Angler's "Ah, a nibble."), quieter than the VS line. */}
            {general?.quoteKey ? (
              <q class="vs__quote" data-testid="vs-quote">
                {t(general.quoteKey)}
              </q>
            ) : null}
            <span class="vs__rules">{t('ui.ai.sameRules')}</span>
            {foeLook ? <LookFlags baseFlag={foeLook.baseFlag} nationalFlag={foeLook.nationalFlag} team={hex(teams.foe)} testid="vs-flags-foe" still={s.settings.reduceMotion} large /> : null}
          </div>
        )}
      </div>
      <VsShield label={t('ui.vs.vs')} />
      <footer class="vs__strip">
        <div class="vs__chips">
          {/* Item 61: mode and length in one pill ("Ranked · Short War"; War Path: "War Path · Level 3 · name") */}
          {wpLevel ? (
            <Pill tone="gold" testid="vs-level">
              {t('ui.vs.matchPill', { mode: modeName ?? '', length: wpLevel })}
            </Pill>
          ) : (
            <Pill tone="gold" testid="vs-format">
              {modeName === null ? formatName(content, t, o.format) : t('ui.vs.matchPill', { mode: modeName, length: formatName(content, t, o.format) })}
            </Pill>
          )}
          {request.mode === 'daily' && request.board ? (
            <Pill tone="green" icon={<CrownIcon size={14} />} testid="vs-board">
              {t('ui.board.chip')}
            </Pill>
          ) : null}
          {std ? (
            <Pill tone="green" testid="vs-standard">
              {t('ui.vs.standardLevels', { n: o.level })}
            </Pill>
          ) : null}
          {o.warmUp ? (
            <Pill tone="green" testid="vs-warmup">
              {t('ui.vs.warmUp')}
            </Pill>
          ) : null}
          {content.formats[o.format]?.escalation && content.formats[o.format]?.finalBellMs === null ? (
            <span class="vs__mod" data-testid="vs-last">
              <b>{t('ui.lastBase.title')}</b> {lastBaseRow(content.formats[o.format]!.escalation!, t)}
            </span>
          ) : null}
          {o.modifiers.map((m) => (
            <span key={m} class="vs__mod" data-testid={`vs-mod-${m}`}>
              <b>{t(modifierNameKey(m))}</b> {t(modifierDescKey(m))}
            </span>
          ))}
        </div>
        {/* Item 55 design-2: disclosures name a labelled AI's rule, so a found player shows none. */}
        {!online && o.disclosures.length > 0 ? (
          <ul class="vs__disclosures" data-testid="vs-disclosures">
            {o.disclosures.map((d) => (
              <li key={d}>{t(d)}</li>
            ))}
          </ul>
        ) : null}
        <div class="vs__skip">
          <span>{online ? t('ui.vs.ready') : t('ui.vs.skip')}</span>
          <i class="vs__timer" style={{ animationDuration: `${ms}ms` }} />
        </div>
      </footer>
      {online ? null : (
        <button type="button" class="ui-sr" data-autofocus="" onClick={begin}>
          {t('ui.vs.skip')}
        </button>
      )}
    </section>
  );
}
