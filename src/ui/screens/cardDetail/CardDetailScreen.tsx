/**
 * Card detail (S11, docs/ui-plan.md 4.4, 6.6): understand a card and upgrade it.
 *
 * - **One hero** (left): a lane stage in the card's age where the unit stands and moves (idle, a
 *   wind-up and a strike on a 3 s loop; a turret recoils, a power glows), with the lg card over its
 *   bottom-left corner and the level and copies beside it.
 * - **Right** (scrolls on its own): Strong vs / Weak vs as class icons plus one plain sentence (the
 *   owner's request), then the stats with the next level's green deltas, traits, the description,
 *   skins, the card-by-card counters and foils. A power shows its slot, a lane diagram of where it
 *   lands, cost, reload, the cap, the per-enemy line, what it counters and its source (A2.9.10).
 * - **Action bar** (never scrolls, UA-03; item 61: at most two actions): Upgrade as the one primary
 *   (disabled, it keeps its place and says what is missing, U1, U3) and Use or the "In army" pill;
 *   Craft copy joins only while copies are what is missing. A card not found yet: Craft (with
 *   "Unlock" under the price) and where it is found. No odds link: odds live on the Capsules tab,
 *   the capsule show and Settings › About.
 * - **Upgrade in two taps** (U10, MR-38b): the first tap shows "Confirm · price" in place, lifts the
 *   card and lights the green deltas; a tap elsewhere cancels. The second spends and plays MR-39 on
 *   the card (Amber flies in, the card trembles, a burst and a shine, the level flips, the stat rows
 *   tick with green chips; a tap on the stage skips it). It re-arms only after 600 ms (UA-08).
 *   Army's "Upgrade" opens this screen already in the confirm state (`route.upgrade`).
 */
import { cardWarPathPlace } from '@/content/warPathChapters';
import './cardDetail.css';
import { ageNameKey, foilNameKey, rarityNameKey, tagNameKey } from '@/content/keys';
import type { CardId, Foil } from '@/contracts';
import { MOTION_DUR } from '@/core/motion';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Button } from '../../components/Button';
import { useConfirmSpend } from '../../components/confirm';
import { haptic } from '../../components/haptics';
import { reducedMotion } from '../../components/motion';
import { useCollect } from '../../components/collect';
import { CardTile, type CardTileData } from '../../components/CardTile';
import { CLASS_NAME_KEY, ClassChip, ClassIcon, counterNoteKey } from '../../components/ClassIcon';
import { CurrencyChip, Pill } from '../../components/Chips';
import { FormationChip, KeywordChip } from '../../components/KeywordChip';
import { unitKeywords } from '../../components/keyword';
import { formatDec, formatInt, formatSeconds } from '../../components/format';
import {
  AgeGlyph,
  AmberIcon,
  BladeIcon,
  BootIcon,
  BurstIcon,
  CastleIcon,
  CapsuleIcon,
  CheckIcon,
  ClockIcon,
  CoinIcon,
  DustIcon,
  HealIcon,
  HeartIcon,
  ProfileIcon,
  RangeIcon,
  RarityGem,
  RoadIcon,
} from '../../components/icons';
import { KeyStats, More, type KeyStat } from '../../components/KeyStats';
import { ScreenFrame } from '../../components/Layout';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { cardDef, cardGlyph, cardRarity, cardTile, detailCounterClasses, hitsOf, isOwned, keyStatIds, modsOf, turretStats, unitStats, upgradeState, type StatRow } from '../model/cards';
import { capsuleArenaFor } from '../model/armyAge';
import { activePlan, AGE_SHORT_KEY, assignCard, equipSlot, fieldSlotLockKeys, fieldSlotOpen, fortSlotOpen, normalizeLoadout, slotOfCard } from '../model/plan';
import { powerSourceText } from '../model/powerText';
import { PowerFacts } from './PowerFacts';
import { FortFacts, fortSourceText } from './FortFacts';
import { reasonKey } from '../model/reasons';
import { SkinOptions } from '../shared/SkinPicker';
import { CardStage } from './CardStage';
import { nextMarkKey } from './levelMarks';

const STAT_KEYS: Record<StatRow['id'], string> = {
  hp: 'ui.stat.hp',
  heal: 'ui.stat.heal',
  damage: 'ui.stat.damage',
  baseDamage: 'ui.stat.baseDamage',
  interval: 'ui.stat.interval',
  dps: 'ui.stat.dps',
  range: 'ui.stat.range',
  speed: 'ui.stat.speed',
  pop: 'ui.stat.pop',
  train: 'ui.stat.train',
  cost: 'ui.stat.cost',
  splash: 'ui.stat.splash',
};

/** The key figures' icons (item 55, T-U7). */
const STAT_ICON: Record<StatRow['id'], (size: number) => preact.ComponentChildren> = {
  hp: (s) => <HeartIcon size={s} />,
  heal: (s) => <HealIcon size={s} />,
  damage: (s) => <BladeIcon size={s} />,
  baseDamage: (s) => <CastleIcon size={s} />,
  interval: (s) => <ClockIcon size={s} />,
  dps: (s) => <BladeIcon size={s} swing />,
  range: (s) => <RangeIcon size={s} />,
  speed: (s) => <BootIcon size={s} />,
  pop: (s) => <ProfileIcon size={s} />,
  train: (s) => <ClockIcon size={s} />,
  cost: (s) => <CoinIcon size={s} />,
  splash: (s) => <BurstIcon size={s} />,
};

const SIZE_KEYS: Record<'small' | 'medium' | 'large' | 'huge', string> = {
  small: 'ui.card.size.small',
  medium: 'ui.card.size.medium',
  large: 'ui.card.size.large',
  huge: 'ui.card.size.huge',
};

/** Melee reach is at most this many lu (A2.7: melee range 16-24 lu). */
const MELEE_MAX_LU = 30;

const FOILS: Exclude<Foil, 'none'>[] = ['bronze', 'silver', 'holo'];

/** MR-39 after the 300 ms charge: burst, hold, level flip, stat ticks and chips (1,470 ms in all). */
const IMPACT_MS = MOTION_DUR.beatMax - MOTION_DUR.medium;

export function CardDetailScreen(p: { route: RouteOf<'cardDetail'> }) {
  const { save, content, t, locale, router, services, toasts } = useUi();
  const s = save.value;
  const id: CardId = p.route.card;
  const def = cardDef(content, id);
  const kit = useUi();
  const collect = useCollect();
  // MR-39 ceremony: 'charge' (300 ms: Amber flies in, the card trembles), then 'impact' (burst, the
  // level flips, the stat rows tick with green chips), then done. A tap on the stage skips it.
  const [cer, setCer] = useState<{
    n: number;
    from: number;
    phase: 'charge' | 'impact';
  } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const upRef = useRef<HTMLSpanElement>(null);
  const craftRef = useRef<HTMLSpanElement>(null);
  const useBtnRef = useRef<HTMLSpanElement>(null);
  const upgrade = useConfirmSpend({ onArm: () => kit.sound?.('ui_toggle') });
  const craft = useConfirmSpend({ onArm: () => kit.sound?.('ui_toggle') });
  const craftCopy = useConfirmSpend({ onArm: () => kit.sound?.('ui_toggle') });
  useEffect(() => {
    if (!cer) return;
    const reduced = reducedMotion(stageRef.current);
    const tm =
      cer.phase === 'charge'
        ? setTimeout(
            () => {
              setCer((c) => (c && c.n === cer.n ? { ...c, phase: 'impact' } : c));
              haptic('heavy');
              kit.sound?.('upgrade_slam');
            },
            reduced ? 0 : MOTION_DUR.medium,
          )
        : setTimeout(() => setCer((c) => (c && c.n === cer.n ? null : c)), reduced ? MOTION_DUR.beatMin : IMPACT_MS);
    return () => clearTimeout(tm);
  }, [cer?.n, cer?.phase]);
  // Looking at a card clears its NEW badge.
  const isNew = s.collection[id]?.isNew === true;
  useEffect(() => {
    if (isNew) services.markSeen(id);
  }, [id, isNew]);
  // Army's "Upgrade" opens the screen with the upgrade already in its confirm state (4.2).
  const up0 = def ? upgradeState(s, content, id) : null;
  useEffect(() => {
    if (p.route.upgrade && up0?.affordable && !upgrade.armed) upgrade.press(() => false);
  }, []);
  if (!def) {
    return (
      <ScreenFrame id="cardDetail" title={t('ui.army.title')} onBack={() => router.back()}>
        <p>{t('ui.error.generic')}</p>
      </ScreenFrame>
    );
  }
  const tile = cardTile(s, content, id, t)!;
  const owned = isOwned(s, id, content);
  const rarity = cardRarity(def);
  const up = upgradeState(s, content, id);
  const level = tile.level;
  const rows = def.kind === 'unit' ? unitStats(content, def, level) : def.kind === 'turret' ? turretStats(content, def, level) : [];
  const prevRows = cer && def.kind === 'unit' ? unitStats(content, def, cer.from) : cer && def.kind === 'turret' ? turretStats(content, def, cer.from) : null;
  const hits = hitsOf(def);
  const mods = modsOf(def);
  const foilRank = content.rarities.foils[tile.foil].rank;
  const craftPrice = rarity ? content.rarities.cards[rarity].craftCopyDust : null;
  const { index: planIndex, plan } = activePlan(s, content);
  const loadout = normalizeLoadout(plan.loadouts[def.age] ?? { units: [], turrets: [], powers: { home: null, field: null } });
  const inArmy = slotOfCard(loadout, id) !== null;
  // A Field power waits for its slot (A2.9.1), a fort for the Fort slot (A16.14.6): no Use until it opens.
  const slotLocked = (def.kind === 'power' && def.slot === 'field' && !fieldSlotOpen(s)) || (def.kind === 'fort' && !fortSlotOpen(s));

  function valueText(r: StatRow, v: number | string): string {
    if (typeof v === 'string') return v;
    if (r.id === 'range' && v <= MELEE_MAX_LU) return t('ui.stat.melee');
    if (r.unit === 'ms') return t('ui.unit.seconds', { n: formatSeconds(v, locale) });
    if (r.unit === 'lu') return t('ui.unit.lu', { n: formatInt(v, locale) });
    if (r.unit === 'lus') return t('ui.unit.lus', { n: formatInt(v, locale) });
    return formatInt(v, locale);
  }

  function doUpgrade(): boolean {
    const before = save.peek().currencies;
    const r = services.upgrade(id);
    if (r.ok) {
      setCer((c) => ({ n: (c?.n ?? 0) + 1, from: level, phase: 'charge' }));
      kit.sound?.('level_up');
      // MR-39's charge with queue item 48's reverse: the Amber pieces leave the counter for the card while it
      // counts down; what the upgrade paid back (a Codex level's Amber, the Dust of copies past the cap) then
      // flies from the card into the wallet.
      const after = save.peek().currencies;
      const card = stageRef.current?.querySelector('.cd-stage__card');
      if (card) {
        const spent = collect({ kind: 'amber', mode: 'spend', amount: price, from: card, total: before.amber - price });
        const back = after.amber - (before.amber - price);
        if (back > 0) void spent.done.then(() => collect({ kind: 'amber', amount: back, from: card, total: after.amber }));
        if (after.dust > before.dust) collect({ kind: 'dust', amount: after.dust - before.dust, from: card, total: after.dust, delay: MOTION_DUR.medium });
      }
      return true;
    }
    toasts.show(t(reasonKey(r.reason)), { tone: 'bad', anchor: upRef.current });
    return false;
  }

  function doCraft(anchor: HTMLElement | null): boolean {
    const before = save.peek().currencies.dust;
    const r = services.craft(id);
    toasts.show(r.ok ? t('ui.card.crafted') : t(reasonKey(r.reason)), {
      tone: r.ok ? 'good' : 'bad',
      anchor,
    });
    // Queue item 48: the Dust leaves the counter for the card it became.
    const after = save.peek().currencies.dust;
    const card = stageRef.current?.querySelector('.cd-stage__card');
    if (r.ok && card && after < before) collect({ kind: 'dust', mode: 'spend', amount: before - after, from: card, total: after });
    return r.ok;
  }

  /** "Use": the A3 "Equip now" rule in the card's age of the army in use, with Undo (U10). */
  function doUse() {
    const slot = equipSlot(s, content, loadout, id);
    if (!slot || !def) return;
    const before = plan;
    services.setWarPlan(planIndex, {
      ...plan,
      loadouts: {
        ...plan.loadouts,
        [def.age]: assignCard(content, loadout, slot, id),
      },
    });
    kit.sound?.('card_place');
    haptic('thump');
    toasts.show(t('ui.card.usedIn', { age: t(ageNameKey(def.age)) }), {
      tone: 'good',
      anchor: useBtnRef.current,
      undo: () => services.setWarPlan(planIndex, before),
    });
  }

  /** Counter cards are shown as plain references: no NEW stamp or upgrade arrow of the player's own copy. */
  const counterTile = (ct: CardTileData): CardTileData => ({
    ...ct,
    owned: true,
    isNew: false,
    upgradeReady: false,
  });
  const amber = s.currencies.amber;
  const price = up?.cost?.amber ?? 0;
  const upReason =
    up && !up.affordable
      ? !up.copiesReady
        ? t('ui.card.needMoreCopies', {
            n: formatInt((up.cost?.copies ?? 0) - up.copies, locale),
          })
        : t('ui.card.needAmber', {
            n: formatInt(Math.max(0, price - amber), locale),
          })
      : undefined;
  const craftReason =
    craftPrice !== null && s.currencies.dust < craftPrice
      ? t('ui.card.needDust', {
          n: formatInt(craftPrice - s.currencies.dust, locale),
        })
      : undefined;

  let primary: preact.ComponentChildren = null;
  const secondary: preact.ComponentChildren[] = [];
  let tertiary: preact.ComponentChildren = null;
  // A troop or turret not found yet says where it is found, beside Craft (item 61).
  if (!owned && def.kind !== 'power' && def.kind !== 'fort') {
    const arena = capsuleArenaFor(s, content, def.age);
    tertiary = (
      <p class="cd-owned cd-source" data-testid="card-source-bar">
        <CapsuleIcon size={22} tier="silver" /> {t('ui.card.foundIn', { place: arena === null ? t('ui.dex.src.capsule') : t('ui.dex.src.capsuleArena', { n: arena }) })}
      </p>
    );
  }
  if (def.kind === 'power') {
    tertiary = owned ? (
      <p class="cd-owned">
        <CheckIcon size={20} /> {slotLocked ? t(fieldSlotLockKeys(s).line) : t('ui.card.powerOwned')}
      </p>
    ) : (
      <p class="cd-owned" data-testid="power-source-bar">
        <RoadIcon size={22} /> {def.source === 'road' && def.road !== undefined ? t('ui.card.powerFromRoad', { n: formatInt(def.road, locale) }) : powerSourceText(def, t, cardWarPathPlace(content, def))}
      </p>
    );
  } else if (def.kind === 'fort') {
    // Forts have no copies, levels or Dust (A16.14.6): only where they come from, or the slot's lock.
    tertiary = owned ? (
      <p class="cd-owned" data-testid="fort-owned">
        <CheckIcon size={20} /> {slotLocked ? t('army.fortSlot.locked') : t('ui.fort.owned')}
      </p>
    ) : (
      <p class="cd-owned" data-testid="fort-source-bar">
        <RoadIcon size={22} /> {fortSourceText(def, t, locale)}
      </p>
    );
  } else if (!owned) {
    primary = (
      <span ref={craftRef} class="cd-action">
        <Button
          kind="progress"
          size="l"
          primary
          icon={<DustIcon size={24} />}
          disabled={craftPrice === null || s.currencies.dust < craftPrice}
          reason={craftReason ?? t('ui.error.notEnoughDust')}
          testid="card-craft"
          class={craft.armed ? 'is-armed' : ''}
          onClick={() => craft.press(() => doCraft(craftRef.current))}
        >
          <span>
            {craft.armed
              ? t('ui.card.confirmAction', {
                  n: formatInt(craftPrice ?? 0, locale),
                })
              : t('ui.card.craftAction', {
                  n: formatInt(craftPrice ?? 0, locale),
                })}
          </span>
          <small class="ui-btn__sub">{t('ui.card.craftUnlock')}</small>
        </Button>
      </span>
    );
    craft.ref.current = craftRef.current;
  } else if (up?.maxed) {
    primary = (
      <p class="cd-max" data-testid="card-max">
        {t('ui.card.maxLevel')}
      </p>
    );
  } else if (up) {
    upgrade.ref.current = upRef.current;
    craftCopy.ref.current = craftRef.current;
    // P3 (design 4.4): the first tap names the mark the next level brings (L3 -> L4, L9 -> L10)
    const mark = nextMarkKey({ kind: def.kind, age: tile.age, level });
    primary = (
      <span ref={upRef} class="cd-action">
        <Button
          kind="progress"
          size="l"
          primary
          pulse={up.affordable && !upgrade.armed && !cer}
          disabled={!up.affordable || upgrade.cooling}
          reason={upgrade.cooling ? undefined : upReason}
          testid="card-upgrade-btn"
          class={upgrade.armed ? 'is-armed' : ''}
          icon={<AmberIcon size={24} />}
          onClick={() => upgrade.press(doUpgrade)}
          label={upgrade.armed ? t('ui.card.confirmAction', { n: formatInt(price, locale) }) : t('ui.card.upgradeAction', { n: formatInt(price, locale) })}
        >
          <span key={upgrade.armed ? 'armed' : 'idle'}>
            {upgrade.armed ? t('ui.card.confirmAction', { n: formatInt(price, locale) }) : t('ui.card.upgradeAction', { n: formatInt(price, locale) })}
          </span>
          <small class="ui-btn__sub">
            {upReason && !upgrade.cooling
              ? upReason
              : upgrade.armed && price * 2 > amber
                ? t('ui.card.leaves', { n: formatInt(amber - price, locale) })
                : upgrade.armed && mark
                  ? t('ui.card.newMark', { n: mark.level, mark: t(mark.key) })
                  : t('ui.card.levelStep', { a: level, b: level + 1 })}
          </small>
        </Button>
      </span>
    );
    // Item 61: Craft copy only while copies are what the next level is missing.
    if (craftPrice !== null && !up.copiesReady) {
      secondary.push(
        <span ref={craftRef} class="cd-action" key="craft">
          <Button
            kind="secondary"
            size="m"
            icon={<DustIcon size={20} />}
            disabled={s.currencies.dust < craftPrice}
            reason={craftReason}
            testid="card-craft"
            class={craftCopy.armed ? 'is-armed' : ''}
            onClick={() => craftCopy.press(() => doCraft(craftRef.current))}
          >
            {craftCopy.armed
              ? t('ui.card.confirmAction', { n: formatInt(craftPrice, locale) })
              : t('ui.card.craftCopyAction', {
                  n: formatInt(craftPrice, locale),
                })}
          </Button>
        </span>,
      );
    }
  }
  if (owned && !slotLocked) {
    secondary.push(
      inArmy ? (
        <span class="cd-inarmy" data-testid="card-in-army" key="use">
          <CheckIcon size={18} /> {t('ui.card.inArmy')}
        </span>
      ) : (
        <span ref={useBtnRef} class="cd-action" key="use">
          <Button kind="secondary" size="m" testid="card-use" sound={null} onClick={doUse}>
            {t('ui.card.use')}
          </Button>
        </span>
      ),
    );
  }

  const armed = upgrade.armed;
  // The three numbers that decide, large (item 55, T-U7); every other row and the traits behind "More".
  const keyIds = def.kind === 'unit' || def.kind === 'turret' ? keyStatIds(def.kind === 'turret' ? 'turret' : tile.cls, rows) : [];
  const restRows = rows.filter((r) => !keyIds.includes(r.id));
  const gainOf = (r: StatRow): number => {
    const prev = prevRows?.find((x) => x.id === r.id);
    return cer?.phase === 'impact' && prev && typeof prev.value === 'number' && typeof r.value === 'number' ? r.value - prev.value : 0;
  };
  const deltaOf = (r: StatRow): number => (owned && r.next !== null && typeof r.value === 'number' && r.next !== r.value ? r.next - r.value : 0);
  const keyStats: KeyStat[] = keyIds.flatMap((id) => {
    const r = rows.find((x) => x.id === id);
    if (!r) return [];
    const d = deltaOf(r);
    return [
      {
        id,
        icon: STAT_ICON[id](30),
        value: valueText(r, r.value),
        label: t(STAT_KEYS[id]),
        delta: d ? t('ui.card.nextDelta', { n: formatInt(d, locale) }) : null,
        tick: gainOf(r) > 0,
        testid: `stat-${id}`,
      },
    ];
  });
  /** One row of the full table (behind "More"): label, value, the next level's gain, the upgrade's tick. */
  function statRow(r: StatRow, i: number) {
    const gain = gainOf(r);
    const delta = deltaOf(r);
    return (
      <div key={r.id} class={`cd-stat${gain ? ' is-tick' : ''}${delta ? ' has-delta' : ''}`} data-testid={`stat-${r.id}`} style={gain ? { '--i': i } : undefined}>
        <span class="cd-stat__label">{t(STAT_KEYS[r.id])}</span>
        <span class="cd-stat__value ui-num">
          {valueText(r, r.value)}
          {gain > 0 ? <span class="cd-gain">{t('ui.card.nextDelta', { n: formatInt(gain, locale) })}</span> : null}
          {delta ? <span class="cd-next">{t('ui.card.nextDelta', { n: formatInt(delta, locale) })}</span> : null}
        </span>
      </div>
    );
  }
  const tags = hits || mods.length > 0 || def.kind === 'unit' ? (
            <div class="cd-tags" aria-label={t('ui.card.traits')}>
              {hits ? (
                <>
                  <Pill tone={hits.ground ? 'green' : 'neutral'}>{hits.ground ? t('ui.card.hitsGround') : t('ui.card.noGround')}</Pill>
                  <Pill tone={hits.air ? 'green' : 'neutral'}>{hits.air ? t('ui.card.hitsAir') : t('ui.card.noAir')}</Pill>
                </>
              ) : null}
              {def.kind === 'unit' ? <Pill>{t(SIZE_KEYS[def.size])}</Pill> : null}
              {def.kind === 'unit'
                ? def.tags.filter((tag) => tag !== 'ground' && tag !== 'melee' && tag !== 'ranged').map((tag) => <Pill key={tag}>{t(tagNameKey(tag))}</Pill>)
                : null}
              {mods.map((m) => (
                <Pill key={m.vs} tone={m.bp >= 10000 ? 'gold' : 'red'}>
                  {t('ui.card.mod', {
                    x: formatDec(m.bp / 10000, m.bp % 1000 === 0 ? 1 : 2, locale),
                    tag: t(tagNameKey(m.vs)),
                  })}
                </Pill>
              ))}
            </div>
          ) : null;
  // A18.17.9: a card with a signature (drop-1 content only until the switch-on) leads its details with its keyword
  // chips, its one-line card text and its "Strong:" and "Weak:" lines
  const sig = def.kind === 'unit' ? def.signature : undefined;
  const kw = def.kind === 'unit' ? unitKeywords(content, def) : null;
  const myCls = tile.cls;
  // the class rows, less the classes the signature's named lines contradict (F1; every live card keeps its rows)
  const classes = def.kind === 'unit' ? detailCounterClasses(content, def, t) : { strong: tile.strong ?? [], weak: tile.weak ?? [] };
  const classStrongNote = myCls && classes.strong.length ? classes.strong.map((c) => counterNoteKey(myCls, c)).find(Boolean) : null;
  // a Fuse card beats armor with charges, not spears or rockets (REVIEW-D3V round 2 N3; signature content only)
  const strongNote = sig?.family === 'fuse' && classStrongNote === 'ui.class.legend.pierce' ? 'ui.class.legend.fuse' : classStrongNote;
  const weakNote = myCls && classes.weak.length ? classes.weak.map((c) => counterNoteKey(c, myCls)).find(Boolean) : null;
  // "Card by card": each column only with a card in it, so no heading stands over an empty row (REVIEW-D3V N2)
  const counterCols = (def.kind === 'unit' ? ([['strong', def.strongVs], ['weak', def.weakVs]] as const) : [])
    .map(([key, ids]) => ({
      key,
      tiles: ids.flatMap((c) => {
        const ct = cardTile(s, content, c, t);
        return ct ? [{ c, ct }] : [];
      }),
    }))
    .filter((col) => col.tiles.length > 0);

  return (
    <ScreenFrame
      id="cardDetail"
      title={tile.name}
      onBack={() => router.back()}
      subtitle={
        <span class="cd-sub">
          {tile.cls ? <ClassChip id={tile.cls} legendary={tile.legendary} size="sm" testid="card-class" /> : null}
          <span class="cd-sub__pill cd-sub__pill--age" title={t(AGE_SHORT_KEY[def.age])}>
            <AgeGlyph age={def.age} size={16} />
            <span class="cd-sub__label">{t(AGE_SHORT_KEY[def.age])}</span>
          </span>
          {rarity ? (
            <span class="cd-sub__pill cd-sub__pill--rarity" data-rarity={rarity} title={t(rarityNameKey(rarity))}>
              <RarityGem rarity={rarity} size={16} />
              <span class="cd-sub__label">{t(rarityNameKey(rarity))}</span>
            </span>
          ) : null}
        </span>
      }
      right={
        <>
          <span data-testid="cd-amber">
            <CurrencyChip kind="amber" value={s.currencies.amber} compact />
          </span>
          <CurrencyChip kind="dust" value={s.currencies.dust} compact />
        </>
      }
      actions={{
        primary,
        secondary: secondary.length ? <>{secondary}</> : null,
        tertiary,
      }}
    >
      <div
        class={`cd${armed ? ' is-armed' : ''}`}
        style={{
          '--frame': tile.rarity ? `var(--ui-${tile.rarity})` : '#c9a15a',
        }}
      >
        <div class="cd-left">
          <CardStage
            stageRef={stageRef}
            tile={tile}
            kind={def.kind}
            glyph={cardGlyph(def)}
            {...(def.kind === 'fort' ? { fortKind: def.fortKind } : {})}
            owned={owned}
            copies={owned && up && !up.maxed ? { copies: up.copies, needed: up.cost?.copies ?? null, ready: up.copiesReady } : null}
            ceremony={cer ? { phase: cer.phase, n: cer.n } : null}
            armed={armed}
            onSkip={() => setCer(null)}
            content={content}
            teamPreset={s.settings.teamPreset}
            lite={s.settings.graphics === 'lite'}
          />
        </div>

        <div class="cd-right" data-scroll="">
          {kw ? (
            <section class="cd-sig" data-testid="card-sig">
              <div class="cd-sig__chips">
                {kw.family ? <KeywordChip family={kw.family} variant={kw.variant} testid="card-kw" /> : null}
                <FormationChip kinds={kw.formations} testid="card-forms" />
              </div>
              {sig ? (
                <>
                  <p class="cd-sig__desc" data-testid="card-sig-desc">
                    {t(def.descKey)}
                  </p>
                  <p class="cd-sig__line cd-sig__line--good" data-testid="card-sig-strong">
                    <b class="cd-sig__label">{t('ui.card.sig.strong')}</b> {t(sig.strongKey)}
                  </p>
                  <p class="cd-sig__line cd-sig__line--bad" data-testid="card-sig-weak">
                    <b class="cd-sig__label">{t('ui.card.sig.weak')}</b> {t(sig.weakKey)}
                  </p>
                </>
              ) : null}
            </section>
          ) : null}
          {def.kind === 'power' ? <PowerFacts def={def} content={content} t={t} locale={locale} /> : null}
          {def.kind === 'fort' ? (
            <FortFacts def={def} content={content} t={t} locale={locale} strong={tile.strong ?? []} weak={tile.weak ?? []} more={tags} />
          ) : null}
          {def.kind === 'unit' && (classes.strong.length > 0 || classes.weak.length > 0) ? (
            <section class="cd-counters" data-testid="counter-classes">
              {classes.strong.length ? (
                <div class="cd-crow cd-crow--good" data-testid="class-strong">
                  <span class="cd-crow__label">{t('ui.card.strongVs')}</span>
                  <span class="cd-crow__icons">
                    {classes.strong.map((c) => (
                      <span key={c} class="cd-crow__cls">
                        <ClassIcon id={c} size={24} />
                        {t(CLASS_NAME_KEY[c])}
                      </span>
                    ))}
                  </span>
                  {strongNote ? <span class="cd-crow__note">{t(strongNote)}</span> : null}
                </div>
              ) : null}
              {classes.weak.length ? (
                <div class="cd-crow cd-crow--bad" data-testid="class-weak">
                  <span class="cd-crow__label">{t('ui.card.weakVs')}</span>
                  <span class="cd-crow__icons">
                    {classes.weak.map((c) => (
                      <span key={c} class="cd-crow__cls">
                        <ClassIcon id={c} size={24} />
                        {t(CLASS_NAME_KEY[c])}
                      </span>
                    ))}
                  </span>
                  {weakNote ? <span class="cd-crow__note">{t(weakNote)}</span> : null}
                </div>
              ) : null}
            </section>
          ) : null}
          {/* the class counters first (the owner's request, ui-plan 4.4), then the three numbers that decide */}
          {keyStats.length > 0 ? <KeyStats items={keyStats} label={t('ui.card.stats')} testid="card-keystats" class="cd-keystats" /> : null}

          {sig ? null : <p class="cd-desc">{t(def.descKey)}</p>}

          {/* a fort's and a power's facts hold their own "More stats" (FortFacts, PowerFacts) */}
          {(def.kind === 'unit' || def.kind === 'turret') && (restRows.length > 0 || tags || counterCols.length > 0) ? (
            <More label={t('ui.card.moreStats')} lessLabel={t('ui.common.less')} testid="card-more">
              {restRows.length > 0 ? (
                <section class="cd-stats" data-testid="card-stats" aria-label={t('ui.card.stats')}>
                  {restRows.map((r, i) => statRow(r, i))}
                </section>
              ) : null}
              {tags}
              {/* Item 61: the card-by-card counters sit here too (the class rows above say the same in short). */}
              {counterCols.length > 0 ? (
            <div class="cd-cards">
              <h3 class="cd-label">{t('ui.card.counterCards')}</h3>
              <div class="cd-counters-cards">
                {counterCols.map((col) => (
                  <div key={col.key} class="cd-counter" data-testid={col.key === 'strong' ? 'strong-vs' : 'weak-vs'}>
                    <span class={`cd-label cd-label--${col.key === 'strong' ? 'good' : 'bad'}`}>{t(col.key === 'strong' ? 'ui.card.strongVs' : 'ui.card.weakVs')}</span>
                    <div class="cd-counter__cards">
                      {col.tiles.map(({ c, ct }) => (
                        <CardTile
                          key={c}
                          card={counterTile(ct)}
                          size="xs"
                          hideLevel
                          onClick={() => router.replace({ id: 'cardDetail', card: c })}
                          label={ct.name}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
              ) : null}
            </More>
          ) : null}

          {def.kind !== 'power' && def.kind !== 'fort' && content.order.skins.some((k) => content.skins[k]!.target === id) ? (
            <div class="cd-skins">
              <h3 class="cd-label">{t('ui.card.skins')}</h3>
              <SkinOptions card={id} compact />
            </div>
          ) : null}

          {def.kind !== 'power' && def.kind !== 'fort' ? (
            <div class="cd-foils" data-testid="card-foils">
              <span class="cd-label">{t('ui.card.foils')}</span>
              {FOILS.map((f) => {
                const has = owned && foilRank > 0 && content.rarities.foils[f].rank <= foilRank;
                return (
                  <span key={f} class={`cd-foil cd-foil--${f}${has ? ' is-on' : ''}`} title={t(foilNameKey(f))}>
                    {has ? <CheckIcon size={14} /> : null}
                    {t(foilNameKey(f))}
                  </span>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </ScreenFrame>
  );
}
