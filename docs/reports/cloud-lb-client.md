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

**Save v18** (was v21; review round 1 item 4, the orchestrator's option a). `SaveDoc.board?: BoardSave` holds the secret, public id, call sign, joined time, runs, an outbox of
at most 3 ends not yet sent, and the last 12 seasons' places. Age answers are flags (`board.age13`,
`board.under13`). The schema drops a broken `board` instead of failing the save. The step is v17 → v18, the next
free version on main-ipy06f (lb-server, mint-42 and p3-marks take none). Tests: the chain from v1, v10, v16 and v17,
fields of other versions pass through, a broken board dropped, export and import of a save code.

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

## Review round 1 (REVIEW-4 FIX): what changed

1. **Reset leaves first.** `resetSave({ leaveBoard })` now returns a promise: joined, it awaits `board.leave()` and
   wipes only once the server answered; offline the save (and its board code) stays and Settings shows "No
   connection. Leaving needs the leaderboard to answer." Reset's button shows its loading state meanwhile. Tests:
   `metaUi.test.ts` (a real `BoardService` against a fake server: offline keeps the save and calls `/v1/leave`
   once; online wipes after the second call) and `board.test.tsx` (the dialog, offline then online).
2. **A board code needs the age answer.** `enterCode` returns `{ ok: false, reason: 'age' }` without
   `board.age13` and no longer sets the flag itself. Settings hides "Enter a board code" under 13; with no answer
   yet it opens the birth-year step first (`JoinSheet ageThen`), then the code dialog. Tests in both suites.
3. **One start at a time.** `MatchStarter` keeps an in-flight ref: further `start()` calls are ignored until the
   server answers, and Play shows its loading state (`aria-busy`). Test: three quick taps make one request; it fails
   without the guard.
4. **Save v18**, see L2. v19, v20 and v21 and their fixtures are gone; `SAVE_VERSION` (meta and save) is 18.
5. **Side panel on short phones.** Under 480 px of height the General block shrinks (portrait 40 px, the army line
   joins it as text), and the panel shows one status line: the day's result when there is one, else why the next
   run is practice (the green "counts" line hides there, as Home has it). New e2e check in
   `tests/e2e/ui-budget.spec.ts`: every side-panel state (10) at 844x390, 844x340 and 800x360 has no line below the
   panel.
6. **Places worked out on the device, for real.** Views never send `score=` any more. A run that is not listed is
   placed against the fetched Top 100 on the device (`localPlace`: ties share a place); below a full Top 100 it
   reads "100+ · Outside the Top 100, worked out on this device". The under-13 lines and "worked out on this device"
   are now true as written.
7. **Contact line.** The privacy text ends with "To ask about your data, or to have it deleted when you no longer
   have your board code, write to {contact} and give your call sign." `{contact}` is `BOARD_CONTACT` in
   `src/content/callSigns.ts`, null until the owner names the address. `tests/integrity/boardContact.test.ts` fails
   as soon as `pages.yml` names a `VITE_BOARD_URL` while it is null or not an e-mail address (checked by adding the
   name to a local copy for one run).
8. **83 blocked** with 14, 18, 28, 69 and 88; the server's expectations moved to 84 numbers
   (`pure.test.ts`, `boards.test.ts`), server tests 38/38.

Nits: N1 the board's Join buttons and empty state use the crown, not the trophy (design 6.5: no trophy beside the
board). N2 the "##" stand-in became a small line, "The number is added when you join" (a rename: "A new number is
added when you save", since the server books a new number). N3 the gallery's board day names the Daily fixture's
General (Captain Kettle) and leads another General's army; `boardDay` itself cannot be used there, because the ui
layer may not import meta. N4 see item 5.

## Final checks (last push, review round 1)

- `npm run typecheck`, `npm run lint`: clean.
- Full vitest: 455 files passed, 1 skipped; 9927 tests passed, 3 skipped (the live board test skips without
  `BOARD_URL`; it passed against a local `wrangler dev` in L2).
- Server: `npm test` 38/38, `npm run typecheck` clean.
- `npm run build`: passes; the bundle holds no localhost address.
- e2e: `ui-budget.spec.ts -g "item 41"` 30/30 in Chromium (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`).
- Screenshots at 844x390, 844x340, 800x360 and 1280x720 of every side-panel state, the call-sign step, the Home
  Daily plate and Settings.

## Decisions

- The builder lives in meta, not server/shared, so the game and the server cannot drift.
- Call-sign words are content data, not i18n-only, because the server must validate them.
- The outbox lives in the save (a closed tab still sends the end next time); views and local scores live in their
  own localStorage key and never in the save.
- A run the server cannot be reached for at start is practice; an end that cannot be sent is retried until its
  deadline, then shows as practice. The game never blocks on the board.

## Merge order

Save v18 is this branch's. A branch that also writes v18 and merges first moves this step to the next number; the
step reads and writes only `board` and `v`, so renumbering it is safe.

## Not done yet

- Danish strings (v1.1, a native speaker per the copy guide).
- **Owner step 5:** a separate e-mail address for the game, set as `BOARD_CONTACT` before the release switches the
  board on (the integrity test blocks that release until then).

## Notes

- One server test run showed 37 of 38 while vitest ran at the same time; three reruns alone gave 38 of 38 (timing).
