/**
 * Customize in four groups (item 61, finding 10; owner rule 2026-12-27: fewer buttons). The eight collections sit
 * under General, Troops, Battlefield and Emotes; a group of several collections shows them as a segment row at the
 * top of its list column, so the preview beside it keeps its full height on a phone.
 *
 * The `CustomizeTab` ids (router) are unchanged: every deep link lands on its segment inside its group.
 */
import type { ComponentChildren } from 'preact';
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { CustomizeTab } from '../../router';

export type CustomizeGroup = 'general' | 'troops' | 'battlefield' | 'emotes';

/** The group each tab id opens in ('look', the old "Banner & title" id, opens General). */
export const GROUP_OF: Readonly<Record<CustomizeTab, CustomizeGroup>> = {
  general: 'general',
  look: 'general',
  troops: 'troops',
  bases: 'battlefield',
  backdrops: 'battlefield',
  flags: 'battlefield',
  decorations: 'battlefield',
  emotes: 'emotes',
  quotes: 'emotes',
};

/** The segments of a group that holds more than one collection, in order (the first is the default). */
export const GROUP_SEGMENTS: Readonly<Partial<Record<CustomizeGroup, readonly CustomizeTab[]>>> = {
  battlefield: ['bases', 'backdrops', 'flags', 'decorations'],
  emotes: ['emotes', 'quotes'],
};

/** The tab ids a group shows: its segments, or the group's own id. */
export const leavesOf = (g: CustomizeGroup): readonly CustomizeTab[] => GROUP_SEGMENTS[g] ?? [g as CustomizeTab];

/** The open group's segment row, placed by the panel at the top of its list column (null outside such a group). */
export const SegmentContext = createContext<ComponentChildren>(null);

export function useSegmentRow(): ComponentChildren {
  return useContext(SegmentContext);
}
