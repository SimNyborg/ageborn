## BOARD-SLOTS-3 (172911d6, head 3d3b5913): FIX

Reviewer: REV-SHORT-PHONES (cloud), for the orchestrator. Branch `board-l0`, diffed against its merged main-ipy06f
`b2219598`. It was checked against the ten rulings and the code points in the last section of
`docs/feedback/board-l0.md`.

### Summary

The screens and the code are ready. I found all ten rulings built and working in the real game against a local board
server, at 568x320, 667x375, 844x390 and 1280x720. A closed board is not shown anywhere to a player who has not joined.
The whole path works: Home's Join opens the sheet over Home, the finished join lands on the board, Back returns Home,
and Settings Leave works. A hanging start gives up after 5 s and the Daily plays as practice. With the board off,
Home, Progress, Settings, Pause and Result match main-ipy06f. Gates and tests are green.

It is FIX only because of `docs/board-opening-steps.md`, which the owner will follow alone. Many steps hold two to
four actions, against the brief's "one action per step". The file never says where the Worker's one secret,
`ATTEMPT_KEY`, comes from. I could not check the button names against Cloudflare's or GitHub's documentation: both hosts
are blocked in this container. There is also one small target on Home at 568x320. All of this is doc work plus one
CSS line.

### How I checked

- **The board:** I ran the branch's own in-process board (`server/test/board/world.ts`: `BoardApp` over `MemoryStore`,
  the same routes as the Worker) behind a small Node HTTP wrapper on port 5099. It can make `/v1/run/start` hang on
  demand.
- **The game:** the Vite dev build with `?dev=1&game=1&boardUrl=http://127.0.0.1:5099`, because production refuses a
  non-https board. Saves were set through `__agebornDev`: past onboarding, Field open, and Fort open or closed. I drove
  it with Playwright and screenshots, and audited each screen for primary buttons, targets under 44 px, clipped text
  and off-screen buttons.
- **Board-off parity:** production builds of the head (board off) and of `b2219598`, with round 1's capture script
  (Home with Daily selected, Progress, Settings, Pause, Result win, War Path and retreat, among others) and an
  element-geometry diff at 667x375, 844x390 and 1280x720.

### 1. The rulings on screen

| No. | Result |
|---|---|
| 1 | Closed, not joined, at all four sizes: the Daily card has no board line, Progress has no card, and Settings has no board panel and no About line. No request goes to the board. |
| 2 | Settings for an open board, not joined: no Leaderboard button, and the line is "Have a call sign on another device? Move it here with a board code." It shows again after Leave. |
| 3 | The empty board reads "No runs yet today." |
| 4 | Home's Join and the finished join land on the board over Home. Back returns Home at every size. |
| 5 | The card's links are the shared small secondary button, and `.hub-board__link` is gone. 44 px tall at 667x375 and up (see finding 2 for 568x320). |
| 6 | The string is as ruled. I checked it by the unit test (counted run and practice), not live. |
| 7 | The Join sheet's promise fits at 667x375. At 568x320 the body scrolls. "Everything is deleted" holds: `leave()` deletes the server account, and `forget()` drops `save.board` on the device. Server tests 38 of 38, Leave included. |
| 8 | Home's "Join the leaderboard" opens the sheet directly: age, then call sign, then Done. One title. |
| 9 | Retry and the word arrows are 44 px. No target under 44 px in the sheet at any size. |
| 10 | "No pause, even in another tab." does not appear on the Leaderboard screen at any size. Home (joined, counts on) says it. The closed branch of the Join sheet is deleted. |

### 2. One main action, targets, cutting

- Each screen has one primary button: Home has Battle, the sheet steps have Next, Join and Done, the board has "Play the
  Daily", and the Season tab and Settings have none. At 568x320, 667x375, 844x390 and 1280x720 no text is cut and no
  button is out of reach.
- The one exception is finding 2. (The call sign chip at 1280x720 overflows by under a pixel, which cannot be seen.)

### 3. A start that hangs

I joined with counts on and made `/v1/run/start` hang. After Battle, the request went at 283 ms and the toast
"Starting your leaderboard run" showed. The VS screen came at 5,363 ms with "The leaderboard could not be reached.
This run is practice." `START_TIMEOUT_MS = 5_000` is used only for the start. Ok.

### 4. Board off

- The geometry diff against `b2219598` shows no layout change from the branch on Home (Daily selected), Progress,
  Settings, Pause or Result.
- The differences are random and timing: the random general's name, random quests and chest, lazily loaded art, Home's
  flock, and the Result caught at another step of its reveal. That last one goes both ways between runs.
- Every change is behind `services.board` or `boardShown` (`src/meta` gets only the comment). Ok.

### 5. `docs/board-opening-steps.md`

The Danish is good: plain words, short sentences, and correct spelling. It asks for no secret in a chat or in the
repository, and it says so three times. What it needs:

- **One action per step (blocking: the brief asks for it, and the owner works alone).**
  - These steps each hold two or more actions: 1.2 (type email, password, confirm the mail), 3.1 (person icon, "My
    Profile", "API Tokens"), 3.2, 3.4, 3.6, 4.2 (three clicks), and all five steps of Part 3.
  - In the closing part, steps 2 and 3 are the same.
  - Split them so each numbered line is one click, one copy or one paste, and put what the owner should then see as its
    own line ("Nu ser du …").
- **`ATTEMPT_KEY` is not mentioned.**
  - The Worker needs its one secret (`server/board/env.ts`: the HMAC key, at least 32 characters). Without it, runs fail
    closed.
  - The file should say in one line that Claude's deploy workflow creates it and puts it with `wrangler secret put`,
    so no one ever sees or types it.
  - No workflow exists yet (`.github/workflows` has ci, e2e-probe and pages). That belongs to the opening package, but
    the owner's steps should not leave it to guesswork.
- **Part 3 cannot be done on a fresh phone.** It needs Field and Fort open on both devices (Bronze 4 or 400 trophies),
  which is hours of play. Add the game's own way to carry progress over (backup on the PC, restore on the phone), or
  say to use a device that is already that far.
- **Small things:**
  - "Tjek at serveren svarer" (heading) and "Tjek …, at" in Part 3 use the start comma differently; pick one.
  - "klik redigér" mixes Danish into a run of English button names, where the English label is expected.
  - In "Hvis en nøgle er sluppet ud", GitHub's button reads "Update secret" and sits behind a pencil icon, as far as I
    know; check it when the docs can be read.
- **Not checked, said plainly:**
  - None of the Cloudflare or GitHub button names could be checked. `developers.cloudflare.com`, `dash.cloudflare.com`
    and `docs.github.com` are blocked by this container's network (DNS refused), so I compared nothing with the
    current docs.
  - Also open: whether Cloudflare still asks for a `workers.dev` name on the first visit to "Workers & Pages" (it may
    assign one), where the Account ID sits today, and whether "Free" is a plan choice at sign-up.
  - The file's own caveat ("Knapperne … kan hedde lidt andet") is honest. Still, the orchestrator or a session with
    those hosts allowed should check the names once before the owner starts.

### 6. Gates

- `tsc` on both root configs: 0. `eslint` on the 31 changed code files: 0 errors (3 server files are ignored by config).
- Touched tests: `boardGate`, `boardRules`, `boardService`, `screens/test/board`, `tools/test/boardL0` and
  `screens.test`: 313 of 313. Server `test/board` (node:test): 38 of 38.
- Copy: the four changed strings are shorter, concrete and free of AI tells (`copy-guide.md`, `ai-tells.md` Part 8).
  No removed key is still used.

### Findings

1. **FIX, doc: `docs/board-opening-steps.md`.** Three things need doing: split every step into one action, add the
   `ATTEMPT_KEY` line, and give Part 3 a way to open both slots on the second device. After that the button names must
   be checked by someone who can reach Cloudflare's and GitHub's docs. I could not.
2. **MINOR: Home's "Join the leaderboard" is 160x36 at 568x320** (`home-board-join`). The shared `size="s"` button
   shrinks on the smallest phones. It is 44 px tall at 667x375 and up. Fix: keep the board's two links at a 44 px
   minimum height in `hub.css` (`.hub-board .ui-btn { min-height: 44px; }`), and check that the card still fits at
   568x320.
3. **For the orchestrator, older and not this package's files: at 568x320 Home's mode switcher (`home-modes`) sits
   under the tab bar.** The switcher is at y 264-320 and the bar at 268-320, so a tap there lands on the Customize tab.
   It is the same on main-ipy06f `b2219598`. It stops a player from picking the Daily, and so from reaching the board,
   on that size. My script had to click it from code.

### Not checked

- WebKit and Firefox, a real phone and touch, and Danish text.
- A counted run played to a result, and the counted Retreat dialog by eye (I relied on its unit test).
- The "Checking your run", "Not listed", "full" and "new version" states.
- The full vitest suite and a production build with the board on. Production refuses an http board, so I used the dev
  build.

My worktrees, servers and builds are removed. Nothing was committed on `board-l0`.
