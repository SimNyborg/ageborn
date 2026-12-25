# Request to WP6 (audio): the decoded audio's memory, for the memory hook and iPhones

From: MEM (the WebKit memory investigation), 2026-12-24. Details: `docs/decisions.md`, "MEM: CI's WebKit long-war
crashes are not a regression".

Once a player's tap unlocks audio, the audio service keeps its decoded sheets and music files as AudioBuffers: 32-bit
float PCM, about 384 KB a second of stereo at 48 kHz. A heap snapshot at the end of memory.spec's review 2 war (Home,
Customize, then a Standard War into Industrial; Chromium, production build of e3b7a78) found 115 MB of them after a
forced collection: eleven buffers of 2-29 MB, all in `services.audio.files.decoded`. The memory spec's other wars
never unlock audio (no click reaches their pages), so its 600 MB budget and `__agebornDev.memory()` count none of it.
On an iPhone those buffers count against the Safari tab like the decoded images do.

Asks:
1. A read-only stats method (decoded bytes and buffer count, by sheet or file), so the app's dev memory hook can report
   audio next to the images and memory.spec's notes show it.
2. A look at whether the working set can be smaller without an audible loss: for example releasing an age's sheets
   once both sides have left that age, or decoding the effect sheets in mono or at a lower rate where they already
   are mono or band-limited. The owner decides any change that can be heard.

Status (memfix2, 2026-12-25): ask 1 is done. `WebAudioService.decodedStats()` reports the decoded buffers and bytes
(effect sheets, music and other files, the ZzFX fallback; by sheet and file), the dev memory hook carries it as `audio`
(outside `total`), and memory.spec's notes print it. Ask 2 stays open: anything that holds less can be heard, so it is
WP6's and the owner's call. The diagnoser saw 159 MB alive at tick 2,090 of the Customize war (17 buffers, 175 MB
decoded in all).
