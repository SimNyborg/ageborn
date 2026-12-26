/**
 * The eight ages (DESIGN A17.8 P, base HP and thresholds; A2.2, A2.4, A2.5 mechanics, A14.1 visual ids,
 * A14.3 music cues). The numbers come from `raw/economy.ts` (`ageScale`); this module adds the
 * palette, visual and music ids. Ages are data: a sixth age needs only content, visuals and audio
 * entries (A2.5).
 */
import type { AgeDef } from '@/contracts/content';
import type { AgeId, PendingAgeId } from '@/contracts/ids';
import type { RawAgeScale } from './raw';

/**
 * Presentation themes (A18.8.2): Bronze is shown as "Bronze Age: Hellas", Gunpowder as "Age of
 * Muskets", Industrial with Great War flavour. Strings only; each has a flavour line.
 */
export const THEMED_AGES: readonly AgeId[] = ['bronze', 'gunpowder', 'industrial'];

/** The flavour line of a themed age (A18.8.2). */
export function ageFlavourKey(id: AgeId): string {
  return `age.${id}.flavour`;
}

/** Stone to Cosmic (A17.8). */
export const AGE_ORDER: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/**
 * The Samurai Age's id (`item15-samurai-age.md` 4.9), typed as an `AgeId` for the content tables: the one cast of its
 * overlay (`raw/shogun`). `AgeId` gains `shogun` only in the switch-on commit; until then no live table holds it.
 */
export const SHOGUN: AgeId = ('shogun' satisfies PendingAgeId) as unknown as AgeId;

/**
 * Every age a content build may hold, in order: {@link AGE_ORDER} with the pending Samurai Age between the Medieval and
 * Gunpowder ages (`item15-samurai-age.md` 1.1). The live content holds none of the pending ages.
 */
export const CONTENT_AGE_ORDER: readonly AgeId[] = ['stone', 'bronze', 'medieval', SHOGUN, 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/** The ages a raw scale table defines, in {@link CONTENT_AGE_ORDER} (older raw copies may lack the A17 ages). */
export function agesIn(scale: Partial<Record<AgeId, RawAgeScale>>): AgeId[] {
  return CONTENT_AGE_ORDER.filter((id) => scale[id] !== undefined);
}

/** Adds the per-age palette, base, backdrop and music ids to the raw numbers (A14.1, A14.3). */
export function buildAges(scale: Partial<Record<AgeId, RawAgeScale>>): Record<AgeId, AgeDef> {
  const out = {} as Record<AgeId, AgeDef>;
  for (const id of agesIn(scale)) {
    const s = scale[id] as RawAgeScale;
    out[id] = {
      id: s.id,
      index: s.index,
      pBp: s.pBp,
      baseHp: s.baseHp,
      xpToNext: s.xpToNext,
      paletteId: `palette.${id}`,
      baseVisualId: `base.${id}`,
      backdropVisualId: `backdrop.${id}`,
      musicCue: `music.${id}`,
    };
  }
  return out;
}
