/**
 * The announcer's release switch (P7, the owner's voice B; docs/requests/p7-announcer-hooks.md). The announcer says
 * "three, two, one, fight" on the countdown, "victory" or "defeat" on the result's stinger and "legendary" on a
 * Legendary card's first walkout. {@link ANNOUNCER_LIVE} is on since 2027-01-01: the owner could not hear a voice in
 * the game and asked for it. Should it have to go off again, `?dev=1&announcer=1` still turns it on for one page.
 *
 * Players have one switch for both voices, the narrator's and this one (Settings › Voices, `settings.narrator`):
 * `app/boot.ts` passes it on (`WebAudioService.setAnnouncer`), at boot and whenever it changes.
 *
 * Off by either switch, no line is fetched or decoded and none is said. The countdown (`app/controller.ts`)
 * asks the service's `announcerOn` before it calls `announce`; the result's stinger (`render/battleView.ts`) and the
 * capsule's Legendary walkout (`capsule/plan.ts`) send the line as the cue `announce_<line>` through `play`, and the
 * service applies the same gate (the battle view's audio is wrapped for a live match's silent catch-up, and the show
 * plays its cues with `play`, so neither reaches the duck-typed methods).
 *
 * The lines are English. Until a Danish set is rendered (v1.1) a line speaks only while the game's language is the
 * line's own (`announcerSpeaks`): a Danish game stays silent rather than shout in English, and a game whose language
 * nobody has named says nothing (the guard fails closed).
 *
 * One voice names a moment: the announcer stands down from a line while the narrator has a moment due on the same
 * beat (the first win, the first Legendary) and through a tutorial battle (the service's `holdAnnouncer`). A battle
 * warms only its own lines ({@link BATTLE_LINES}), while its VS is up; "legendary" is the capsule show's.
 */
import type { AnnouncerFile } from './eleven.gen';

/** The page's query (empty outside a browser). */
function pageSearch(): string {
  const s = (globalThis as { location?: { search?: unknown } }).location?.search;
  return typeof s === 'string' ? s : '';
}

/** The release switch: on for every player (the owner, 2027-01-01). */
export const ANNOUNCER_LIVE = true;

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

/**
 * How much louder than its file a line is said (dB). "Legendary!" is the one line with a full fanfare under it
 * (`rarity_legendary`), which was 2 dB louder than the line in the speech band (300 Hz to 3 kHz), on a phone's speaker
 * too. "Defeat." is a quiet, let-down line by design and was only level with the falling base on headphones, so it is
 * lifted a little. The countdown has only the music under it, and "Victory!" leads the falling base as it is.
 */
export const ANNOUNCER_LINE_GAIN_DB: Readonly<Record<string, number>> = { legendary: 6, defeat: 3 };

/** The lines a battle may say: the countdown and the result ("legendary" belongs to the capsule show). */
export const BATTLE_LINES: readonly string[] = ['three', 'two', 'one', 'fight', 'victory', 'defeat'];

/**
 * The sound id prefix that says a line through `AudioService.play` (`announce_victory`, `announce_legendary`): the
 * battle view's stinger and the capsule show's plan send their lines as cues.
 */
export const ANNOUNCE_SOUND_PREFIX = 'announce_';
