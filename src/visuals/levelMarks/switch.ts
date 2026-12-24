/**
 * The level marks' release switch (P3 phase 1). The design does not put the marks on by default: they ship behind
 * {@link LEVEL_MARKS_LIVE} until REVIEW and the owner have seen them, and `?dev=1&marks=1` turns them on for one page
 * (the dev server, serveTree pages and production builds alike), as `worldHd.ts` does for the world HD tier.
 *
 * Off, nothing changes: no marks bundle or kit loads, the unit views add no display objects, and the over-head stack
 * (health bar, stun stars) stays where it was.
 */
import { pageSearch } from '../worldHd';

/** The release switch: false until REVIEW and the owner pass the marks (then the views show them for every level). */
export const LEVEL_MARKS_LIVE = false;

/** The dev override in a page's query: `?dev=1&marks=1` turns the level marks on for that page (review, measurements). */
export function levelMarksOverride(search: string): boolean {
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get('marks') === '1';
}

/** Whether the level marks may show on this page: released (`live`), or the dev override. */
export function levelMarksEnabled(search: string = pageSearch(), live: boolean = LEVEL_MARKS_LIVE): boolean {
  return live || levelMarksOverride(search);
}
