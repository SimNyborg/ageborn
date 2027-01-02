SHIP (7f458d2e)

# R8 FLOWS, SAVES AND PERFORMANCE

Candidate `main-ipy06f` at `7f458d2e` against live R7 (`main` at `af76cfbe`). Both are production builds served under
`/ageborn/` in Chromium. `?dev=1&game=1` was used only to reach a state or to read the save; it does not change the game.

Nothing in this dimension blocks R8.
- **Saves:** R7 saves open in R8 unchanged, and R8 saves open in R7 unchanged, with `SAVE_VERSION` 18 on both.
  Voices follows the old narrator switch.
- **Reload and offline:** reloads mid-battle, on the Result and during a capsule lose nothing, and the game plays
  offline after its first load, as R7 does.
- **Replays:** replays recorded in R7 play in R8.
- **Voices:** the narrator and the announcer never spoke at the same time in five real matches.
- **Keyboard:** everything R7 had still works, and Escape now also resumes the Pause.
- **Memory:** unchanged. The announcer adds about 52 KB once.

## Checks run

| Check | Result |
|---|---|
| **Saves made in a real R7 build**: (a) a fresh profile played through three matches, the capsules and the forced upgrade; (b) R7's own `?tester=1` "everything" (maxed) and (c) "midGame" profiles, each followed by one Ranked battle in R7 so they carry an R7 replay | — |
| R7 save opened in R8 (localStorage moved across, since the two builds have different origins) | **0 differences** in the whole save object for all three, `v` 18 → 18, same localStorage keys, no console error |
| R8 save opened in R7 after a rollback: each profile plays one Quick Battle in R8, then R7 opens it | **0 differences** (matches 4, 152 and 98 carry over), `v` 18, no unreadable notice, no error. R8 adds no key R7 does not know |
| Voices | R7 with Voices off (`settings.narrator: false`) → R8's Settings shows Voices off and **no announcer file is fetched** at the countdown. With Voices on, R8 fetches the six battle lines and says them |
| **Replays recorded in R7**, opened in R8 from Profile › Last matches | both open and play (clock 0:02 → 0:06 of 2:30 and 3:02), no error. Shot `r8-flows/r7-replay-in-r8.webp` |
| **A new player's first five matches** at 667 x 375, real touch, the tutorial's ring tapped as a player would (real time for the first two matches, fast-forwarded in the middle of matches 3-5). Every voice file's playback logged | **narrator and announcer overlapped 0 times** (the only overlaps were the menu music under "Three… Fight"). The announcer stays silent through both tutorial matches, then says the countdown and "Defeat." in matches 3-5. The narrator's lines (first evolve, first victory, first Legendary, the unlocks) came on their own. No error |
| The turret hint | fired in match 2 (Bronze) as "Their turret shreds melee. Hold, then push together.", 3 melee deaths to a turret before it. The advice fits whatever cards the player has (R7 named Pebblers in the Bronze Age) |
| The Result with the war's ledger (matches 3-5) | the ledger sits in the recap panel on the left. "Open capsule" stays the primary button at the bottom right and is never covered. Result → capsule → Home took 3-5 taps, as before (match 4: 15 taps, all on the capsule show itself before its Skip showed). The first upgrade (after match 2) and Make your General (after match 1) came up as in R7. Shots `r8-flows/m1-result-667.webp`, `m3-result-ledger-667.webp` |
| **Reload mid-battle** (midGame profile) | R7 and R8 alike: the battle does not count, the save is unchanged, and the game starts again cleanly |
| **Reload on the Result** | the result is already saved (matches 97 → 98, capsule added) and the reload keeps it, in both builds |
| **Reload during a capsule** | the show's record survives (`ageborn.capsuleShow`), the show comes back after the reload, and the capsule opens once: Amber +800 once, the slot gone once. Same in both builds |
| **Offline after the first load** (network cut on Home, then a Quick Battle) | both builds start the battle and reach the Result. The failed fetches (136 on R7, 164 on R8, including the announcer's lines) fall back silently; no page error |
| **Keyboard**, 1280 x 720 | the same in both: 1 trains, the arrow keys pan, P pauses. **Escape now also resumes from Pause in R8** (R7: it did nothing), and Escape still pauses. The Home tab order is the same 7 stops in both (finding 2) |
| **Memory and frame time**, Full War at 667 x 375 with autopilot, sampled at set ticks: once at 4x CPU throttle and scale 2, twice unthrottled at scale 1 | JS heap after GC is the same: R7 44.5 / 51.2 / 53.0 MB, R8 44.8 / 51.9 / 53.2 MB (throttled); unthrottled 47.5-51.8 against 47.7-51.4 MB. Decoded images: 349 against 354 MB (throttled run), 187-188 against 177-187 MB. Frame time is software WebGL in a loaded container and swings more between runs of the same build (87 → 173 ms median at tick 2,000 on R7) than between builds. No sign of a regression, but it proves nothing about a real phone |
| **What the announcer adds to the download** | its files were in R7 already but never fetched. In R8 the first non-tutorial battle's VS fetches six lines, **53 KB** (Ogg; Safari gets the M4A set, 59 KB for all seven lines), once, then cached. "Legendary" (16 KB) comes with the first Legendary reveal. Nothing on the first load |
| First load at 844 x 390 (150 ms RTT, 1.6 Mbps, 4x CPU, empty cache), to Home's Battle | transfer 1,958,197 → 1,983,045 bytes (+1.3 %), 84 requests in both. Times overlap (R7 25-39 s, R8 20-35 s on this loaded box) |
| Bundle | JS and CSS +7.2 % raw, +5.9 % gzip. Most of it is `drops.js` (+521 KB raw, +109 KB gzip), which is not on the first load (above) |

## Findings

1. **fix soon: `drops.js` grew 23.5 % (2.21 → 2.73 MB, gzip 465 → 575 KB).** It is lazy, so the first load grows only
   1.3 %. But it loads later on a slow phone, and I did not break down what grew. Fix: check with the bundle's
   sourcemap what the 521 KB is. If it is content behind a switch that stays off (the drop 3 rows, the Samurai Age),
   give it its own chunk behind that switch, as `signatureDrop3` already has.

2. **nit, as in R7: Tab on Home never reaches the tab bar.** The 7 stops are: unlock card, page, trophies, Settings,
   format, deck A, Battle, and round again. Army, Capsules, Progress and Customize cannot be reached by Tab in either
   build. Fix: make `.ui-tabbar__tab` focusable (it is a button; check for `tabindex="-1"` or an `inert` wrapper
   around the tab bar).

3. **nit, watch: one Battle tap on Home did not start match 5** in one of two full five-match runs. The Home screen
   showed no search and no overlay. From the saved state just before match 5 it started 3 times out of 3 (search
   20-33 s), so I could not reproduce it. If a tester reports "Battle did nothing", this is where to look.

4. **not exercised:** the first *win* after the tutorial (the narrator's first victory against the announcer's
   "Victory!"). My scripted player lost matches 3-5. The announcer's hold for the narrator's moments is in the code
   (`holdAnnouncer`) and its e2e spec passes, but I did not hear it in a run.

## Not checked

WebKit and a real phone (the memory and frame numbers come from software WebGL). A maxed save's Full War to the Cosmic
Age (my Full War runs ended at about 4 minutes, when a base fell).
