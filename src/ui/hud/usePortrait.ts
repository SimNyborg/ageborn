/**
 * Card portraits for the HUD. The art provider renders them (`ArtProvider.portrait`, DESIGN B5
 * Portraits); the app injects a function, and the HUD caches the data URLs per (card, foil, size, skin).
 * The tray's cards and power rings ask for the size their box shows on this screen (`usePortraitPx`,
 * `components/portraitPx.ts`).
 */
import type { CardId, Foil, SkinId } from '@/contracts';
import { useEffect, useState } from 'preact/hooks';

/**
 * `plate: false` leaves the background transparent (the fort button and the drag ghost). `skin` (queue item 46, the
 * training card): the equipped skin's rendered still when it has one; the card's own portrait otherwise.
 */
export type PortraitFn = (card: CardId, foil: Foil, size: number, plate?: boolean, skin?: SkinId) => Promise<string>;

const cache = new Map<string, string>();
/** The last portrait loaded for each picture (card, foil, plate, skin) at any size: shown while another size loads. */
const latest = new Map<string, string>();

/**
 * `size` 0 asks for nothing yet (the box is not measured); until the asked size has loaded, the same picture at
 * another size shows if one has loaded before, so a card never flashes its glyph when it remounts or grows.
 */
export function usePortrait(fn: PortraitFn | undefined, card: CardId | null, foil: Foil, size: number, plate = true, skin: SkinId | null = null): string | null {
  const picture = card ? `${card}|${foil}|${plate ? 1 : 0}${skin ? `|${skin}` : ''}` : '';
  const key = picture && size > 0 ? `${picture}|${size}` : '';
  const [url, setUrl] = useState<string | null>(() => (key ? cache.get(key) : undefined) ?? (picture ? latest.get(picture) : undefined) ?? null);
  useEffect(() => {
    if (!fn || !card) {
      setUrl(null);
      return;
    }
    const hit = key ? cache.get(key) : undefined;
    if (hit) {
      setUrl(hit);
      return;
    }
    setUrl(latest.get(picture) ?? null);
    if (!key) return;
    let live = true;
    (skin ? fn(card, foil, size, plate, skin) : plate ? fn(card, foil, size) : fn(card, foil, size, false)).then(
      (u) => {
        cache.set(key, u);
        if (u) latest.set(picture, u);
        if (live) setUrl(u);
      },
      () => {
        if (live) setUrl(null);
      },
    );
    return () => {
      live = false;
    };
  }, [fn, picture, key]);
  return url;
}
