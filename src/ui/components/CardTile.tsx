/**
 * The one card tile (docs/ui-plan.md 3.6 "Card tile", U4, U5): one anatomy at every size.
 * - A thin brushed-metal frame in the rarity colour (A10, only on cards) with the rarity gem at the
 *   bottom centre, so rarity reads by shape too (circle, rhombus, hexagon, star; A3).
 * - The art fills the card: the injected portrait (DESIGN B5) or a stylised age plate with the role
 *   glyph; a foil sheen for Bronze, Silver and Holo foils (A5.8).
 * - Cost top-left (coin and number), the level along the bottom ("Lv 4"), the name under the art (sm
 *   and up unless a screen hides it) and under it the class: its glyph and word in sentence case. A
 *   tile without the name shows the class glyph on the top-right corner instead (A18.9.1): one class
 *   mark per tile, never both (item 55, T-U6). A named tile also carries a spare corner glyph, hidden;
 *   a screen whose container query hides the name and the class word shows the spare instead
 *   (`.ui-card__class--spare`: the Army's slots and the Result's MVP on phones; REVIEW job 8, S2-2), so
 *   the tile always has exactly one. A power's corner shows where it lands, unless the slot under it
 *   already says so (`hideReach`).
 * - States, one mark at a time (item 55, T-U6), in this order: not owned (silhouette and padlock),
 *   NEW (a tag; the frame wobbles once), upgrade ready (the green arrow; with `showCopies` the copies
 *   bar turns full and green), equipped (a check badge on the bottom-left corner; the green underline
 *   stays with any of them). Selected (lifted, e5), Legendary (a static sheen with one light pass when
 *   it appears).
 * - Hover (desktop, 350 ms) or long-press (touch, 450 ms) opens the tip with class and counters.
 */
import { rarityNameKey } from '@/content/keys';
import type { AgeId, CardId, Foil, FortKind, PowerSlot, Rarity, Side, SkinId } from '@/contracts';
import type { CardClass, UnitClass } from '@/core/cardClass';
import type { ComponentChildren } from 'preact';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CardTip, CardTipBody, ClassIcon, CLASS_NAME_KEY, useCardTip } from './ClassIcon';
import { FORT_KIND_KEY, FORT_PORTRAITS, FortArt, FortKindBadge } from './FortGlyphs';
import { formatInt } from './format';
import './cardTile.css';
import { AGE_COLOR, ArrowUpIcon, CheckIcon, CoinIcon, LockIcon, RARITY_COLOR, RarityGem, RoleGlyph, type GlyphKind } from './icons';
import { useKit, usePortrait } from './kit';
import type { CardKeywords } from './keyword';
import { CopiesBar } from './Meters';
import { LIST_PORTRAITS_LAZY, PORTRAIT_PREVIEW_PX, usePortraitPx } from './portraitPx';
import { ReachGlyphIcon, ReloadGlyph } from './PowerGlyphs';
import type { ReachGlyph } from './powerInfo';

export interface CardTileData {
  id: CardId;
  kind: 'unit' | 'turret' | 'power' | 'fort';
  name: string;
  age: AgeId;
  /** Powers have no rarity; they use the power frame. */
  rarity: Rarity | null;
  glyph: GlyphKind;
  owned: boolean;
  level: number;
  copies: number;
  /** Copies needed for the next level, or null at max level. */
  needed: number | null;
  upgradeReady: boolean;
  foil: Foil;
  isNew: boolean;
  skin: SkinId | null;
  /** Gold cost in battle (units and turrets). */
  cost: number | null;
  /** The card's class badge (owner feedback 2026-09-28); absent = no badge. */
  cls?: CardClass;
  /** Legendary units add a crown to the badge. */
  legendary?: boolean;
  /** Classes this unit beats / loses to (from the compiled `strongVs` / `weakVs`). */
  strong?: readonly UnitClass[];
  weak?: readonly UnitClass[];
  /**
   * A power card (A2.9.10 power tile): its slot, the reach glyph shown top-right where units show
   * their class, and the reload shown at the bottom ("⟳ 40 s").
   */
  power?: { slot: PowerSlot; reach: ReachGlyph; reloadS: number };
  /**
   * A Fort card (A16.14.7): its kind glyph shows top-right where units show their class, the kind's
   * name under the card, the pop it takes at the bottom, and the art is the kind's illustration.
   */
  fort?: { kind: FortKind; pop: number; pads: 'home' | 'any' };
  /** A troop's keyword chips for its tip (A18.17.9; set where a screen shows them, only for drop-1 content). */
  keywords?: CardKeywords | null;
}

export type CardTileSize = 'xs' | 'sm' | 'md' | 'lg';

/** A small soldier head: the pop a Fort card takes. */
function PopMark() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
      <circle cx="6" cy="4" r="2.6" fill="currentColor" />
      <path d="M1.6 11.4c.4-3 2.2-4.4 4.4-4.4s4 1.4 4.4 4.4z" fill="currentColor" />
    </svg>
  );
}

const ART_PX: Record<CardTileSize, number> = { xs: 64, sm: 84, md: 112, lg: 160 };

/** How long a card's sharper portrait cross-fades in over the picture it replaces (REVIEW's R3 nit 2). */
export const SHARPEN_FADE_MS = 120;
/** The longest the replaced picture stays under the new one when the new one never reports loading. */
const SHARPEN_HOLD_MS = 600;
/**
 * At most this many tiles cross-fade at once; the rest cut. A fade costs a second image and a layer for its 120 ms, and
 * on a phone-speed CPU (4x slower) a list whose every sharpening tile faded scrolled at about a third of its frame rate.
 */
export const SHARPEN_MAX_AT_ONCE = 4;
let fadesNow = 0;

/** Whether a box overlaps the window now (a tile sharpening off screen, in its list's margin, cuts: no one sees it). */
function onScreenNow(el: HTMLElement | null): boolean {
  const view = el?.ownerDocument?.defaultView;
  if (!el || !view || typeof el.getBoundingClientRect !== 'function') return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < view.innerHeight && r.left < view.innerWidth;
}

/**
 * A list tile's sharpening (its preview, or a smaller size, giving way to the size it asked for) as a short cross-fade
 * instead of a cut: the picture it replaces stays over the new one (`wait`) until the new one has loaded, then fades
 * out ({@link SHARPEN_FADE_MS}, `fade`). Only on the way up, only on screen and only {@link SHARPEN_MAX_AT_ONCE} tiles at
 * a time: a tile going back to its preview (two screens away), showing another card, sharpening off screen or beyond
 * the limit cuts at once. The replaced picture always goes on a timer, so a fade never keeps a full size alive after it
 * was let go of (the UI's byte bounds, `kit.ts`). `onScreen` says whether the tile is on screen now. Returns the
 * replaced picture to show over the new one, the fade's phase, and the new picture's onLoad.
 *
 * The new picture takes the tile's own img at once (its src changes; the element and its box stay), and the replaced
 * one comes in a second img after it, so the tile's picture is always its first img through a sharpen. It used to be
 * the other way round, a picture under inserted before the tile's img and removed after the fade, and a test that took
 * a tile's first img could get the one about to go (tester.spec.ts, 0 wide on CI's slow WebKit). For opaque pictures
 * the old fading out over the new is the same blend as the new fading in over the old.
 */
export function useSharpen(
  url: string | null,
  card: CardId,
  px: number,
  onScreen: () => boolean,
): { prev: string | null; phase: 'wait' | 'fade' | null; onLoad: () => void } {
  const [fade, setFade] = useState<{ prev: string; phase: 'wait' | 'fade' } | null>(null);
  const last = useRef<{ url: string | null; card: CardId }>({ url, card });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slot = useRef(false);
  const stop = (): void => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    if (slot.current) {
      slot.current = false;
      fadesNow -= 1;
    }
  };
  const end = (ms: number): void => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      stop();
      setFade(null);
    }, ms);
  };
  useLayoutEffect(() => {
    const prev = last.current;
    last.current = { url, card };
    if (url === prev.url) return;
    stop();
    if (url && prev.url && prev.card === card && px > PORTRAIT_PREVIEW_PX && fadesNow < SHARPEN_MAX_AT_ONCE && onScreen()) {
      slot.current = true;
      fadesNow += 1;
      setFade({ prev: prev.url, phase: 'wait' });
      end(SHARPEN_HOLD_MS);
    } else setFade(null);
  }, [url, card]);
  useEffect(() => stop, []);
  const onLoad = (): void => {
    if (!fade || fade.phase !== 'wait') return;
    setFade({ prev: fade.prev, phase: 'fade' });
    end(SHARPEN_FADE_MS + 40);
  };
  return { prev: fade?.prev ?? null, phase: fade?.phase ?? null, onLoad };
}

const CLASS_PX: Record<CardTileSize, number> = { xs: 16, sm: 20, md: 24, lg: 30 };
const GEM_PX: Record<CardTileSize, number> = { xs: 12, sm: 16, md: 16, lg: 22 };

export function CardArt(p: {
  card: CardId;
  age: AgeId;
  glyph: GlyphKind;
  size: number;
  foil?: Foil;
  skin?: SkinId | null;
  silhouette?: boolean;
  class?: string;
  /** A Fort card: its kind's illustration until F3's fort portraits ship (`FORT_PORTRAITS`). */
  fortKind?: FortKind;
  /** 1 paints the portrait in the opponent's team colours (scouted enemy cards). */
  side?: Side;
  /** false draws the portrait without its age plate (small medallions supply their own bezel). */
  plate?: boolean;
}) {
  // Silhouettes (unowned cards) use a plate-free portrait darkened by CSS; without a provider the
  // role glyph stands in (docs/requests/wp4-portrait-plate-contract.md). The portrait is asked for at the size the
  // box shows it on this screen (`portraitPx.ts`); `size` is only the drawing size of the fallbacks.
  const fortArt = p.fortKind !== undefined && !FORT_PORTRAITS;
  // With the lazy list on (`LIST_PORTRAITS_LAZY`), a tile asks once it is near its scroller's view, and a tile back
  // on its preview (far from the view) lets go of its full size; off (R2's way), every tile asks for its size at once.
  const [px, box] = usePortraitPx(Math.round(p.size * 2), 'cover', LIST_PORTRAITS_LAZY);
  const url = usePortrait(fortArt ? '' : p.card, {
    skin: p.skin ?? null,
    foil: 'none',
    size: px,
    plate: !p.silhouette && p.plate !== false,
    ...(p.side ? { side: p.side } : {}),
    release: LIST_PORTRAITS_LAZY,
  });
  const art = useRef<HTMLElement | null>(null);
  const setBox = useCallback(
    (el: HTMLElement | null) => {
      art.current = el;
      box(el);
    },
    [box],
  );
  const sharpen = useSharpen(url, p.card, px, () => onScreenNow(art.current));
  const age = AGE_COLOR[p.age];
  return (
    <span
      ref={setBox}
      class={`ui-art${p.silhouette ? ' is-silhouette' : ''}${url ? ' has-portrait' : ''} ${p.class ?? ''}`}
      style={{ '--age-main': age.main, '--age-accent': age.accent, '--age-light': age.light }}
      data-art-age={p.age}
    >
      {url ? (
        <img key="art" class="ui-art__img" src={url} alt="" draggable={false} onLoad={sharpen.onLoad} />
      ) : fortArt ? (
        <span class="ui-art__fallback ui-art__fort">
          <FortArt kind={p.fortKind!} age={p.age} size={Math.round(p.size * 0.9)} silhouette={p.silhouette} />
        </span>
      ) : (
        <span class="ui-art__fallback">
          <RoleGlyph kind={p.glyph} size={Math.round(p.size * 0.56)} color={p.silhouette ? '#1b1330' : age.light} />
        </span>
      )}
      {/* the picture a sharpen replaces, over the tile's img until it has faded out (`useSharpen`) */}
      {url && sharpen.prev ? (
        <img key="prev" class={`ui-art__img ui-art__prev${sharpen.phase === 'fade' ? ' is-leaving' : ''}`} src={sharpen.prev} alt="" draggable={false} aria-hidden="true" />
      ) : null}
      {p.foil && p.foil !== 'none' ? <i class={`ui-foil ui-foil--${p.foil}`} /> : null}
    </span>
  );
}

export function CardTile(p: {
  card: CardTileData;
  size?: CardTileSize;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  /** Shows the copies bar (collection) instead of the plain level badge only. */
  showCopies?: boolean;
  showCost?: boolean;
  /** Hides the level badge (opponent cards: their levels are not shown, A3 Scouted list). */
  hideLevel?: boolean;
  /** Extra content in the top-right corner (for example a remove button). */
  corner?: ComponentChildren;
  testid?: string;
  label?: string;
  grid?: boolean;
  /** Hover (desktop) / long-press (touch) tip with the class and counters. Default on for units. */
  tip?: boolean;
  /** In the player's army (ui-plan 3.6): a check badge and a green underline. */
  equipped?: boolean;
  /** The name under the art; default on from sm up (xs never). */
  showName?: boolean;
  /** An opponent's card (bug hunt 2026-10-01 #12): its portrait in the opponent's team colours and a red frame mark. */
  enemy?: boolean;
  /** A power in a slot that already shows Home or Field under it: no reach glyph on the corner (item 55, T-U6). */
  hideReach?: boolean;
}) {
  const { t, locale } = useKit();
  const c = p.card;
  const size = p.size ?? 'md';
  const hasTip = (p.tip ?? true) && c.kind === 'unit' && !!c.cls;
  const tip = useCardTip(hasTip);
  const frame = c.rarity ? RARITY_COLOR[c.rarity] : '#f2c14e';
  const cls = [
    'ui-card',
    `ui-card--${size}`,
    `ui-card--${c.rarity ?? 'power'}`,
    c.owned ? '' : 'is-locked',
    p.selected ? 'is-selected' : '',
    c.upgradeReady ? 'is-ready' : '',
    c.foil !== 'none' ? `has-foil has-foil--${c.foil}` : '',
    p.onClick ? 'is-button' : '',
    p.equipped ? 'is-equipped' : '',
    c.isNew && c.owned ? 'is-new' : '',
    p.enemy ? 'is-enemy' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const levelText = c.owned && !p.hideLevel ? t('ui.card.level', { n: c.level }) : null;
  const aria =
    p.label ??
    [
      c.name,
      c.owned ? levelText : t('ui.card.notOwned'),
      c.cls ? t(CLASS_NAME_KEY[c.cls]) : null,
      c.rarity ? t(rarityNameKey(c.rarity)) : null,
      c.upgradeReady ? t('ui.card.upgradeReady') : null,
      p.equipped ? t('ui.card.inArmy') : null,
    ]
      .filter(Boolean)
      .join(', ');
  const named = size !== 'xs' && p.showName !== false;
  // One class mark: the glyph and word under the name on a named tile, the glyph on the corner otherwise.
  const classInline = named && (!!c.fort || (!!c.cls && !c.power));
  // One state mark at a time, the most pressing first.
  const status = !c.owned ? 'lock' : c.isNew ? 'new' : c.upgradeReady && !p.showCopies ? 'ready' : p.equipped ? 'equipped' : null;
  const body = (
    <>
      <span class="ui-card__frame" style={{ '--frame': frame }}>
        <CardArt card={c.id} age={c.age} glyph={c.glyph} size={ART_PX[size]} foil={c.foil} skin={c.skin} silhouette={!c.owned} {...(c.fort ? { fortKind: c.fort.kind } : {})} {...(p.enemy ? { side: 1 as const } : {})} />
        <i class="ui-card__shade" aria-hidden="true" />
        {c.owned && size !== 'xs' && !p.hideLevel && c.kind !== 'power' && c.kind !== 'fort' ? <span class="ui-card__level">{levelText}</span> : null}
        {c.fort && size !== 'xs' ? (
          <span class="ui-card__pop" data-tag="" aria-hidden="true">
            <PopMark />
            {c.fort.pop}
          </span>
        ) : null}
        {p.showCost && c.cost !== null ? (
          <span class="ui-card__cost">
            <CoinIcon size={size === 'xs' ? 11 : 13} />
            {formatInt(c.cost, locale)}
          </span>
        ) : null}
        {c.rarity ? (
          <span class="ui-card__gem" aria-hidden="true">
            <RarityGem rarity={c.rarity} size={GEM_PX[size]} />
          </span>
        ) : null}
        {status === 'new' ? (
          <span class="ui-card__new" data-tag="">
            {t('ui.card.new')}
          </span>
        ) : null}
        {!c.owned ? (
          <span class="ui-card__lock">
            <LockIcon size={size === 'lg' ? 30 : size === 'xs' ? 16 : 22} />
          </span>
        ) : null}
        {status === 'ready' ? (
          <span class="ui-card__ready" aria-hidden="true">
            <ArrowUpIcon size={size === 'xs' ? 14 : 18} />
          </span>
        ) : null}
        {p.corner ? <span class="ui-card__corner">{p.corner}</span> : null}
        {c.fort ? (
          classInline ? null : (
            <span class="ui-card__class ui-card__fortkind" data-testid={p.testid ? `${p.testid}-class` : undefined} data-class="fort" data-kind={c.fort.kind}>
              <FortKindBadge kind={c.fort.kind} size={CLASS_PX[size]} />
            </span>
          )
        ) : c.power ? (
          p.hideReach ? null : (
            <span class="ui-card__class ui-card__reach" data-testid={p.testid ? `${p.testid}-class` : undefined} data-class="power" data-reach={c.power.reach}>
              <ReachGlyphIcon kind={c.power.reach} size={CLASS_PX[size] - 4} />
            </span>
          )
        ) : c.cls && !classInline ? (
          <span class="ui-card__class" data-testid={p.testid ? `${p.testid}-class` : undefined} data-class={c.cls}>
            <ClassIcon id={c.cls} size={CLASS_PX[size]} />
            {c.legendary ? <ClassIcon id="legendary" size={Math.round(CLASS_PX[size] * 0.8)} class="ui-card__crown" /> : null}
          </span>
        ) : null}
        {classInline && c.fort ? (
          <span class="ui-card__class ui-card__fortkind ui-card__class--spare" data-class="fort" data-kind={c.fort.kind} aria-hidden="true">
            <FortKindBadge kind={c.fort.kind} size={CLASS_PX[size]} />
          </span>
        ) : classInline && c.cls ? (
          <span class="ui-card__class ui-card__class--spare" data-class={c.cls} aria-hidden="true">
            <ClassIcon id={c.cls} size={CLASS_PX[size]} />
            {c.legendary ? <ClassIcon id="legendary" size={Math.round(CLASS_PX[size] * 0.8)} class="ui-card__crown" /> : null}
          </span>
        ) : null}
        {c.power && size !== 'xs' ? (
          <span class="ui-card__reload" data-tag="">
            <ReloadGlyph size={size === 'lg' ? 14 : 11} />
            {t('ui.power.reloadShort', { s: c.power.reloadS })}
          </span>
        ) : null}
        {status === 'equipped' ? (
          <span class="ui-card__equipped" aria-hidden="true">
            <CheckIcon size={size === 'xs' ? 12 : 14} />
          </span>
        ) : null}
        {c.rarity === 'legendary' ? <i class="ui-card__sheen" aria-hidden="true" /> : null}
      </span>
      {named ? (
        <span class="ui-card__name" data-clip-check="">
          {c.name}
        </span>
      ) : null}
      {c.fort && named ? (
        <span class="ui-card__classname" data-tag="" data-testid={p.testid ? `${p.testid}-class` : undefined} data-class="fort" data-kind={c.fort.kind} style={{ '--cls': 'var(--cls-fort)' }}>
          <FortKindBadge kind={c.fort.kind} size={14} />
          {t(FORT_KIND_KEY[c.fort.kind])}
        </span>
      ) : c.cls && named ? (
        <span class="ui-card__classname" data-tag="" data-testid={classInline && p.testid ? `${p.testid}-class` : undefined} data-class={c.cls} style={{ '--cls': `var(--cls-${c.cls})` }}>
          {classInline ? <ClassIcon id={c.cls} size={14} /> : null}
          {t(CLASS_NAME_KEY[c.cls])}
        </span>
      ) : null}
      {p.showCopies && c.owned && c.kind !== 'power' && c.kind !== 'fort' ? <CopiesBar copies={c.copies} needed={c.needed} ready={c.upgradeReady} /> : null}
    </>
  );
  const tipView =
    hasTip && tip.anchor && c.cls ? (
      <CardTip anchor={tip.anchor}>
        <CardTipBody name={c.name} cls={c.cls} legendary={c.legendary} strong={c.strong ?? []} weak={c.weak ?? []} keywords={c.keywords ?? null} />
      </CardTip>
    ) : null;
  if (!p.onClick) {
    return (
      <div class={cls} data-testid={p.testid} data-card={c.id} data-tile="" role="img" aria-label={aria} {...tip.handlers}>
        {body}
        {tipView}
      </div>
    );
  }
  return (
    <button
      {...tip.handlers}
      type="button"
      class={cls}
      data-testid={p.testid}
      data-card={c.id}
      data-tile=""
      data-grid-item={p.grid ? '' : undefined}
      aria-label={aria}
      aria-pressed={p.selected === undefined ? undefined : p.selected}
      disabled={p.disabled}
      onClick={() => p.onClick?.()}
    >
      {body}
      {tipView}
    </button>
  );
}
