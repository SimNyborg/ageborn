# Queue item 41: a public leaderboard, ready for the release (design pass)

Date: 2026-12-24. Designer pass (DESIGN-41) for owner queue item 41, after the owner's decision of the same evening:
"den skal også implementeres, så den er klar til udgivelsen" (it must also be built, so it is ready for the release).
Nothing here is built and nothing was deployed. The repository was read only; no tests, builds, headless runs or
deploys were made. Every number marked *estimate* or *untested* is a starting value for the measuring step L0 (8.1).

Inputs: `CLAUDE.md`; `docs/owner-queue.md` items 1, 6, 9, 15, 26c, 34, 35, 36, 41, 55 and 56 and the decisions of
2026-12-24; `docs/online-spike.md` and `server/` (`src/worker.ts`, `src/room.ts`, `shared/match.ts`,
`shared/protocol.ts`, `wrangler.toml`); `docs/design-history/item9-item1-ranks-and-rating.md`; DESIGN A6.1, A6.8, A7.1,
A9.1, A15.1, A15.7, A15.13, A15.17, A15.22, A16.7, A16.21, A16.24, A16.28, A18.10, B2, B8, B16 and D1;
`docs/research/engagement-law-ethics.md` (C5, S8-S11, 2.3, 2.13), `engagement-psychology.md` (leaderboards),
`a18-campaign-online.md` (2.5-2.10), `market-portals.md` (Poki blocks outside requests); `docs/copy-guide.md`;
`docs/ui-principles-short.md`; `docs/ui-plan.md` 2.1-2.6; the code in `src/meta/{daily,onlinePlayer,matchmaking}.ts`,
`src/content/{names,dailyModifiers}.ts`, `src/content/raw/economy.ts` (`WINDOW_CLOCKS`), `src/app/{session,battle}.ts`,
`src/sim/replay.ts`, `src/ui/screens/profile/ProfileScreen.tsx`, `src/contracts/platform.ts`, `src/save/migrations`
and `.github/workflows/pages.yml`.

Web facts: `developers.cloudflare.com` could not be opened from this session (the host is outside the session's
network). The Cloudflare figures come from the spike (checked September 2026) and from search-result summaries of
Cloudflare's pricing and limits pages read today. Where the two disagree, both are given and the design plans for the
lower one.

---

## 0. Summary

- **At the release the leaderboard ranks the Daily Challenge, not Ranked.** Ranked's opponents are simulated today, so
  a board of Ranked trophies or ratings would rank how much someone played against bots, and the players Ranked
  "finds" could never appear on it. The Daily is the one mode where everyone can be compared fairly without a human
  opponent.
- **Recommendation (option c):** the Daily leaderboard ships with the release, and the Ranked leaderboard follows the
  day real online play ships (Online-1, A18.10 M5), on the same server, identity and screens. Until then Ranked stays
  the simulated preview, with no board, count or percentile of its found players.
- **A leaderboard run** is a player's first Daily run at each difficulty on each date. Everyone fights the same AI
  General (labelled AI, as the Daily is today) with the same modifier and the same army (owner question 3). The match
  seed comes from the server at the start, so nobody can work out a perfect run in advance from the public code. The
  run plays like a Ranked live match: no pause, and it keeps running in another tab.
- **The server re-simulates every run before it is listed**, with the same sim and AI the browser ran. The client
  sends only its own commands; the server builds the match itself.
- **Boards:** Today (one per difficulty) and Season (a calendar month: your best 10 days count, so a missed day costs
  nothing). Views: Around you (the default) and Top 100; friends later. A win scores 100, 200 or 300 by difficulty,
  plus up to 100 for speed and up to 100 for the base you kept. The board pays no rewards.
- **Identity without personal data:** a random secret on the device (the server keeps only its hash); a call sign made
  of two words from fixed lists and a number the server assigns ("Flint Marmot 27"), never the free-text profile
  name; a board code to move it; Leave deletes everything. Nothing leaves the device until a player joins (owner
  question 2). Players under 13 see where their runs would place, on their own device only.
- **Server:** one Cloudflare Worker with four kinds of Durable Object (accounts, verifiers, day boards, season boards)
  on the Workers Free plan. Estimated capacity: about 10,000 board players a day, against about 245-350 matches a day
  for real-time PvP on the same plan. A usage guard turns the board read-only before any free limit, and the free plan
  cannot bill.
- **Untested and decisive:** whether a Durable Object on the Free plan may spend about half a second of CPU on one
  re-simulation. The spike read 30 s per request; Cloudflare's FAQ, as summarised by search today, says Durable
  Objects share the Workers' per-invocation limit, which is 10 ms on Free. The first step deploys a small probe to
  answer it; the fallbacks check only the runs that would reach a top 100, in slices.
- **Effort:** about 23 agent-days (20-27), about two weeks with three tracks after the probe. One WP0 contract bump
  and one save version; no `SIM_VERSION` change and no golden re-record.
- **The owner:** a free Cloudflare account, an API token and two GitHub secrets (about 15 minutes, needed before the
  probe), a contact e-mail for the privacy text before the release, a test at the end, and three answers (section 9).

---

## 1. The goal

### 1.1 In the owner's words

> "A public leaderboard based on the ranking, so a player can see how high they rank." (queue item 41, 2026-10-20)

> "Den skal også implementeres, så den er klar til udgivelsen." (2026-12-24)

The queue's earlier reading: a global Ranked leaderboard (trophies and rating), an around-me view, later a friends
view, in seasons; pseudonymous family-friendly gamer tags, no personal data, an opt-out; it needs a server, and until
real online play the simulated ladder shows no public board.

### 1.2 What "done" means (our reading)

1. At the release a player can open a leaderboard and see how high they place among real players, today and over a
   season.
2. Every listed result is real: played in the game by a person who joined, re-simulated by the server, never
   generated and never padded with bots.
3. It is fair: everyone on a board faced the same setup, and nobody can buy, grind or edit their way up.
4. It is private and safe: no personal data, names from parts only, nothing sent before a player joins, one tap to
   leave and delete, and safe for children.
5. It stays free: inside Cloudflare's and GitHub's free plans, with a hard stop that can never turn into a bill.
6. It is honest next to the online preview: it never shows a bot as a person and never contradicts the found players.
7. It is Ageborn's own, clear and good-looking: names, words and screens with a reason that belongs to the game
   (`ai-tells.md`), at the UI bar of `ui-principles-short.md`.
8. It can grow: the Ranked board, friends and the apps (item 36) slot in without a rebuild.

---

## 2. What exists today

### 2.1 Ranked and its found players

| What | Today | Where |
|---|---|---|
| Ranked from Home | The Ladder against the bot matchmaking picks, shown as online: a 2-9 s search, "Opponent found!", a generated player with the Player chip, a persona that sends preset emotes and quick chat, no pause (item 34) | A7.1, `meta/onlinePlayer.ts`, `app/live/` |
| The found player | A gamer tag from word tables (`SwiftOtter`, `Edna_42`, `xXFalconXx`: never a space), avatar, trophies within ±80 of yours, banner, flag, connection bars, all seeded by the match | `content/names.ts` (`ONLINE`), `onlineTag` |
| Trophies and the hidden MMR | Local, in the save; trophies grow with matches played; the MMR is Elo K 32 | A6.3, A6.8 |
| The rating (planned, item 1) | A visible rating against AI tiers, local, "no percentile, player count or board"; its tests include "no leaderboard route" | `item9-item1-ranks-and-rating.md` 6.5, 6.12 |
| The player's own name | Free text ("Chief-4821" by default, up to 20 characters, any text) | A6.1, `ProfileScreen.tsx` `NameModal` |
| The facts | Settings › About: "All opponents in this version are AI."; For parents: "Players cannot contact each other. All opponents are AI." | A7.1 |

### 2.2 The Daily Challenge (A9.1, A15.7, `meta/daily.ts`)

| What | Today |
|---|---|
| Seed | `dailySeed = xmur3('daily' + YYYYMMDD)` for the local day from 04:00. It fixes the modifier, the opponent (one of 8 Generals: Pip Quickstep, Captain Kettle, Mama Moss, Baroness Ledger, Sgt. Boomsworth, Ada & Ivo, Rook, Madame Tempest) and the match seed |
| Format | Standard War, a 5-age window, every card at L7. Overdrive 8:00, Siege 10:00, Final Bell 12:30 (`WINDOW_CLOCKS[5]`), so at most 15,000 ticks |
| Difficulty | Recruit (tier II), Veteran (tier V), Warlord (tier VIII), picked before the match |
| Rewards | A bank of 7; a win uses one and pays an Age Capsule, else 20 Amber; no trophies or MMR |
| Runs a day | Unlimited, any difficulty, with pause and free tempo (an offline mode, item 34) |
| Sharing | A copy line with no name: `Ageborn Daily 2026-10-03 · Glass Armies · Veteran · Won in 5:42 · Base 63%` |

Three facts matter for a board:

1. **The player brings their own War Plan,** so two players on one date do not play the same match. Worse, the
   opponent depends on it: A6.8's rule ("a bot fields a Legendary only when the player's War Plan for that format
   contains one") runs on the player's plan (`dailyOpponent` calls `playerLegendaries(s)`), and locked Field and fort
   slots are filled for the player. Ownership cannot be checked: the collection lives in localStorage.
2. **The seed is public:** the repository is public, so anyone can compute any future date's match seed, opponent
   and modifier, and search for a perfect run offline with the headless tools.
3. **Rookie mistakes:** `newPlayerMistakesApply` excludes only Skirmish and the War Path, so a Daily in a save's first
   matches could get the new-player mistake bonus. In practice the Daily opens at 6 wins, after the bonus ends (2
   matches as built, A7.1); a board must still rule it out.

### 2.3 The server we already have (`server/`, `docs/online-spike.md`)

- A Worker with one Durable Object per match (`MatchDO`) and a quick-match queue (`LobbyDO`): a lockstep relay that
  passed 3 of 3 scenarios and 23 adversarial checks locally (`wrangler dev`). Never deployed.
- Reusable pieces: the command whitelist (`sanitizeCommand`), the 512-byte message cap, the 60 messages a second
  flood rule, 128-bit tokens from `crypto.getRandomValues`, the rule that the server's re-simulation decides the
  result, and `maxTicksFor`.
- Re-simulation cost as measured: **42 ms average (71-99 ms at most) of CPU in Node** for a 6,000-tick Short War log,
  with both sides' commands in the log, so **without running the AI**, on the September sim.
- Bundle: 337 KiB raw, 77 KiB gzipped (sim and content, no AI), under the 3 MB free limit.
- Free limits as the spike read them: Workers 100,000 requests a day and 10 ms CPU per request; Durable Objects
  100,000 requests and 13,000 GB-s a day, 30 s of CPU per request, 5 GB of storage, SQLite 100,000 rows written and
  1.25 M rows read a day; over a limit, operations fail and **never bill**. Today's search summaries of the pricing page
  say 5 million rows read a day, 100,000 rows written, 100,000 requests, a reset at 00:00 UTC, "further operations of
  that type will fail with an error", and storage of 5 GB per account (one summary says 1 GB per SQLite object on Free).
- Relay capacity: about 350 five-minute matches a day (spike), about 245 Short Wars of 7:00 a day (A18.10), and an
  untested 2,000-5,000 a day for a hibernating relay that needs rollback (a WP2 contract change).

### 2.4 What the plans already say, and where they disagree

| Source | Says | This design |
|---|---|---|
| A15.17 Online | "Daily leaderboards per difficulty. The server re-simulates each replay before listing it. Friends first and relative (you ± 10); pseudonymous auto names; opt-out." | Kept: per difficulty, server re-simulation, relative view first, names from parts. Changed: it ships before online play; opt-in (question 2); friends later; a top 100 on every difficulty (4.4) |
| A16.24, A18.10 | Daily leaderboards in Online-2 / M6, after Online-1 | Moved ahead of Online-1; the Ranked board stays with it |
| A16.21 | "Verification by peer re-simulation or a scheduled GitHub Actions job (Workers' CPU limit rules out re-simulating on the server)" | The spike says a Durable Object has 30 s; today's FAQ summary says otherwise. Unresolved until a real deploy: the L0 probe (5.4) |
| A15.22 | Rejected "Community Daily board on GitHub": "makes the owner a GDPR controller; players 13+ only; moderation; conflicts with a Poki-exclusive deal" | Still true and accepted: the owner becomes a data controller with minimal data (5.8); 13+ to be listed; names need no moderation (parts only); a Poki build has the board off (5.10) |
| A6.1 | "No login and no account in v1." | No login; an optional anonymous board key |
| CLAUDE.md | "v1 is offline and runs entirely in the browser." | The game stays fully playable offline; the leaderboard is its one online feature |
| Item 9/1 | Tests: "no leaderboard route"; no percentile, count or board for ratings | Narrowed to "no route lists simulated players, trophies, ratings or ranks" (6.5) |
| A15.7 | The same match seed for everyone on a date | Leaderboard runs get a seed per run from the server (4.2); other Daily runs keep the day's seed |
| A15.1 | "Before any launch aimed at minors ... review by a Danish games or consumer lawyer" | Unchanged; the owner's call (5.8) |

---

## 3. What the leaderboard ranks at the release

### 3.1 The problem in one paragraph

The owner asked for a board "based on the ranking". The ranking is Ranked, and every Ranked opponent today is a bot
shown as a player. Trophies grow with the number of matches and live in the save, so a public list of them would rank
who played most against bots, or who edited a save. The rating (item 1) is measured against AI tiers and is also
local, and A16.28 keeps AI matches off any online rating ("learning the bot farms rating"). Such a board would also
list real people while the people Ranked "found" for them never appear on it, and adding the found players to the
board is red line 8 (bots presented as people, imitation populations). So the release needs either real Ranked play
or a board of something else that is fair without a human opponent.

### 3.2 The options

| | (a) Real online Ranked before the release | **(b) Daily board** | **(c) Daily board now, Ranked board with Online-1 (recommended)** |
|---|---|---|---|
| What it ranks | Glicko-2 of human-vs-human matches (A16.21) | Daily points per day and per month | (b) now; (a)'s rating once Online-1 ships |
| Fair | Yes, if enough people are online; AI fill labelled and unrated | Yes: the same setup, one counted run, re-simulated | Yes |
| Farmable | No | No: one counted run per difficulty and day | No |
| Free-plan capacity | About 245-350 PvP matches a day (70-100 players at 7 matches each); 2,000-5,000 with the untested hibernating relay | About 10,000 board players a day (estimate, 5.5) | (b), then (a)'s relay limits for PvP |
| The online preview | Ends for Ranked at the release (3.3) | Unchanged | Unchanged until Online-1 |
| Bots shown as people | Never on the board; AI fill labelled AI | Never | Never |
| Minors | Strangers matched (emotes only), block and report, A16.21's lawyer review before ranked (M5) | No contact between players | As (b) now |
| Extra work | About 45-70 agent-days (A18.10 M2-M5 plus the board), plus real-device tests with the owner | About 23 agent-days | About 23 now; the Ranked board is about 3-5 on top of Online-1 |
| Risk to the release date | High: netcode, capacity, population, safety review | Low to medium | Low to medium |

Considered and rejected:

- **(d) A server-checked board of Ranked against the bot.** The server could re-simulate every Ranked match and keep a
  verified rating. It would rank how well someone exploits the bot (A16.28), cost about five times the Daily board's
  server work (about seven Ranked matches a day against one or two leaderboard runs), and its rows would have to say
  "against AI" next to a mode that shows players: it contradicts the preview on every row.
- **(e) A board that includes the found players.** Fake social proof and an imitation population (red line 8).
- **(f) Wait for online play.** Against the owner's decision of 2026-12-24.

### 3.3 What each option means for the online preview

- **(a)** Real players replace the simulated ones in Ranked at the release (A7.1 "Later", A18.10), and a search that
  finds nobody offers a labelled AI General after 20-30 s, unrated. A new game is thin at first: 1,000 daily players at
  20 minutes of Ranked each are about 14 online at any moment, 100 daily players about 1.4, so most searches would end
  with the AI label. The free plan holds a few hundred PvP matches a day, so a busy day ends with "Online is full
  today". The "feel as real as possible" preview the owner asked for (26c) ends for most matches.
- **(b) and (c)** The preview stays exactly as it is. The board shows call signs (two words and a number, 5.7), never
  profile names; Ranked shows profile-style names (the found players' tags, and your own free-text name). So nobody
  expects to find "Brannoch_77" on the board, and the board never mentions Ranked, trophies or ratings. One tension
  stays, and the owner should know it: a careful player could compare how fast Ranked "finds" a player at any hour with
  how few names a young board has. The board never hides that behind bots, and it shows no player counts or
  percentiles anywhere (4.4). The tension ends when Online-1 replaces the simulated players.
- **Trophies:** under (b) and (c) the found players keep their trophies near yours, and your trophies stay local. The
  board shows no trophies at all, yours or theirs, so the two never meet. Under (a), A18.10 recommends one trophy
  count for Ranked online and a cap on trophies won against the AI, set at M5.

### 3.4 Recommendation: (c)

1. **It is the only honest and fair board at the release** that does not depend on real-time PvP being ready.
2. **It answers the owner's wish:** a real place among real players, every day and every month, for every player,
   children included (under 13 on their own device only).
3. **It builds the expensive, reusable half of any leaderboard** (server, identity, call signs, verification, views,
   seasons, deploy, privacy) on the mode that is cheapest to run: about 10,000 board players a day on the free plan
   against a few hundred PvP matches.
4. **It keeps the release independent** of PvP's open risks: population, capacity, netcode and the safety review.
5. **Ranked follows cheaply:** when Online-1 ships, the Ranked board is a new board type on the same server, and the
   call sign becomes the player's public name online, where free-text names cannot be shown to strangers.

### 3.5 How the board never shows a bot as a person

Each rule has a test (6.5).

1. A row exists only for an account that joined and has at least one run the server re-simulated. No generated,
   seeded or placeholder rows, ever. An empty board says so ("No runs yet today. Yours could be the first.").
2. The Daily's opponent is a labelled AI General everywhere, the board's header included ("Madame Tempest · AI").
3. The found players never get call signs: `onlineTag` never yields a space, and the call-sign word lists share no
   word with the found players' tables or the AI Commanders' names.
4. The board shows no trophies, ratings, ranks, arenas, avatars or flags: nothing from AI matches or the local save.
5. No player counts, percentiles or "players online" anywhere in the game (red line 8).
6. The persona's quick chat never mentions the leaderboard (a string test, like the rating's).
7. Settings › About keeps "All opponents in this version are AI." and adds "The leaderboard lists real players who
   joined it." For parents gains its line (6.3).

---

## 4. The Daily leaderboard: rules

### 4.1 A leaderboard run

| | |
|---|---|
| Who | A player who joined (5.7), online at the start and at the end |
| Which run counts | The first run at each difficulty on each date. Before Play the Daily shows "Counts for the leaderboard", a switch that is on by default and can be turned off for a warm-up. Later runs that day are practice |
| A run that never ends | A reload, a crash or a closed tab gives one more start at that difficulty that day ("Your run did not finish. You can start once more today.") |
| Leaving | A Retreat, or more than 2 minutes away, ends the run as a loss, as in Ranked (A6.3, item 34) |
| How it plays | Like a Ranked live match (A2.12, item 34): no pause, and switching tabs does not stop it (the battle catches up on return). Tempo 1x, 1.5x or 2x is the player's own, since there is no opponent to ask. The opponent and every label stay AI. Built on the session's existing `live` mode without a persona |
| Deadline | The run's end must reach the server within the match's own length plus 10 minutes of its start |
| Rewards | The Daily's own, unchanged (the bank, the Age Capsule or 20 Amber, the Sundial claim, counting wins). The board adds none |
| Offline | The Daily plays as practice, and says so before Play ("Offline: this run is practice.") |

**Why no pause.** The code and the AI are public and the sim is deterministic. With a pause, a run could be stopped at
every decision while a program searches the next move offline; a long deadline would give a whole run's worth of
offline search. With no pause and a deadline tied to the match's length, a run must be played in real time. Ranked's
live rules already exist and the owner chose them for Ranked; practice runs keep their pause. A15.7 turned down a "No
pauses" marker because it would shame the pause a child needs; here nothing marks anyone, and the run is optional.
This is a reversible recommendation inside the design, not an owner question.

### 4.2 The same war for everyone

- **The date** gives the opponent General, the modifier and the window, exactly as today (`dailyDrawOn`).
- **Today's army** (owner question 3): the player leads another Daily General's personal War Plan, drawn from the day
  seed after today's draws (so every date keeps its modifier, General and seed), never the opponent's own. Eight
  Generals give 56 pairings. Both plans play at L7, and both sides always play Home, Field and Fort (DESIGN A2.9.1,
  A9.1, A16.14.6; the BOARD-L0 review's first ruling, built in BOARD-SLOTS): Home and Field from the General's plan
  (the age's starter where it has none or the card is unreleased), the Fort from the AI's Fort card for that General,
  the opponent at its tier and Today's army at tier VIII on every difficulty. The save's slot locks never apply. A6.8's Legendary rule reads Today's army, so the opponent is
  identical for everyone; the new-player mistake bonus never applies. The Daily card shows the army before Play
  ("You lead Captain Kettle's army"), and each card in it opens its detail and live Info preview (item 25), so a
  player meets cards they do not own yet.
- **The L0 sweep** plays every pairing at the three tiers with the autopilot leading Today's army. Content data then
  leaves out pairings where Recruit is hopeless (a tier V autopilot wins under 50% against tier II) or Warlord is
  trivial or hopeless (a tier VIII autopilot wins over 90% or under 10% against tier VIII). Keep at least 40 of 56
  pairings (52 of 72 with nine Generals) and at least 4 armies per opponent; a cell whose interval holds a band's edge
  is replayed with 400 runs and its point estimate decides (`tools/boardSweep.ts`). A list of left-out pairings, if
  ever needed, changes only at a month's start and raises `BOARD_RULES_VERSION`.
- **Practice runs** use Today's army too, so the Daily has one rule. They keep the day's seed, so the copy line still
  compares like with like.
- **A seed per run.** At the start the server sends a 32-bit nonce, and the run's seed is
  `fnv1a32(dailySeed + ':' + nonce)`. Everyone still faces the same opponent, army, modifier and rules; only the dice
  (scatter, misses, the bot's random choices) differ, and a perfect run cannot be computed before the start.
- **One pure function** `boardRunConfig(content, date, difficulty, nonce)` in `meta/board.ts` builds the whole
  `MatchConfig` and the opponent's bot setup, ignoring the save. The browser and the server both call it, so the
  client sends only its own commands.

### 4.3 Daily points

| Result | Points |
|---|---|
| A win | 100 at Recruit, 200 at Veteran, 300 at Warlord; plus speed: `round(100 × (15,000 − endTick) / 15,000)` (the Final Bell is tick 15,000, so a win at 6:15 adds 50); plus base: your base's HP in whole percent at the end (0-100) |
| Not won (a draw, a loss, a Retreat) | `round(50 × the share of the enemy base destroyed at the end)`, 0-50 |

Examples: a Warlord win at 9:00 with 40% of your base left scores 300 + 28 + 40 = 368; a Recruit win at 7:30 with 80%
left scores 100 + 40 + 80 = 220; a Veteran loss with the enemy base at 30% scores 35. Any win beats any loss, and the
best possible day is just under 500. A board is sorted by points; equal points share a place (1, 2, 2, 4). A row shows the
place, the call sign, the points and the result in words ("Won 9:00 · Base 40%", "Enemy base 30%").

### 4.4 Boards and views

- **Today:** one board per difficulty and date. The default view is **Around you** (five rows above and five below,
  your row highlighted); **Top 100** is one tap away. A top list on every difficulty is a deviation from A15.17's
  draft ("a global top list only for the top league"): each difficulty already is its own league of players who chose
  it.
- **Season:** one board per calendar month, the same two views (4.5).
- **Without joining** (and for players under 13): the boards are readable, and a "You (not listed)" row shows where
  your best run today would place. The device works it out from the public board; nothing about you is sent.
- **Friends** later, with A16.21's friend codes (exchanged out of band, no search).
- **Never shown:** player counts, percentiles, anyone's history page, the time of day of a run, avatars, flags,
  trophies, ratings and ranks. The bottom of a board is never shown to others (A15.22): the top 100 is public, and
  Around you is shown only to you.
- **Where it lives:** a sub-screen of the Progress tab, like the Trophy Road (ui-plan 2.1: every long-term standing
  lives there), unlocked with the Daily at 6 wins. Today's army and counted runs open later, once the player's Field
  and Fort slots are open (400 trophies or War Path Bronze 4; BOARD-L0 review ruling): a leaderboard run plays both
  slots, and forts are not met before they are taught (bug hunt 2026-10-01 #16). Until then the Daily card and the
  Daily are exactly as without the leaderboard. The Leaderboard screen can be read and says in its status line
  "Leaderboard runs open at War Path Bronze 4 or 400 trophies." (built from the Army's own unlock string); it shows
  no Today's army, no "Play the Daily" and no Join, and the Progress card no Join (BOARD-SLOTS review). Jumps from the Daily card and from the Result return to their
  origin. No Home widget.

### 4.5 Seasons

- A season is the calendar month of the Daily's date key ("March 2027").
- Your season total is the sum of your **best 10 days**, where a day's value is the best of that day's counted runs.
  Ten of about thirty days is enough for a full total, so missing days costs nothing; there are no streaks and no
  bonus for days in a row.
- A season freezes two days after its last date (when the last time zone's late runs are in). Its top 100 stays
  viewable as "Last season"; your own past places stay on your device and in "What the leaderboard holds".
- **No rewards.** The board pays nothing: no capsule, no Dust, no frame for a place. That keeps the economy untouched,
  removes the main reason to cheat and adds no calendar pressure (A15.1 rules 1-3). A cosmetic for taking part can be
  added later if the owner wants one.
- Red line 3 forbids "progress that resets on a calendar". A season is a board, like a day: it is not progress, it
  unlocks and pays nothing, and nothing earned is lost when the next one starts.

### 4.6 Fair play: what the server checks

| Check | Rule |
|---|---|
| The run is real | The server re-simulates it with its own config, sim and AI (5.4). The server's outcome is the result, as in the spike. The client's claimed final hash must match, else the run is held as "could not be checked" (a determinism bug or an edit) and is never listed with a wrong result |
| The run is this player's | An HMAC token from the start, bound to the attempt, the account, the date, the difficulty and the nonce; one end per attempt |
| One counted run | At most two starts per account, date and difficulty, and only the first finished run counts |
| Real time | The end arrives no earlier than the match's game time at 2x (minus 5 s) and no later than its game time at 1x plus 10 minutes |
| Clean input | Commands are rebuilt from the spike's whitelist, extended to every command kind; at most 2,000 commands and 64 KB; ticks sorted and inside the match; only the player's own side. Any opponent commands sent are ignored |
| Plausible input | Held, not listed (never a ban): more than 10 commands in any second, more than 60 in any 10 s, or near-identical gaps between most commands. Starting values, to tune from real runs after launch |
| The right version | The run's content hash, `SIM_VERSION` and board rules version are ones the server bundles (5.9) |
| Open dates | A date is open from its 04:00 at UTC+14 to its end at UTC−12: from 14:00 UTC the day before to 16:00 UTC the day after |
| Moderation by commit | A list of hidden public ids and retired word pairs in `server/board/moderation.ts`, deployed like any change |

**What the server cannot stop:** a program playing in real time through a modified client. Re-simulation proves a run
is legal and really happened against the server's own AI; it cannot prove a person played it. The same is true of
online PvP (the spike: "a script can play for a person"). The layers above make it hard and unrewarding, and the
residual risk is accepted: the board pays nothing, each difficulty is its own board, and a hidden id removes a
cheater everywhere.

### 4.7 Red lines and the five tests (A15.1)

| Test | Result |
|---|---|
| Explain-it | One info panel says exactly how it works (6.3) |
| Walk-away | A missed day or month loses nothing: the best 10 days count, there is no decay and nothing earned expires |
| Reflection | A short daily match against a fair setup, with a place at the end |
| Child | No contact, no free text, no personal data, nothing listed under 13; the no-pause rule applies only to an optional run |
| Meter | No Home widget; one line inside the Result's first step, for leaderboard runs only (6.2). Grey at most, like the Daily itself |

Red lines checked: 3 (no streaks, no decay; a season is not progress), 4 (no notifications), 8 (no bots, counts or
percentiles), 9 (no rewards for sharing or inviting), 10 (no location: no flags on the board), 11 (no contact and no
"last seen": a board shows only that a call sign played on a date), 12 (no countdowns: the deadline is never shown as a
timer). The release's risk note (A15.1) gains a paragraph on the board.

---

## 5. The server

### 5.1 Architecture

```
 Browser (GitHub Pages, simnyborg.github.io/ageborn)        Cloudflare, Workers Free plan
 +-------------------------------------+   HTTPS    +--------------------------------------------------+
 | The game, fully playable offline    |----------->| Worker "ageborn-board": routes, Origin check,    |
 | app/board: BoardService             |  GET for   | body caps, simple requests only                  |
 |   join, start, end, views           |  reading,  |    |                |                |            |
 |   outbox, cache, board code         |  POST      |    v                v                v            |
 | meta/board: boardRunConfig (pure)   |  text/     | AccountsDO      VerifierDO x 8    DayBoardDO      |
 | sim + ai: plays the run             |  plain for | (one)           (by attempt id)   (date, level)   |
 +-------------------------------------+  writing   | accounts,       re-simulates      results, top    |
                                                    | call signs,     with the sim,     100, around     |
                                                    | attempts,       AI and content    you; alarms:    |
                                                    | budget          of the release    season feed,    |
                                                    |                                   freeze, delete  |
                                                    |                                   SeasonDO (month)|
                                                    +--------------------------------------------------+
```

One Worker, deployed separately from the future online relay, so a fault in one cannot take down the other (they still
share the account's daily quotas, 5.5). The Worker itself only routes: it parses, checks the origin and sizes, hashes
the secret and forwards. Everything that needs state or CPU runs in a Durable Object.

### 5.2 Routes

| Route | Body or query | Does | Object |
|---|---|---|---|
| `POST /v1/join` | secret, two word ids | Creates the account (or returns it: idempotent) and assigns the number | Accounts |
| `POST /v1/sign` | secret, two word ids | Changes the call sign, at most once a day; a new number | Accounts |
| `POST /v1/leave` | secret | Deletes the account and every row on every board | Accounts, then the boards |
| `POST /v1/me` | secret | Everything the board holds about you (the GDPR access answer) | Accounts, boards |
| `POST /v1/run/start` | secret, date, difficulty, content hash | Checks the version, the date window, the budget and the one-run rule; returns the attempt id, the nonce and the token | Accounts |
| `POST /v1/run/end` | attempt id, token, own commands, claimed result and hash | Checks the token and the time window, re-simulates, lists or holds; answers with the place | Verifier, then DayBoard |
| `GET /v1/day/{date}/{difficulty}` | `near={publicId}` or `score={n}` | The top 100 and the rows around you or around a score | DayBoard |
| `GET /v1/season/{yyyy-mm}` | `near={publicId}` | The same for the month, plus last season's top 100 | Season |
| `GET /v1/status` | none | The accepted versions, the open dates and the budget state, for CI and the version check | the Worker |

Every answer carries the budget state, so the client needs no separate status call in normal play. Reading answers are
cacheable for 30-60 s. The secret travels only in POST bodies over HTTPS, never in a URL (the spike's token-in-the-query
trust gap).

### 5.3 Storage

| Object | Instances | Tables (SQLite) | In memory |
|---|---|---|---|
| `AccountsDO` | one | accounts (secret hash, public id, words, number, joined, last run, open boards), attempts (id, public id, date, difficulty, nonce, started, starts) | the join limiter (salted IP hashes, cleared daily, never stored); the day's budget counters (saved hourly) |
| `VerifierDO` | 8, chosen by attempt id | none | the compiled content, one sim and one bot per check |
| `DayBoardDO` | one per date and difficulty (3 a day) | results (public id, call sign, points, outcome, end tick, base, enemy base, version, status), replays (top 100 only) | the sorted list, rebuilt on wake |
| `SeasonDO` | one per month | standings (public id, call sign, best-10 list, total), archive (the top 100 at the freeze) | the sorted list |

- **Durable Objects with SQLite** are the only Durable Objects on the Free plan. A board keeps its sorted list in
  memory, so "top 100" and "around you" cost no rows read; a single-threaded object needs no locks; alarms run the
  freezes, the season feed and the deletions without cron.
- **Not D1:** a place needs a count of better scores, and D1 counts every row a query scans against its daily rows; the
  re-simulation could not run in a plain Worker anyway (10 ms of CPU). **Not KV:** about 1,000 writes a day on Free.
  **Not R2:** it needs a payment method on file even for its free tier. (The KV and R2 facts are from background
  knowledge, not re-checked today; the design needs neither.)
- **Verifiers apart from boards:** a check takes about half a second of CPU (5.4); in its own object it never delays a
  board's reads.
- **EU location:** Durable Objects can be restricted to the EU (`jurisdiction: "eu"`); whether the Free plan allows it
  is to confirm in L0. If it does, every object lives in the EU.
- **Sizes (estimate):** a result row is about 150 bytes and a stored replay of one side's commands about 3-8 KB (L0
  measures it); with 10,000 players a day and the retention of 5.7, well under 1 GB in all.

### 5.4 Re-simulation

- **What runs.** `verifyBoardRun(content, date, difficulty, nonce, commands)` in `server/shared/boardRun.ts` builds the
  config with `boardRunConfig`, creates the sim and the opponent's bot exactly as `app/battle.ts opponentController`
  does (`botSeed(seed, 1)`), and steps with the same per-tick loop as the browser's `BattleSession`: observations into a
  ring, the bot reading its delayed observation, emotes relayed to the bot, the player's commands injected at their
  ticks, every tick's commands sorted by side and sequence. That loop moves from `BattleSession.tick` into a pure
  `core/matchLoop.ts` (contracts only), used by both, so the two cannot drift. It returns the outcome, the final hash
  and the bot's commands; the submitted opponent commands are never used.
- **Cost (estimate, untested):** at most 15,000 ticks, about 13,000 for a typical Standard War. The spike's 42 ms
  replayed a log without the AI, on an older and smaller sim. A2.10.1 measured a 21,000-tick Full War with two bots at
  0.81-1.02 s headless on the shared 4-core machine, about 0.04-0.05 ms a tick with two bots. One bot over 13,000 ticks
  is then roughly **0.3-0.6 s of CPU** per check. L0 measures it in Node at the three tiers.
- **The open question:** the spike read "Durable Objects allow 30 s of CPU per request even on the free plan", and the
  limits page as summarised today says 30 s per request; but the Durable Objects FAQ, as summarised, says they "have
  the same per invocation CPU limits as any Workers do", which on Free is 10 ms. `wrangler dev` enforces no CPU limit,
  so nothing local can answer it. **L0 deploys a probe** to the owner's account that runs a recorded check in a
  Durable Object and reads the outcome and the dashboard's duration.
- **The three branches:**
  1. **A check fits in one request** (the spike's reading): every run is checked as it ends. Capacity as in 5.5.
  2. **10 ms per request:** the verifier runs a check in slices from alarms, keeping the sim and the bot in memory
     between slices (an evicted object starts again from tick 0). At about 5 ms a slice, a check takes about 90
     requests, so only runs that would enter a top 100 (a day's or the season's) are checked before they show there, and
     one in 20 of the rest at random; a run below the top 100 is listed at once, and a failed random check hides the
     account everywhere. Capacity falls to roughly 1,000-2,000 board players a day.
  3. **If even that is too little:** a scheduled GitHub Actions job could check runs in Node. GitHub's Actions terms
     (as we read them; not re-checked today) limit Actions to building, testing, deploying and publishing the project,
     and running a live game's checks there sits uneasily with that, so it is not planned; the owner would decide if
     it ever came to that.
- **Cross-engine parity:** a run played in Safari is checked in V8. Today's determinism bundle re-simulates goldens
  (command logs) in every engine but never re-runs the AI, so L0 adds golden leaderboard runs that the verifier checks
  in Chromium, WebKit and Firefox in CI, the AI's decisions included (6.5).

### 5.5 The free-plan budget and the hard stop

Estimated use per board player a day: 1.5 leaderboard runs (a start and an end each) and 3 board views.

| Free per day (resets 00:00 UTC) | Per board player a day (estimate) | Board players a day at 100% |
|---|---|---|
| Worker requests: 100,000 | 6 | about 16,700 |
| Durable Object requests: 100,000 | 7.5 (start, verifier, board, views; the season is fed in batches by alarms) | **about 13,300 (the limit)** |
| SQLite rows written: 100,000 | about 7, counting the later deletions | about 14,300 |
| SQLite rows read: 1.25 M (spike) or 5 M (pricing page) | about 20 | 62,000 or more |
| Durable Object duration: 13,000 GB-s | about 0.15 GB-s (1.5 checks of about 0.6 s at 128 MB, plus the other requests) | about 86,000 |
| Storage: 5 GB | a few KB kept per player | years |

- **The board's share:** at most 80% of each daily limit until Online-1 ships, then 40% (data in the Worker's vars),
  so the board alone serves **about 10,000 players a day now and about 5,000 later**. Real-time PvP on the same plan:
  about 245-350 matches a day.
- **The guard, in three steps:** joins stop at 60% of the share, new runs at 85% (an end is always accepted, so no run
  in progress is lost), and each board caps its own reads a day (players then see their cached copy). The state rides
  on every answer, and the game says it calmly: "The leaderboard is full for today. Runs count again after 01:00."
  (00:00 UTC in the player's time.)
- **Past the guard,** Cloudflare's own limits make further requests fail with an error. The board is then down until
  00:00 UTC, and the game is unaffected.
- **What can never cost money:**
  1. The account is on Workers Free with no payment method; the Free plan has no overage billing.
  2. Only free products are used: Workers and SQLite Durable Objects. A CI check (`npm run check:free`) reads
     `server/board.wrangler.toml` and fails on anything outside an allow-list: no R2, Queues, AI, Vectorize, Hyperdrive,
     Browser Rendering, Logpush, custom domains or routes (a domain costs money), CPU-limit settings (paid only) or
     `new_classes` (the paid Durable Object storage).
  3. No domain is bought: the address is the free `workers.dev` one.
  4. GitHub Actions cost nothing on a public repository; nothing runs on a schedule.
  5. The game never depends on the server, so a stop is never a broken game.

### 5.6 Rate limits and abuse

| Threat | Answer |
|---|---|
| Request floods | Client caching; a per-IP limit in the Worker (approximate, per isolate) and an exact one for joins in `AccountsDO` (salted IP hashes in memory only); the budget guard. The worst case is a board that stops until 00:00 UTC, never a bill |
| Many accounts, to get more counted runs or take call signs | 20 joins a day per IP hash and 2,000 a day in all; an account with no finished run 30 days after joining is deleted; every account still gets one counted run per difficulty and day |
| Forged or replayed runs | HMAC tokens, one end per attempt, a seed per run, the time window |
| Edited plans, levels or cards | The server builds the whole match itself; only the player's commands are accepted |
| Junk and oversized bodies | 64 KB, 2,000 commands, the extended whitelist |
| A perfect run computed in advance | A seed per run from the server |
| Searching moves offline during a run | No pause and the time window |
| Real-time scripts | The plausibility holds, then moderation by commit; residual (4.6) |
| Offensive names | Parts only, every pair vetted, a bad pair retired by commit |
| Harm between players | There is nothing to harm with: no chat, no profiles, no messages, no contact |

### 5.7 Identity without personal data

- **The secret:** 25 random characters from the spike's room-code alphabet (31 letters and digits, no 0/O or 1/I/L;
  about 124 bits), drawn with `crypto.getRandomValues` in the app layer when a player joins (never in the pure layers)
  and kept in the save. The server stores only its SHA-256, so a copy of the database cannot be used to act as anyone.
  The player sees it as the **board code**, in five groups of five.
- **Moving and recovery:** Settings › Leaderboard shows the board code with Copy, and "Enter a board code" on another
  device takes the place over. The save export carries the board too, and says so ("This code also moves your
  leaderboard place. Keep it to yourself."). A lost device without a code means joining again with a new call sign;
  the old one expires (below). A key pair kept unexportable in the browser (a18 research 2.6) is safer against theft
  but cannot be written down, so it loses children's places with their devices; M3 can add one to the same account
  later.
- **The call sign:** a first word from a list of things of the eight ages (five each), a second word from a list of
  creatures and trades, and a two-digit number the server picks from the free numbers of that pair (10-99, minus a
  short blocked list such as 14, 18, 28, 69 and 88, numbers used as hate or sexual codes; the copy pass completes it).
  The player rolls or picks each word; there is never a text field. The server stores
  word ids, so each viewer reads the call sign in their own language (item 6), and the pair plus the number is unique.
  A starting list for the copy pass:
  - Stone: Flint, Ochre, Antler, Tusk, Hearth. Bronze: Olive, Amphora, Laurel, Trireme, Copper. Medieval: Anvil,
    Quill, Drawbridge, Gauntlet, Candle. Gunpowder: Musket, Tricorn, Fuse, Galleon, Cannonball. Industrial: Piston,
    Rivet, Cog, Boiler, Gaslamp. Modern: Radar, Jeep, Morse, Periscope, Sonar. Future: Rover, Circuit, Magnet,
    Monorail, Jetpack. Cosmic: Comet, Crater, Orbit, Satellite, Telescope.
  - Bison, Hare, Marmot, Mole, Newt, Magpie, Pelican, Wombat, Ibex, Tapir, Stork, Lark, Kestrel, Osprey, Plover,
    Dormouse, Pika, Okapi, Gazelle, Hoopoe, Quail, Curlew, Ermine; Miller, Potter, Cobbler, Weaver, Mapmaker,
    Lamplighter, Beekeeper, Bugler, Farrier, Cooper, Gardener, Saddler, Clockmaker, Bookbinder, Locksmith, Tailor,
    Juggler, Shepherd, Thatcher, Wheelwright, Tinsmith, Signaller, Boatwright, Stonemason.

  The method is Ageborn's own (an object of an age, a creature or trade, a number: "Flint Marmot 27", "Musket Curlew
  61", "Comet Wombat 42"), not the stock adjective-plus-noun (copy guide). The row shows the first word's age emblem,
  which gives each name some colour with no personal data. Rules (content tests): no word equals a card, General,
  title, rank (item 9), frame, banner, arena, Daily difficulty, AI Commander name or a word of the found players'
  tables; every pair is checked across the join against the blocked list, while each word is vetted by hand (a crude
  substring check would also block "Compass"); a native reader vets each language's lists before it ships. About
  40 × 47 × 85 is about 160,000 call signs.
- **Joining** (Progress › Leaderboard › Join): pick a call sign, answer "What year were you born?" (a neutral wheel with
  no hint of the line; the answer stays on the device and only "13 or older" is kept, as a flag), read three short
  lines (what is sent, who sees it, how to leave), and tap Join. Under 13: "The leaderboard is for players 13 and
  older. You can still see where your runs would place, on this device only."
- **Leaving:** Settings › Leaderboard › Leave the leaderboard (one confirm) deletes the account and every row on every
  board, live or archived, before it answers; the device then forgets the board. Settings › Reset gains "Also leave
  the leaderboard" (on by default). Changing the call sign keeps the account.
- **Retention:** an account with no run for 13 months is deleted; a day board deletes itself 62 days after its date; a
  season keeps its top 100 for 12 months and drops every other row a month after its freeze; held runs and replays go
  with their board.
- **Deletion without the code** (a parent writes in): the owner forwards the call sign, and its account is deleted by
  commit (moderation list). No other proof is needed, since the board holds nothing else.

### 5.8 Privacy (not legal advice)

| Data | Where | Why | Seen by | Kept |
|---|---|---|---|---|
| The secret | the save; the server keeps its SHA-256 | proves the place is yours | nobody | until Leave |
| Public id (random, 64 bits) | server | joins your rows together | the API, as an opaque id | until Leave |
| Call sign (word ids and a number) | server | your name on the board | everyone | until Leave, or 13 months without a run |
| Joined and last-run dates | server | retention | nobody | as above |
| Runs: date, difficulty, your commands, result, points | server | to check a run and list it | the result: everyone; the commands: nobody | commands: deleted after the check, except the top 100 until the season's freeze plus a month; results: 62 days, the season top 100 for 12 months |
| Season standing | server | the season board | everyone | as above |
| The age answer | the device only | who may be listed | nobody | on the device |
| IP address | seen by Cloudflare to deliver requests | the join and flood limits use a salted hash in memory | nobody | never stored |

Not collected: name, e-mail, birth date, country, flag, avatar, profile name, device details, analytics, cookies.
Workers logging (`observability`) stays off, and the code logs only daily counts. The game makes no request to the
board at boot: the first one happens when a player opens the Leaderboard, or for a joined player the Daily card.

- **The owner becomes a data controller** for this small set of data (as A15.22 foresaw), with Cloudflare as the
  processor; Cloudflare publishes a data processing addendum for its customers (to read in L0, not checked here).
- **Basis:** the player's choice at Join, withdrawn by Leave. Players under 13 are never listed and send nothing, so
  no consent from a parent is needed (GDPR Art. 8; Denmark's age is 13 per the law research, tagged [K] there).
- **Rights:** access through "What the leaderboard holds" (`/v1/me`), correction by changing the call sign, erasure by
  Leave or by writing to the contact address.
- **Texts:** a short version in the Join sheet; the full one in Settings › About › Privacy, in plain words for a
  child, naming the owner's contact address (owner step 5) and Cloudflare.
- **The DSA:** names and results are built from fixed parts and game data, not content users write; the law research
  notes micro-enterprise exemptions in any case.
- **A lawyer:** A15.1 asks for a Danish lawyer before "any launch aimed at minors". This design keeps the data and the
  risk minimal; Datatilsynet's guidance is free to read. Whether to pay for a review is the owner's decision, and
  paying would be outside the free-only rule unless the owner decides otherwise.

### 5.9 Versions and deploys

- The Worker bundles the sim, AI and content of the release it ships with, plus the previous release's, and accepts
  runs from both content hashes, so a run in progress during a release still counts. An older version gets "A new
  version is ready. Reload to play for the leaderboard."
- The deploy job deploys the Worker from the same commit and on the same pushes as GitHub Pages (`main` and
  `claude/**`, which both publish the live site), so the two never drift. Pages never waits for it: a failed server
  deploy only turns leaderboard runs into practice until the next one succeeds, and `main` stays playable.
- Board-relevant content changes (the Generals' War Plans, the Daily's rules, the pairings) wait for a season's start
  where they can. A balance patch mid-day mixes two balances on that day's boards, which is accepted as small.

### 5.10 How the game talks to the server

- **Address:** `VITE_BOARD_URL` (public configuration, set in `pages.yml`, for example
  `https://ageborn-board.<subdomain>.workers.dev`). Empty means the board is off: no Leaderboard, and the Daily as
  today.
- **CORS:** `Access-Control-Allow-Origin` is exactly `https://simnyborg.github.io` (localhost only on a development
  Worker). Reads are plain GETs and writes are POSTs with `Content-Type: text/plain` and no custom headers, so the
  browser sends no preflight: a preflight would double every request against the daily quota.
- **Offline:** the board shows its last copy with its age ("Updated 2 h ago"); a run needs a connection at the start
  and at the end, and a finished run whose end cannot be sent is retried for the 10 minutes of slack, then counts as
  practice; joining and leaving need a connection and say so. Nothing ever nags: no notifications, no badges.
- **Portals:** Poki blocks every outside request (`market-portals.md`), so a portal build sets
  `PlatformAdapter.features.board` to false. A Poki-exclusive deal would therefore mean no board on Poki.
- **Apps (item 36):** the same server; the Capacitor origins join the allow list, and the board moves with the save.

---

## 6. What changes in the game and the repo

### 6.1 Code by layer

| Layer (owner) | Change |
|---|---|
| `contracts` (WP0, one bump) | `SaveDoc.board?` (6.4); `PlatformAdapter.features.board`; a `BoardService` interface injected into `app` (A16.21's `NetService` pattern, never into the sim); `MatchSetup.board?` (attempt, token, nonce); the session's `live` option without a persona and with free tempo |
| `core` (WP0, WP11) | `core/matchLoop.ts`: the per-tick bot loop out of `BattleSession.tick`, pure, used by the session and the server |
| `content` (WP1) | `raw/callSigns.ts` (word ids per list, the age of each first word, numbers 10-99, blocked numbers); `dailyModifiers.challenge.board` (the allowed pairings, the points table, best 10, the time windows, the plausibility values) |
| `meta` (WP7) | `meta/board.ts`: `todaysArmy(date)`, `boardRunConfig`, `dayPoints`, `seasonOf`, `seasonTotal`, call-sign checks, `localPlace`; `dailyOpponent` reads Today's army; the Daily's draw adds the army after today's draws |
| `app` (WP11) | `app/board/`: the service (simple requests, retries, the outbox, the cache), the Daily flow (start before VS, end after the result, a reload becomes "one more start"), the board code in Settings and the save export, Reset with Leave |
| `ui` (WP9) | The screens of 6.2 |
| `save` (WP8) | The new version, schema, frozen fixture, the export's line |
| `i18n` (WP1) | The strings of 6.3 and the call-sign words |
| `server/` (a new WP13) | 6.6 |
| CI and tools (WP12) | `check:free`, the parity tests, the server job, `tools/board-sweep.ts` (the pairings sweep) |

No change to the sim, the AI's play, the found players or Ranked. No `SIM_VERSION` bump: the run's seed changes the
match config, not a rule.

### 6.2 Screens

Budgets at 844 × 390, 844 × 340, 800 × 360 and 1280 × 720 first; Playwright at all four, with Reduce motion and the
colour-vision presets.

| Screen | Change |
|---|---|
| Progress (`ProgressScreen.tsx`) | A Leaderboard card: today's best place and the season's, or "Join the leaderboard"; it opens the sub-screen. Appears with the Daily (6 wins) and its first-seen caption |
| Leaderboard (new sub-screen) | Header: Back, "Leaderboard", the Today and Season tabs. Left: the day's setup (date, "Madame Tempest · AI", "You lead Captain Kettle's army", the modifier) and the Recruit, Veteran and Warlord segments. Right: Around you or Top 100; your row highlighted and pinned when it scrolls away; the not-listed row; calm empty and offline states. A secondary "Play the Daily" jump when a run is open |
| Join sheet | The call sign (two wheels and Roll; the number comes from the server), the birth-year wheel, three lines and More, Join as the one primary |
| Daily card and panel (Modes) | Today's army with a card preview; "Counts for the leaderboard" with its switch and one line ("No pause. It keeps running in another tab."); the done, practice, offline and one-more-start lines |
| VS | A small "Leaderboard run" chip; the AI labels unchanged |
| Result (`ResultScreen.tsx`) | Inside step 1, for leaderboard runs only: "Checking your run" turning into "134th today · Warlord" and the season place, which open the board at your row; or "Not listed: this run could not be checked." No new staged step (A15.13) |
| Settings | A Leaderboard section: the call sign (Change), the board code (Show, Copy, Enter a code), What the leaderboard holds, Leave the leaderboard, the privacy text; About and For parents lines |
| Profile | One row "Leaderboard: Flint Marmot 27 · 12th this season" (first to cut) |
| Dev pages | `?dev=1#screens/leaderboard` with fixtures for every state, for screenshots |

Motion (rows for the ui-plan catalogue): the rows slide in with a short stagger and your row lifts once; your place
counts to its number with ticks only when it improves, otherwise it appears calmly (MR-27's calm-loss rule); the call
sign stamps onto a plate at Join (Medium, under 2 s, skippable); Reduce motion fades instead.

```
+--------------------------------------------------------------------------------+
| <  Leaderboard                     [ Today ]   Season                           |
|--------------------------------------------------------------------------------|
| Daily, 14 March · Glass Armies     |  Around you      Top 100                   |
| Madame Tempest · AI                |  128  [o] Comet Wombat 42    412  Won 6:58 |
| You lead Captain Kettle's army     |  ...                                       |
| [Recruit] [Veteran] [Warlord]      |  134  [o] Flint Marmot 27    398  Won 7:31 | <- you
|                                    |  ...                                       |
|                                    |                        ( Play the Daily )  |
+--------------------------------------------------------------------------------+
  [o] the first word's age emblem
```

### 6.3 Strings (keys; English text; the copy pass may improve them)

| Key | English |
|---|---|
| `ui.board.title` | "Leaderboard" |
| `ui.board.today` / `ui.board.season` | "Today" / "Season" |
| `ui.board.aroundYou` / `ui.board.top` | "Around you" / "Top 100" |
| `ui.board.you` / `ui.board.notListed` | "You" / "You (not listed)" |
| `ui.board.points` | "{n} points" |
| `ui.board.won` / `ui.board.notWon` | "Won {time} · Base {pct}%" / "Enemy base {pct}%" |
| `ui.board.empty` | "No runs yet today. Yours could be the first." |
| `ui.board.join` | "Join the leaderboard" |
| `ui.board.join.body` | "Your call sign and your Daily results go on the leaderboard. Nothing else about you is sent." |
| `ui.board.join.age` | "What year were you born?" |
| `ui.board.join.under13` | "The leaderboard is for players 13 and older. You can still see where your runs would place, on this device only." |
| `ui.board.callSign` / `ui.board.roll` | "Call sign" / "Roll" |
| `ui.board.taken` | "Taken. Roll again or pick other words." |
| `ui.board.joined` | "You are {sign}." |
| `ui.board.runCounts` | "Counts for the leaderboard" |
| `ui.board.runRules` | "No pause. It keeps running in another tab." |
| `ui.board.practice` | "Practice. Your leaderboard run at this difficulty is done." |
| `ui.board.offline` | "Offline: this run is practice." |
| `ui.board.oneMore` | "Your run did not finish. You can start once more today." |
| `ui.board.checking` | "Checking your run" |
| `ui.board.placed` | "{place} today · {difficulty}" |
| `ui.board.held` | "Not listed: this run could not be checked." |
| `ui.board.full` | "The leaderboard is full for today. Runs count again after {time}." |
| `ui.board.update` | "A new version is ready. Reload to play for the leaderboard." |
| `ui.board.code` / `ui.board.code.body` | "Board code" / "It moves your call sign to another device. Keep it to yourself." |
| `ui.board.code.enter` | "Enter a board code" |
| `ui.board.myData` | "What the leaderboard holds" |
| `ui.board.leave` / `ui.board.leave.confirm` | "Leave the leaderboard" / "Your call sign and every result are deleted from the leaderboard. This cannot be undone." |
| `ui.board.info` | "Your first Daily run at each difficulty counts. Everyone fights the same General with the same army that day. A win scores 100, 200 or 300 by difficulty, plus up to 100 for a fast win and up to 100 for the base you kept. The season adds up your best 10 days of the month. Every run is replayed on our server before it is listed." |
| `ui.board.privacy` | The full privacy text (5.8), in plain words |
| `ui.parents.board` | "The leaderboard is off until a player joins it. It shows a call sign made of preset words and Daily results, nothing else. Players cannot contact each other. Leave the leaderboard deletes everything it holds." |
| `ui.ai.boardReal` | "The leaderboard lists real players who joined it." |
| `callSign.first.<id>` (40) / `callSign.second.<id>` (47) | The words of 5.7 |

Places use the locale's ordinal rules. Glossary additions for `docs/copy-guide.md`: **Leaderboard** (the board of
Daily results), **leaderboard run** (the run that counts), **call sign** (the public name of two words and a number),
**board code** (the code that moves it).

### 6.4 Save

```ts
// SaveDoc vN: N is the next free version at build time (item 9/1 plans v17). Additive: absent until a player joins.
board?: {
  secret: string;                                   // the board code (25 characters)
  publicId: string;
  sign: { a: string; b: string; n: number };        // word ids and the number
  joinedAt: number;
  runs: { date: string; difficulty: DailyDifficulty; attempt: string;
          status: 'started' | 'sent' | 'listed' | 'held' | 'practice'; points?: number; place?: number }[];
                                                    // this season and the last
  outbox: { attempt: string; token: string; date: string; difficulty: DailyDifficulty;
            commands: TimedCommand[]; claim: { winner: Side | null; reason: string; tick: number; hash: number } }[];
                                                    // at most 3, sent while the time window lasts
  seasons: { key: string; place: number | null; points: number }[];  // the last 12
};
flags['board.age13']                                // set on the device when the age answer allows listing
```

The step is additive (`up` only raises `v`), with a frozen fixture. The export carries `board` with its line; an
import replaces the board as it replaces the save; the board's cached copy lives under its own localStorage key, not
in the save.

### 6.5 Tests

| Where | What it proves |
|---|---|
| `meta/test/board.test.ts` | Today's army is never the opponent's own; every date's modifier, General and seed are unchanged over 400 dates; `boardRunConfig` is a pure function of (content, date, difficulty, nonce) and ignores the save; A6.8's Legendary rule reads Today's army; no new-player mistakes; the points table and its examples; equal points share a place; best-10 totals; season keys; call-sign checks |
| `core/test/matchLoop.test.ts` | The session and the headless loop give the same log and hash on 50 recorded runs (fake view, manual clock), with emotes, a Retreat and every command kind |
| Determinism bundle (CI, three engines) | Golden leaderboard runs recorded in Chromium: the verifier reproduces their hashes in Chromium, WebKit and Firefox, the AI's decisions included |
| `content/test` | Call-sign word ids are unique; no word equals a card, General, title, rank, frame, banner, arena, difficulty, AI Commander name or found-player table word; every pair passes the blocked list across its join in each shipped language; names fit a row at 844 × 340 |
| `meta/test/onlinePlayer.test.ts` | `onlineTag` never yields a space, so no found player ever looks like a call sign |
| `server/test` (Node or workerd) | Join is idempotent; one counted run per difficulty and date; one more start only after an unfinished run; tokens cannot be forged or reused; an end before the floor or after the deadline is refused; opponent commands are ignored; an edited command is refused; a claimed win the re-simulation calls a loss lists the loss; the holds; ordering, ties, top and around you; season totals; Leave removes every row everywhere; retention alarms; the guard's three steps; CORS only for the listed origins; only simple requests are needed |
| `server/test/adversarial.ts` | In the spike's style: forged tokens, replayed ends, dates outside the window, other people's ids, floods and junk bodies neither throw nor reach a board |
| `npm run check:free` | The Worker config uses only the allow-listed free bindings |
| e2e (Playwright with a local `wrangler dev`) | Join (roll, age), a run that ends with a Retreat is listed as a loss, the Result line, both views, an offline run is practice, Leave removes the row; captures at the four viewports and under Reduce motion |
| Copy and honesty | No "free" and no em dash in the new strings; no rating, rank or trophy beside the board; no quick-chat line mentions the leaderboard; the About and For parents lines exist; item 9/1's "no leaderboard route" narrowed to "no route lists simulated players, trophies, ratings or ranks" |

### 6.6 The repo: the server package, CI and secrets

- `server/` becomes the production package (renamed `ageborn-server`, its own `package.json` and lockfile as today, so
  the game's root `package.json` and lockfile stay untouched): `server/board/` (the Worker and its four objects),
  `server/shared/boardRun.ts` (the verifier), `server/board.wrangler.toml` (Worker `ageborn-board`, SQLite objects
  only, the vars for the budget shares and allowed origins, no secrets) and `server/board/moderation.ts`. The spike's
  relay files stay as they are for Online-1. It reaches `src/` through the existing `@/*` alias; `tools/lib/plans.ts`
  is not needed (the board's plans come from content).
- **CI** (WP12): a `server` job in `ci.yml` (typecheck, tests, `check:free`, parity) when `server/**` or `src/**`
  change; a `deploy-server` job in `pages.yml` on the same pushes, independent of the Pages jobs: `npx wrangler deploy
  -c board.wrangler.toml`, then a smoke call to `/v1/status` that checks the content hash.
- **Secrets, only through the platforms:** `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in GitHub's Actions
  secrets (owner steps 3-4); `ATTEMPT_KEY` (the token key) in Cloudflare's Worker secrets, made on the first deploy by
  piping `openssl rand -hex 32` into `wrangler secret put`, so the value never appears in a log, the repo or a chat.
  The client holds no secret, and the board's address is public configuration. Fork pull requests get no secrets and
  never deploy.
- **No admin route and no admin secret at launch:** moderation and deletion requests go through
  `server/board/moderation.ts` and a normal deploy; `BOARD_MODE` (`open`, `readonly`, `off`) in the vars is the
  switch.
- **Ownership:** a new WP13 owns `server/**`; B2's layer table gains `server` (may import contracts, core, sim, ai,
  content and meta; never DOM, ui, render or app).

### 6.7 Documents to amend (for the lead)

`CLAUDE.md` (the "v1 is offline" line: the leaderboard as the one online feature; the online preview section: the
board lists only real players), DESIGN A6.1 (an optional anonymous board key), A7.1 (About and For parents lines),
A9.1 and A15.7 (Today's army, leaderboard runs), A15.13 (the Result line inside step 1), A15.17 (Daily leaderboards at
the release, opt-in, per difficulty, a top 100 on each), A15.22 (the GitHub board row answered), A16.21 (verification:
in a Durable Object if the probe allows, else the sliced fallback), A16.24 and A18.10 (Online-2 and M6 lose the Daily
board; M5 gains the Ranked board), B2 (the `server` layer, `core/matchLoop`), B8 (the board in the save and the
export), B11 (`features.board`), B13, B14 (`server/`), B15, C2 (WP13), the copy guide's glossary, and item 9/1's
honesty test.

---

## 7. What the owner must do

**Soon, before the probe (about 15 minutes).** These are the steps A18.10 lists for M2, done earlier; online play
will reuse them.

1. Go to https://dash.cloudflare.com/sign-up, sign up with your e-mail and confirm it. Stay on the Free plan. Do not add
   a payment method or pick a paid plan. If a page asks for a card, stop and tell Claude.
2. When Cloudflare asks for a `workers.dev` subdomain, pick a neutral one such as `ageborn`. Players' browsers will call
   that address, so do not use your own name.
3. In Cloudflare: My Profile, API Tokens, Create Token, the template "Edit Cloudflare Workers", choose your account,
   Continue to summary, Create Token. Copy the token. Then copy the Account ID from the Workers & Pages overview (on
   the right).
4. On github.com/SimNyborg/ageborn: Settings, Secrets and variables, Actions, New repository secret. Add
   `CLOUDFLARE_API_TOKEN` with the token and `CLOUDFLARE_ACCOUNT_ID` with the id. Tell Claude "Cloudflare er klar".

**Before the release.**

5. Make a separate e-mail address for the game with any free mail service, and tell Claude the address. It goes into
   the privacy text as the contact for questions and deletion requests, so your own address stays private.
6. Answer the three questions in section 9.

**At the end (about 20 minutes).**

7. On a PC and a phone: open Progress, Leaderboard, join on both, play a Daily run on each and find your places. Then
   press Leave on one device and check that its call sign is gone on the other.

**Why it costs nothing:** the Workers Free plan needs no card and has no overage billing; past a limit the board stops
until the next day. Only free Cloudflare products are used, and a CI check fails on anything else. No domain is bought.
GitHub Actions are free for a public repository. The game never depends on the server. The one way to pay would be to
add a card or upgrade the plan yourself, and nothing here ever asks for that.

---

## 8. Plan, size and risks

### 8.1 Phases

| Phase | What | Ends with |
|---|---|---|
| **L0** measure and probe (nothing for players) | `core/matchLoop` and the verifier as a prototype; parity on 50 recorded runs in three engines; CPU per check in Node at tiers II, V and VIII over 100 runs; the size of a run's commands; the Worker bundle with two versions and its cold start; the pairings sweep (56 pairs, three tiers, 100 seeds each, about an hour on the shared machine); the probe Worker on the owner's account (owner steps 1-4): the CPU limit, the dashboard's duration, EU jurisdiction, cold start | The go/no-go below, told to the owner in plain words |
| **L1** server | Routes, the four objects, identity, call signs, runs, verification (and the fallback the probe picks), views, seasons, the guard, retention, CORS, unit and adversarial tests | Server tests green locally |
| **L2** rules and plumbing | The WP0 bump; content (call signs, board rules, pairings); `meta/board.ts`; the save version; `app/board` (service, outbox, Daily flow, board code); the live run without a persona | Unit and parity tests green; dev builds play leaderboard runs against a local server |
| **L3** screens and motion | Progress card, Leaderboard, Join sheet, Daily panel, VS chip, Result line, Settings, Profile row, dev fixtures | Screenshots reviewed at the four viewports |
| **L4** words and art | About 40 strings and 87 words; the vetting and the joins check; the AI-tells pass; the privacy and For parents texts; emblems and row plates in the existing UI kit | The copy review |
| **L5** CI and deploy | The server job, `check:free`, the deploy job, the smoke check, the e2e with `wrangler dev` | First production deploy; the board live but switched off for players (`BOARD_MODE=off`) until L6 |
| **L6** review and the owner check | REVIEW job with the AI-tells pass, an adversarial run against the deployed Worker, fixes, `BOARD_MODE=open` in the release, owner step 7 | Ships with the release |

**L0 go/no-go, written before the run.** Go only if all hold:

1. The verifier reproduces 100% of the recorded runs' hashes in Chromium, WebKit and Firefox.
2. A check fits the measured CPU limit in one request, or the sliced fallback needs at most 100 requests per checked
   run.
3. The Worker with two bundled versions is at most 1 MB gzipped and starts within the platform's start-up limit.
4. At least 40 of the 56 pairings fall inside the difficulty bands of 4.2.

On a fail: (1) is a determinism bug to fix before anything else; (2) picks branch 2 of 5.4 and lowers the capacity
figures told to the owner; (3) drops the previous-version bundle (cut 3); (4) shrinks the pairing list as data.

### 8.2 Effort (agent-days)

| Phase | Days |
|---|---|
| L0 measure and probe | 2 |
| L1 server | 6.5 |
| L2 rules, save, client service | 4.5 |
| L3 screens and motion | 5 |
| L4 words and art | 1.5 |
| L5 CI and deploy | 1.5 |
| L6 review, hardening, owner check | 2 |
| **Total** | **about 23 (20-27)** |

After L0, three tracks run in parallel (SERVER: L1 and L5; RULES: L2; UI: L3 and L4), about two weeks of calendar
time. For comparison, option (a) is about 45-70 agent-days and depends on players being online.

### 8.3 How it fits the work in flight

- **Signatures drops 1 and 2** (release run 2 and its merge now; drop 2 being built): L0's measuring needs the machine
  only for about an hour (the sweep) and runs between gate batches. L1 and L5 touch only `server/` and CI, so they run
  beside the drops. L2's contract change joins the next WP0 bump the lead schedules, after drop 1 ships. Every release
  changes the content hash; the deploy job keeps the server in step and accepts the previous version for runs in
  progress. A drop switched on mid-month mixes two balances on that day's boards; switching on at a month's start
  avoids it.
- **Item 56** (backdrops, WORLD-D job 6): no shared files; the Leaderboard uses UI components, not scenes.
- **Item 15** (Future and Cosmic merge, design in progress, `docs/design-history/item15-merge-future-cosmic.md`): it
  changes the Daily's windows, the Generals' War Plans and the content hash, so the pairings sweep runs again after the
  merge, and the first season should start after the merge ships (or accept one re-sweep). Call-sign words are ids,
  not age ids, so the merge renames nothing; only the emblem of the Future and Cosmic words may change.
- **Items 1 and 9** (ranks and rating, save v17): independent, and the board shows neither. Their "no leaderboard
  route" test narrows (6.5). Leaderboard runs are Daily wins and count for ranks and the War Chest as Daily wins do.
  If both build at the same time, one WP0 bump and one save version serve both.
- **Item 34** (live matches): reused for the no-pause run, without a persona.
- **Item 6** (every major language at the end): the call signs read in the viewer's language from their ids, and each
  language's word lists need a native reader and the joins check.
- **Items 35 and 36:** independent; the apps add their origins.
- **Online-1 later:** reuses the package, deploy, identity, call signs, guard and screens, and adds the Ranked board
  (about 3-5 agent-days on top of it).

Recommended order (reversible): owner steps 1-4 and L0 now; L1 in parallel; L2 and L3 after signatures drop 1 ships;
L4 to L6 before the release.

### 8.4 Risks

| Risk | Answer |
|---|---|
| The Free plan gives a Durable Object only 10 ms per request (untested) | The L0 probe decides; branch 2 of 5.4 keeps the board honest at a lower capacity (about 1,000-2,000 players a day) |
| The AI decides differently in Safari or Firefox than in the server's V8 (untested: no golden re-runs the AI today) | L0's parity in three engines; a mismatch holds the run (never a wrong result) and is a bug to fix |
| Tool-assisted runs or real-time scripts | A seed per run, no pause, the time window, the holds, no rewards, moderation by commit; residual risk accepted (4.6) |
| Frequent releases change the content hash | Two versions accepted; the deploy follows every Pages deploy; a failed deploy only makes runs practice |
| A thin board at launch | Honest empty states; never padded; Around you works with any number of players |
| The board beside the preview (a small board while Ranked finds players in seconds) | No counts or percentiles; never padded; it ends when Online-1 replaces the found players; the owner knows (3.3) |
| Privacy and children | Opt-in, 13 or older to be listed, parts-only names, no personal data, Leave, retention; not legal advice; A15.1's lawyer line stays the owner's call |
| A flood or a sudden crowd uses the quota | The guard turns the board read-only until 00:00 UTC; never a bill |
| Cloudflare changes its free plan | The guard and `BOARD_MODE=off` by commit; the game works without the board |
| Lost devices | The board code and the save export; otherwise join again (the old entry expires) |
| Some days are hopeless or trivial | The L0 sweep and data exclusions; three difficulties |
| Players dislike leading someone else's army (question 3) | The army preview on the Daily card, practice runs, and question 3's other choice |
| Portals that block outside requests | The board is off there (`features.board`) |
| The single `AccountsDO` | A few starts a second at most at these rates; shard by the secret's hash later if needed |

### 8.5 What to cut, in this order

1. The Profile row.
2. The "Last season" view (keep the current season).
3. The previous-version bundle: accept only the current version, and give a run that spans a deploy one more start.
4. The place count-up on the Result (a fade instead).
5. The age emblems on rows.
6. Entering a board code (move the board with the save export only).
7. Changing the call sign (pick once; Leave and join again).

Never cut: the server's re-simulation of every listed run (or of every top-100 run under branch 2); names from parts
only; opt-in; Leave deletes everything; the guard and `check:free`; no bots, counts or percentiles; the L0 probe.

---

## 9. Questions for the owner

1. **What should the leaderboard rank at the release?** **Recommended: the Daily Challenge**, with a board for each day
   and one for each month, and Ranked gets its own board when real online play arrives. Other choices: build real
   online Ranked before the release (about 45-70 agent-days more; the free plan holds a few hundred online matches a
   day; the "found players" in Ranked are replaced by real players or by opponents marked AI), or wait with the
   leaderboard until real online play.
2. **Who is on the leaderboard?** **Recommended: only players who choose to join.** Nothing is sent before that, and
   players under 13 see where they would place on their own device only. Other choice: every Daily player is listed
   unless they say no (a fuller board, but it sends results, children's included, without asking first).
3. **Should everyone lead the same army in the Daily?** **Recommended: yes**, one General's War Plan for everyone each
   day, so the board measures skill and nothing else. Other choice: your own War Plan at level 7, as today. That gives
   more choice, but players with more cards have an edge, and an edited save can bring any card.

---

## Kort resumé til ejeren

Du har bestemt, at den offentlige rangliste skal være klar til udgivelsen. Her er planen.

**Hvad ranglisten viser.** I dag spiller man Ranked mod computeren, selv om det ligner rigtige spillere. Derfor kan en
rangliste over Ranked ikke være ærlig endnu. Den ville vise, hvem der har spillet mest mod computeren. Og de
"spillere", man møder i Ranked, ville aldrig stå på listen.

Mit forslag: Ved udgivelsen er ranglisten for Daily Challenge. Alle spiller den samme kamp hver dag: samme modstander,
samme regler og samme hær. Serveren spiller hver kamp igennem igen og tjekker den, før den kommer på listen. Der er
en liste for hver dag og en for hver måned. Når rigtigt online-spil kommer, får Ranked sin egen liste på den samme
server. Indtil da fungerer Ranked præcis som i dag.

**Sådan virker det for spilleren.**
- Man vælger selv at være med. Før det sendes der intet.
- Man får et kaldenavn af to ord og et tal, for eksempel "Flint Marmot 27". Ingen kan skrive grimme navne.
- Den første kamp på hver sværhedsgrad hver dag tæller. Den kan ikke sættes på pause, ligesom i Ranked.
- Børn under 13 kommer ikke på listen. De kan se, hvor de ville ligge, men kun på deres egen enhed.
- Én knap sletter alt, hvad ranglisten ved om dig.
- Ranglisten giver ingen belønninger. Den viser bare, hvor godt du klarer dig.

**Hvad det koster.** Intet. Serveren kører på Cloudflares gratis plan uden betalingskort. Bliver grænsen nået en dag,
holder ranglisten pause til næste dag. Det kan aldrig blive til en regning. Spillet virker også uden serveren.

**Det vi ikke ved endnu.** Vi ved ikke, om den gratis plan giver nok regnekraft til at tjekke en hel kamp ad gangen.
Det første skridt er en lille test på din konto. Hvis svaret er nej, tjekker serveren kun de bedste kampe, og
ranglisten kan så klare færre spillere om dagen.

**Hvad du skal gøre (ca. 15 minutter, snart):**
1. Opret en gratis konto på dash.cloudflare.com. Vælg ikke et betalt abonnement, og tilføj ikke noget betalingskort.
2. Vælg et neutralt navn til din workers.dev-adresse, for eksempel "ageborn". Ikke dit eget navn.
3. Lav en API-nøgle: My Profile, API Tokens, Create Token, skabelonen "Edit Cloudflare Workers". Kopiér nøglen og dit
   Account ID.
4. Læg dem på GitHub som to hemmeligheder: CLOUDFLARE_API_TOKEN og CLOUDFLARE_ACCOUNT_ID (Settings, Secrets and
   variables, Actions). Skriv så "Cloudflare er klar" til Claude.
5. Før udgivelsen: lav en separat e-mailadresse til spillet. Den skal stå i teksten om privatliv.
6. Til sidst: prøv ranglisten på PC og telefon.

**Tre spørgsmål til dig** (mit forslag først):
1. Skal ranglisten ved udgivelsen være for Daily Challenge, og Ranked komme senere? Forslag: ja. Alternativet er at
   bygge rigtigt online-spil først. Det tager meget længere tid, og den gratis plan kan kun klare få hundrede
   online-kampe om dagen.
2. Skal man selv vælge at komme på listen? Forslag: ja. Ellers sendes alle resultater, også børns, uden at spørge.
3. Skal alle spille med samme hær i Daily Challenge? Forslag: ja, så det er dygtighed, der tæller. Ellers har spillere
   med mange kort en fordel.

**Omfang.** Cirka 23 agent-dage. Med tre spor på samme tid tager det cirka to uger. Det passer ind ved siden af det
arbejde, der kører nu.
