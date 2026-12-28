/**
 * The announcer's release switch (P7, the owner's voice B; docs/requests/p7-announcer-hooks.md). The announcer says
 * "three, two, one, fight" on the countdown, "victory" or "defeat" on the result's stinger and "legendary" on a
 * Legendary card's first walkout. It ships behind {@link ANNOUNCER_LIVE} until REVIEW and the owner have heard it at
 * its beats; `?dev=1&announcer=1` turns it on for one page (the dev server, serveTree pages and production builds
 * alike), as `visuals/levelMarks/switch.ts` does for the level marks.
 *
 * Off, nothing changes for a player: no line is fetched or decoded, and every hook asks `announcerOn` first, so none
 * calls `announce`.
 *
 * The lines are English. Until a Danish set is rendered (v1.1) a line speaks only while the game's language is the
 * line's own (`announcerSpeaks`): a Danish game stays silent rather than shout in English.
 */
import type { AnnouncerFile } from './eleven.gen';

/** The page's query (empty outside a browser). */
function pageSearch(): string {
  const s = (globalThis as { location?: { search?: unknown } }).location?.search;
  return typeof s === 'string' ? s : '';
}

/** The release switch: false until REVIEW and the owner pass the lines at their beats. */
export const ANNOUNCER_LIVE = false;

/** The dev override in a page's query: `?dev=1&announcer=1` turns the announcer on for that page. */
export function announcerOverride(search: string): boolean {
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get('announcer') === '1';
}

/** Whether the announcer may speak on this page: released (`live`), or the dev override. */
export function announcerEnabled(search: string = pageSearch(), live: boolean = ANNOUNCER_LIVE): boolean {
  return live || announcerOverride(search);
}

/**
 * The English-only guard: a shipped line speaks only in its own language. An unknown language (nobody has said which
 * yet) says nothing.
 */
export function announcerSpeaks(files: Readonly<Record<string, AnnouncerFile>>, line: string, locale: string | undefined): boolean {
  const f = Object.hasOwn(files, line) ? files[line] : undefined;
  return f !== undefined && locale !== undefined && f.lang === locale;
}

/** The page's own language (`<html lang>`, "en" in index.html), the guard's fallback until the app names the game's. */
export function documentLocale(): string | undefined {
  const lang = (globalThis as { document?: { documentElement?: { lang?: unknown } } }).document?.documentElement?.lang;
  return typeof lang === 'string' && lang !== '' ? lang.slice(0, 2).toLowerCase() : undefined;
}

/**
 * The sound id prefix that says a line through `AudioService.play` (`announce_legendary`): the capsule show's plan
 * carries its beat as a cue, and the show plays its cues with `play` (`capsule/runner.ts`).
 */
export const ANNOUNCE_SOUND_PREFIX = 'announce_';
