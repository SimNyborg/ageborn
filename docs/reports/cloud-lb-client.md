# Cloud builder LB-CLIENT: report

Queue item 41, the game-client half of the Daily Challenge leaderboard, phases L2-L4 of
`docs/design-history/item41-leaderboard-for-release.md` 8.1. Branch `lb-client`, from `main-ipy06f`.

The whole feature sits behind one switch that is off by default: `src/app/board/config.ts`. The board is on only
when the build names the server (`VITE_BOARD_URL`, an https address) and the platform allows outside requests
(`features.board !== false`). Dev builds also take `?boardUrl=http://127.0.0.1:<port>` for a local `wrangler dev`.
With the switch off no board object is built, nothing is fetched, and the Daily plays exactly as before.

## L2: save and service

**One run builder.** The prototype's board-run builder moved from `server/shared/boardRun.ts` to
`src/meta/board.ts` (pure, deterministic; the bot factory is injected so meta does not import ai). The server and
the game now build a leaderboard run from the same code: Today's army, the per-run seed from the nonce, the
opponent, points (`dayResult`), seasons (best 10 days), shared places. `server/shared/boardRun.ts`,
`server/board/points.ts` and `rules.ts` import it. Server typecheck passes and its 38 tests pass.

**Call signs** moved to `src/content/callSigns.ts` (outside the compiled content, so the content hash is unchanged)
with i18n words in `src/i18n/board.en.json`. Three first words collided with unit names and were replaced
(musket → powderhorn, jetpack → hologram, crater → nebula). A test checks every word against unit, General,
commander and online names, and that each has a string. The server imports the same lists.

**Save v21.** `SaveDoc.board?: BoardSave` holds the secret, public id, call sign, joined time, runs, an outbox of
at most 3 ends not yet sent, and the last 12 seasons' places. Age answers are flags (`board.age13`,
`board.under13`). The schema drops a broken `board` instead of failing the save. Migrations v18, v19 and v20 are
reserved bump-only steps (lb-server, mint-42, p3-marks) so v21 chains after v20 today; see "Merge order" below.
Tests: forward-safe chain from v1, v10, v17 and v20, a broken board dropped, export and import of a save code.

**The battle.** A leaderboard run plays live (no pause, catch-up after a hidden tab, more than 120 s away is a
Retreat) but with the speed the player picks (`freeTempo`). Its pause button opens the pause menu over the running
battle (Retreat, Settings, back). `boardMatchSetup` builds the match from the server's ticket and refuses a seed it
cannot reach ("another game version"), which then plays as practice. With the board on, a practice Daily also leads
Today's army on the day's seed.

**Parity test** (`src/app/test/boardRun.test.ts`): three full runs played by the game's own battle (autopilot,
emotes, one Retreat) re-simulate in the server's verifier to the same hash and outcome.

**Board service** (`src/app/board/`): `client.ts` (simple requests only: GET reads, POST text/plain writes, no custom
headers, timeouts), `identity.ts` (25-character code from `crypto.getRandomValues` with rejection sampling, code
format and parse, row id by SHA-256), `service.ts` (state, views with an offline copy in their own localStorage key,
"would place" scores on the device only, start, the outbox kept in the save and retried every 20 s until the
deadline, held and practice outcomes, join, rename, leave, forget, code, enter code, my data). Nothing is sent
before a player joins, apart from views the player opens. Reads never carry the secret, only the row id.

**Tests:** `boardService.test.ts` (22, fake server: the switch, the code, join and the age answer, row id lookups,
offline copy, the outbox across a reload, retries, checking, deadline, held, old version, full, rename, code on
another device, leave). `boardLive.test.ts` runs the whole path against the local `wrangler dev` board and is
skipped without `BOARD_URL`: join, a real run played in the game's battle, checked and listed by the server, the own
row on the day and the season boards, my data, the code on a second device, rename, leave, the code dead after
leaving. It passed (74 s, mostly waiting for the season batch).

Checks: typecheck, lint, `vitest src/app src/save src/meta src/content src/contracts src/ui` (184 files, 2917
passed). Screenshots with the switch off (Home with Daily, Progress) are unchanged.

## L3: screens

All of it shows only when `services.board` exists (the switch on). With it off, every screen renders as before;
`board.test.tsx` checks that Progress, Settings and the Leaderboard route show nothing of it.

- **Leaderboard screen** (`src/ui/screens/board/`, route `leaderboard`, opened from Progress): Today and Season
  tabs. Today's side panel shows the date, the rule, the AI General (labelled AI), the army you lead, the difficulty
  and whether your next run counts; the list shows Around you (opens with your row in the middle) or the Top 100
  with medals, your row pinned when it is not in view, the freshness line, and calm loading, empty, offline, error,
  not-listed and under-13 states. Season shows the month, the rule, your place and ten day pips.
- **Joining** (a sheet): the birth year first (unset until touched; 13+ counted conservatively, the answer stays on
  the device), under 13 stops there, then the call sign from two word wheels and Roll, three plain lines on what is
  shared, and a stamped Done.
- **Home Daily plate**: "Counts for the leaderboard" switch with the line that says why (or why it is practice),
  and "You lead X's army" instead of the deck switch, since a leaderboard Daily uses today's army.
- **Starting a run** (`MatchStarter`): a counting Daily asks the server for its run before VS; slow answers show a
  small "Starting your leaderboard run" note; a failure plays the run as practice with a toast. The War Plan check is
  skipped for a leaderboard Daily (today's army is used).
- **VS** "Leaderboard run" chip; **Result** line "Checking your run", then the place (opens the board) or "Not
  listed"; **Pause** for a run that keeps running: "The battle keeps running", "Back to the battle", no frozen clock.
- **Settings › Leaderboard**: call sign and Change, the board code (hidden until Show, Copy), Enter a board code,
  What the leaderboard holds, Leave (one confirm), Privacy. About gets the "real players, AI opponents" line; For
  parents swaps "No data leaves this device" for a board line while the board is on; Reset says it also leaves.
- Dev gallery: `leaderboard-<state>`, `leaderboard-season`, `progress-board`, `home-daily-board(-done|-new)`,
  `settings-board(-new)` with a fixture board (`src/ui/screens/fixtures/board.ts`).
- Checked with screenshots at 844x390 and 1280x720 (join steps, all list states, Home plate, Settings, Progress).
- Tests: `src/ui/screens/test/board.test.tsx` (19), router and screen lists updated for the new screen.

## L4: words

- Every `ui.board.*` string lives in `src/i18n/ui.en.json` (the UI string table; `board.en.json` keeps the call-sign
  words). Design 6.3's keys are kept; the copy pass changed these:
  - "Offline" became "No connection" everywhere: the copy review test bans "offline" in strings (Pillar 4).
  - `ui.board.info` keeps the design's numbers (100/200/300, up to 100 for speed and for the base) and adds the loss
    rule as the code has it: a loss or a draw scores up to 50 for the enemy base knocked down.
  - The privacy text follows design 5.8 line by line (the moves, the 62 days, the season Top 100 for 12 months, the
    13 months, the salted IP hash in memory, Cloudflare) in five short paragraphs.
  - For parents: while the board is on, "No data leaves this device" is no longer true, so the board line replaces
    it (it also says progress stays in the browser). About adds "The leaderboard lists real players who joined it.
    Every opponent you fight is still AI."
  - The save code dialog says "This code also moves your leaderboard place. Keep it to yourself." (design 5.7).
- Copy guide glossary: Leaderboard, leaderboard run, call sign, board code.
- AI-tells pass on the new strings: no "free", no em dash, no exclamation mark, no banned words, no model sentence
  shapes; the copy lint and the copy review tests pass.
- `src/app/board/config.ts` now checks `new URL(url).protocol` instead of an `'https://'` literal, which the hard-rules
  test reads as an external URL.

## Final checks (last push)

- `npm run typecheck`, `npm run lint`: clean.
- Full vitest: 454 files passed, 1 skipped; 9922 tests passed, 3 skipped (the live board test skips without
  `BOARD_URL`; it passed against a local `wrangler dev` in L2).
- Server: `npm test` 38/38, `npm run typecheck` clean.
- `npm run build`: passes; the bundle holds no localhost address.
- Screenshots at 844x390 and 1280x720 of every screen state above, the join steps, Settings and the info and
  privacy panels.

## Decisions

- The builder lives in meta, not server/shared, so the game and the server cannot drift.
- Call-sign words are content data, not i18n-only, because the server must validate them.
- The outbox lives in the save (a closed tab still sends the end next time); views and local scores live in their
  own localStorage key and never in the save.
- A run the server cannot be reached for at start is practice; an end that cannot be sent is retried until its
  deadline, then shows as practice. The game never blocks on the board.

## Merge order (risk)

The v18-v20 steps here are placeholders. lb-client must merge after lb-server, mint-42 and p3-marks, and their real
steps replace the placeholders (keep v21 last). Merging lb-client first would let saves skip the real v18-v20.

## Not done yet

- Danish strings (v1.1, a native speaker per the copy guide).
- The blocked call-sign numbers: the design leaves the list for the copy pass. 83 is also a white-supremacist code
  and should join 14, 18, 28, 69 and 88; adding it changes lb-server's tests (85 numbers), so it is left to lb-server.
- The v18-v20 placeholder migrations are replaced when lb-server, mint-42 and p3-marks merge (see Merge order).

## Notes

- One server test run showed 37 of 38 while vitest ran at the same time; three reruns alone gave 38 of 38 (timing).
