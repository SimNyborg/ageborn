/**
 * The summary (DESIGN A10 step 8, ui-plan 4.6; fixes UA-18; simplified by owner item 61): a grid of everything,
 * new items highlighted, the Amber total, the updated pity counters (in the panel beside it), and copies bars that
 * never read "5/2" (an over-full bar caps, turns the ready green and grows a small up arrow at its end once upgrades
 * have been taught). The tiles carry no buttons (item 61: "not so many buttons, as simple as possible"): a card's
 * tile is itself the way to its card detail, where Upgrade and Use live, when the app offers that
 * ({@link SummaryActions.onOpenCard}). Under the grid sits exactly one primary at the right and at most one quiet
 * text button beside it ({@link summaryButtons}): the Result's own path when the capsule was opened from the Result
 * (`doneLabel`: "Continue" or "Next battle", with "Home" as the quiet one), else "Open next (N)" while more wait
 * (with "Done" as the quiet one), else "Done" alone.
 *
 * Found collection items (A18.9.4, PLAN 2a) land first, before the cards, as picture tiles: the item's art on
 * its rarity frame, its name, what it is ("Sky", "Base skin · Stone Age") and NEW, or the Dust a
 * duplicate paid. An Epic or Legendary item gets the rarity burst once its tile has landed and shows
 * what it is: the burst celebrates an item already on screen, rolled when the capsule was earned, and
 * never teases it (A15.1 red line 7). The app draws the art ({@link FoundItemsContext}).
 */
import { createContext, type ComponentChildren } from 'preact';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ArtProvider, CardId, I18n, Rarity, SkinId } from '@/contracts';
import css from './capsule.module.css';
import { RARITY_COLORS, cssHex, shade } from './palette';
import { RARITY_BURST, type BurstLevel } from './rarityBurst';
import type { FoundItem, SummaryItem, SummaryModel } from './summaryModel';
import type { CapsuleCatalog } from './types';

/** What the summary shows for a found collection item (the app fills it: the capsule layer may not import the UI, B2). */
export interface FoundItemView {
  /** The item's name ("Golden Dusk"). */
  name: string;
  /** What it is: "Sky", "Base skin · Stone Age". */
  kind: string;
  rarity: Rarity;
  /** NEW: it joined the collection with this opening (save v15 `cosmetics.fresh`); else a duplicate that turned into Dust. */
  isNew: boolean;
  /** The Dust a duplicate paid (0 when NEW). */
  dust: number;
  /** A landscape picture (a sky, a scene, a base skin on its scene): the tile spans two columns. */
  wide: boolean;
  /** The picture: the same art as the item's Customize card. */
  art: ComponentChildren;
}

export interface FoundItemsEnv {
  /** The tile of a found item, or null for a key this build does not know (the tile is left out). */
  view(key: string): FoundItemView | null;
  /** Plays a sound (the burst's pop); absent in tests. */
  sound?: (id: string) => void;
}

/** The app's lookup for found items; without one (tests, a renderer-less shell) no found tiles show. */
export const FoundItemsContext = createContext<FoundItemsEnv | null>(null);

/** One amount on screen that the collect moment banks: where its pieces burst from (queue item 48). */
export interface CurrencyCollect {
  kind: 'amber' | 'dust';
  amount: number;
  from: Element;
}

/**
 * Amber and Dust as the rest of the game draws them (queue item 48): the capsule layer may not import the
 * UI (B2), so the app hands it the UI's icons and its collect moment. Without one (tests, a renderer-less
 * shell) the show keeps its plain gems and the totals stay still.
 */
export interface CurrencyEnv {
  /** The Amber or Dust icon at `size` px; `shine` adds its slow idle shine (reward displays only). */
  icon(kind: 'amber' | 'dust', size: number, shine?: boolean): ComponentChildren;
  /**
   * Banks the summary's totals into the wallet: the pieces burst from each total and fly to the top-bar
   * counter, which counts up. Presentation only: the save already holds them. Absent in tests.
   */
  collect?(items: readonly CurrencyCollect[]): void;
}

export const CurrencyContext = createContext<CurrencyEnv | null>(null);

/** When the summary banks its totals: once its panel has risen and the first tiles have landed. */
export const SUMMARY_COLLECT_MS = 520;

/** Summaries whose totals have flown into the wallet: once per opening, even if the panel mounts again. */
const COLLECTED = new WeakSet<object>();

/** The gem of a total: the UI's icon when the app provides one, else the plain CSS gem. */
export function CurrencyGem(p: { kind: 'amber' | 'dust'; size: number; shine?: boolean }) {
  const env = useContext(CurrencyContext);
  if (env) return <span class={css.curIcon}>{env.icon(p.kind, p.size, p.shine)}</span>;
  return <span class={p.kind === 'dust' ? css.dustGem : css.amberGem} />;
}


/** Only Epic and Legendary found items burst (PLAN 2a); Common and Rare land like the cards. */
export function foundBurstLevel(r: Rarity): Exclude<BurstLevel, 'rare'> | null {
  return r === 'epic' || r === 'legendary' ? r : null;
}

/** A card's landing in the grid (`@keyframes land`), so the burst starts once the tile is in place. */
export const FOUND_LAND_MS = 560;
/** The beat between the landing and the burst's windup: the item is seen before it is celebrated. */
export const FOUND_SEEN_MS = 220;

/** A tile's landing starts after this stagger (`--delay`): 45 ms a tile, capped at 900 ms. */
export function tileDelayMs(index: number): number {
  return Math.min(900, index * 45);
}

/**
 * When a card tile can first take taps, from the summary's start: once it has landed (item 61 review F1). Players
 * hurry the show by tapping the stage, and the tap that falls just after the summary mounts would otherwise hit a
 * tile that is still invisible and jump to its card detail before the summary was ever seen. Kept under reduce
 * motion too: the stray tap comes from the player's rhythm, not from the animation.
 */
export function tileArmMs(index: number): number {
  return tileDelayMs(index) + FOUND_LAND_MS;
}

/** Where a tap landed (client px). */
export interface TapSpot {
  x: number;
  y: number;
}

/** The taps that hurried the show, as the summary meets them (see {@link tapRunOf}). */
export interface TapRun {
  /** How long before the summary came up the stage was last pressed. */
  agoMs: number;
  /** How far apart those taps came: the run keeps going while taps keep this pace (see {@link tapRunWindowMs}). */
  windowMs: number;
  /**
   * Where the run's last taps landed (up to {@link TAP_RUN_SPOTS}, one per thumb when two thumbs take turns; keys add
   * none). A tap far from every one of them was aimed (see {@link pressInRun}); empty when the run came from keys.
   */
  spots: readonly TapSpot[];
}

/** A run of taps is at least this patient: a mash at any faster pace, and the pace when only one tap is known. */
export const TAP_RUN_MIN_MS = 500;
/** And at most this patient: the longest pause the tiles wait for, so a slow, deliberate tap is never held back long. */
export const TAP_RUN_MAX_MS = 1200;
/** Gaps longer than this between stage presses are pauses, not a run. */
const TAP_RUN_GAP_MS = 1500;
/** In the summary's first moment every press still belongs to the run: no one re-aims that fast after the screen changed. */
export const TAP_RUN_AIM_MS = 400;
/** A press farther than this from each place the show's last taps landed was aimed at something, not part of the run. */
export const TAP_RUN_SPOT_PX = 48;
/**
 * How many of the show's last taps give the run its places (item 61 review F4): three, so that two thumbs taking turns
 * (left, right, left) both count, and a press under either thumb is not read as aimed.
 */
export const TAP_RUN_SPOTS = 3;
/**
 * A press closer than this to the run's last press is a mash, wherever it lands (item 61 review F4): nobody looks and
 * aims in under half a second, and two thumbs taking turns land far apart at mash pace. It stays the run for as long
 * as the mash goes on.
 */
export const TAP_RUN_MASH_MS = 450;
/**
 * The ceiling (item 61 review F2): this long after the summary came up, a press on one of the run's own spots at a pace
 * slower than a mash is the player's own. Carry-over taps stop well within it; without it a player who keeps a
 * one-tap-a-second rhythm on the tile under the show's spot would never get that card open. It only matters there: an
 * aimed tap is the player's own from {@link TAP_RUN_AIM_MS}, and any pause longer than the run's window wakes the tiles.
 * 3 s, not less: a run that goes on unseen at the show's pace (0.6 s taps 2.5 s into the summary, measured) must still
 * not open the tile it lands on.
 */
export const TAP_RUN_CEILING_MS = 3000;

/** The pause that ends a run of taps `gapMs` apart: half a beat more than its pace, within the bounds above. */
export function tapRunWindowMs(gapMs: number | null): number {
  return gapMs === null ? TAP_RUN_MIN_MS : Math.min(TAP_RUN_MAX_MS, Math.max(TAP_RUN_MIN_MS, Math.round(gapMs * 1.5)));
}

/**
 * The run of taps the summary comes up in (item 61 review F1), from the stage's last presses (oldest first, in ms),
 * where they landed (oldest first, null for a key; matched to the presses from the newest back), and the time now;
 * null when the stage was not pressed lately. Players hurry the show by tapping the stage, at their own pace and with
 * one thumb or two: a mash, or one tap per card. While those taps go on the card tiles and the buttons stay asleep; the
 * first pause wakes them, and so does a press of the player's own ({@link pressInRun}).
 */
export function tapRunOf(presses: readonly number[], now: number, spots: readonly (TapSpot | null)[] = []): TapRun | null {
  const last = presses[presses.length - 1];
  if (last === undefined) return null;
  const gaps: number[] = [];
  let members = 1;
  for (let i = presses.length - 1; i > 0; i--) {
    const g = presses[i]! - presses[i - 1]!;
    if (g > TAP_RUN_GAP_MS) break;
    members++;
    if (gaps.length < 3) gaps.push(g);
  }
  const windowMs = tapRunWindowMs(gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : null);
  const agoMs = Math.max(0, now - last);
  const places = spots.slice(-Math.min(members, TAP_RUN_SPOTS)).filter((s): s is TapSpot => s !== null);
  return agoMs < windowMs ? { agoMs, windowMs, spots: places } : null;
}

/**
 * The stage's record of where its last presses landed, with one more press noted (review F4): the last
 * {@link TAP_RUN_SPOTS}, oldest first, so two thumbs taking turns both count; a key adds null, which keeps the places in
 * step with the presses {@link tapRunOf} matches them to.
 */
export function noteTapSpot(spots: readonly (TapSpot | null)[], spot: TapSpot | null): (TapSpot | null)[] {
  return [...spots.slice(1 - TAP_RUN_SPOTS), spot];
}

/** How far a press at (x, y) landed from the nearest of the run's spots; null for a key, or when the run has none. */
export function tapRunDistance(spots: readonly TapSpot[], x: number | null, y: number | null): number | null {
  if (x === null || y === null || spots.length === 0) return null;
  return Math.min(...spots.map((s) => Math.hypot(x - s.x, y - s.y)));
}

/**
 * Whether a press on the summary, while the run of taps has not paused, still belongs to that run (it keeps the tiles
 * and buttons asleep and does nothing) or is the player's own (it wakes them at once, and the tile or button under it
 * acts). Item 61 review F1, F2 and F4, in this order:
 * - in the summary's first {@link TAP_RUN_AIM_MS}: the run (the tap that hurried the show, landing on a tile in flight);
 * - under {@link TAP_RUN_MASH_MS} after the run's last press: a mash, the run wherever it lands (two thumbs taking
 *   turns land far apart), for as long as it goes on;
 * - farther than {@link TAP_RUN_SPOT_PX} from each of the run's spots: aimed, the player's own;
 * - on one of them at a slower pace: the run until {@link TAP_RUN_CEILING_MS}, then the player's own.
 * `movedPx` is the distance to the nearest spot ({@link tapRunDistance}): null for a key, or when the show's taps came
 * from keys.
 */
export function pressInRun(p: { sinceMs: number; gapMs: number; movedPx: number | null }): boolean {
  if (p.sinceMs < TAP_RUN_AIM_MS) return true;
  if (p.gapMs < TAP_RUN_MASH_MS) return true;
  if (p.movedPx !== null && p.movedPx > TAP_RUN_SPOT_PX) return false;
  return p.sinceMs < TAP_RUN_CEILING_MS;
}

/** Esc and Enter act on the summary only after this, so a second Esc that skipped the show does not close it unseen. */
export const SUMMARY_ARM_MS = FOUND_LAND_MS;

/** When a found tile's burst pops, from the summary's start: its landing, the beat, then the windup. */
export function foundBurstAt(delayMs: number, level: Exclude<BurstLevel, 'rare'>): number {
  return delayMs + FOUND_LAND_MS + FOUND_SEEN_MS + RARITY_BURST[level].popMs;
}

export interface SummaryActions {
  /**
   * Tapping a card's tile opens that card's detail, where Upgrade and Use live (item 61: the tiles carry no
   * buttons of their own). Without it (onboarding, tests) the tiles are pictures only.
   */
  onOpenCard?: (card: CardId) => void;
  onOpenNext?: () => void;
  onDone: () => void;
  /** Capsules still waiting after this one ("Open next (N)"). */
  pendingCount?: number;
  /** False until upgrades have been taught (2.6): no up arrow on a full bar before that. Default true. */
  upgradesTaught?: boolean;
  /**
   * Set when the capsule was opened from the Result: the label of the Result's own path ("Continue",
   * "Next battle"). `onDone` then continues that path, and it is the primary (ui-plan 2.5).
   */
  doneLabel?: string;
  /**
   * Opened from the Result: the other way on, as the quiet button (bug hunt 2026-10-01: Home was missing).
   * Normally "Home" beside "Next battle"; while a Home unlock waits the app swaps them (FTUE audit #3).
   */
  altLabel?: string;
  onAlt?: () => void;
  /**
   * The button Esc presses (ui-plan U7 and H7: Esc is the way back or the close, never the way on; item 61 review F3).
   * From the Capsules tab and the onboarding: Done (the default). From the Result: whichever button is Home, the quiet
   * one, or the primary while a Home unlock waits; never the Result's own path (the next ranked battle, Try again).
   * Opened from the Result without it, Esc does nothing.
   */
  back?: 'done' | 'alt';
}

export type SummaryButton = 'openNext' | 'done' | 'alt';

/** The button Esc presses on the summary, or null for none (see {@link SummaryActions.back}). */
export function summaryBack(o: { back?: 'done' | 'alt' | undefined; fromResult: boolean; secondary: SummaryButton | null }): SummaryButton | null {
  const back = o.back ?? (o.fromResult ? null : 'done');
  return back === 'alt' && o.secondary !== 'alt' ? null : back;
}

/**
 * The summary's buttons (item 61, ui-plan 4.6, U1): exactly one primary and at most one quiet text button.
 * Opened from the Result: the Result's path, with its other way on ("Home") as the quiet one. From the Capsules
 * tab: "Open next (N)" while capsules wait, with "Done" as the quiet one, else "Done" alone. Opening many at once
 * stays one tap away on the Capsules tab ("Open all"), not here.
 */
export function summaryButtons(o: { pending: number; openNext: boolean; fromResult: boolean; alt?: boolean }): {
  primary: SummaryButton;
  secondary: SummaryButton | null;
} {
  if (o.fromResult) return { primary: 'done', secondary: o.alt ? 'alt' : null };
  if (o.pending > 0 && o.openNext) return { primary: 'openNext', secondary: 'done' };
  return { primary: 'done', secondary: null };
}

/** Copies text that never over-fills: "8/10", or null when the bar is full (it then caps at "10/10" and turns ready). */
export function copiesText(after: number, need: number): string | null {
  return after >= need ? null : `${after}/${need}`;
}

/** A portrait data URL from the art provider, or null while loading or on failure. */
function usePortrait(art: ArtProvider, card: CardId, skin: SkinId | null, foil: SummaryItem['foil']): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    art
      .portrait({ card, ...(skin ? { skin } : {}), foil, size: 168 })
      .then((u) => {
        if (live) setUrl(u || null);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [art, card, skin, foil]);
  return url;
}

/** "Skin for Bonker" or "Base skin: Stone Age". */
function skinTarget(catalog: CapsuleCatalog, skin: SkinId, t: (k: string, o?: Record<string, string | number>) => string): string {
  const target = catalog.skin(skin).target;
  if (target.startsWith('base.')) return t('capsule.baseSkinFor', { age: t(`age.${target.slice(5)}.name`) });
  return t('capsule.skinFor', { target: t(catalog.card(target).nameKey) });
}

function initials(name: string): string {
  const w = name.split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? '?') + (w[1]?.[0] ?? '')).toUpperCase();
}

/** A card's copies bar is full: the card can level up with what it holds (A10 step 7). */
export function barFull(item: Pick<SummaryItem, 'progress' | 'upgradeReady'>): boolean {
  const pr = item.progress;
  return pr !== null && pr.need !== null && (item.upgradeReady || copiesText(pr.after, pr.need) === null);
}

/** The run gate as a tile reads it at the moment of a press (see the panel). */
interface PressGate {
  /** The run of taps has paused (or there was none): awake tiles take taps. */
  calm: boolean;
  /** The press going on now is the player's own, decided on its way down to the tile (capture phase). */
  own: boolean;
}

function Item(p: {
  item: SummaryItem;
  index: number;
  art: ArtProvider;
  i18n: I18n;
  catalog: CapsuleCatalog;
  actions: SummaryActions;
  calm: boolean;
  gate: { readonly current: PressGate };
}) {
  const { item, i18n, catalog } = p;
  const t = (k: string, o?: Record<string, string | number>) => i18n.t(k, o);
  const url = usePortrait(p.art, item.card, item.skin, item.foil);
  const name = item.kind === 'skin' && item.skin ? t(catalog.skin(item.skin).nameKey) : t(catalog.card(item.card).nameKey);
  const color = RARITY_COLORS[item.rarity];
  const pr = item.progress;
  const full = barFull(item);
  // The up arrow says "this card can level up" once upgrades have been taught (2.6); before that the bar is only full.
  const ready = full && p.actions.upgradesTaught !== false;
  const openCard = p.actions.onOpenCard;
  const tap = item.kind === 'card' && openCard ? () => openCard(item.card) : null;
  // The tile takes taps once it has landed and the run of taps that hurried the show is over (review F1 and F2,
  // tileArmMs, pressInRun): until then it has no look of its own (`.itemWait`) and a press on it does nothing, unless
  // the panel found that very press to be the player's own. A click counts only when its press began on the tile in
  // that state (or came from the keyboard), so a press that started while the tile slept cannot finish on it.
  const [landed, setLanded] = useState(false);
  const landedNow = useRef(false);
  const armed = landed && p.calm;
  const pressed = useRef(false);
  useEffect(() => {
    if (!tap) return undefined;
    const id = setTimeout(() => {
      landedNow.current = true;
      setLanded(true);
    }, tileArmMs(p.index));
    return () => clearTimeout(id);
  }, [!!tap]);
  const style = {
    '--rarity': cssHex(color),
    '--rarity-dim': cssHex(shade(color, -0.55)),
    '--delay': `${tileDelayMs(p.index)}ms`,
  } as Record<string, string>;
  const body = (
    <>
      <span class={css.badges}>
        {item.isNew ? (
          <span class={css.badge} data-tag="">
            {t('capsule.new')}
          </span>
        ) : item.kind === 'skin' ? (
          <span class={css.badgeSkin} data-tag="">
            {t('capsule.skinStamp')}
          </span>
        ) : (
          <span />
        )}
        {item.kind === 'card' && item.copies > 0 ? <span class={css.badgeCount} data-tag="">{t('capsule.copiesTimes', { n: item.copies })}</span> : null}
      </span>
      <span class={css.portrait}>{url ? <img src={url} alt="" draggable={false} /> : initials(name)}</span>
      <span class={css.itemName}>{name}</span>
      {item.kind === 'skin' && item.skin ? <span class={css.itemSub}>{skinTarget(catalog, item.skin, t)}</span> : null}
      {item.foil !== 'none' ? <span class={css.foil} data-tag="">{t('capsule.foilUnlocked', { foil: t(`foil.${item.foil}.name`) })}</span> : null}
      {item.dust > 0 ? (
        // A6.6 surplus rule: copies beyond what max level needs turned into Dust; the bar shows the copies kept.
        <span class={css.dust}>{t(item.kind === 'card' && pr && pr.need !== null ? 'capsule.dustSpare' : 'capsule.dustPlus', { n: item.dust })}</span>
      ) : null}
      {pr && pr.need !== null ? (
        <span class={`${css.bar} ${full ? css.barReady : ''}`} data-testid="capsule-summary-bar">
          <span class={css.barTrack}>
            <span class={css.barFill} style={{ width: `${Math.min(100, Math.round((pr.after / Math.max(1, pr.need)) * 100))}%` }} />
            <span class={css.barText} data-tag="">
              {t('capsule.copiesOf', { have: Math.min(pr.after, pr.need), need: pr.need })}
            </span>
          </span>
          {ready ? <span class={css.barUp} role="img" aria-label={t('ui.card.upgradeReady')} data-testid="capsule-ready" /> : null}
        </span>
      ) : pr && pr.need === null ? (
        <span class={css.bar}>
          <span class={css.barTrack}>
            <span class={css.barText}>{t('capsule.max')}</span>
          </span>
        </span>
      ) : null}
    </>
  );
  const cls = `${css.item} ${item.isNew ? css.itemNew : ''}`;
  // A card's tile is the way to its card detail (item 61): the whole tile is the target, so no button sits on it.
  if (tap) {
    const details = [
      ...(item.isNew ? [t('capsule.tile.new')] : []),
      ...(pr && pr.need !== null ? [t('capsule.tile.copies', { have: Math.min(pr.after, pr.need), need: pr.need })] : pr ? [t('capsule.tile.max')] : []),
      ...(ready ? [t('capsule.tile.ready')] : []),
    ];
    const label = details.length ? t('capsule.tile.label', { name, details: details.join(', ') }) : t('capsule.tile.labelPlain', { name });
    return (
      <button
        type="button"
        class={`${cls} ${css.itemTap} ${armed ? '' : css.itemWait}`}
        style={style}
        aria-label={label}
        onPointerDown={() => {
          pressed.current = landedNow.current && p.gate.current.own;
        }}
        onClick={(e) => {
          // `detail` is 0 for a click from the keyboard (Enter, Space), which has no press to check
          const ok = e.detail ? pressed.current : landedNow.current && p.gate.current.calm;
          pressed.current = false;
          if (ok) tap();
        }}
        data-testid="capsule-summary-item"
        data-card={item.card}
        data-armed={armed ? 'true' : 'false'}
      >
        {body}
      </button>
    );
  }
  return (
    <div class={cls} style={style} data-testid="capsule-summary-item" data-card={item.card}>
      {body}
    </div>
  );
}

/** Sparks, rays and embers of a found tile's burst, spread evenly (no randomness in presentation either). */
function burstParts(level: Exclude<BurstLevel, 'rare'>): { sparks: number; rays: number; embers: number; rings: number } {
  const b = RARITY_BURST[level];
  return { sparks: Math.round(b.particles / 8), rays: level === 'legendary' ? 14 : 10, embers: Math.round(b.embers / 3), rings: b.rings };
}

/**
 * The rarity burst over a found tile (A12, the capsule show's burst in the summary's scale): a short
 * windup, then light, shockwave rings (2 Epic, 3 Legendary), rays, sparks flying out and embers lifting.
 * Reduce motion keeps only a calm glow (the CSS).
 */
function FoundBurst(p: { level: Exclude<BurstLevel, 'rare'> }) {
  const n = burstParts(p.level);
  return (
    <span class={`${css.burst} ${p.level === 'legendary' ? css.burstLegendary : ''}`} aria-hidden="true" data-burst={p.level}>
      <span class={css.burstLight} />
      <span class={css.burstRays} style={{ '--rays': n.rays } as Record<string, number>} />
      {Array.from({ length: n.rings }, (_, i) => (
        <span key={`r${i}`} class={css.burstRing} style={{ '--i': i } as Record<string, number>} />
      ))}
      {Array.from({ length: n.sparks }, (_, i) => {
        const a = Math.round((i * 360) / n.sparks + ((i * 37) % 23) - 11);
        const d = 58 + ((i * 53) % 46);
        return <span key={`s${i}`} class={i % 3 === 0 ? css.burstStar : css.burstSpark} style={{ '--a': `${a}deg`, '--d': `${d}px`, '--j': `${(i % 4) * 22}ms` } as Record<string, string>} />;
      })}
      {Array.from({ length: n.embers }, (_, i) => (
        <span key={`e${i}`} class={css.burstEmber} style={{ '--x': `${Math.round(((i + 0.5) / n.embers) * 100)}%`, '--j': `${(i * 97) % 700}ms` } as Record<string, string>} />
      ))}
    </span>
  );
}

/** A found collection item's picture tile (see the module note). */
function FoundTile(p: { found: FoundItem; view: FoundItemView; index: number; i18n: I18n; sound?: ((id: string) => void) | undefined }) {
  const { view } = p;
  const t = (k: string, o?: Record<string, string | number>) => p.i18n.t(k, o);
  const color = RARITY_COLORS[view.rarity];
  const delayMs = tileDelayMs(p.index);
  const level = foundBurstLevel(view.rarity);
  const at = level ? foundBurstAt(delayMs, level) : 0;
  useEffect(() => {
    if (!level || !p.sound) return undefined;
    const id = setTimeout(() => p.sound?.(`rarity_burst_${level}`), at);
    return () => clearTimeout(id);
  }, []);
  const style = {
    '--rarity': cssHex(color),
    '--rarity-dim': cssHex(shade(color, -0.55)),
    '--delay': `${delayMs}ms`,
    ...(level ? { '--burst-at': `${at - RARITY_BURST[level].popMs}ms`, '--pop': `${RARITY_BURST[level].popMs}ms`, '--burst-ms': `${RARITY_BURST[level].durationMs}ms` } : {}),
  } as Record<string, string>;
  return (
    <div
      class={`${css.item} ${css.found} ${view.isNew ? css.foundNew : ''} ${view.wide ? css.foundWide : ''} ${level ? css.foundBursting : ''}`}
      style={style}
      data-testid="capsule-found"
      data-key={p.found.key}
      data-rarity={view.rarity}
      data-new={view.isNew ? 'true' : 'false'}
      role="group"
      aria-label={t('capsule.found.label', { name: view.name, kind: view.kind, rarity: t(`rarity.${view.rarity}.name`) })}
    >
      {level ? <FoundBurst level={level} /> : null}
      <div class={css.badges}>
        {view.isNew ? (
          <span class={css.badge} data-tag="">
            {t('capsule.new')}
          </span>
        ) : (
          <span />
        )}
        <span class={css.foundGem} aria-hidden="true" />
      </div>
      <div class={css.foundArt}>{view.art}</div>
      <div class={css.itemName}>{view.name}</div>
      <div class={css.itemSub}>{view.kind}</div>
      {!view.isNew && view.dust > 0 ? <span class={css.dust}>{t('capsule.dustPlus', { n: view.dust })}</span> : null}
    </div>
  );
}

export function SummaryPanel(p: {
  model: SummaryModel;
  art: ArtProvider;
  i18n: I18n;
  catalog: CapsuleCatalog;
  actions: SummaryActions;
  title: string;
  /** The run of taps that hurried the show, when the summary came up in one ({@link tapRunOf}). */
  tapRun?: TapRun | null | undefined;
}) {
  const { model, i18n, actions } = p;
  const env = useContext(FoundItemsContext);
  const found = env ? model.found.map((f) => ({ f, view: env.view(f.key) })).filter((x): x is { f: FoundItem; view: FoundItemView } => x.view !== null) : [];
  const t = (k: string, o?: Record<string, string | number>) => i18n.t(k, o);
  const pending = actions.pendingCount ?? 0;
  const stop = (e: Event) => e.stopPropagation();
  // The run of taps that hurried the show (tapRunOf, pressInRun): calm once it has paused, or at the first press of the
  // player's own. A press in the run (on a sleeping tile it lands on the panel's empty look) keeps it going.
  const gate = useRef<{ mountAt: number; run: { windowMs: number; spots: readonly TapSpot[]; lastAt: number } | null } & PressGate>();
  if (!gate.current) {
    const now = performance.now();
    const r = p.tapRun ?? null;
    gate.current = { mountAt: now, run: r ? { windowMs: r.windowMs, spots: r.spots, lastAt: now - r.agoMs } : null, calm: !r, own: true };
  }
  const [calm, setCalm] = useState(gate.current.calm);
  const calmTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wake = (): void => {
    const g = gate.current!;
    clearTimeout(calmTimer.current);
    g.run = null;
    g.calm = true;
    setCalm(true);
  };
  const waitCalm = (ms: number): void => {
    clearTimeout(calmTimer.current);
    calmTimer.current = setTimeout(wake, ms);
  };
  useEffect(() => {
    const r = gate.current!.run;
    if (r) waitCalm(r.windowMs - (performance.now() - r.lastAt));
    return () => clearTimeout(calmTimer.current);
  }, []);
  /**
   * A press (a tap at x, y, or a key with no place): true when it still belongs to the run, which it keeps going. The
   * run ends when its pause has been seen (the timer above fired), not by sums at the press: a page too busy to run the
   * timer (a slow phone building the summary) holds back the next tap as well, and that wait is not a pause the player
   * made (review P1).
   */
  const pressRun = (x: number | null, y: number | null): boolean => {
    const g = gate.current!;
    const r = g.run;
    if (!r) return false;
    const now = performance.now();
    if (pressInRun({ sinceMs: now - g.mountAt, gapMs: now - r.lastAt, movedPx: tapRunDistance(r.spots, x, y) })) {
      r.lastAt = now;
      waitCalm(r.windowMs);
      return true;
    }
    wake();
    return false;
  };
  // On its way down (capture), before a tile hears it: is this press the player's own?
  const onPressDown = (e: PointerEvent): void => {
    const x = typeof e.clientX === 'number' ? e.clientX : null;
    const y = typeof e.clientY === 'number' ? e.clientY : null;
    gate.current!.own = !pressRun(x, y);
  };
  const buttons = summaryButtons({
    pending,
    openNext: !!actions.onOpenNext,
    fromResult: !!actions.doneLabel,
    alt: !!(actions.altLabel && actions.onAlt),
  });
  const choose = (k: SummaryButton): void => {
    if (k === 'openNext') actions.onOpenNext?.();
    else if (k === 'alt') actions.onAlt?.();
    else actions.onDone();
  };
  // The buttons take the tiles' gate (review P1): a press in the run of taps that hurried the show does nothing, so a
  // carry-over tap cannot press Open next (the next show would start and this summary go by unseen) or Done. A press
  // of the player's own (aimed away from where the show's taps landed, or after a pause) acts at once. A tap counts
  // only when its press began on that button and was the player's own; a click from the keyboard is a press of its own.
  const btnPress = useRef<SummaryButton | null>(null);
  const btnProps = (k: SummaryButton) => ({
    onPointerDown: () => {
      btnPress.current = gate.current!.own ? k : null;
    },
    onClick: (e: MouseEvent) => {
      // `detail` is 0 for a click from the keyboard (Enter, Space on the focused button), which has no press to check
      const ok = e.detail ? btnPress.current === k : !pressRun(null, null);
      btnPress.current = null;
      if (ok) choose(k);
    },
  });
  const backKey = summaryBack({ back: actions.back, fromResult: !!actions.doneLabel, secondary: buttons.secondary });
  // Keys (ui-plan U7, H7): Esc is the way back (Done; from a Result, Home: review F3), Enter on the panel presses the
  // primary. Esc, Space and Enter also skip and hurry the show, so on the summary a key acts only once it has been seen
  // (SUMMARY_ARM_MS), never on a held key, and not while it belongs to the run of presses that hurried the show
  // (pressInRun, as for the tiles: review N5).
  const [keysArmed, setKeysArmed] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setKeysArmed(true), SUMMARY_ARM_MS);
    return () => clearTimeout(id);
  }, []);
  const onKeyDown = (e: KeyboardEvent) => {
    const esc = e.key === 'Escape';
    // Enter or Space on a tile or a button is that control's own
    if (!esc && !((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget)) return;
    // the screen's own keys skip and hurry the show; on the summary there is nothing left to skip
    e.stopPropagation();
    e.preventDefault();
    if (e.repeat || pressRun(null, null) || !keysArmed) return;
    if (esc) {
      if (backKey) choose(backKey);
    } else if (e.key === 'Enter') choose(buttons.primary);
  };
  // The keyboard's focus moves into the summary (the stage it came from has nothing left to press), unless the player
  // has put it somewhere else. The panel itself, not the primary: a held Space or Enter from the show must not press it.
  // Before the first paint (a layout effect, not an effect): a key in the frame the summary first shows would otherwise
  // reach the stage, not the panel's gate, and a rhythm of Enter from the show could press the primary (review FIX-2).
  const wrapRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const w = wrapRef.current;
    const a = document.activeElement;
    if (w && (!a || a === document.body || (a as Node).contains(w))) w.focus({ preventScroll: true });
  }, []);
  // Queue item 48: once the panel has risen, the totals fly into the wallet (presentation only).
  const currency = useContext(CurrencyContext);
  const amberRef = useRef<HTMLSpanElement>(null);
  const dustRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const collect = currency?.collect;
    if (!collect || (model.amber <= 0 && model.dust <= 0) || COLLECTED.has(model)) return undefined;
    const id = setTimeout(() => {
      const items: CurrencyCollect[] = [];
      if (model.amber > 0 && amberRef.current) items.push({ kind: 'amber', amount: model.amber, from: amberRef.current });
      if (model.dust > 0 && dustRef.current) items.push({ kind: 'dust', amount: model.dust, from: dustRef.current });
      if (!items.length) return;
      COLLECTED.add(model);
      collect(items);
    }, SUMMARY_COLLECT_MS);
    return () => clearTimeout(id);
  }, [model]);
  return (
    // tabIndex -1: a click on the panel's empty space keeps the focus (and so Esc) inside the summary
    <div
      ref={wrapRef}
      class={css.summaryWrap}
      tabIndex={-1}
      onPointerDownCapture={onPressDown}
      onPointerDown={stop}
      onPointerUp={stop}
      onKeyDown={onKeyDown}
      data-testid="capsule-summary"
      data-calm={calm ? 'true' : 'false'}
    >
      <div class={css.summary} role="dialog" aria-label={p.title}>
        <div class={css.summaryHead}>
          <h2 class={css.summaryTitle}>{p.title}</h2>
          <div class={css.totals}>
            {model.amber > 0 ? (
              <span class={css.total} title={t('capsule.amber')} ref={amberRef} data-testid="capsule-total-amber">
                <CurrencyGem kind="amber" size={26} shine />+{model.amber}
              </span>
            ) : null}
            {model.dust > 0 ? (
              <span class={css.total} title={t('capsule.dust')} ref={dustRef} data-testid="capsule-total-dust">
                <CurrencyGem kind="dust" size={26} shine />+{model.dust}
              </span>
            ) : null}
          </div>
        </div>
        <div class={css.grid}>
          {/* the found items first: the show revealed the cards, these are new on this screen (and an Open all
              grid of 20 cards would hide them below the fold) */}
          {found.map(({ f, view }, i) => (
            <FoundTile key={`f:${f.key}`} found={f} view={view} index={i} i18n={i18n} sound={env?.sound} />
          ))}
          {model.items.map((it, i) => (
            <Item key={it.key} item={it} index={found.length + i} art={p.art} i18n={i18n} catalog={p.catalog} actions={actions} calm={calm} gate={gate as { current: PressGate }} />
          ))}
        </div>
        <div class={css.actions}>
          {(() => {
            const b = buttons;
            const one = (k: SummaryButton, primary: boolean) => {
              // The one primary is the gold button; the other way on is a quiet text button (item 61).
              const cls = primary ? css.btn : css.btnText;
              // no autofocus: the keyboard's focus goes to the panel (above), so a key held from the show cannot press it
              const extra = primary ? { 'data-primary': '' } : {};
              switch (k) {
                case 'openNext':
                  return (
                    <button key={k} class={cls} type="button" {...btnProps(k)} data-testid="capsule-open-next" {...extra}>
                      {t('capsule.summary.openNext', { n: pending })}
                    </button>
                  );
                case 'alt':
                  return (
                    <button key={k} class={cls} type="button" {...btnProps(k)} data-testid="capsule-alt" {...extra}>
                      {actions.altLabel}
                    </button>
                  );
                case 'done':
                  return (
                    <button key={k} class={cls} type="button" {...btnProps(k)} data-testid="capsule-done" {...extra}>
                      {primary && actions.doneLabel ? actions.doneLabel : t('capsule.summary.done')}
                    </button>
                  );
              }
            };
            return (
              <>
                {b.secondary ? one(b.secondary, false) : null}
                {one(b.primary, true)}
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
