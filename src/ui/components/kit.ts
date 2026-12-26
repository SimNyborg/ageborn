/**
 * The UI kit context: what every component needs from the outside world, and nothing more.
 *
 * - `t`: translation (all text goes through i18n; CLAUDE.md, DESIGN C2/WP9).
 * - `portrait`: card portraits from the injected `ArtProvider.portrait` (DESIGN B5 Portraits). The
 *   UI layer never imports visuals (B2); without a provider, components draw a stylised fallback.
 * - `reduceMotion`: the player's setting (A9 Settings); CSS also honours `prefers-reduced-motion`.
 * - `locale`: for number formatting.
 * - `sound`: optional UI sound hook (`ui_click`, `ui_deny`, `ui_tab`, `ui_toggle`, `ui_sheet`...;
 *   ui-plan 5.4). The app passes the audio service's `play`; without it the UI is silent.
 */
import type { ArtProvider, CardId, Foil, Side, SkinId } from '@/contracts';
import { i18n } from '@/i18n';
import { createContext } from 'preact';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { LIST_PORTRAITS_LAZY, PORTRAIT_PREVIEW_PX } from './portraitPx';

export type Translate = (key: string, params?: Record<string, string | number>) => string;

/**
 * `ArtProvider.portrait` plus the optional `plate` flag WP4's provider already supports
 * (docs/requests/wp4-portrait-plate-contract.md): `plate: false` gives a transparent background, used
 * for silhouettes. Any contract `ArtProvider.portrait` is assignable, so the app passes
 * `art.portrait.bind(art)`.
 */
export type PortraitRequest = Parameters<ArtProvider['portrait']>[0] & { plate?: boolean; preview?: boolean };
export type PortraitFn = (o: PortraitRequest) => Promise<string>;
/**
 * Lets the art provider go of a portrait the UI no longer shows at that size (the provider's `dropPortrait`,
 * duck-typed: SIG-ART's byte-bounded cache, `src/visuals/portraitCache.ts`).
 */
export type DropPortraitFn = (o: PortraitRequest) => void;

/** The art provider's `dropPortrait` as a {@link DropPortraitFn}, when it has one (duck-typed: it is not in the contract). */
export function providerDropPortrait(art: object): { dropPortrait: DropPortraitFn } | Record<string, never> {
  const drop = (art as { dropPortrait?: unknown }).dropPortrait;
  if (typeof drop !== 'function') return {};
  return { dropPortrait: (o) => void (drop as (o: PortraitRequest) => unknown).call(art, o) };
}

export interface UiKit {
  t: Translate;
  locale: string;
  portrait: PortraitFn | null;
  /** Optional: a long list's far tiles let go of their full sizes through it (`usePortrait`'s `release`). */
  dropPortrait?: DropPortraitFn;
  reduceMotion: boolean;
  /** `pitchBp` (10000 = as recorded) raises a caller-pitched sound, e.g. each star a step higher (MR-41). */
  sound?: (id: string, o?: { pitchBp?: number }) => void;
}

export const defaultKit: UiKit = {
  t: (key, params) => i18n.t(key, params),
  locale: 'en',
  portrait: null,
  reduceMotion: false,
};

export const UiKitContext = createContext<UiKit>(defaultKit);

export function useKit(): UiKit {
  return useContext(UiKitContext);
}

/** Shorthand for components that only translate. */
export function useT(): Translate {
  return useContext(UiKitContext).t;
}

/** No ScreenHost above (a component test): overlays render in place, at once. */
const NO_PORTAL: { current: HTMLElement | null } = { current: null };

/**
 * Where modals render: the UI root (set by the ScreenHost). Rendering them there keeps them above
 * every panel, whatever transforms or filters the panels use. Null renders modals in place.
 */
export const PortalContext = createContext<{ current: HTMLElement | null }>(NO_PORTAL);

/**
 * Where an overlay mounts (a Modal, a Sheet, the founder welcome), decided once so that it mounts once. An overlay
 * in the app's first render (Home's fold notice at boot) runs before the ScreenHost's root has committed: it renders
 * nothing for that one pass and mounts straight into the root right after, before the frame is painted. Rendering it
 * in place first and moving it to the root on the next render mounted its contents twice, so the focus it had set
 * went to a removed button and fell to <body> (release review D7).
 *
 * Returns `undefined` while waiting, `null` to render in place (no ScreenHost), or the element to portal into.
 */
export function usePortalHost(): HTMLElement | null | undefined {
  const portal = useContext(PortalContext);
  const [ready, setReady] = useState(portal === NO_PORTAL || portal.current !== null);
  useLayoutEffect(() => {
    if (!ready) setReady(true);
  }, []);
  return ready ? portal.current : undefined;
}

/**
 * Data URLs by key within a byte bound, the least recently used going first. A data URL is ASCII, which the engines
 * store one byte a character, so its length is its size.
 */
export class UrlCache {
  private readonly urls = new Map<string, string>();
  private held = 0;

  constructor(readonly bound: number) {}

  /** Bytes held now. */
  get bytes(): number {
    return this.held;
  }

  get size(): number {
    return this.urls.size;
  }

  /** The URL under `key`, now the most recently used. */
  get(key: string): string | undefined {
    const url = this.urls.get(key);
    if (url !== undefined) {
      this.urls.delete(key);
      this.urls.set(key, url);
    }
    return url;
  }

  /** The URL under `key`, leaving the order as it is. */
  peek(key: string): string | undefined {
    return this.urls.get(key);
  }

  set(key: string, url: string): void {
    this.delete(key);
    this.urls.set(key, url);
    this.held += url.length;
    for (const [k, u] of this.urls) {
      if (this.held <= this.bound) break;
      this.urls.delete(k);
      this.held -= u.length;
    }
  }

  delete(key: string): void {
    const url = this.urls.get(key);
    if (url === undefined) return;
    this.urls.delete(key);
    this.held -= url.length;
  }

  clear(): void {
    this.urls.clear();
    this.held = 0;
  }
}

/**
 * The portraits the UI keeps so a remounted or resized card shows its picture at once, within byte bounds (REVIEW's
 * R3: a scroll through the Collection kept every full size it drew): full sizes within 8 MB and previews (a long
 * list's 48 px, every card's within 2 MB) within 4 MB, apart, so a run of full sizes never pushes the previews out. The
 * provider keeps its own bounded cache; a size this one let go of is asked of it again.
 */
export const UI_PORTRAIT_BYTES = 8_000_000;
export const UI_PREVIEW_BYTES = 4_000_000;
/** The bounds above hold with the lazy list (`LIST_PORTRAITS_LAZY`); without it the UI keeps every portrait, as in R2. */
const bound = (bytes: number): number => (LIST_PORTRAITS_LAZY ? bytes : Number.POSITIVE_INFINITY);
const portraitCache = new UrlCache(bound(UI_PORTRAIT_BYTES));
const previewCache = new UrlCache(bound(UI_PREVIEW_BYTES));
/**
 * The last portrait loaded for each picture (card, skin, foil, plate, side) at any size: shown while another loads.
 * Within 4 MB, so it never keeps alive what the caches above let go of.
 */
const latestPortrait = new UrlCache(bound(4_000_000));

function cacheFor(size: number): UrlCache {
  return size <= PORTRAIT_PREVIEW_PX ? previewCache : portraitCache;
}

/** What the UI's portrait caches hold (bytes and entries; the tests and the dev memory proof). */
export function portraitCacheStats(): { full: { bytes: number; entries: number }; preview: { bytes: number; entries: number }; latest: { bytes: number; entries: number } } {
  const s = (c: UrlCache): { bytes: number; entries: number } => ({ bytes: c.bytes, entries: c.size });
  return { full: s(portraitCache), preview: s(previewCache), latest: s(latestPortrait) };
}

/** Clears cached portrait URLs (tests, or after the art provider changes). */
export function clearPortraitCache(): void {
  portraitCache.clear();
  previewCache.clear();
  latestPortrait.clear();
}

/** A portrait a card shows: what the UI lets go of when a smaller size replaces it (`usePortrait`'s `release`). */
interface Shown {
  picture: string;
  key: string;
  size: number;
  req: PortraitRequest;
  url: string;
}

/** The same picture at another size, to show while the asked one loads: the latest shown, else its preview. */
function meanwhile(picture: string): string | undefined {
  return latestPortrait.get(picture) ?? previewCache.peek(`${picture}|${PORTRAIT_PREVIEW_PX}`);
}

function letGo(s: Shown, drop: DropPortraitFn | undefined): void {
  const c = cacheFor(s.size);
  if (c.peek(s.key) === s.url) c.delete(s.key);
  if (latestPortrait.peek(s.picture) === s.url) latestPortrait.delete(s.picture);
  drop?.(s.req);
}

/**
 * Resolves a card portrait data URL through the injected provider, cached per
 * (card, skin, foil, size, plate, side). `side: 1` paints the team areas in the opponent's colour.
 * `size` 0 asks for nothing yet (the box is not measured: `usePortraitPx`); until the asked size has loaded, the same
 * picture at another size shows if one has loaded before, so a remounted or resized card never flashes its fallback.
 * Returns null while nothing has loaded, on failure (an empty URL), or without a provider. `release` (a long list's
 * tile): when a smaller size replaces a larger one, the larger is let go of, from these caches and the provider's
 * (`dropPortrait`), so a scroll through the list does not keep every full size it drew.
 */
export function usePortrait(
  card: CardId | null,
  o: { skin?: SkinId | null; foil?: Foil; size: number; plate?: boolean; side?: Side; release?: boolean },
): string | null {
  const { portrait, dropPortrait } = useKit();
  const shown = useRef<Shown | null>(null);
  const drop = useRef(dropPortrait);
  drop.current = dropPortrait;
  const skin = o.skin ?? undefined;
  const foil = o.foil ?? 'none';
  const plate = o.plate ?? true;
  const side = o.side ?? 0;
  const picture = card ? `${card}|${skin ?? ''}|${foil}|${plate ? 1 : 0}|${side}` : '';
  const key = picture && o.size > 0 ? `${picture}|${o.size}` : '';
  const [url, setUrl] = useState<string | null>(() => (key ? cacheFor(o.size).get(key) : undefined) ?? (picture ? meanwhile(picture) : undefined) ?? null);
  useEffect(() => {
    if (!portrait || !card) {
      setUrl(null);
      return;
    }
    const size = o.size;
    // a smaller size replacing a larger one (a far list tile back on its preview) lets go of the larger
    const prev = shown.current;
    if (o.release === true && prev && prev.picture === picture && size > 0 && size < prev.size) {
      shown.current = null;
      letGo(prev, drop.current);
    }
    const req: PortraitRequest = { card, foil, size };
    if (skin) req.skin = skin;
    if (!plate) req.plate = false;
    if (side) req.side = side;
    // a long list's 48 px preview comes from the provider's preview sheets (two decodes for the whole list)
    if (size === PORTRAIT_PREVIEW_PX) req.preview = true;
    const show = (u: string): void => {
      setUrl(u);
      latestPortrait.set(picture, u);
      shown.current = { picture, key, size, req, url: u };
    };
    const hit = key ? cacheFor(size).get(key) : undefined;
    if (hit) {
      show(hit);
      return;
    }
    // meanwhile the same picture at another size (never a bare tile while a size loads): the latest shown, else its
    // preview, else what this card shows now
    setUrl(meanwhile(picture) ?? (shown.current?.picture === picture ? shown.current.url : null));
    if (!key) return;
    let live = true;
    portrait(req).then(
      (u) => {
        if (u) cacheFor(size).set(key, u);
        if (!live) return;
        if (u) show(u);
        else setUrl(null);
      },
      () => {
        if (live) setUrl(null);
      },
    );
    return () => {
      live = false;
    };
  }, [portrait, picture, key]);
  return url;
}

/** MR-41: each stamped star sounds a step higher (star 1 as recorded, then +2 and +4 semitones). */
export function starPitchBp(star: number): number {
  const semis = [0, 0, 2, 4, 7][Math.max(0, Math.min(4, star))] ?? 0;
  return Math.round(10000 * 2 ** (semis / 12));
}

/** A sprite strip (one clip, square cells side by side) and its frame count. */
export interface SpriteStripArt {
  url: string;
  frames: number;
}

const stripFrames = new Map<string, number>();

/**
 * One unit clip as a CSS sprite strip (UI art audit #6), through the injected portrait provider with
 * the card id `strip:<clip>:<card>` (the provider composites the Blender sheet's frames, team layer
 * tinted). Null while loading, without a provider, or for a unit without a sheet (draw a fallback).
 */
export function useSpriteStrip(card: CardId | null, clip: 'idle' | 'walk', size: number): SpriteStripArt | null {
  const url = usePortrait(card ? (`strip:${clip}:${card}` as CardId) : null, { size, plate: false });
  const [frames, setFrames] = useState<number | null>(() => (url ? (stripFrames.get(url) ?? null) : null));
  useEffect(() => {
    if (!url) {
      setFrames(null);
      return;
    }
    const known = stripFrames.get(url);
    if (known) {
      setFrames(known);
      return;
    }
    if (typeof Image === 'undefined') return;
    let live = true;
    const im = new Image();
    im.onload = () => {
      const n = Math.max(1, Math.round(im.naturalWidth / Math.max(1, im.naturalHeight)));
      stripFrames.set(url, n);
      if (live) setFrames(n);
    };
    im.src = url;
    return () => {
      live = false;
    };
  }, [url]);
  return url && frames ? { url, frames } : null;
}
