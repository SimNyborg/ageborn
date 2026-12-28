# Request: pass the game's language to the audio service (AUDIO-ANNOUNCER, 2026-12-28)

From: cloud builder AUDIO-ANNOUNCER (branch `audio-announcer`), after review r1 FIX 1
(`docs/reviews/audio-announcer-r1.md` on `rev-audio-announcer`). To: the owner of `src/app/services.ts` (WP11).

## The change (one line)

In `src/app/services.ts`, the real audio loader:

```ts
real: async () => (await import('@/audio')).createWebAudioService({ locale: () => appI18n.locale }).service,
```

(`appI18n` is already imported there.)

## Why

The announcer's lines are English, and until a Danish set is rendered (v1.1) a line may speak only while the game is in
English (the English-only guard, `src/audio/announcer.ts` `announcerSpeaks`). The audio package may not import i18n
(DESIGN B2), so the service learns the game's language from its `locale` option, which it reads first, at every line.

Without the option the guard now fails closed: the service uses the language the last battle warmed the lines for
(`warmAnnouncer(i18n.locale)`, `src/app/controller.ts`), and with none it says nothing. That already keeps a Danish game
silent on the countdown and the result, but one case remains: a player who finishes an English battle, switches to
Danish and opens a capsule with a new Legendary would still hear "Legendary!", because the capsule show names no
language. With this line the app's language wins at once, by every route (unit test: `src/audio/test/service.test.ts`,
"follows the app's language over an English warm-up").

Nothing changes while `ANNOUNCER_LIVE` is false (the announcer fetches and says nothing), and nothing changes for the
fake audio service (it has no announcer). Please land it before the switch is turned on.
