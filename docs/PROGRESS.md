# Progress

Newest entry first. Each session appends what it finished, what is next, and anything the owner must do.

## 2027-01-02: R12 is live (whole bases on every screen, small phones, a steadier drag)

**Released.** `main` was fast-forwarded from `5583ddaa` (R11) to `9bf2f8dc` at 16:18 UTC; Pages run 53323575733 deployed the live game and the owner preview. Seven local reviewers and three skeptics read it: six said SHIP, one FIX for two unsteady tests, both fixed before the push; an eighth read the camera's last change twice (SHIP both times; its two fix-soon findings are in).

**What players get:**
- **Bases show whole.** On phones each base gets the room its own height needs (Medieval, Industrial and seven skins stood up to 34 lu behind the corner panels); low bases are as before. On computers an evolve's close-up keeps the base's top in view.
- **A steadier drag.** Dragging away from a base never moves the view more than about 4 times as fast as the finger (up to 12 times on a low phone in the version before the last review, 5.5 in R11). Zoomed out, a base is no longer shrunk twice. After a pinch the finger that stays no longer throws the view.
- **Small phones:** the name in Customize, the price and the Fort's trophies in Army, the rarity in card detail, the epithet on VS, the ring and the recap on the Result, the ranked search's tip at Home.
- **The stars still to win** are dark wells with a light rim, on the Result, the map, the level sheet and in Conquest.
- **The wave tip** ("units sent one by one") stays away from a player who gathers an army on Hold; one whose troops stand at the flag alone still gets it.
- **Tempest** no longer fires a lane power at a target that is about to fall, nor on top of its own cast. It plays differently in about two of three matches and is at most about 2 points weaker.

**Off behind switches (no change for players):** drop 1, drop 2, drop 3, the merged Future (MERGE15 pushes 57 and 58: its switch-on day is now short, one switch, the save step, the matrices, the pins), the Samurai Age, the leaderboard, level marks, the upgrade paths.

**CI.** Run 53319159770 on `9bf2f8dc`, eighteen machines, 36 minutes: 1,733 passed, 0 failed, 1 flaky (`customize.spec` in WebKit, passed on retry), 215 skipped. The candidate before the camera's last fixes (`872fa394`, run 53314568978) was green too: 1,732 passed, 0 failed, 2 flaky.

**A crash that was not ours.** CI's WebKit lost the page in "reload keeps state". 0 of 40 on R11 against 3 of 40 on R12 looked like a fault of R12; 120 more tries each gave 6 and 6, every one with the same assertion in the WPE build's GL loader (`docs/decisions.md`). The test survives it now and still asks for the save.

**In the R13 line already:** the camera's last nits (a zoom keeps the home base at the edge; fingers lifting from a pinch neither tap nor swipe).

**In work:** SMALL-FIXES-5 (twelve items, three new phone sizes in the sweep), BALANCE-WINDOW-1 (33 cards, in confirmation).

**The owner must do:** nothing for R12. Open decisions: the unique troops of drop 1 (the critical path), drop 2's formations, level marks, the Samurai art sample, the Samurai music, and the lead-a-troop trial on a phone.

## 2027-01-02: R11 is live, with R10 in it (Back, Hold and Charge from battle 2; a closer battle on computers; fairer War Path levels; the Result fits every phone)

**Released.** `main` was fast-forwarded from `57e3e64c` (R9) to `5583ddaa` at 12:59 UTC; Pages run 53300711727 deployed the live game and the owner preview. R10 (`bdd2fad4`, two reviews SHIP) was never released by itself: its test run was still going when R11 was ready. R11 has two cloud release reviews, both SHIP (`docs/reviews/r11-*.md` on the reviewers' branches), and two local code reviews of what it adds to R10.

**What players get:**
- **A new player's first battle** has three buttons fewer. Back, Hold and Charge come in battle 2, with a ring and one short line (the owner's answer).
- **On computers** the camera stands closer: troops, bases and effects are 17% larger (the owner's answer, given in the builder's session).
- **War Path:** four levels stood like a wall and are easier: Bronze levels 3 and 7 and Gunpowder level 3 are one tier lower, and Pip opens the Gunpowder Age instead of Moss. At tiers VIII to X the AI puts at most one base turret up on spare gold. The level sheet says how the General plays.
- **After a loss** against an army that held the line, the tip names a siege troop the player owns, or says "Tap Hold, gather your army, then Charge together." It stays away from a player who did gather.
- **The match story** under a War Path level fits every phone from 568 x 320; since R8 its text had run over its line there.
- **Small phones:** larger touch targets in the Army band; the arena chip and the wallet caption clear of their neighbours; every loss tip reads whole.
- **Safety:** each of the battle's listeners is guarded on its own, so a fault in one cannot stop the battle or the others.

**Balance:** no rule or number moved but the four levels and the top tiers' turrets, both in R10. R11 plays as R10 in 534 of 534 matches, all War Path levels on both difficulties among them (`SIM_VERSION` 10.1.0, `SAVE_VERSION` 18).

**Off behind switches (no change for players):** drop 1, drop 2 and its bots (with its switch-on day written as steps), drop 3, the merged Future, the Samurai Age, the leaderboard, level marks, the upgrade paths.

**CI.** Run 53296872273 on `5583ddaa`: 1,689 passed, 125 skipped, 3 flaky (two are the WebKit page crash of R6 to R9, in `memory.spec`; one a slow first frame in `hud.spec` at 800 x 600; all passed on retry). The browser suite now runs on eleven machines at once (`docs/decisions.md`): 35 minutes instead of 2 h 15 min to 3 h 45 min.

**A fault stopped before release.** With the stance in battle 2, battle 1's stall guard ("Tap Charge to attack their base.") came along and stood there for the rest of the match for a player on Hold, over every later lesson, Last Stand's too. The delta review found it by replaying battle 2; the guard now shows once, for 8 s, and never at a low base.

**Next version (R12):** the base's top clear of the panel on computers; seven small faults on small phones; a bot's rare power without a target (Tempest alone plays differently, about 2 points weaker at most; an earlier "2,032 of 2,032 the same" was wrong); the merge's switch-on prepared.

**In work:** BALANCE-WINDOW-1 (33 cards, in confirmation), MERGE15 push 57.

**The owner must do:** nothing for R11. Open decisions: the unique troops of drop 1 (the critical path), drop 2's formations, level marks, the Samurai art sample, the Samurai music, and the lead-a-troop trial on a phone.

## 2027-01-02: R9 is live (every button within reach on the smallest phones; a calmer battle camera; the match story credits the right side)

**Released.** `main` was fast-forwarded from `545b4ed7` to `57e3e64c` at 08:03 UTC; Pages run 53269795347 deployed the live game and the owner preview. Three cloud release reviews said SHIP: code and deploy, and screens, on `ca81c3c1`; parity on `57e3e64c` (`docs/reviews/r9-*.md` on the reviewers' branches).

**What players get in R9:**
- **The smallest phones (568x320):** every control on Home, Army, Capsules, Album and Result can be reached; a new player's cards are 44 px wide or more; the match story shows whole.
- **The battle camera** follows more calmly, and Reduce motion cuts the zoom.
- **The match story** always gives the turning point to the winner (in 3-4% of R8's decided matches a loser could read the winner's line).

**Balance:** no number moved; 240 of 240 matches and all 96 War Path levels play as in R8 (`SIM_VERSION` 10.1.0, `SAVE_VERSION` 18).

**Off behind switches (no change for players):** drop 1 (now with the Bazooka Trooper at 69), drop 2 and its bots, all four packages of drop 3, the merged Future and the Samurai Age, the leaderboard, level marks, the upgrade paths, the desktop view.

**A fault stopped before release.** The first candidate, `ca81c3c1`, left Old Grogg standing still on War Path Stone L1: the level's new lesson token hid his script. The parity review caught it; the orchestrator's own test had skipped that level and now plays every level with a lesson.

**CI.** Run 53254344759 on `57e3e64c`: 1,583 passed, 121 skipped, 1 flaky (a WebKit page crash in the staged HUD test at 1280x720, passed on retry; the same crash R6 to R8 show).

**Next version (R10, on the development line):** War Path walls lowered (four levels one tier down, Pip opens the Gunpowder Age), one base turret at tiers VIII to X, the level sheet says how the General plays, a loss tip that names a siege troop the player owns, the loss tip readable on the smallest phones, and drop 2's switch-on written as steps.

**In work:** BALANCE-WINDOW-1 (the numbers pass for after drops 1 and 2, the Ursa Paladin first), MERGE15-SWITCH-PREP (the day Future and Cosmic become one age, rehearsed, with real R9 saves). Item 58 changes 8 (powers hit harder on committed troops) and 9 (a fallen Legendary locks the next for 30 s) were measured and dropped: neither made play more tactical (`docs/reports/cloud-caught-p0.md`, `cloud-muster-p0.md`).

**The owner must do:** nothing for R9. Open decisions: the unique troops of drop 1 (the critical path), drop 2's formations, level marks, the stance buttons in battle 2 (PR #24), the desktop view, the Samurai art sample, the Samurai music, and the lead-a-troop trial on a phone.

## 2027-01-02: R8 is live (the announcer speaks; the story of the match after every battle; a closer battle view on phones)

**Released.** `main` was fast-forwarded from `af76cfbe` to `545b4ed7` at 04:26 UTC; Pages run 53248079856 deployed the live game and the owner preview. Five cloud release reviews said SHIP (parity, battle look, code and deploy, screens, flows with saves and performance: `docs/reviews/r8-*.md` on the reviewers' branches).

**What players get in R8:**
- **The announcer** (voice B, the owner's pick) counts down, calls Victory and Defeat and reads a Legendary; one "Voices" switch in Settings covers the announcer and the narrator.
- **The story of the match** on the Result: one headline, one line drawn on the lane, at most one short sentence; the rest opens on a tap.
- **Phones:** the battle camera stands closer, so troops are larger; lists that fit short phones.
- **Small fixes:** the turret plates' frame, upgrade dots explained in Army, the view's easing when the front moves back, the army counter and the power's arrow clear of their neighbours on every screen size, a card's still picture clear of its Copies label.
- **Safety:** a fault in the match story drops the story, never the battle or its reward.

**Balance:** none of the numbers moved (342 matches identical to R7; `SIM_VERSION` 10.1.0, `SAVE_VERSION` 18).

**Off behind switches (no change for players):** drop 1, drop 2, drop 3, the merged Future, the Samurai Age, the leaderboard, level marks, the upgrade paths' steps 2, the desktop view.

**CI.** Run 53233268728 on `545b4ed7`: 1,481 passed, 85 skipped, 1 flaky (a WebKit page that crashed at 3.05 GB in `memory.spec`, passed on retry; the same crash as in R6 and R7). An earlier candidate, `7f458d2e`, was replaced before its run ended: the reviews and a WebKit probe found the guard, the card still and the two HUD overlaps listed above.

**Checked and closed from the flows review** (`r8-flows.md` on `rev-battle-frame`): the large `drops` chunk is never fetched by a player (a real battle on the release build loads 72 script files, none of them `drops`); Tab does reach the five tabs on Home. **On watch:** one Battle tap on Home that did nothing in one of two scripted five-match runs, and 0 of 3 tries to repeat it.

**Known, fixed in the next version:** in 3-4% of decided matches a loser can read "You turned the war"; the ledger card and Home's mode switcher overlap at 568x320.

**The owner must do:** nothing for R8. Open decisions: the unique troops of drop 1, drop 2's formations, level marks, the stance buttons in battle 2, the desktop view, the Samurai art sample, the Samurai music, and the lead-a-troop trial on a phone.

**In the version after R8** (on `main-ipy06f`, in test): every control reachable at 568x320, larger cards in a new player's tray there and a calmer follow camera; the match story's turning point belongs to the winner; each War Path level carries its own lesson; the bots' faster spatial sort. Behind switches: all four packages of drop 3, merge15 to push 55, drop 2's bots and lanes, drop 1's Modern number (Bazooka Trooper 69), the leaderboard's text and slots.

**Measured, for the live map:** in Gunpowder a new player's stand-in wins only 5-15% of L3, L4 and L9 and 9-24% of the side nodes s1 and s2, against about 60% on their neighbours. Package WAR-PATH-WALLS reads the whole map and proposes one change per wall.

## 2027-01-01: R7 is live (a simpler first battle and HUD; troops that pick a new target when the old one is out of reach; softer deaths; faster bots)

**Released.** `main` was fast-forwarded from `cf00f0c9` to `af76cfbe` at 22:57 UTC; Pages run 53212812499 deployed the live game and the owner preview. Five cloud release reviews said SHIP on `7e9d507a` (code, screens, battle, flows, parity). The orchestrator fixed the screens review's findings (the foe's age-up banner, "Leave battle?" in red, one name for the enemy); the first banner fix was still wrong in Ranked and on wide screens, which the delta review caught, and the banner now hangs on the minimap strip and is measured at eight sizes in a Quick Battle and in Ranked. Saves stay v18; replays recorded on R6 are refused with a clear message, because battles follow new rules (SIM 10.1.0).

**What players get in R7:**
- **Battles (A2.7):** a troop whose target leaves its reach picks a new one instead of swinging at nothing. This is the one change to live balance; it was measured against R6 and reviewed on its own.
- **Item 61, part 1:** a simpler first battle, HUD and Pause menu: one prompt at a time, fewer controls, Leave battle in red with a question first.
- **Motion:** no troop hangs in the air on a killing blow; soft landing dust; motion v2 for the Future and Cosmic Rares to Legendaries; the Bulldozer's wreck, the Friar and the Medic.
- **Speed:** the bots think about 55% faster with the same choices (160 of 160 matches identical).

**Off behind switches (no change for players):** the match story, the announcer's late-age swings, the Samurai Age and the merged Future (merge15 to push 40), the upgrade paths' pace step, drop 2's play-review fixes.

**Four days were lost to the weekly usage limit** (2026-12-28 09:02 UTC to 2027-01-01 19:08 UTC): every session stopped at once, and the one-shot check-in did not survive it. An hourly recurring check-in now restarts stopped work.

**CI.** Run 53197875768 on `af76cfbe`: 1,309 passed, 1 flaky (a WebKit page that closed in `flagAtlas.spec`, passed on retry). The first candidate `fc4c6d98` (run 53193617063) failed on one Chromium test, the foe's age-up banner: the banner left the page between the test's look and its copy. `af76cfbe` already copied it inside the page.

**What the owner said on release night:** they cannot hear the narrator. The narrator speaks only in a profile's first five matches, and the announcer they chose (voice B) was still off. She goes on in the next version, with one voice switch in Settings (branch `announcer-on`).

## 2027-01-01: drop 1's switch-on prepared (DROP1-RECHECK and R4-PREP, behind the switch)

- **Drop 1 on SIM 10.1.0:** G1 changes five verdicts by small moves across ±3, all from A2.7; the War Path table keeps 14 of 15 levels within ±10; the Legion's G6 levers meet neither release condition (the bots form the testudo in 17% of matches). `docs/reports/cloud-drop1-recheck.md`.
- **R4-PREP:** the switch-on is two constants, the version, the generated files and a listed set of pins (PLAN 9 R4, ten steps). The live game is byte-identical with the switch off.
- **Match 1 with drop 1 on, what to watch** (the reviewer's reading, `docs/reviews/r4-prep-r1.md` on `rev-r4-prep`): the new times are accepted (`MATCH1_TIMING_DROP1`). Gunpowder comes 9 s later at the pinned pace, and the two stretches without a prompt grow (1:04 to 1:32, then 1:38 to 2:17). If real players go quiet there, move one hint; do not change the numbers. Ordinary players gain: a player who taps every 2.5 to 4 s now reaches the Future before Grogg falls.
- **The owner must do:** nothing yet; the switch-on waits for the owner's go.

## 2026-12-28: R6 is live (item 61: simpler screens everywhere; the death fling; album fixes); a wave of packages merged behind switches for R7

**Released.** `main` was fast-forwarded from `81a8eb12` to `cf00f0c9` at 07:21 UTC; Pages run 52247038283 deployed the live game and the owner preview at 07:24. Five cloud release reviews (live parity, screens, flows, code, battle) said SHIP on `4acc4b59`; the orchestrator fixed their two findings (the Army age line's 2 px clip, `44851fa9`; a 30 s unit-test timeout for loaded CI runners). CI on `44851fa9` then failed one WebKit test: on an 844 x 390 phone the first row of Customize > Battlefield > Backdrops ran under the tab bar, because scene items took the generic card window and stood taller than the classic scene beside them. `cf00f0c9` gives every tile of a backdrops row the one wide window (Chromium margin 3.9 px -> 15.6 px). A WebKit probe ran all 78 Customize tests twice green, and the full CI run on `aee6a84a` (the fix merged on `main-ipy06f`) passed every R6 test; its only failures were in `founder.spec.ts`, which is not in R6 (fixed on `main-ipy06f`, `d23f7ac8`).

**What players get in R6:**
- **Item 61, simpler screens:** Home with one length chip and the capsule tray moved to the Capsules tab; one Modes sheet; the Skirmish setup alone with one Play; VS with no banner; the Result asks what next once; Profile with one Edit and a play pill on each match; Army with an age stepper, More, and Undo and Auto-fill only when they act; Card detail without odds; the Album with one age chip and Filters; one Odds entry on Capsules; Progress without duplicates; Settings with one Game panel; Customize in four groups; the capsule summary with one gold button and no buttons on the tiles; no Back on tab roots. On the 13 screens that can be counted, 157 controls became 114 (the owner page: https://claude.ai/artifact/7FbvTKEuDWhkPNMf6ctdcG).
- **Motion:** the death fling starts at the fall step (no more upright floating bodies); motion-lib push 20's batch 3 minors.
- **Card Album:** the ALBUM-CRASH follow-ups (portraits on reused canvases, the back trap).
- **Off behind switches (no change for players):** merge15 pushes 28-37 (the Samurai Age and the merged Future, behind SHOGUN).

**Merged on `main-ipy06f` for R7 (all reviewed; switches off unless said):** item 61 P1 (the first battle, HUD and Pause; `STANCE_FROM_MATCH = 1`) and its narrator line; the item 61 wrap-up; match-story (item 58 change 6, the war ledger); audio-announcer (voice hooks and late-age swings, `ANNOUNCER_LIVE` off) with the services-locale line; wp4-kill-hop (no hanging in the air on a killing blow, live); econ-measure (the upgrade paths' Full War pace step, the Mint in the suites, change 7's rows); drop2-fix (drop 2's play-review fixes); motion-lib push 21 (motion v2 for the Future and Cosmic Rares to Legendaries, live) and motion-b45 push B (soft landing dust, the Bulldozer wreck, the Friar, the Medic, live).

**Next.** Merge A2.7 (the reach retarget; it changes live battles, so it goes in R7 with its own note to the owner) and the econ think-time patch in `src/core` (160 of 160 matches identical, bots 55% faster). Reviews out: mint-art round 2, short-phones round 1 FIX, motion-b45 push C, merge15 push 39 part 2 (local workflow).

**The owner must do:** answer whether the stance buttons may first appear in battle 2 (recommended).

## 2026-12-27: R5 is live (no more AI-coloured edges, motion for the Rares to Legendaries of six ages, the owner preview site); the Safari crash findings; the Samurai Age's first tuning

**Released.** `main` was fast-forwarded from `12182245` to `81a8eb12` at 10:47 UTC, with CI green on `a97de4e9` including WebKit (1,040 passed; two WebKit retries were the known WPE crash on page.goto); Pages run 52097103245 deployed the live game and the owner preview at 10:50. Three reviews came first. The R5 release review (on `f6709550`) and its delta review (on `5066ff8d`) passed live parity, saves and performance and asked for fixes first; r5-fixes (five rounds) and R5-FINAL made them. A focused review of motion batch 3 at game scale found two deaths that doubled the summoned troops (the Wooden Horse's hoplites, the Matriarch's kids); motion-lib push 19 fixed them (REV-MOTION and a local game-scale check PASS). Saves stay v18: R4 and R5 read each other's saves.

**What players get in R5:**
- **Items 59 and 60:** an ink rim on every control family instead of the AI-coloured edges, 22 overlaps and clips fixed across the screens, the splash as the one loading look, the rotate cover with the battle paused while the phone is upright, the spin wheel's mute and seams. Dark mode is checked by its own test.
- **Motion (item 57):** batch 2's march for the foot troops of every age; new idle, hit and death motion for the Rares, Epics and Legendaries of Medieval, Gunpowder, Industrial and Modern (deaths with their own props, falls that land); and batch 3 for Stone and Bronze (weighted falls in place of the old flops; the Wooden Horse's Hoplites and the Matriarch's Pebblers come out of them).
- **Art:** the Bronze road's Cyclopean wall, the avatar Hoplite helm, the era beds on phones.
- **UI:** "New" is one paper label with an ink rim; Settings toggles read clearly; the Profile stat icons are back; the odds sheet's copy; the deck switch re-measures; the VS row shows the found player's trophies; the battle HUD's number keys never touch each other, a wait pill or a tag (Council's G clear of the underdog sale tag, the Fort's D clear of its pop badge); the Army band at 1280x720.
- **Card Album:** the age chips hold still under a tap; list portraits rest after two quiet frames.
- **Performance:** dark era audio beds decode at half rate and are released with their era; clouds bake on one strip per age family and are released; the founder screens and drop-3 code load lazily.
- **R4 follow-ups:** the Conquest fold notice keeps focus and closes with Escape; clearer capsule-ladder and odds copy; sound files fail softly; the Twins' commander flag.
- **Owner preview:** each release also builds a preview site at https://simnyborg.github.io/ageborn/preview/ from `main-ipy06f`, with its own storage. A manual Pages run builds the live game from `main` only, and if the deploy with the preview fails, the live game deploys alone.
- **Off behind switches (no change for players):** signatures drop 1 (R2F), drop 2 (round 3 and the F2e tools), drop 3 (VIEW-3, sim, AI, content, pose sheets), item 58 phase B round 5, the founder reward, level marks (Future and Cosmic), the merged Future and the Samurai Age (merge15 pushes 19-27: the First Cut tools and AI facts), ranks, the Mint, lead a troop, upgrades.

**Safari / WebKit.** ALBUM-CRASH found that the content-process crashes on CI are faults in Playwright's WPE WebKit build, not in the game: memory is not the cause (no OOM, pressure relief bounds the process), and the one reproducible crash is WPE aborting on the second reload of a page whose history entry came from `pushState`. Our back trap pushed that entry at load. A follow-up (album-fu, PASS, merged right after R5) arms the back trap on the first tap instead, which also matters on a real iPhone: Safari skips history entries pushed without a user gesture, so the old trap probably let the first back leave the game. Portraits now draw on a few reused canvases (pixel-identical, 4 instead of about 800 per Album pass). Not tested on a real iPhone.

**Merged on `main-ipy06f` right after R5 (for R6):** album-fu (above) and merge15 push 28, the Samurai Age's first tuning pass (behind SHOGUN): the Teppo Gunner 280 HP and 55 per 2.0 s at range 200 and the ambush drops two, so G8 passes (mono Heavy 28% against tier VII, was 71%); G2 52 of 58; the copy pass's Commander names. Orchestrator rulings on its questions: War Fan an assault and Morning Fog a Suppress; three G2 claims reworded to what the numbers show; Tall Grass renamed Reed Beds. Push 29 (the rulings and nits) is under review. SIM-C3 (the samurai's draw in the sim) is merge15's next job, as a separate WP2 job.

**Next.** Merge album-fu and check the double reload on CI WebKit; the R5 nits; motion-lib's next batch with batch 3's minors (forward falls, the shamans' rests, the riders' airborne key, softer contact dust); MOTION-B45 and ART-3; merge15's SIM-C3. The account's weekly usage limit warned on 2026-12-27 (it resets 2026-12-29 21:00 UTC), so the pace is set to keep the most important work going.

**The owner must do:** nothing for R5. Open pages: the drop 1 video (switch-on?), the era beds before/after, the drop 2 list (ship the formations?).

## 2026-12-26: R4 is live (motion library batch 1, the world fits the age, new sounds and menu theme, five capsule tiers, found players' own armies); items 59 and 60, drop 1's R2F and drop 2's closing tuning merged for R5

**Released.** `main` was fast-forwarded from `84b0d16` to `12182245` at about 16:50 UTC, with CI green including WebKit; Pages deploy run 51977674913 finished. Three checks came first. The R4 release review (on `028d4abd`) passed parity and saves and asked for fixes first (the Conquest fold's notice and rewards, the VS epithet's contrast, and smaller items); r4-fixes made them (R4-REV PASS). A delta review covered everything merged after `028d4abd`. It found that P7's live sounds had not been through the release review, so an audio pass followed. All three said ship. Most of R4 comes from item 55's second audit, built by its seven packages (P1 world to P7 audio). In R4:
- **Item 57, motion library batch 1:** every Common re-animated on the v2 motion library, with the horse falls, the Pikeman and new card stills; and MOTION-RUNTIME's fixes: dead flyers fall instead of hanging in the air, troops no longer move in lockstep, step-and-stop walking, eased row changes and the cheer hop.
- **The world fits the age:** each age owns its lane ground (scenes set somewhere else keep theirs, and no snow falls on the Moon or a space deck), and the painted skies take the age's cloud family: towering cumulus for Medieval and Gunpowder, long flat banks for Industrial and Modern, lens clouds for the Future. Nebula Shipyard has its own sky, and the Ringed Giant is a giant again.
- **Sound:** the ten new battle effects the owner picked; recorded bodies for weapons, impacts, hits, swings and the UI; four era ambience beds with distant one-shots that follow the battle's age; and the menu theme "Ny A". The announcer's lines are recorded but nothing plays them yet.
- **Campaign and capsules:** Conquest folds into the War Path, with a one-time Home notice, and the first chest is named, so a player whose Conqueror track already stood at 9 or 18 stars knows why a capsule arrived. Five capsule tiers: Clay, Bronze, Silver, Gold and Aeon (Jade and Platinum retired).
- **Opponents:** a found player has an army and a collection of its own and is never The Warden. The Twins have a new plan: Ada builds and holds, Ivo pushes, and they swap at every evolve.
- **Copy and names:** a pass over every string (the Generals' epithets in their own voice, the healers' HP per second) and renames, among them the power Pause Button, now Stop Motion.
- **Looks and UI:** card stills face the camera; new icons, less clipping, the last stubs gone, the notch chip and the Aegis card; a favicon and an iPhone home-screen icon from the Ageborn emblem; the foe's epithet on VS reads at every size.
- **Fixes:** the Card Album's age-chip jump lands in Safari and on slow engines (a real glide that settles only at the target); phone browsers that force dark mode no longer recolour the game (item 59's first step); lead replays keep their lead; Reset keeps the backups; Home and Customize release their memory; the deep-complexion cards outside batch 1 have the warm eye white.
- **Off behind switches (no change for players):** ranks phase 3 and the switched-on pass (items 9 and 1), level marks for Stone to Modern (levels you can see), the Mint (item 42), upgrade paths (item 12), the leaderboard client (item 41), the merged Future phases 1 and 2 (item 15), drop 3's sim, AI, content, gates and UI, item 58's "Show the stakes" and phase B round 4 (levels +3% each, deeper bots, the measured skill tier on the Ladder only; `DEPTH_B_LIVE` off), the founder reward phase 2 (item 35), and drop 2's F2 rounds 2 and 3.

**Saves.** R4 writes saves as v18, and R3 cannot use them. If R4 ever has to be pulled, fix forward on top of it (turn the offending switch off). Never move `main` back to `84b0d16`: players who opened R4 would get a fresh game that cannot save, and R3's Reset would delete their save and every backup.

**Owner decisions and queue.** Nothing new today. Of the ten decisions of 2026-12-25, the five capsule tiers (7) and the Conquest fold (9) are live in R4, and music per age (6) starts with the Samurai cue (below).

**Merged on `main-ipy06f` since R4, for R5:**
- **Items 59 and 60** (FIX59-REV round 4 PASS): an ink rim on every control family instead of the AI-coloured edges, the 22 overlaps fixed, the splash as the one rotate cover and the battle paused while the phone is upright, with tests for the rims and the upright cases. The UI package's round 4: "New" is a paper label with an ink rim.
- **Signatures drop 1, fix round R2F** (behind its switch; REVIEW spot-check PASS): teaching strings, the War Path's teaching node and bot levels, card tips that share the card detail's rows, captions that see the camera.
- **Signatures drop 2, F2 closed:** round 3 combined, the Iron Mantlet at HP 410, and release run 2 (F2e) on five cloud machines: 263,480 matches, none crashed; G1 passes 14 of 14 for the first time in drop 2, and G9 passes (-1.0% per unit-tick). SIG-LEAD's reading closes F2 on its numbers (PLAN-2 8.9).
- **Drop 3, VIEW-3** (behind the switch): the drop-3 tells and effects, after VIEW-3 restarted locally.
- **The Samurai Age art pilot**, rounds 2-4 (art reviewer PASS), still unreleased: the art is under `art/blender` and nothing is in the manifest. DESIGN now names Lady Angler and drops the fire arrows.
- **CI:** an e2e probe workflow that runs on PR pushes, and a 90 s budget for the album tests.
- Item 58's phase B round 4 and the founder reward's phase 2 round 2 were merged before R4 and ride in it switched off.

**In progress:**
- **r4-followups:** the minors from the three reviews, for example the fold notice's focus and wording, the five-tier card's copy, a Twins Commander edge, two test timeouts, and the audio pass's notes (an era sheet that fails to load sends every recorded sound to its synthesized stand-in for the rest of the session; three era beds nearly vanish on phone speakers).
- **Portraits on slow engines:** the list portraits' fling guard reads a moving list as resting when frames are slow (fix-album's request).
- **Item 15, the Samurai Age in code:** MERGE15 built phases 3a to 3e on its branch (the content overlay, the War Path region and Lady Angler, her ambush AI, the save step planned but not registered, the Samurai visuals and UI tables with "8 ages"). 3a's round 1 fixes are pushed; the 3a-3c review is running.
- **Drop 2:** job 3 (the renames), then the static re-read of G2-G4.
- **Drop 1:** the owner's video (milestone R, step R3; `docs/signatures/video-1.md`).

**Next.** Drop 2: after job 3 and the re-read, the owner's list with one question (ship the formations), then G10's captures, a War Path check of Gunpowder and Industrial, and REVIEW's three reviews in real play. Drop 1: its R4, M19, the owner's video and the switch-on; drop 2 switches on before drop 1's first balance window. R5 after a release review of everything merged since R4.

**The owner must do:**
1. Pick a Samurai music take: open https://claude.ai/artifact/H1JeuYi963iaMspahQd49C, play the takes, and tell Claude which one you like.
2. Check the Samurai art's look: open https://claude.ai/artifact/MrJ3F4yywpp6fmRDBSUiJV and say whether it looks right, or what is off.
3. Try "lead a troop" on a phone: open https://simnyborg.github.io/ageborn/?dev=1&lead=1 and play any battle except the first training match. Tap one of your troops to lead it, hold the arrows to walk, press Strike for a heavy blow, and tap the troop again to let go. Then tell Claude how it felt.
4. Choose the leaderboard's contact for the privacy text (a GitHub page is recommended). The board goes live only once that contact and the free Cloudflare account with its two GitHub secrets exist.
5. Optional: confirm the new, sad Defeat voice. Without an answer, the agent's pick stays.

## 2026-12-25: R3 is live; all 24 backdrops done; owner decisions on item 58, the Samurai Age, drop 3 and the ten open questions; new items 59 and 60; drop 3 and a new cloud wave started

**Released.** `main` was fast-forwarded from `e3b7a78` to `84b0d16` at 12:24 UTC, after the release review passed all five of its dimensions and CI was green; the Pages deploy succeeded. In R3:
- **Item 56, backdrops that make sense, is complete:** the other 20 scenes, so all 24 have passed review (cloud worker A six, B five plus the Kingsmoat lane, C five, WORLD-D the four space scenes); the lane grounds' rounds 2 and 3, with a clustered pebble field on all eight grounds; the World's Fair pieces and the Future identity pass (the saucer family, boomerang roofs, Basalt Moon's crew module); no mist banks in the Cosmic age.
- **FACES:** deeper complexions on 17 cards and two skins (the Friar ebony, the Squire Pair umber), and a warm eye white as the kit's default for umber, mahogany and ebony faces.
- **POLISH jobs 11 and 12:** on notched iPhones the gold counter clears the housing and the army count is a badge on the stance; a late frame no longer eats a tap in the battle tray; the General's avatar uses the troops' head kit; the Collection loads its portraits lazily from small preview sheets (it passed the slow-phone gate); bounded UI caches; backdrops clear the war bar on phones.
- **Off behind switches (no change for players):** ranks phases 0-2 (items 9 and 1), the leaderboard's server (item 41), the lead-a-troop prototype (item 28, only with `?dev=1&lead=1`; still a no-go at today's tuning until the owner's feel check), item 58's skill board (tools), signatures drop 1's fix round F1e and drop 2's F2 round 1 numbers.

The review's minors (lead replays lost their lead settings, the Ringed Giant looked too small, Pixi cache warnings, the downgrade and Reset edge, the Card Album's first jump) were fixed the same afternoon by POLISH-FIX and cloud worker C, and went out in R4.

**Owner decisions** (all recorded in `docs/owner-queue.md`):
- **Item 58's four questions:** yes to the recommendations: levels +3.5% each instead of +5%; powers ×1.5 on troops charging or aiming at the cast and -10% against all other troops; computer opponents up to two card levels from the arena's, always shown on VS; doctrines after the owner has played the new age race.
- **The Samurai Age:** the General is Lady Angler, and the cultural review is written from sources. It was done the same morning: 6 musts and 41 shoulds applied, 72 claims checked against sources; the Naginata Guard becomes the Naginata Sweeper and the Festival Doll the May Doll; no sun discs or rays, no imperial crest, no Korea war.
- **Drop 3:** start the inert half now, and accept about four weeks of nine look-alike Future card pairs between the merge's release and drop 3.
- **Pace:** at 12:30 UTC the owner asked for full power with many agents; a new wave of cloud builders and reviewers followed.
- **The ten open questions,** left to the orchestrator in the evening ("gør det du synes er mest logisk"), taken as recommended: drop 2's late raiders held back; the Mint keeps its approved numbers; drop 1's balance list waits until after its switch-on; burrowing is a family where it fits (the Sapper, the Samurai Wall Miners, a Future drill later); upgrade paths without the bots' double research; each age gets its own music; fewer capsule kinds and tiers; each card gets its own price within its age; Conquest folds into the War Path now; the Herald and the Alchemist stay.
- **Listening answers:** the ten new battle sounds are "much better" and all went on; the menu theme is "Ny A", the revised take the owner asked for (a softer flute and a hook that comes back); the announcer is voice B, with Defeat re-rendered to sound sad and disappointed.

**New queue items.** 59: everything must look good in dark mode, the AI-coloured edges on boxes and buttons go, and nothing may overlap. 60: the loading screen is skewed when the phone is upright. Three auditors looked first (forced dark mode in phone browsers, the rims and glows, an overlap scan of every screen at several phone sizes and upright). The first fix shipped in R4: the game declares a dark colour scheme, so phone browsers stop recolouring it. FIX59 and its reviewer took the rest.

**The day's work** (behind switches unless said):
- **Drop 3 started:** the lead design (DESIGN A18.17.18 and PLAN-3: Modern and the merged Future, 43-57 agent-days, after three critics), D3-LEAD's M0 (contracts, shared slots, stubs), then seven cloud tracks at 12:24 UTC. By night SIM-A3 (Fuse and Dive), SIM-B3, AI-3, CONTENT-3 (the Modern overlay), GATES-3 and UI-3 phases 1-4 were merged.
- **Item 55's second audit:** four cloud auditors (art, UI, audio, design) and a synthesis (`docs/design-history/item55-audit-2.md`), then six builder and reviewer pairs (world, units, UI, copy, opponents, campaign) beside the audio track's P7.
- **Merged:** the Mint (item 42), upgrade paths (item 12), the leaderboard client (item 41, save v18), ranks phase 3 with its art and sounds, level marks for Stone to Modern (levels you can see), the merged Future phases 1 and 2 (item 15), item 58's "Show the stakes" (only with `?dev=1&stakes=1`) and phase B's go, the founder reward (item 35: design done, phase 2 built on its recommendations), and the burrowing design (item 8).
- **Item 57, motion:** MOTION-RUNTIME finished (dead flyers fall, troops out of lockstep, crowds spread by their drawn bodies, the cheer hop, step-and-stop, eased row changes); MOTION-LIB started batch 1, every Common.
- **Signatures drop 1:** release run 3 on five cloud machines confirmed F1e (Hunting Wolves -9.4 against live -11.0, the Brigand -2.4, the Full War first-mover 49.8%, Kettle's Bronze level 2 +2.5). The Full War's length (median 14:13, two seconds under its band) has no lever and goes on the owner's list (PLAN 10.8). R2's three reviews (art, UI, play) found no S1 and seven S2s, which fix round R2F takes (PLAN 10.9).
- **Signatures drop 2, F2:** cloud rounds 1 and 2, then round 3's numbers (the raiders held back, the Steam Golem at today's pace, the Iron Mantlet 380, the Grand Marshal 7 s, the Armoured Car 11). Only one round 3 shard could start; the session limit refused the other four until the next morning.
- **Memory:** about 70-78% of CI WebKit's memory gap is an artifact of its WPE build; the real residue on Home and Customize is fixed.
- **In the night,** until the owner was back at 08:20 UTC, new cloud sessions and timed wake-ups hung on approval prompts after three worker restarts, and the orchestrator wrongly answered "no response requested" three times. Drop 1's run 3 and F2's round 1 started only then; local work went on.

**Next.** The R4 release review on `028d4abd` (started 23:02 UTC), drop 2's round 3, and the item 55 builders' last rounds.

**The owner:** everything asked that day was answered; what is open is listed under 2026-12-26.

## 2026-12-24 evening: R2 is live; owner decisions on items 4, 6, 9/1, 12, 15, 28, 41, 42 and P3; new items 57 and 58; eleven cloud machines

**Released.** `main` was fast-forwarded to `e3b7a78` at 22:53 UTC (that is `1be7cf8` plus one feedback line; CI's check and e2e both green on it). Besides the R2 content below it carries: the HUD font fix (CI's Chromium hinted glyphs wider than local builds, so `--font-render-hinting=none` in the Playwright config plus a tray fit that re-measures after the font loads), the drops' pose frames in drop-only sheets (about 4.5 MB less for live players on HD screens), the portrait cache, item 56's first four passed scenes (Windmill Polder, Iron Valley, Treasure Cove, Star Fort Coast), the Future lane edge and no flocks in the Cosmic skies.

**Owner decisions** (all recorded in `docs/owner-queue.md`): keep the name Ageborn (item 4); translation waits until the end, then all major languages (item 6); ranks with frames and a visible rating on the design's recommendations (items 9 and 1); lead a troop, unlocked from the start (item 28); levels you can see, P3 (item 55); the leaderboard ready for the release, as the Daily Challenge board (item 41); merge Future and Cosmic, the Samurai Age in the freed slot, an eight-age Long War, keep "Future Age" (item 15); in-battle upgrade paths and the Mint on the designs' recommendations (items 12 and 42).

**New queue items.** 57, troops that move unnaturally: a cloud audit found the shared causes (a strobing light death on 53 troops, heavy beasts that tip like cardboard, one idle, hit and attack beat for every body, frozen melee pairs, floating helmets, dead flyers hanging in the air); REVIEW confirmed them live; two cloud builders fix them (MOTION-RUNTIME: the flyer fall, random phase, the cheer hop, the ready hook; MOTION-LIB: the Blender library, then the starters and Commons once FACES lands). 58, a game that feels flat: a workflow measures skill expression, plays real matches, studies Clash Royale and one-lane peers and writes `docs/design-history/item58-strategic-depth.md`. The ranks builder's P0 already found two causes: one card level wins about 80% between equal players (about 220 Elo per level), and the AI tiers come in equal pairs (the top five tiers span only about 100 points); REVIEW-3 re-ran and confirmed it. The ranks are built alone; the rating waits for item 58.

**Item 56:** 19 of 24 scenes passed (WORLD-D 8, worker A 6, worker B 5 with Viaduct Gorge's last nit pending); worker C3's five are in review. WORLD-D added the World's Fair kit pieces (saucer tower, monorail, boomerang roof, rocket gantry) for the merged Future's one idea, and gives the passed City and Moon scenes a skyline identity pass; the lane grounds are in round 2; the pebble field becomes clustered on all eight grounds.

**Running (cloud):** UPGRADES-12, MINT-42, RANKS-CODE, RANKS-ART, LEAD-PROTO, P3-MARKS, LB-SERVER, MOTION-RUNTIME, MOTION-LIB, worker C3, and drop 2's release-size run 1 on five shards. **Running (local):** WORLD-D, FACES (deeper complexions; the ebony face gets real light structure), SIG-ART, SIG-LEAD (F1e done: the first-mover bias was the de-phase coin; drop 1 run 3 next), GATES, POLISH (the Collection's slow-phone fix and its ship gate), MEM, and four reviewers. Workflows: the Samurai Age design and item 58.

**The owner:** nothing is waiting on you right now. Later: a free Cloudflare account and two GitHub secrets for the leaderboard (exact steps will follow), and the earlier open questions (P1, P4, the card-name veto, the Herald and the Alchemist, the listening page).

## 2026-12-23 and 24: release R2 (item 55's second half, faces for every age, cards that show their weapon, wave D's recomposed backdrops, a smarter bot); signatures drop 1 through its release-size gates; item 56 started (cloud session, branch `main-ipy06f`, draft PR #18)

**What happened.** Rounds 7 to 9 merged every finished track. REVIEW job 10 passed the release after two named fixes (the battle tray's card art, and drop 1's sound sheet loading for live players). Five cloud machines, approved by the owner, played signatures drop 1's release-size gate table in about an hour (276,000 matches). The orchestrator wrongly answered "no response requested" after a worker restart at 2026-12-23 23:05 UTC and idled until a container restart at 08:08; the agents kept working until about 01:30, and nothing was lost.

**In release R2:**
- **Item 55, the rest of the look (POLISH jobs 4-10):**
  - calmer screens: one neutral mode-select stage, sentence case, one class mark per tile, the card detail's three deciding figures with the rest behind "More stats";
  - a copy pass and new names for 29 Cosmic and 11 Future cards, Cosmic War Path levels and ten premium cosmetics (the owner can still veto any of them), and AI Commanders tied to their age;
  - the 64 Age Power cards show their own in-battle effect; Home's island and sky, the emotes' props and the capsule stage follow the troops' outline, band and rim, with light only where it signals (the Epic and Legendary burst kept, and stronger by contrast);
  - the battle tray: names on every phone from 800 x 360 (short names where needed, notched iPhones included), re-measured once the text face loads, and card portraits drawn at the screen's real resolution.
- **FACES:** every age has its own head types and complexions, and the card stills now show each card's identifier: a waist-up bust with its weapon or prop, the mount for riders, the whole machine, crew or beast.
- **World:** the 24 battle backdrops recomposed by hand (WORLD-D job 5), and WORLD-F's forts, bases, base skins, collapse kits, debris and the decorations' idle loop.
- **The bot:** no stance flicker or flag hunting, no over-commit into a held ball, answers to held long-range and shield balls, and back to the live bot's card variety.
- **The online preview and Safari:** a slow frame no longer drops the player's commands, and WebKit plans unit sheets within 200 MB, so iPhones no longer crash in long wars (CI's WebKit runs are green again).
- **Sound:** busy battles are calmer (base hits, the Sapper's fuse).
- **Off behind the release switch (no change for players):** signatures drop 1 after its fix round F1 (the formation grace, the stagger, its 20 recorded sounds, which load only when the drop is on) and drop 2 (the sim, content, effects, UI, bots, gate tools and 20 recorded sounds). The live content hash (7261ed9b), the live counter matrix (53203c9e) and goldens 01-17 are unchanged.

**Signatures drop 1, release-size table run 1** (`docs/signatures/reports/gates.md`): SIG, the Legion's duels, G8 and G9 pass (the drop costs +3.7% per unit-tick). Red: a side bias in the mirrors (the player's side at 45-46%), the held balls on drop content (line_ball 50.5% against 17.8% live), six cards off their live rows, and Mama Moss's early War Path levels 19-24 points harder. The lead's reading is PLAN 10.6: fix round F1d (the side bias first, the bot's answer to the held balls, six card tunings, Moss's style from tier III), then release run 2 on the five machines.

**Running, or next:**
- **Signatures drop 1, fix round F1d** (PLAN 10.6): the side bias was luck in the bots' random streams (side 0 scores 48.5% ± 2.0 with paired seeds), so the mirror rows now play each seed twice with the streams swapped; four cards retuned (the Hunting Wolves, the Flailman, the Brigand, the Kennel Master); the Medieval vanguard is the Footman again instead of two raiders; SIG-AI job 5 makes the bot break held balls on drop content (line_ball Short 50.5% to 24.0%, 1.2 points over decision 4's +5; flag_ball 38% to 9%); Mama Moss's walls-and-shooters style starts at tier III, so her early War Path levels are no longer 19-24 points harder. Then release run 2 on the five machines for the batches F1d moved.
- **Item 56, backdrops that make sense** (owner, 2026-12-24): SCENE-AUDIT listed 16 S1 and 63 S2 in `docs/art-round/scene-logic-audit.md`; WORLD-D job 6 fixed the kit's causes (roofs built on their walls, things that stand on the ground, waterfalls with a source, cloud shadows cast where things stand, a landmark guard), and the backdrops now fit under the phone HUD. REVIEW called the Windmill Polder impressive; the other 23 scenes follow it.
- **SIG-ART:** the drops' pose frames moved into drop-only sheets, so live players download about 4.5 MB less on HD screens (d2-art, next release).
- **POLISH job 11:** the Collection loads only the portraits near the screen (29 MB to about 4 MB on a 3x iPhone), the HUD clears the notch, the General's avatar follows the troops' look, and a tap on a slow phone always trains (next release).

**The owner:**
- Veto any of the new names (`nye-navne.md`), and answer the design questions (`designvalg.md`).
- Listen to the ElevenLabs test page and answer its questions, and pick a voice for the Grand Marshal's "Forward!".
- Answer item 55's P1, P3 and P4, and whether the Herald and the Alchemist stay.

## 2026-12-15 to 22: item 55's new look, the Future and Cosmic world, the world HD tier; signatures drop 1 in tuning; two idle stretches (cloud session, branch `main-ipy06f` 2ae287d and later, draft PR #17)

**What happened.** REVIEW job 6 passed, and `main` b6f4d52 went live on 2026-12-15 at 19:46 UTC. The session then lay
idle twice: from 2026-12-15 21:40 to 2026-12-21 10:14 UTC (a machine reboot), and from 2026-12-21 15:16 to
2026-12-22 14:19 UTC (a worker restart, then a container restart). No work was lost, because every agent had
committed its work. REVIEW job 7 judged the release candidate.

**In the release candidate** (`main-ipy06f` 2ae287d and this docs commit; it goes live once CI is green):
- **Item 55's look** (Track POLISH, jobs 1-3):
  - the game's own type: Lilita One for titles, buttons and numbers, Signika for text, both under the SIL OFL;
  - one slate palette, with violet only for Epic and the Cosmic age;
  - a new splash: the logo drawn as paths and a short march of the game's own troops. It paints at once and stays
    still under Reduce motion.

  REVIEW job 7 found no clipped, wrapped or squeezed label on 129 screens at three sizes.
- **World wave D** (Track WORLD-D): the Future and Cosmic bases, turrets, forts, traps and backdrops, without the
  decorative glow. It ships with a recorded exception: 3.02 → 3.38 over 38 items against the gate's 3.5. The details
  are in `docs/decisions.md`.
- **The world HD tier, switched on.** Bases, turrets and forts are sharper in battle at Graphics High on 2x screens
  with 4 GB or more. The tier is off in Lite, under 4 GB, at DPR 1 and on menus, and it lets go after an Auto drop.
  Only a base still in its opening age keeps its HD sheet for 6 s, for a Restart.
- **The Net Caster and the Polybolos** (Bronze) now draw their rendered world sheets. Since wave A they had drawn
  plain puppets. A test keeps the manifest's turret list equal to the installed sheets.
- **Signatures drop 1** (items 51 and 52), still off behind the release switch:
  - SIM M2-M4, CONTENT jobs 2-4 (counter matrix 62bae6a and a lazy `@/content/drops` entry), SIG-UI (in dev builds
    only), SIG-VIEW, SIG-AI (the bots play the signatures) and SIG-GATES (the first full gate table);
  - the live content hash (7261ed9b), the live counter matrix (53203c9e) and goldens 01-17 are unchanged.
- **The ElevenLabs test batch** (Track AUDIO): a new menu cue and ten effects, heard only with
  `?dev=1&sound=eleven`. Without the switch the game sounds as before.
- **Tests:** the determinism bundle now re-simulates golden 18 in every engine.

**Running, or next once this ships:**
- **Signatures:**
  - SIG-LEAD's tuning (T): drop1.ts numbers, the shove as a stagger only, and a new counter matrix;
  - then SIG-GATES runs the whole gate table once on the tuned tree.
- **SIG-AI job 3:** the bot answers a held ball of shooters behind sturdy infantry, a weakness the live game has too.
  Job 2, which answers a held long-range ball, is done and waits for REVIEW job 8.
- **FACES:** the Medieval pilot's fixes are done (lids no longer follow skin tone, cues for the two women, more hair
  values). Next is the roll-out, age by age, each age with a card-scale board before its render.
- **POLISH:** job 4 is done and waits for REVIEW job 8. It fixes REVIEW job 7's S2 (a Ladder Victory or Draw over its
  battle sat on the old violet scrim) and six nits.
- **WORLD:** a follow-up job on wave D's S2s.
- **REVIEW job 8.**

**The owner:**
- Listen to the ElevenLabs test page and answer its three questions: the menu take, voice A, B or none, and whether
  the effects are better.
- Answer item 55's proposals P1, P3 and P4.
- Say whether the two women among the Medieval troops (the Herald and the Alchemist) stay.

## 2026-12-15: release 19bc466 live; six days lost to a container restart; signatures drop 1, the HD tier and item 55 under way (cloud session, branch `main-ipy06f` d41d203 and later)

**What happened.** The session lay idle from 2026-12-08 21:05 to 2026-12-15 09:03 UTC after a container restart. No
work was lost: every agent had committed or left its work in its worktree. On waking, the release candidate 19bc466
(CI green since 2026-12-08 22:30) went live, and every finished branch was merged into `main-ipy06f` (1323434, then
the Legion sheet's test fix d41d203).

**Live since 2026-12-15 19:46 UTC** (`main` b6f4d52, after REVIEW job 6):
- RUNTIME job 4: an even countdown on the frames' own times; Graphics Auto remembers an early drop to Lite for the
  page's later battles; the HUD class badge as a corner gem at 667 x 375.
- Signatures drop 1 (items 51/52), all inert until the switch-on: SIM M1 (formations, Momentum, Cover, Hardened,
  Shatter, Shove), CONTENT C1-C5 (the switch, schema, drop-1 rows and strings, the drop-1 counter matrix), VIEW tasks
  1-4 (the tells and effects), ART W1 (pose clips for seven cards and three skins, the Legion's sheets and portrait).
- The world HD tier's sheets (104 of 104); the tier stays off until its provider wiring passes review.
- Item 55: the research (`docs/research/ai-tells.md`) and the audit (`docs/design-history/item55-ai-tells-audit.md`,
  27 findings). Its prevention rules are now in `CLAUDE.md`, `docs/ui-principles-short.md` (rule 23),
  `art/blender/README.md`, `docs/art-style.md` and the new `docs/copy-guide.md`.

**Running** (briefs in `docs/art-round/` and `docs/signatures/jobs-2.md`): REVIEW job 6; HD (provider wiring); AUDIO
(items 53/54 test batch, 6,084 of the test's ~13,500 credits spent); SIG-ART (the Legion); the signatures' second
round (SIG-LEAD with M2 and M4, SIG-SIMB with M3, SIG-VIEW, SIG-AI, SIG-GATES, SIG-UI); POLISH (item 55's fonts,
palette and splash).

**The owner:** approve the AUDIO agent's ElevenLabs permission prompt; answer item 55's three proposals (fewer
capsule kinds, a visible step at some upgrade levels, its own music per age).

## 2026-12-08 (evening): the world of Medieval, Gunpowder, Industrial and Modern; faster battle starts; Pause while a battle loads; **live since 2026-12-15 09:05 UTC** (`main` 19bc466; cloud session, branch `main-ipy06f`, draft PR #16)

**What a player sees.**

- **Turrets, forts, bases and base skins at the detail standard:**
  - Medieval and Gunpowder: the Keep, the Star Fort with its bastions, bronze guns on granite plinths, and the
    Wyrm-Coil Keep's coiled neck;
  - Industrial and Modern: the Foundry, the Bunker, the trenches and the depots;
  - livelier skies, with gull-wing birds in more scenes and Gunpowder's clouds and headland.
- **Battles start much faster:** a Restart in about 0.2 s instead of 2.3, and the battle after VS about 6 s sooner.
- **Pause works while a battle is still loading.** The pause card's buttons never overlap any more.

**Reviews.** Waves B and C ship at 3.45 and 3.44 against the gate's 3.5, with recorded exceptions (`docs/decisions.md`):
every item is better than live, and nothing is under 3. The rest comes from the HD tier, now being built.

**Owner decisions today:**
- items 51/52 (unique troops and formations) approved, with drop 1 started;
- the world HD tier approved, with Track HD started;
- items 53/54: music, effects and voices with ElevenLabs, on the Creator plan with overage billing off. A test batch
  comes first.
- New item 55: find and remove the signs of AI-made design. The research is done, and the audit is running.

## 2026-12-08: World wave A part 2 (Stone and Bronze), the Medieval base and starter turrets, sharper aim and faster openings, quieter music; **live since 2026-12-08 16:45 UTC** (`main` d8594c5; cloud session, branch `main-ipy06f`, draft PR #16)

**What a player sees now.**

- **Stone and Bronze are finished:**
  - all 24 base decorations with new, readable shapes;
  - six base skins as detailed models;
  - a calmer Stone base with broad rock strata;
  - birds that read as birds (gull wings) in the skies, on Home and on the War Path.
- **Medieval's Keep, Crossbow Nest, Pitch Cauldron and Shield Barricade** are at the detail standard.
- **Shooters aim where they shoot:** a rifle no longer dips into the ground after a shot at a flyer, and the shot leaves along the barrel.
- **A battle on a slow connection opens on its real bases.** The base sheets now load first, in about 1.5 s on a slow link.
- **The music is 5 dB quieter** (item 53, the quick fix).

**Reviews.** The W4 fixes, the aim and the opening fixes passed. Medieval's first items scored 3.09 → 3.53. Part 2 scored 3.03 → 3.44 over 35 items, with nothing under 3. It ships with a recorded exception for the decorations' mean (3.40 against 3.5): the shared prop line and their single frame hold it down, not the art (`docs/decisions.md`).

**Released:** `main` was fast-forwarded to d8594c5 (CI green in every project). Pages deployed it on 2026-12-08.

**Under way:**
- all of Medieval and Gunpowder's world (done; with the reviewer);
- the world of Industrial and Modern (37 items, in progress);
- no flash of a stand-in base on a slow opening (with the reviewer next).

**What the owner can do:**
- Items 53 and 54 (music, sound effects and voices with ElevenLabs): reconnect the ElevenLabs connector with all its permissions, and say yes or no to using the plan's monthly credits (never extra money).
- Items 51/52: three questions, all recommended yes.
- The world HD tier: recommended yes.

## 2026-11-10 to 2026-12-06: Art round W4 (every Future and Cosmic troop and skin) and world wave A part 1 (the turrets, forts and bases of Stone and Bronze), **live since 2026-11-17 22:38 UTC** (`main` 9183c2c); quieter music; a lost day of world work and the new push rule (cloud session, branch `main-ipy06f`, draft PR #16)

**What a player sees now.**

- **Every troop in the game is at the detail standard.** W4 added all 43 Future and Cosmic troops and their 8 skins. Among them:
  - the Kaiju Walker;
  - a Grandfather Clock titan;
  - a Classic Saucer mothership;
  - plate seams, glowing cores and lit tops on the machines;
  - the Cosmic troops split from the purple lane by value.
- **The world of Stone and Bronze is at the same standard.** It covers every Stone and Bronze turret (12), fort (12) and both bases:
  - uneven rock strata on the Stone base;
  - dressed footings;
  - porphyry plinths and the Ziggurat in Bronze.
- **Once the next release ships:** the music plays 5 dB quieter (the owner's item 53, quick fix). It is in `main-ipy06f` now.

**The strict reviews passed.** W4 scored 3.78 over 51 items, with memory at 518 MB of 600. World part 1 scored 3.54 over 28 items. Two notes:
- The Stone base is judged by the rubric, not by the floors made from war machines.
- The world HD tier is an owner question.

**Released:** `main` was fast-forwarded to 9183c2c (CI green in every project). Pages deployed it on 2026-11-17 at 22:38 UTC.

**What went wrong.** The session sat idle from 2026-11-18 to 2026-12-04 and again from 2026-12-04 to 2026-12-06: after worker restarts the orchestrator did not re-arm its check-in. On 2026-12-04 the container was replaced. World part 2 (the decorations, flocks, scene notes and six base skins) existed only on a local branch and was lost, about a day of agent work. Nothing on GitHub was lost.

**The rule since then.** The owner's rule is to push more often, so nothing is lost:
- the art round's briefs and reports live in the repository (`docs/art-round/`);
- tracks commit at least every 45 minutes;
- the orchestrator merges and pushes every milestone, and at least hourly.

**Under way:**
- **REVIEW** re-checks W4's fixes (the Star Leviathan and four nits) and two runtime fixes: a rifle no longer dips after an up-aimed shot, and a war never opens on a stand-in base.
- **WORLD-A** redoes world part 2 for Stone and Bronze.
- **WORLD-B** starts the world of Medieval and Gunpowder.

**What the owner can do:** answer the open questions:
- items 51 and 52: unique troops and formations, three questions, all recommended yes;
- item 53: which ElevenLabs plan you have, and whether its monthly credits may be used for the game's music and effects;
- the world HD tier: sharper bases and starter turrets for about 8-20 MB more memory per battle, recommended yes.

## 2026-11-10: Art round W3 (every Industrial and Modern troop and their skins) and the W2 review's fixes; W4 and the world wave started; W3 **live since 2026-11-10 23:07 UTC** (`main` 4a87933; cloud session, branch `main-ipy06f`, draft PR #14)

**What a player sees now.**

- **Every Industrial and Modern troop is redrawn to the detail standard** (41 troops and summons): riveted plates, brass and soot on the Industrial machines, webbing, pouches and two-tone uniforms on the Modern soldiers, and plate seams, bolts and lit tops on the tanks and aircraft.
- **Eight more skins are real variants of their unit:** Chimney Sweep, Teapot Golem and Circus Train; Desert Raider, Arctic Rifleman, Tin Tankette, Shark Mouth and an Origami Fortress folded from flat paper planes.
- **Hurt troops show it (item 40):** vehicles and aircraft burn and smoke clear of their crews, and the clockwork troops spark and steam.
- **Shooters aim at flyers (item 44):**
  - Aimed up: the Carbineer, Harpoon Gunner, Flare Spotter, Bandmaster, Spark Scientist, Armoured Car, Rifleman, Bazooka Trooper, Radio Operator, SMG Squad, Combat Medic and Ghillie Sniper.
  - Aimed down: the Sky Fortress's waist gunner, the Gyrocopter, the Armoured Train's and Land Dreadnought's second gunners, and the Armoured Car.
  - The Rifle Grenadier's rifle is drawn at the angle its grenade leaves.
- **W2's fixes:**
  - The Pufferfish Balloon now reads as a pufferfish, and the Lindworm has a scaled neck, a quilted blanket and a layered breath.
  - Six Medieval attack sheets meet the detail floors.
  - The Toy Soldier, Fireworks Grenadier and Greenwood Archer have clearer signs.
  - The horses lost their grit.

**The strict art review of W3 passed:** Modern 3.79, Industrial 3.78, the wave 3.79 over 49 items (2.67 before); each of the ten starters 3.83; no blockers. Its one should, the Origami Fortress, was fixed before the release. It now scores 3.83; its flat paper planes sit under two detail floors on purpose, an exception for this skin only. W2 re-checked at 3.79. Memory stays under the budget: 462 MB in the test war, 554 MB of 600 in the reviewer's worst case through Modern, and W3 adds no peak memory.

**Released:** CI green on 4a87933 (Chromium, WebKit, the iPhone profile and Firefox); `main` fast-forwarded; GitHub Pages deployed it at 23:07 UTC.

**Under way:** art round W4 (all 43 Future and Cosmic troops and their 8 skins; the Future starters and commons are done) and world wave A (the turrets, forts, bases, base skins, decorations and scenes of Stone and Bronze; its six-item pilot is with the reviewer, with numbers on what a sharper world tier would cost in memory).

**Hiccups today:** the account's weekly usage limit stopped every agent from about 20:30 to 21:00 UTC, and the container restarted at about 23:02 UTC; each time the agents were resumed from where they stood, and nothing was lost.

**What the owner can do:** answer the open questions on items 51 and 52 (unique troops and formations) and item 53 (which ElevenLabs plan you have, and whether its monthly credits may be used for the game's music and sounds).

## 2026-11-03 to 10: Art round W2 (every Medieval and Gunpowder troop and their skins), the design for unique troops and formations (items 51 and 52), art round W3 started; W2 **live since 2026-11-10 13:07 UTC** (`main` 8d21bdc; cloud session, branch `main-ipy06f`, draft PR #14)

**What a player sees now.**

- **Every Medieval and Gunpowder troop is redrawn to the detail standard** (41 troops and summons): mail, plate and quilted cloth that read as their materials, coats with belts, cuffs and pleats, crisper outlines, and the team colour in two tones on the large fields.
- **Ten more skins are real variants of their unit**: Tin Can, Greenwood Archer, Chess Knight, Panda Paladin and Bone Wyrm; Ghost Corsair, Toy Soldier, Parade Cuirassier, Fireworks Grenadier and Pufferfish Balloon.
- **Hurt Medieval and Gunpowder troops show it (item 40)**, with the marks where arms and muskets do not cover them; the siege machines and guns burn clear of their crews, and troops without a vehicle body only smoke.
- **Shooters aim at flyers (item 44)**: the Longbowman, Crossbowman, Friar, Herald, Alchemist and the Siege Belfry's riders; the Fusilier, Voltigeurs, Blunderbuss, Field Surgeon and Mesmerist. The Dragoon aims down, and the Fusilier and Wall Gunner fire from the hip at one height.
- **Lunges and swings land where the art reaches (item 38)**: the Pikeman, Ursa Paladin, Flailman, Squire Pair, Corsair, Cuirassier and Grand Marshal, with the same timing.

**The strict art review of W2 passed on its first pass**: Medieval 3.78, Gunpowder 3.77, the wave 3.77 (2.29 before); the starters 3.83 and 3.82; memory 468 MB of 600. It found no blockers, 3 shoulds and 7 nits. One should (a generated table) was fixed before the release; the other two (six Medieval attack sheets under the detail floors, and the Pufferfish Balloon, which does not yet read as a pufferfish) and the nits are being fixed for the next release.

**Released:** `main` was fast-forwarded to 797cabd (CI green in Chromium, WebKit, the iPhone profile and Firefox). GitHub Pages stalled three times on that commit; 8d21bdc, the same game with a longer deploy timeout, went live at 13:07 UTC.

**Items 51 and 52 (unique troops, counters and formations): the design is done** (`docs/design-history/item51-signatures.md`): one learnable ability for every card with a visible tell and a named counter, counters per age, formations that form by themselves (a shield wall, a phalanx, a firing line with a kneeling front rank, a square), one new troop (the Legion) and three drops by age. Nothing is built yet.

**Art round W3 has started** (Industrial and Modern, 41 troops): 10 are done and merged, not released yet: the Riveter (with the Chimney Sweep), Carbineer, Harpoon Gunner, Steam Golem (with the Teapot Golem) and Clockwork Soldier; the Rifleman (with the Arctic Rifleman), Trench Raider (with the Desert Raider), Bazooka Trooper, Tankette (with the Tin Tankette) and Sky Fortress (with the Origami Fortress).

**A lost week.** The session sat idle from the evening of 2026-11-03 to the morning of 2026-11-10: after a container restart had stopped the agents, the orchestrator ended its turn instead of restarting them. Since then the orchestrator checks the agents after every restart and keeps a timed check-in.

**Next:** the W2 fixes, the rest of W3, W3's strict review and its release; then W4 (Future and Cosmic). Item 51's first drop starts once the owner has answered.

**What the owner must do:** answer the three questions on items 51 and 52 (the direction, the raider safeguard, and whether to start drop 1). All three are recommended yes.

## 2026-11-02 and 03: Art round W0 and W1 (every Stone and Bronze troop, their skins, visible damage), Amber and Dust that feel precious, a calmer Home; **live since 2026-11-03 19:14 UTC** (`main` c717114; cloud session, branch `main-ipy06f`, draft PR #13)

**What a player will see once it is released.**

- **Every Stone and Bronze troop is redrawn to the new detail standard**: clearer secondary shapes (straps, lacing, rims, fur clumps), materials that read as hide, wood, stone and bronze with wear, shading from a lit top to a core shadow with a rim light, and outlines that read at phone size. Beasts and mounts have markings and value structure instead of dark masses. The pilot (the Bonker, Javelineer and War Chariot) set the standard; 39 more troops and summons followed.
- **Skins are real variants of their unit**, rendered with it: Pumpkin Head, Sun Chariot, Snowball Pebbler, Woolly Tuskback, Fossil Sabertooth, Frost Matriarch, Aurora Elk, Marble Hoplite and Obsidian Colossus, with the same size, weapon and motion as the plain unit.
- **Hurt units show it (queue item 40)**: cracks, dents and torn cloth on the body, smoke, sparks and fire on machines, a tired walk. No blood and nothing on faces, as decided.
- **Throwers aim up at flyers** where they can hit them, and a few attacks that lunged or tossed beyond their art now land where the art reaches (the Woolly Rhino, Elk Chieftain, Amazon Rider, Thracian Raider), with the same timing.
- **Amber and Dust feel precious (queue item 48)**: a polished piece of amber with a gnat caught inside and glittering violet star dust; earned pieces burst out, fly to the wallet with a light trail and land with a pulse while the counter counts up with ticks and a chime; Dust is slower and richer; spending flies the other way. A tap skips it, it never blocks a button, and it never changes the amounts.
- **A calmer Home (queue items 49 and 50)**: the Sundial mark is gone from the top bar (the Capsules tab's badge says the same), and one mode button beside Battle replaces the two (Friend Duel waits in the Modes panel as a locked "coming later" card).

**Checks so far (2026-11-02).** W0's strict art review passed the pilot at 3.82 (gate 3.8) after two more passes; memory in the long war at DPR 2 is 367 MB of 600; typecheck and lint clean; 8,347 unit tests pass (347 files, 2 skipped); CI's browser tests pass except one Ranked test, fixed in the newest push (below). The browser tests in CI's Safari engine sometimes crashed in long battles (a retry absorbs it): a test across 140 battles showed the same crash rate with the damage effects switched off completely, so it is the test machine's software-drawn browser (its process grows to over 4 GB), not the game's new code. A Ranked speed-proposal test failed on GitHub's slow machine because the match briefly catches up there and refuses a proposal on purpose; the test now waits and tries again, like a player would (24 of 24 local runs passed on a very slow machine).

**Speed.** On the busiest test battle, slowed down four times to stand in for a weaker phone, High now takes about 1.2-1.6 ms more per frame than before the art round (the limit was 1 ms, and the measurement can only tell differences of about 2 ms apart); on Lite it is now faster than before. The extra time is the new damage effects and art themselves, so it is accepted (`docs/decisions.md`); a phone that slow switches to Lite on its own.

**The strict art review of W1 passed** after one round of fixes (the Cave Bear's fur, the Aurora Elk's coat, the Scorpion's fire): Stone 3.81 (the bar is 3.8), Bronze 3.77, the whole wave 3.79, and memory 473 MB of 600.

**Released:** CI passed on c717114 (Chromium, WebKit, the iPhone profile and Firefox), the owner got the before/after video of W1, and `main` was fast-forwarded to c717114; GitHub Pages deployed it at 19:14 UTC on 2026-11-03.

**Next:** art round W2 (Medieval and Gunpowder; the Medieval starters are done), and the design pass for queue items 51 and 52 (a signature for every troop, counters, and troops that work together in formations).

**What the owner can do (optional):** if the game has ever closed by itself on your iPhone during a battle, say so; the crash above is only seen on GitHub's test machine, and a real report would reopen it.

## 2026-10-26: Weapons point where they shoot (queue item 44), with the strict review's fixes (cloud session, branch `main-ipy06f`)

**What a player sees.**

- **Shots leave the weapon the way it points.** Arrows, bolts, javelins, rocks, shells, rockets and flares fly out along the drawn bow, barrel, rail or throwing arm, instead of leaving level from a raised bow, climbing from a musket pointed at the ground, or appearing in the empty air at a thrower's knees. Mortars, catapults and lobbed throws keep their high arcs, because their art points up.
- **Shooters lean toward what they shoot at.** A rifleman or archer firing at a flyer, at a unit in another row or at the enemy base tilts a little toward it, with a small wind-up and a smooth return when the fight is over; a gun ship dips its nose toward ground targets. Riders, beasts, wheeled and tracked machines and mortar crews do not lean. Under Reduce motion the lean is half as big and has no wind-up or overshoot.
- **A unit that keeps firing at the same target holds its aim** between shots instead of straightening up each time.
- **Turrets turn before they fire.** Their shots leave the barrel's tip, a turret turns to a new target before its first shot, and turrets that hit flyers now aim up at them.
- **Call strikes come in from the sky**, and bombs drop from the plane instead of sliding down a straight line.
- **Nothing in the rules changed:** every shot still hits the same target on the same moment as before, so balance and replays are unchanged, and the game is not slower (the aiming costs about 0.03 ms a frame).

**Fixed after the strict review:** units rocked back and forth at every shot when they fired repeatedly at one target (the gun ship nodded every 0.3 s); flyers and hovering units leaned too far (now at most 15 and 12 degrees); mortar shells could fly up under the top bar on a phone (now capped below it); a turret's first shot at a new target left before the barrel turned, and turrets could not aim up at flyers; a fallen shooter sprang upright as it died; plus small fixes and more tests.

**Checks (2026-10-26):** typecheck and lint clean; 7,914 unit tests pass (329 files, 2 skipped) plus the new turret aim tests; the battle browser tests passed in Chromium on the first version (48 of 48); filmed frame by frame, 120 shots in both versions start, fire and hit on the same moments; measured over every ranged attack pose in four situations (a unit in the same row, another row, the base, a flyer), the cases where weapon and shot disagreed beyond the tolerance fell from 311 to 108 in the first version, most of the rest being shots at flyers, which need new art; the independent review checked every class on a phone and a desktop and verified the fixes with its own captures.

**Open (the next art round):** attack clips aimed up for shots at flyers (about 45 and 70 degrees, bows included), down-aimed clips for tall shooters such as the Dragoon and the second gunners of the big war machines and for the fast-firing flyers, a level hip-fire pose for the Fusilier and Wall Gunner (they switch stance between two poses every few seconds), and the aim angle written into each attack clip by the art pipeline.

**What the owner should try:** play a Gunpowder or Modern battle with riflemen and a gun ship or a balloon on the field, and a Medieval battle with longbowmen. The weapons should point where the shots go, the shooters should lean toward flyers and hold that lean while they keep firing, and turrets should turn toward their target before they shoot.

## 2026-10-26: Customize round 3, second release: eight Epic scenes, Customize with the whole collection, the review's fixes (cloud session, branch `main-ipy06f`, PR #11)

**What a player sees.**

- **Eight Epic scenes to win, one per age**, each richer than the age's Rare scene and with its own signature moment: Sabre Savanna (Stone: a golden savanna with a natural stone arch; a dust devil sweeps across the plain), Siege of the Bronze City (Bronze: a walled city under siege, the wooden horse on the plain, a chariot racing along the bank; Trophy Road 2,300), Harbour Town (Medieval: a Hanseatic port with cogs at anchor and a turning windmill), Windmill Polder (Gunpowder: canals and mills, a drawbridge that rises for a barge), Zeppelin Docks (Industrial: airship hangars, a moored airship swaying, another drifting past; Trophy Road 3,300), Monsoon River (Modern: a misty jungle gorge with waterfalls, a stilt village and a patrol boat), Terraformed Gardens (Future: glass domes, wind turbines, a sky bridge with a waterfall) and Nebula Shipyard (Cosmic: a star-ark being built in an orbital drydock, welding sparks, a swinging crane). Every age now has its free classic scene plus two to win.
- **Customize shows the whole collection**: in every age the Standard base plus three skins and the classic scene plus two more. A locked card says where it comes from (the Trophy Road and its trophies, the Wardrobe Crate, a Time Capsule with its Dust price) and can be tried on. The Trophy Road shows its skins and scenes as pictures.
- **NEW stays until you see it**: when something new arrives in an age you are not looking at, that age's button in Customize now wears the red dot until you open it.
- **Bots wear the new base skins** as often as the old ones.
- **VS shows more of your scene**: the team colour now tints only the outer edge of each half, so the scene you equipped reads.
- **Decorations**: on a phone the buttons for the two back spots now sit beside the base instead of on top of it, and a decoration's picture changes from the drawing to the 3D prop with a smooth cross-fade.
- **Fixed with this release** (the orchestrator, already described below): a new player's empty Capsules tab on a phone, and road items earned before they shipped arriving at load.

**Fixed by the final step** (details in `docs/decisions.md`, "Customize build round 3b"): Nebula Shipyard made the battle work harder than allowed (+1.1 ms a frame, limit 1 ms) because of its many welding sparks and blinking lights; it keeps the sparks on the hull seam and at one deck rig and four of the lights, looks the same, and measured on a quiet machine it now costs 0.35 ms (so it ships). Sabre Savanna's dust devil could not be seen (pale wisps, mostly where the two halves meet, and missing on Lite); it is now a brown, twisting funnel with a dust cloud at its foot that crosses your half and also shows on Lite. In Customize a new scene or skin on an age you did not open was marked as seen anyway; now each age is seen when you open it, and its button carries the dot until then. VS's team colour, the decoration buttons on a phone and the decoration picture's swap (the review's three small points) are fixed too, and one test got more time on a busy machine.

**Checks (2026-10-26):** typecheck and lint clean; 7,869 unit tests pass (326 files, 2 skipped); the production build is fine and the first download grows 1.7 KB to 1,368.7 KB (limit 3 MB); the browser tests in Chromium against a production build, 383 of 384 in 39 minutes (the last one crashed the test browser once while the shared machine was busy and its disk nearly full, and passed on its own); capsule drops 17 of 17; economy 23 of 24 (the one old row) with Dust 483 a day (470 ± 20%); Nebula Shipyard +0.35 ms mean and +0.38 ms median a frame (five paired one-minute runs on a quiet machine, limit 1 ms). Before and after pictures against the live version show the new scenes, the dust devil, Customize after a release, the Trophy Road, VS and the Decorations stage clearly better. CI on PR #11 runs everything in Chromium, Safari's engine (WebKit), the iPhone profile and Firefox before it goes live.

**Open:** on a phone in battle the band under the top bar still hides the tops of tall bases and some of the Epic scenes' signatures (Nebula Shipyard's crane, the Siege's smoke plumes, Zeppelin Docks' second airship, Terraformed Gardens' sky-bridge waterfall); the battle camera's owner has the request. Art notes for a later round: the Gunpowder scene's large empty sky, Wyrm-Coil Keep's outline at small size, birds that look like fish, a few backdrop details, and the dust devil could grow a little. On Graphics Lite, Sabre Savanna now shows the dust devil instead of the deer and the vultures.

**What the owner should try** (once published):

1. Play a battle in any age with a new Epic scene: in Customize › Backdrops pick the age, tap the Epic scene (with the test profile `?tester=1` › "Everything unlocked" all of them are yours; this replaces the progress on that device), then play that age. Sabre Savanna (Stone) shows its dust devil about every 40 seconds; Nebula Shipyard (Cosmic) its sparks and crane.
2. On VS before the battle, the scene you equipped should show behind your card.
3. Customize › Decorations on the phone: the base should stay clear, with the two back spots' buttons beside it.

## 2026-10-26: Customize round 3's first release is live; two small fixes for the next release (cloud session, branch `main-ipy06f`)

- **Live:** `main` is at ce34090 (CI on PR #10 green in Chromium, WebKit, the iPhone profile and Firefox), and GitHub Pages deployed it at 02:56 UTC. Everything in the entry below is on https://simnyborg.github.io/ageborn/.
- **Fixed for the next release (R3b):** a new player's empty Capsules tab on a phone cut its faint capsule off at the top (it did before round 3 too); it now uses the same two columns as a tab with capsules, checked in Chromium and Safari's engine at eight phone sizes. Road skins earned before they shipped (Galleon Bastion, Solar Sail Ark, Wyrm-Coil Keep) now arrive as soon as the game loads, marked NEW, instead of after the next battle.
- **Next:** R3b (the eight Epic scenes, Customize with the full set, bots wearing the new skins more often) goes through its review, final step and CI; queue item 44 (weapons that point where they shoot) starts with a diagnosis.
- **What the owner should try:** see the entry below.

## 2026-10-26: Customize round 3, first release: new scenes for five ages, decorations and 13 base skins as real models, a livelier Customize; Home and Capsules on short Android screens (cloud session, branch `main-ipy06f`, PR #10)

**What a player sees.**

- **Five ages get a new classic scene**, built in Blender with the battle's own light and outline, with depth and things that move: Stone's Smoke Mountain (a smoking volcano over a hide-tent camp), Medieval's Castle Hills (a castle on green hills, a mill pond with a turning wheel), Gunpowder's Star Fort Coast (a star fort on a headland, frigates at sea), Modern's City Skyline (a skyline across a river, a suspension bridge with traffic) and Future's Spire City (white spires under a great sky arch, a monorail). Every player sees these in every battle. Night skies switch their lights on, and light skies such as Winterfall and Blossom now lighten the moving props along with the scene.
- **Two more scenes to win** in Time Capsules: Glacier Valley (Stone: a glacier flowing between two peaks, mammoths, an eagle) and Desert Airbase (Modern: an airfield among mesas, with a plane that taxis and takes off). Ringed Giant's bright station wheel now sits in the haze.
- **The 24 base decorations are real 3D props** (braziers, statues, banners, ferns and the rest) in the troops' style: banners sway, fires flicker, and they topple with the base when it falls. Only the ones on the field are downloaded.
- **13 new base skins, each its own model with moving parts**: Mammoth Bone Lodge, Acropolis Temple, Colossus Lighthouse (Legendary: a bronze guardian raises a burning torch, with the white aura round the flame), Wyrm-Coil Keep (Legendary: a sleeping dragon coiled round the keep, breathing smoke rings), Windmill Redoubt, Galleon Bastion, Rail Depot, Clocktower Works, Jungle Outpost, Arctic Radar Station, Bio-Dome Arcology, Asteroid Citadel and Solar Sail Ark. Every age now has three base skins (Crystal Spire counts on Future); Crystal Spire's shards orbit and Nebula Ark's nebula flows.
- **Customize**: the Damage button is an icon with four pips that shakes, pops and crumbles the base step by step; Flags and Decorations get the live stage, where you tap a decoration spot and then pick its prop; the decoration tiles show the new props; the emote preview sits above the tab bar; Legendary bases stand in their white aura on the tiles, on VS and on Home.
- **VS shows your scene and your base skin** for the opening age.
- **Short landscape phones (queue item 43):** on Home the match plate no longer covers the Sundial, Amber, Dust and Settings when the browser's address bar shows (about 762 x 277 on an Android phone), and on Capsules the capsule and its "From ..." line stay inside the stage, above Odds and Open.
- **Music:** when a battle restarts just as the sound starts, the music now switches cleanly (two overlapping fades could stop the switch).

**Fixed by the final step** (details in `docs/decisions.md`, "Customize build round 3a"): Colossus Lighthouse made the battle work harder than allowed (its glow and its little gulls, smoke, embers and sea glints broke the drawing into twice as many steps). Track B made them draw in one go, and measured again on a quiet machine it now costs 0.6 ms a frame more than the standard Bronze base (the limit is 1 ms) and draws in the same 12 steps, so it ships. A skin model or decoration whose download fails (it happens on mobile data) is now tried again after 5 seconds and at the next match, instead of showing the plain stand-in for the rest of the session. Two tests that ran out of time on a busy machine got more time, and the round's notes and requests are up to date (the request for more room above the bases on phones went to the battle camera's owner).

**Checks (2026-10-25/26):** typecheck and lint clean; 7,850 unit tests pass (326 files, 2 skipped); the production build is fine, and the first download grows 13.6 KB to 1,367 KB (the new Customize and base code; data and texts only 0.5 KB; limit 3 MB); the browser tests in Chromium against a production build, 375 of 376 in 33 minutes (the last one failed only because the shared machine's disk was full for a moment, and passed on its own), with memory at DPR 2 peaking at 336, 452 and 476 MB in the three long test wars (the iPhone budget is 600); capsule drops 17 of 17; economy 23 of 24 (the one old row) with Dust 483 a day (470 ± 20%); Colossus Lighthouse +0.60 ms mean and +0.58 ms median a frame (five paired one-minute runs, limit 1 ms). Before and after pictures against the version before round 3 show every new scene, the props and the Bronze bases clearly better. CI on PR #10 runs everything in Chromium, Safari's engine (WebKit), the iPhone profile and Firefox before it goes live.

**Open:** the eight Epic scenes (finished and reviewed by Track A) and Track C-b's work (Customize with the full set, bots wearing the new skins more often, Colossus Lighthouse's aura at its torch in the menus) come in the next release; on a phone in battle the top of a tall base (Colossus Lighthouse's guardian, Wyrm-Coil Keep's dragon head) sits under the top bar, so the battle camera needs a little more room (asked of the battle team); art notes for the next round: the Gunpowder scene's large empty sky, Wyrm-Coil Keep's outline at small size, birds that look like fish, a few backdrop details; a new player's first battle on a slow phone can show the simple painted backdrop for a moment before the new one fades in.

**What the owner should try** (once published):

1. On the Android phone, in Chrome, hold it sideways with the address bar showing and open https://simnyborg.github.io/ageborn/. On Home, the card above Battle should end below the Sundial, Amber, Dust and Settings at the top. Tap Capsules: the capsule and its "From ..." line should sit inside the box, above Odds and Open.
2. Play a battle in any age and look at the new backdrops; Stone, Medieval and Future show the change best.
3. Open Customize › Decorations, tap one of the three spots on the stage, then a prop; open Customize › Bases, pick an age and press the Damage icon a few times.
4. To see every new skin and scene at once (this replaces the progress on that device and cannot be undone): open the game with `?tester=1` added to the address, choose "Everything unlocked", then "Replace progress"; in Customize › Bases › Bronze, equip Colossus Lighthouse and play a Bronze battle.

## 2026-10-24: Combat that looks more dramatic and believable (queue item 38 Phase A), with the strict review's fixes (cloud session, branch `combat-a`; the orchestrator merges)

**What a player sees.**

- **Melee reads as blows.** Two fighters stand a weapon's length apart with the weapon reaching into the other, instead of standing inside each other. They walk up to that distance and stop there (no more walking into each other and sliding back), and after a fight the winner walks on at a natural pace, passing in front of the fallen body. Big beasts give each other room.
- **Every hit shows.** The victim flinches by how hard it was hit, a spark flies where the weapon lands, and every melee blow pauses for a few hundredths of a second. The weapon now always lands on the beat: the sound, the spark and the flinch come exactly when it strikes.
- **The big moments are felt.** A small screen kick on big hits and kills (calm: it never flips left and right, comes at most about three times a second, and a small soldier's death kicks only when it is your kill); the clash when two lines meet (a crash, dust and a short pause; on wide screens the camera leans in a little); a Legendary falls in slow motion, offline only (Ranked matches never pause or slow).
- **Deaths with weight, no blood.** A fallen soldier falls along the blow, lands with dust and a thud, lies about 2 seconds and fades as one picture; its helmet, weapon or shield stays about 5 seconds.
- **Arrows, bolts, javelins, quills and needles stick** in the target for a moment, from turrets too.
- **Sound.** The hit is the loudest part of a blow; sounds come from where they happen on screen (left or right, quieter off screen); a kill has its own accent, armour clanks, bodies thud, and a battle ambience grows with the fight. The battle's effects are 1.5 dB softer than in the first version, so the louder hits are not squashed by the volume limiter.
- **In the rules** (the only balance change): two fighters no longer strike on exactly the same moment (far fewer double knockouts), a swing whose target just died hits another enemy in reach instead of the air, and the Clockwork Tinker winds up a soldier every 7 seconds (was 8).

**Fixed after the strict review** (details in `docs/decisions.md`, "Queue item 38 Phase A"): a freeze on every hit could hold a fighter in its own wind-up, so its weapon landed up to a tenth of a second after its hit (now every melee blow in seven filmed battles lands within one frame of its hit); two tests that replay one fixed battle broke because the new rules changed how that battle goes (now they test what they are for, whatever the balance); fighters walked into each other and slid back at the start of every fight, and skated after it; swing sounds were not placed on screen; arrows did not stick for the most common archer; the clash's dust rings were drawn over the soldiers' legs; the screen kicked too often in big fights; big beasts still piled; a knocked-back soldier finished a swing at nothing; plus the small points (a unit killed in mid-air popped, a new unit could change row on its second frame, the winner stood in the body it felled, small sparks, a see-through fade).

**Checks (2026-10-24, on a shared machine):** typecheck and lint of the changed code clean; the unit tests: 7,680 pass and 2 are skipped in 322 files, plus one that failed on this session's own documentation wording and passes after the fix; the battle e2e tests in Chromium against a production build, 71 of 71 in 16 test files (16 minutes), including the long memory war that reaches the Industrial age at a 340 MB peak (budget 600); filmed frame by frame, every melee blow in seven battles lands within one frame of its hit (before the fix up to a tenth of a second late on about a third of the blows); screen kicks never flip left and right any more and come 10-50% less often; the volume limiter works hard in 5% of a battle instead of 12% (the old version: 3%). **Frame time is within its limit:** a performance pass measured it again on a quiet machine against the live version (80 units fighting, the processor slowed 4x, eight paired one-minute runs over the same part of the battle): item 38 adds 0.09 ms a frame on average and nothing at the median after its same-output optimizations (limit 1 ms). The earlier 2.5 ms came from a busy machine and from comparing different phases of the battle.

**Merged and checked (2026-10-24, branch `main-ipy06f`):** the branch merged onto the narrator release. Typecheck, lint, the build, the size gate and the whole unit suite pass on the merge (7,746 tests, 2 skipped; one flag test ran out of time once right after a machine restart and passes on its own and in a rerun of the whole suite). CI runs the full e2e suite in Chromium, WebKit, the iPhone profile and Firefox before it goes live.

**Safari fix (2026-10-25).** GitHub's full test then found that Safari's engine played long, fast-forwarded test battles much more slowly than before (one test ran out of time after 8 minutes). The cause was the new way a fallen soldier fades as one picture: each such picture costs an extra drawing pass, and in a fast-forwarded or slow battle many start in the same frame. Measured in a Safari engine installed here (WebKitGTK): a step of the test battle took 2.8 seconds against 1.6 before item 38. A body now fades as one picture only when the game runs smoothly, outside Graphics Lite and for at most four bodies at once; the rest fade as before item 38. Measured again: 1.7 seconds a step. The long memory test also got the same 20-minute limit as the other two long test battles, since its battle is now longer.

**Open:** the first contact of two big armies costs about 7 ms a frame for some 6 seconds with the processor slowed 4x (to profile next); the frame time on a real phone; some troops' drawings have odd data (the War Chariot's short blade cannot reach a knight with a lance without the bodies overlapping, and one of the Bonker's swings shows its club high on the hit frame), listed for Phase B with heads that graze in mirror blows and the shared hit pose; a swing that switches to a new target (a new rule) can land short of it; at desktop size the clash still looks like a thin crowd; heavy hits in a cavalry fight still kick about three times a second (the owner chose kicks on big hits); the battle sounds could be trimmed another 0.5 dB if the limiter still pumps on a phone.

**What the owner should try** (once merged and published): play a Quick Battle or a War Path battle and watch the first melee fights up close (zoom in or follow the front): the fighters should stop a weapon's length apart, every blow should land with its sound and spark, fallen soldiers should lie a moment and fade. Try Settings with Reduce motion on (no kicks or slow motion, gentler reactions) and the Shake slider at 0. In a Ranked match nothing should pause or slow down when a big unit dies. Tell us if the screen kicks feel too much or too little, and whether the hits sound right on your phone's speaker.

## 2026-10-23: the narrator reads the tutorial aloud (item 39), with the strict review's fixes (cloud session, branch `voice`)

**What a player sees and hears.**

- A deep, warm narrator voice ("Lewis", the voice the owner chose) reads the tutorial's tips aloud as they appear: both first matches, the hints in matches 2-5, the capsule's "Tap to crack it!", Make your General, the first upgrade and each new feature on Home. The text stays on screen as before.
- Three big moments are said once per profile, with a subtitle: "A new age dawns!" at the first evolve, "Victory! The first of many." on the first win and "A Legendary joins your army!" at the first Legendary.
- A line stops at once when you tap, when its step ends, when you pause, when the match ends, when you leave the screen or switch to another tab or app; it never holds up a tap. The music dips while it speaks. Ranked (live) matches are never narrated.
- Settings › Sound: **Narrator** on or off (on by default) and the **Voice** volume (shown while it is on). The credits name the voice model (Kokoro, Apache 2.0).
- "Grenadier" and "Phalangite" are now said right, and the Stone turret is called the **Rock Thrower** (it was "Rock Tosser", which is an insult in British English).

**How the owner can hear it** (once this branch is on GitHub Pages):

1. On the phone or the PC, open https://simnyborg.github.io/ageborn/ in a private window (Safari: a Private tab; Chrome: an Incognito window), so the game starts as a new player. Turn the sound up.
2. Tap **Play**. The first battle starts and the narrator says "Tap to send a Bonker". Each new tip is read aloud as it appears.
3. Keep playing: at the first evolve you hear "A new age dawns!", and on the win "Victory! The first of many."
4. To turn the voice off or down: the gear (Settings) › Sound › **Narrator**, or the **Voice** slider.

Your normal profile has finished the tutorial, so it only hears the narrator again after Settings › Reset progress, which deletes that profile's progress; the private window leaves it alone.

**Done.** Built 2026-10-18 (commits 18e6e29..38bf467) and fixed after the strict review 2026-10-23 (18d78ab, c9ea696, ba5235a, 16dc9a9, 183c949, this entry; main-ipy06f merged in at 05934eb); what, why and the numbers are in `docs/decisions.md` ("a narrator voice for the tutorial"). Checks on the tree merged with main: typecheck and eslint clean; vitest 2,832 passed (audio, app, save, meta, UI, tutorial, content, integrity); the tutorial, Settings and HUD e2e specs 28 of 28 in Chromium; first load 1328.8 KB, +1.7 KB on main (accepted, see decisions).

**Next / open.** A Danish voice (needs a speech model with Danish voices); story beats, new ages and defeats are not voiced yet; a listen on a real iPhone.

## 2026-10-23: iPhone memory: big collections stay within the budget, music takes half the memory, Home's troops stand right away on a return (cloud session, branch `mem-budget`, PR #7; paused by the owner 2026-10-19 to 2026-10-23)

**What a player sees.**

- **Wars with big collections no longer risk closing the Safari tab.** With every card owned (the test profile) a Medium War now peaks at about 480 MB of decoded pictures at DPR 2 and a Long War through all seven ages at about 490-530 MB (before: 645-1,186 MB; the budget is 600 MB, where an iPhone starts to close tabs). New players see no difference: every troop stays in full detail. With very big collections a few troops that are not on the lane wait on a lighter copy of their picture (the same frames at half the resolution), which looks the same at the battle's phone scale; a troop that walks out on it switches to full detail as soon as that is in, and the switch cannot be seen but for the sharper picture.
- **Music takes half the memory** (peak 331 → 150 MB in a Medium War) at the same quality: only the music playing is decoded, the next age's music is decoded as the evolve begins, and the two cross at the same point of the melody.
- **Home's island shows its troops right away when you come back**: the drawn troops are kept on the device and found in the background, and skins are drawn in, so a troop no longer changes outfit when the island starts to move.

**Fixed after the strict review** (details in `docs/decisions.md`, "Memory round"): a troop whose detailed picture failed to download (a network drop) could freeze the battle when the game later let one of its two copies go; inside a sandboxed web frame (as some game portals embed games) Home showed a blank screen; a turret built just before its picture had loaded stayed a simple drawn stand-in for the rest of the match (now it switches to its real picture when that arrives, with a short fade); troops on the lane during an evolve could stay on the lighter copy through the evolve's zoom (now about 2 seconds at most, the time their detailed picture takes to load, and without pushing other troops' pictures out); big picture uploads are spread further apart; the music no longer keeps old players around; the kept troop pictures are drawn again when their drawing rules change; and a returning player's skinned troops are looked up at start too. On GitHub's Safari engine (WebKit) tests: the Home return test now runs like a normal Safari window (Playwright's WebKit windows are private windows, which keep nothing between page loads) and reports what was kept, so the next run tells whether Safari keeps the troops; the Ranked search test raced its own random search timer and now gives the search its longest time; a Quick Battle test gave up after 90 seconds while the slow test machine waited for the battle's pictures (it now allows 3 minutes, and a miss says how far the battle got); and when the test machine's Safari engine loses its page in the middle of the long memory test (it happened once, and before this round in other tests), the test now says how far the war got and whether the page crashed, so the next run tells whether memory is the reason.

**Checks (2026-10-23, on a heavily shared machine):** typecheck (app and tools configs) and lint of the 22 changed code files clean; the unit tests of render, visuals, audio, Home, the app and the integrity checks pass (3,964, 1 skipped; 2 tests in 2 files timed out while other test runs loaded the machine and passed when their files ran alone); e2e in Chromium against a production build: memory 4 of 4 (a new player's Medium War 416 MB, the test profile's 479 MB, Customize then a war 450 MB; budget 600), Home island 5 of 5, modes 4 of 4 (the Ranked test 3 more times, 3 of 3), flows 8 of 8; the Home return test's Safari path (forced in Chromium) passes; the review's real-time war: no big upload near an evolve, troops on the lighter copy 18 → 4.2 seconds (two troops, each until its detailed picture had loaded, both before their evolve), the same picture reloads as before plus the one such a switch costs; Long Wars through all seven ages 490 MB (the test profile) and 519-527 MB (two decks with no card in common, three runs), no page error; in one of those wars one troop was drawn as a simple stand-in, which the test tool causes (its fast-forward plays 5 seconds at a time without letting pictures load), and none in the other wars or the other tests. WebKit (Safari's engine) is not installed here: GitHub runs it on the merge.

**Open:** a real iPhone test (below) and CI's WebKit numbers for memory and the kept troops; the menus' own WebGL memory is not counted by the dev memory hook; Safari may clear a site's saved data after 7 days without a visit (the troops are then drawn once more); on a first visit a troop wearing a skin drawn in code comes 2-3 s after Home on a slowed processor; bases of ages both sides have left stay loaded (about 2.4 MB each). Whether Safari keeps the troops between visits is known only once GitHub's WebKit run (and the iPhone test) reports; the long memory test's lost WebKit page is not explained yet; a troop of an age being left that switches to its detailed picture on the lane may hold up to 24 MB more than the 320 MB troop budget while it stands there.

**What the owner should try** (once published, on an iPhone in Safari where losing the saved progress does not matter: the test profile replaces it and cannot be undone): open the game with `?tester=1` added to the address, choose "Everything unlocked", then "Replace progress"; browse Army and Customize; play a whole Medium War and a whole Long War (the length is picked on the plate above Battle). Watch for a white page or the page reloading by itself (the crash this fixes), flat code-drawn troops, troops that stay blurry, and stutters when new troops appear or at an evolve. Then close the game completely (swipe it away) and open it again: the troops on Home's island should stand there at once. Send the iPhone model, the iOS version and what happened.

## 2026-10-18: Home's troops and flags move like in battle (item 37), and Ranked matches play live with speed by agreement and an opponent who talks (item 34) (cloud session, branch `main-ipy06f`, PR #6)

**What a player sees.**

- **Home's island comes alive.** The four troops on the floating island are the real battle troops: they stand and breathe as in battle, cheer now and then, and every so often one walks in and trades a few blows with the other side (or an archer fires) with the battle's sparks, flash and hit-stop, then steps back. The flags on the poles flap with the battlefield's own cloth. The moving layer starts a few seconds after Home appears and takes over from still troops drawn at the same places and sizes, so nothing jumps (at a fresh start those still troops themselves take a few seconds to appear, see Open). It is silent, it stops while Home is hidden or covered, and under Reduce motion the island stays still.
- **Flags move like cloth everywhere else too**: VS, Profile, Customize and the Flag Atlas, and the small pennants on the War Path map and on Home's landmarks.
- **Ranked matches are live.** No pause and no speed button of your own: the top-right menu (marked LIVE) has Mute, Settings and Retreat while the match runs on. Speed is a proposal: tap the speed, pick 1.5x or 2x, and the opponent says yes or no within 8 seconds (no answer counts as no); the opponent can ask you too (Accept or Decline, or Y and N). Switching to another tab or app does not pause the match: when you come back it catches up in a moment ("Catching up"); away longer than 2 minutes counts as a Retreat, the same as a reload.
- **The opponent behaves like a person.** Each found player has a temperament (friendly, sporting, quiet or cocky). It greets you, reacts to big hits, comebacks, evolves and the end with emotes and short preset lines ("Nice!", "Good game!"), answers your speed requests after a human pause, sometimes asks for a speed itself, and is never mean (a cocky player is confident but never mocks you: at most one laugh a match, only at its own big moment). Mute it from the emote wheel or the LIVE menu for one match, or in Settings for every match. You have the preset lines in your emote wheel too. Settings opened during a live match shows "Match running · Back to battle".
- **Offline modes are unchanged**: War Path, Conquest, Daily, Skirmish, Quick Battle, training and the labelled AI Ladder keep pause and free speed.

**Fixed after the two strict reviews** (details in `docs/decisions.md`, "Owner request 2026-10-16: troops and flags move naturally outside battle" and "Owner request 2026-10-13: live matches"): the island's troops made tiny shuffling steps that looked like twitches and fought every few seconds (now calm, with a real walk-in now and then); the still picture popped into the moving troops on every visit; a tap on Battle could be swallowed while the island started; the cloth flags cost too much on Profile and VS; Reduce motion hid the live HUD's countdowns and answers; coming back to a match could drop the graphics to Lite; the cocky opponent laughed at the player; the opponent's speed card covered the open menu; the emote wheel showed lines twice and was cut on short phones; and the For-parents text now says there is no typed chat, only preset emotes and short lines. The release step made the live match tests reliable on GitHub's slow test machines (three of them failed there on timing) and fixed a tap on the speed button that a short catch-up could swallow without any reaction.

**Checks (whole tree, 2026-10-18):** typecheck and lint clean; 7,214 unit tests pass (309 files, 2 skipped); production build OK (initial download 1,309.3 KB gzip, limit 3 MB; the island's code loads later as its own 9 KB chunk); full e2e in Chromium 345 of 345 (29.1 min, test-results cleaned before and after), and the live match spec 24 of 24 and the island spec 9 of 9 when run three times each on a heavily loaded machine; the memory e2e peaks at 523 and 536 MB (budget 600); drops smoke 17 of 17; economy 23 of 24 (the Focused War Plan L7 row, open since before) with Dust 483 a day. Boot on production builds against the live version (844 x 390, DPR 2, CPU 4x, 12 alternating rounds each): first paint 274 → 222 ms and Home visible after about 7.7 s in both (the difference is within the noise), so Home does not start later; the island's start (the shared WebGL app, one long task of about 2.3 s at CPU 4x in software rendering) comes after Home is idle. CI on PR #6 was green in Chromium, WebKit, the iPhone profile and Firefox on 1a8e986, which has all of this round's code; the final head adds only documents.

**Open:** when the game starts, the island shows its bases and flags without troops for a few seconds (about 4 s on a slowed processor here, where the old island showed faint placeholders for about 1 s and then the busts), because the still troops are drawn from the battle pictures first; keeping those pictures between visits would fix it; a troop wearing a skin shows the card's own look in the still picture and changes outfit when the island goes live (`docs/requests/motion-m-skinned-strips.md`); the smaller island pictures for phones are deferred (`docs/requests/motion-m-island-sheets.md`); on a real iPhone, check the island's start-up, the cloth flags and memory with the test profile; real online play needs a server to carry the speed proposals and chat; known from before: the test profile's 718 MB war peak against the 600 MB budget (the next step, iPhone stability) and the holo foil's cost on screens with holo cards.

**What the owner should try** (once published): open Home and watch the island for half a minute: the troops idle, cheer, and after a few seconds one walks in and fights, while the flags flap. Then press Battle (Ranked): the far side is grey while searching and the found player's troops pop in. In the match, tap the speed button at the top right, choose 2x and wait for the answer; switch to another app for 20 seconds and come back (the match went on and catches up); open the smiley to see the preset lines, and mute the opponent from the LIVE menu.

## 2026-10-16: Customize build round 2: six new scenes, six more base models, General-head emotes, picture summaries and the live preview; the memory blocker fixed (cloud session, branch `main-ipy06f`, PR #5)

**What a player sees.**

- **Six new scenes to win** (Rare, from Time Capsules): Aegean Harbour (Bronze), Misty Moor (Medieval), Treasure Cove (Gunpowder), Viaduct Gorge (Industrial), Skyway Metropolis (Future) and Ringed Giant (Cosmic, a huge ringed planet over a moon station), each a Blender scene with depth, moving props (waves, birds, trains, flying cars) and lights that come on under night skies. Glacier Valley (Stone) and Desert Airbase (Modern) are drawn but wait for round 3: in battle the glacier read as a striped dome and the airbase as sparse, with mesas like stacked pancakes.
- **Six more base skins as real models**: Frost Cave, Gilded Ziggurat, Snowbound Keep, Midnight Neon, Nebula Ark and Crystal Spire (Legendary, with its aura in battle), each with its own collapse.
- **Customize**: a Backdrops tab with a scene per age and the skies for every age, a Bases tab with all of an age's skins in one grid (Crystal Spire included), thumbnails of the models, and a live preview of your half of the lane (the scene, your base with its flags, two turrets, a Damage button that crumbles the base). Items you have not seen yet wear a NEW dot.
- **Emotes**: the six starter emotes are your own General's head (laugh, salute, cry, angry, thumbs up, GG with a trophy), and the AI opponent's emotes use its General's head; the 24 collected emotes are redrawn as small animated characters and props.
- **Capsules and crates** show the collection items you found as picture tiles (Epic and Legendary burst only after the honest reveal), and the odds list each collection.

**Fixed by the final step** (details in `docs/decisions.md`, "Customize build round 2"):

1. *Customize, then a battle, went over the iPhone memory budget* (the blocker). Browsing every age in Customize left about 140 MB of scene pictures and 40 MB of model sheets decoded for the rest of the session. A match now lets go of everything it does not open with, an age both sides have left lets go of its scene, and a battle drops the troop pictures of a passed age at once instead of 4 seconds later. Peak decoded memory at DPR 2 (1280 x 720, a fast-forwarded Standard War): the review's path (everything unlocked, every age browsed in Customize first) 929 → 724 MB; the same profile straight into the war 788 → 687 MB; a new player's war 584-655 → 511-523 MB, and the new e2e case (every scene and base skin owned, Customize browsed through every age, then the war) 524-536 MB (budget 600).
2. *Skyway Metropolis frame time*, measured again with five alternating 60 s pairs (844 x 390, CPU 4x, High): +0.94 ms mean and +0.70 ms median over the painted layers, inside the +1 ms gate, so its flying cars stay.
3. The AI opponent's emotes show its General's head.
4. *Small iPhones (667 x 375)*: the Ranked switcher covered the Customize tab and the arena name was cut; the tabs are 72 px and Battle 152 px under 700 px wide, the arena name fits, and the capsule slots no longer touch the trophy bar under 820 px. Checked at 667 x 375, 750 x 340, 844 x 340, 844 x 390 and 1280 x 720.
5. On Cosmic the eleven sky tiles looked the same (space keeps its own sky): they now show each sky over the Future age's classic scene; the big preview still shows the scene you picked.
6. Winterfall no longer covers a moon's deck with snow; the phone emote wheel shows the General heads at full size; an unused function is gone.
7. *WebKit (Safari) in CI*: the e2e filter ignores WebKit's report of the tiny `data:` picture Pixi's worker test fetches (it made the HUD test flaky); the Fort "D" test waits until the HUD has caught up with the cleared lane (a slow WebKit read the pads from before) and names the reason if D is refused; and when the page goes away (a reload, a navigation) the game's WebGL context is released at once, since CI's iPhone profile crashed its page on a reload after a battle (that test passed in CI after the change). A real race showed up in WebKit too: tapping Continue on the onboarding's forced upgrade just as its slam animation finished could leave it open; fixed, with a test that fails on the old code.

**Checks (whole tree, 2026-10-16):** typecheck and lint clean; 7,076 unit tests pass (298 files, 2 skipped); production build OK (initial download 1,285.2 KB gzip, limit 3 MB); full e2e in Chromium 333 of 334 in one run (22.4 min, test-results cleaned before and after; the one failure was the new memory case tapping a Stone scene tile after Glacier Valley was held back, fixed in the test, and it passed alone at 524 MB with the other specs touched here, 20 of 20; the long Standard War peaked at 522-523 MB); drops smoke 17 of 17; economy 23 of 24 (the Focused War Plan L7 row, open since before this build) with Dust 483 a day (gate 470 ± 20%); the Rare capsule pool is 37 items (31 before this round).

**Open for round 3:** the profile with every card (`?tester=1` "Everything unlocked") still peaks at 687-724 MB in a late Standard War at DPR 2: both armies' current age plus both armies' next age near an evolve are 22 HD troop sheets; it needs a redesign (load the next age's sheets at 1x and the HD ones on arrival, split the HD sheets, or cap the HD sheets per side), so do not rely on that profile on an iPhone yet; Glacier Valley (a real glacier tongue between the peaks with a broken snout) and Desert Airbase (mesas, parked planes, more life) reworked and released; Ringed Giant's bright station wheel hazed (a re-render); Crystal Spire's orbiting shards, Nebula Ark's nebula loop and the aura on the VS and Home pictures; the Customize emote preview's bottom slot under the tab bar at 844 x 390; the Damage button as pips and an icon; light skies can darken props but not whiten them; the second scene of every age, the other five classic scenes, 13 new skins and decorations as Blender props.

**What the owner should try** (once published): open the game with `?tester=1`, choose "Everything unlocked", open Customize › Backdrops, pick the Bronze Age and tap Aegean Harbour, then the Starry Night sky, and watch the preview; open Customize › Bases › Future and tap Crystal Spire, then press Damage. Start a battle and open the emote wheel (the smiley): the first six are your General's head. On a small iPhone (SE), check that the Battle button, the mode switcher and the tabs sit side by side on Home.

## 2026-10-08: Customize build round 1: national flags for Dust, new background scenes, base skins as real models, sharper Customize items (cloud session)

**What a player sees.**

- **National flags for Dust.** All 195 countries (the 193 UN members, the Holy See and Palestine) plus Faroe Islands, Greenland, England, Scotland and Wales, in their real designs. Customize › Flags has a Flag Atlas card; the Atlas has a search (names with or without accents, codes such as "DK", nicknames such as "Holland" or "UK"), six regions with counts and a detail panel with a waving flag. A flag costs 500 Dust (two taps), and your first flag costs no Dust. Finishing a region gives its pennant (an Epic base flag); all 195 give the World Compass and the title World Ambassador. Flags no longer come from capsules. Your flag flies on your base in battle, on Home, on VS and on Profile.
- **New backgrounds.** Bronze ("Hill Temples": an acropolis under a smoking volcano), Industrial ("Iron Valley": chimneys and a steam train) and Cosmic ("Crystal Moon Base": crystal spires and a ringed planet) have new Blender scenes with depth and ambient motion. The 16 scenes to win (two per age) exist in the data but stay hidden until their art is made in round 2.
- **Base skins as real models.** Rose Keep, Mossy Den, Coral Fort, Copper Foundry and Desert Bunker are now their own buildings, not recolours, in battle (each with its own collapse), on Home, on VS and in Customize.
- **Customize items redrawn.** Rarity plates on every card, the 15 base flags (the Legendary ones glint, in battle too), profile frames, banners, title ribbons that show how a title was earned, and quote bubbles that show your General's head in battle.

**Fixed after the strict review** (details in `docs/decisions.md`, "Customize build round 1"): Customize showed the five models as tinted copies of the standard base, now the real model in the tiles, the big preview and the info panel; a battle started on the old tinted base and swapped to the model a moment later, and the new scenes faded in late, now VS loads both in the background so the first frame is right; the scenes cost too much frame time (the backdrop is now its own render group; it also reuses its smoke and snow particles and draws each layer as one picture while both halves look the same, so a scene now costs about half a millisecond a frame on a 4x slowed processor, inside the +1 ms limit, and every battle frame got cheaper); the Winterfall sky washed Bronze and Cosmic out almost to white and put a snowy day sky over space; the Flag Atlas's "is flying · Undo" note covered the flag's name; Copper Foundry's bright copper looked like the orange team colour; Customize › Flags downloaded 201 files, now 2; Cape Verde's stars; Lite now keeps the Bronze volcano and the Cosmic planet; the Atlas's header, price tag and region chip; the gold title ribbon's text and the locked frame labels; title ribbons on Profile. CI: the Firefox test project now runs only where Firefox is installed (CI never installs it, so CI's e2e job failed on it every run).

**Checks (whole tree, 2026-10-08):** typecheck and lint clean; 6,933 unit tests pass (283 files, 2 skipped); production build OK (initial download 1,254.9 KB gzip, limit 3 MB); full e2e 327 of 328 in Chromium (test-results cleaned before and after; the one failure, the tutorial's first prompt, timed out under load and passed alone); drops smoke 17 of 17; economy 23 of 24 (the old War Plan L7 row) with Dust 484 a day (gate 470 ± 20%); frame time of a 60 s Standard War from Bronze with both halves on the Blender scene at 844x390 and a 4x slowed CPU: +0.55 ms median and +0.37 ms mean over the painted layers (limit +1 ms; the review measured +0.7 to +1.2 ms before the fixes).

**Still open (round 2 and 3):** the Bases tab with Crystal Spire in the same grid, skin thumbnails and the live diorama; art for the 16 new scenes; emotes, the capsule summary tiles and the odds lines; decorations as Blender props; the other five skins as models and 13 new ones; the other five ages' scenes re-rendered (round 3); sharper mid strips on high-density screens; flag tiles that appear at once (today the atlas takes a few seconds before a grid of flags shows); WebKit (Safari) in CI.

**What the owner should try** (once published): open the game with `?tester=1` and choose "Everything unlocked", then Customize › Bases › Stone and tap Mossy Den, and start a battle: your base is the hollow tree stump from the first frame. In the battle, evolve to the Bronze Age and look at the temples, the volcano and the smoke; then pick the Winterfall sky in Customize › Backdrops and look again. Rose Keep (Customize › Bases › Medieval) shows when you reach the Medieval Age. Open Customize › Flags › Flag Atlas, search for "Denmark" and fly it. In a fresh browser (a new game), your first flag in the Atlas costs no Dust.

**Safari and iPhone fixes (2026-10-09, branch `main-ipy06f`, draft PR #3).** iPhones get the sharp (HD) troop pictures, and the game loaded every Stone and Bronze troop sheet at boot and never let one go: a long battle held about 2.5 GB of decoded pictures, and iOS closes a Safari tab at about 1-2 GB. Now a battle loads only the troops both armies can field (the next age's from 70% of the evolve bar, so nothing pops in), unloads what both sides have left, and keeps one copy of each picture, on the graphics chip: at most about 540 MB in a long battle (2,484 MB before) and 37 MB on Home (828 MB before), measured with a new dev hook and held by a new e2e budget (600 MB). Also fixed: the tab bar labels were cut off on short phone screens (iPhone landscape with Safari's bars); a purchase made just as Home first appeared after onboarding could be undone; a long press on a picture no longer opens iOS's "Save Image" menu; Profile and the General preview use the visible screen height. Test and CI changes (WebKit's navigation noise ignored only where it is noise, a one-line-per-failure summary at the end of the log, the 1.7 GB artifact cut to the HTML report) are in `docs/decisions.md`. WebKit in CI: with the memory fix its page no longer crashes; what still failed was test-side (a capsule tap that landed on the Odds button, waits too short for CI's software-rendered WebKit, a line-height check that misread WebKit's whole-pixel heights) and is fixed; WebKit now runs the suite at device scale 1 plus an iPhone-profile project (scale 3, touch, 844 x 340) for the boot and the main flows. CI run 92 (47335a3, published to main) was green in Chromium, WebKit, the iPhone profile and Firefox, with two WebKit tests passing only on retry; the follow-up (ed05b6b and the docs) gives them their time and bounds a capsule Skip click that could wait forever. WebKit then caught a real bug: after the onboarding's battles on a sharp (DPR 2) screen the forced upgrade's card stage showed no Bonker (card details use the same stage), since the battle had freed the picture's memory copy that the stage's own renderer needs; the stage now keeps that copy while it is open, and a new e2e test guards it. Checks: typecheck and lint clean; 6,958 unit tests pass (289 files, 2 skipped); build OK (initial download 1,258.5 KB gzip); full e2e in Chromium 331 of 331 (18.7 min), and the iPhone profile's 13 tests in Chromium at 844 x 340 and 750 x 340.

## 2026-10-08: ranks on the lane, the victory moment, and a catch-up of what went live (cloud session)

**Already live on `main` before this entry** (each has its own `docs/decisions.md` entry): the capsule rarity burst (Rare pop, Epic burst, Legendary explosion, only after the honest reveal); seven troop slots per age (save v13; bots get seven too); the base collapse (runtime fracture of the base art, per-age debris, layered sounds); the six small owner requests below; the Ranked online flow (search, "Player found" with a generated name, avatar and trophies, a Player chip on VS, HUD, Result and replays; the match is played against the AI, owner decision 2026-10-07 in `CLAUDE.md`); the live card showcase on Card detail and the first forced upgrade.

**Ranks on the lane (owner request, SIM_VERSION 8.0.0).** Ranged troops keep a place behind their own melee front (25% of their range, about 30-68 lu for the Commons); Long range and artillery keep 40% (160-176 lu) and step up between shots when they fall too far back. Melee walks through its own ranks; Charge pushes the ranks forward, Hold forms them behind the flag. Air, support followers, levies, forts and armoured vehicles without a minimum range are not ranked. Short War Final Bell with seven-troop decks 13.4 → 5.7% (target ≤ 10%); exploits flat or better (flag ball 45 → 42%, mass splash 17 → 7%); 43 of 47 per-card rows within ±5 (38 before). All 17 goldens re-recorded on purpose. Rule and numbers in `docs/decisions.md` and DESIGN A2.7.

**Victory moment (owner request).** After every match except a Retreat, your General and the opponent's meet on the Result: five winning moves (giant mallet, pie in the face, tarred and feathered, launched over the horizon with a star twinkle, dust-cloud scuffle), two gentle ones on a defeat and a stand-off on a draw. Skippable, with a reduced-motion version and its own sounds.

**Small fixes.** The Repair Drone, which has no attack, now plays its gesture when it heals a nearby ally (visual only). Card detail shows the level once (the small card no longer repeats it).

**Still open from the balance gates** (failing before this change too): the no-research rows (Short 45.8%, Standard 31.8%, gate ≤ 30%), few-then-evolve vs tier IV (Short 12.3%, gate ≤ 10%), and three per-card rows outside ±5 (Bolas Thrower +12.3, Wall Gunner +11.9, Bronze Cannon −16.9).

**Next:** the Customize build planned in four tracks (`docs/owner-queue.md` items 18, 19/19b, 20, 21): national flags for Dust with a Flag Atlas, sharper Customize items, three backdrop scenes per age, and base skins as real models.

**What the owner should try:** play a Medieval battle with archers and watch them stand behind your footmen; win a battle and watch the victory moment; lose one too.

## 2026-10-08: six owner requests: less text, tap to equip, saved decks, Retreat at once, instant stances, Army by class (cloud session, not yet published)

**Less text in the menus.** The Result shows its extra rewards as small pills with no "Also earned" heading, and the late-night bar is gone. Slogans such as "Earned in play. Never sold." are removed everywhere; hint lines became numbers or icons (the emote wheel says "6/8", Locked says "15/34 found", the Trophy Road row shows the reward's icon). Rules a player may want stay one tap away: the capsule odds button, the quest panel's new "i", Settings › About and For parents (which keeps its plain facts for parents).

**Customize.** No more green Equip buttons: tap an item you own and it is equipped (with an Undo toast); only the chosen one says "Equipped". The same for troop skins in the Collection and on a card's page.

**Saved decks.** Your three armies (A, B, C) are now a switch at the top of Army and on Home's battle plate next to Battle, open as soon as the onboarding is over. Tap a deck to play it; tap the lit one to rename it or copy another deck into it. A deck you never saved starts as a copy of the one you play. A one-time hint shows where the switch is.

**Retreat at once.** Retreat no longer waits for 1:00. Reloading the page during a Ladder battle counts as a Retreat from the first second (a loss with no rewards), so there is no free reload window; other modes are unchanged (a reload there still counts for nothing).

**Instant stances.** Back, Hold and Charge switch at once (no 3-second wait). The AI keeps its own 3-second gap, so the bots play exactly as before. Measured with the headless tools (400 games per length): a new "stance dancer" test player that falls back in every fight and charges again at once wins 0% with or without the old wait, and the old toggler wins less against real bots without it (Medium War 41% → 20% vs tier IV); no exploit, so no other limit was needed.

**Army by class.** The cards you are not using are grouped under small headings (Infantry, Ranged, Heavy, Anti-heavy, Support, … then Turrets, Powers, Forts) with the class icon and a count; new cards come first in each group. Checked at 844x390, 844x340, 800x360 and 1280x720 with seven troop slots.

**Checks (whole tree with the base-collapse work, 2026-10-08):** typecheck and lint clean; 6,609 unit tests pass (261 files, 2 skipped); production build OK; full e2e 293 of 293 pass (Chromium, test-results cleaned before and after, no reruns). The UI budget test caught two things on the way, both fixed: long deck names clipped on Home's plate, and Army's advisor chip showing while a card was selected.

**What the owner should try** (once published): open Army and switch between decks A, B and C (tap the lit one to rename it); start a battle and press Retreat in the first seconds; switch Back, Hold and Charge quickly in a fight; open Customize and tap a flag or an emote to equip it.

## 2026-10-07: three owner decisions: Heavy trim, longer Long range, spare copies to Dust (cloud session, not yet published)

**Heavy (a bit overpowered).** HP stays. Heavy Commons lose 2-5% damage wherever no Infantry Common of their age needs an extra hit, so Heavy still beats Infantry exactly as before; Tuskback, Woolly Rhino and Walker Mech keep theirs (one point less would flip a matchup or a balance row). Anti-heavy already wins equal-gold fights clearly (3 against 2: 69-88 in every age), so its numbers stay. The measured "Heavy share of winning armies" hardly moves: it mostly shows that the bot that is ahead can afford Heavies (a bot with no Heavy in its plan beats the normal plan 56-66%), not that Heavies win games. Details and numbers in `docs/decisions.md`.

**Long range shoots further.** The eight Long range Rares reach 400-440 (320-390 before), about twice an ordinary archer, so a battle shows tanks in front, infantry behind them and the long-range line at the back. Most fire a little slower so each card stays as strong as before. Two new exploit proxies (`mono_longrange`, `longrange_turtle`) check that camping behind turrets with them does not pay.

**Spare copies become Dust.** Copies a card can never use (more than it still needs to reach level 10) turn into Dust when the capsule opens, shown as "Spare copies: +N Dust" on the card. At the old rates that would have been 2,143 Dust a day, so the rates are 1 / 3 / 15 / 60 per spare copy: Dust is back at about 470 a day (176 before), gated in `tools/economy.ts`. A card that already has every copy it needs cannot be crafted.

**Gates (this tree / `633e433`, same seeds):** balance mirror: Short 7:28 / 7:23 with the Final Bell 10.0 / 10.0%, Standard 10:38 / 10:43 with the Bell 8.5 / 12.0%; exploits 72 pass / 13 fail (70 / 15): every turtle still wins 0%, mono Long range 3% (≤ 35%), mono Heavy 0%; economy 23 pass / 1 fail (the open War Plan L7 row), Dust 476 a day (176). Per-card rows of every touched wave card within ±5 except the Star Mortar (−5.75; −6.0 before).

**Checks (whole tree, 2026-10-07):** typecheck and lint clean; 6,539 unit tests pass (258 files, 2 skipped); production build OK; full e2e 289 of 289 pass (Chromium, test-results cleaned first, no reruns).

**Still open:** the Heavy share of winning armies barely moved (it reflects which bot is ahead; the next lever would be how often the bots buy Heavies, or the Heavy's price, an owner decision); the Wall Gunner loses equal-gold duels to Gunpowder Heavies; Gunpowder's Corsairs beat both Gunpowder Heavies; the Star Mortar's balance row stays just under −5 as before.

**What the owner should try** (once published): play a Medieval or later battle with the Long range card (Yeoman Archer, Coehorn Crew …) in your Army and watch it stay back while your front holds; open a few capsules on a save with well-levelled cards and look for "Spare copies: +N Dust".

## 2026-10-07: UI art pass (Tracks A and B) with review fixes (cloud session, not yet published)

The menus were raised toward the Blender battle art without changing layouts or flows. Track A: Home's bases and turret cards drawn from the Blender sheets, a redrawn island, cel-shaded icons and nav, straight swords, the War Path card's hover fixed, real birds, a denser War Path map with a walking Standard Bearer, and a wordmark. Track B: "Make your General", an avatar creator with 87 free parts and 96 wearables you win in play (never sold; save v12 with a migration), and redrawn VS, Result, Feats, Capsules stage, capsule card back and Trophy Road gates. Details per track and for the fixes in `docs/decisions.md` (the three "UI art pass" entries).

**Fixed after the strict review:** blank troop tiles in Customize › General › Portrait; the banner covering the wardrobe line and hanging out of the Profile card; Undo and Shuffle hidden under the tab bar on phones (now on the preview's corners, and only the part grid scrolls); face and accessory tiles that all looked the same; a grin after a defeat; Kingsmoat's keep and the Tar Pits volcano on Home redrawn with masonry, shading and detail; softer clouds and bigger, readable birds; a half-empty Result page (big MVP on a spotlight); the War Path bearer small and off its node; Home's background loops pause when the tab is hidden; Trophy Road power medallions, quest glyphs, the War Chest, the starter emotes' shading, the Progress road row and the last Choose a battle card.

**Checks (whole tree, 2026-10-07):** typecheck and lint clean; 6,529 unit tests pass (258 files, 2 skipped); production build OK (initial download 1,158.6 KB gzip, limit 3 MB; 1,099 KB before the pass); full e2e suite 289 of 289 pass (Chromium, one new test for the creator on a phone). Reviewed with screenshots at 844x390, 844x340 and 1280x720, no console errors.

**Still open:** Home troop pictures are a little soft on sharp screens (needs higher-resolution renders); starter emotes are still faces, not General heads; the Industrial and Modern War Path regions are sparse; the six other Home landmarks keep the Track A drawing; a few Track A details (trophy bar edge, switcher caret, road edge stones).

**What the owner should try** (once published): open Customize › General on your phone and change face, hair and hat (Undo and Shuffle are on the picture's corners); look at Home in Arena 3 (the castle); lose a battle and see your General's face on the Result page.

## 2026-10-07: release check after the eight content waves and the economy re-tune (cloud session, not yet published)

The whole content expansion is checked together: 8 ages with 160 troops (56 before), 48 turrets (32), 64 powers (48), 48 forts (32) and 36 skins (12), all released, plus the all-ages capsule table and the collection milestones. Every gate ran on this tree and on the published `main` with the same seeds; details and numbers in `docs/decisions.md` ("Release check: the eight content waves and the capsule re-tune").

**Fixed in this check:**

- Five wave cards had drifted outside the ±5 balance band since their waves measured them: Kennel Master (+23), Brigand (+14), Squires (+11.5), Commando (-6) and Rifle Grenadier (-6.4). New numbers, measured after the counter matrix was regenerated: +1.6, -1.1, -4.5, -1.3 and -4.1. The Kennel Master now does what its card says (a hound every 9 s, two at a time).
- The art gallery's automatic checks (one e2e test) flagged nine wave puppets for being shorter or taller than their size class. They are small or long by design (wolves, pups, hounds, the Hydra, the Lindworm and its skin, the Swarmling, two fort levies drawn from a heavy unit); the exemption list the unit test already had is now shared with the gallery.

**Checks (whole tree, 2026-10-07):** typecheck and lint clean; 6,461 unit tests pass (250 files, 2 skipped); production build OK (initial download 1,099 KB gzip, limit 3 MB; 964 KB on 2026-10-02, as the content grew); full e2e suite 286 of 286 pass (Chromium).

**Gates (this tree / published `main`):** per-card sweep of all 200 non-baseline cards in their own age: 123 of the 136 wave cards within ±5 (117 before the fixes); the 13 left are the ones the waves already reported (five lane volleys at the lane caps, Sandstorm, Charybdis, Wall Gunner, Bolas Thrower, Torch Runner, and Rhodian Slingers, Crystal Guard and Star Mortar about one point out). The 64 original cards in their Standard window: 60 within ±5 (64 on `main`); Field Hospital -8.3 and AA Screen -6.5 drifted (their numbers did not change; a lower price barely moves them), Bronze Colossus +5.6 and Sharpshooter +5.2 sit at the edge. Mirror 110 pass / 27 fail (96 / 27, the same failing rows). Exploits 92 / 18 (91 / 19). Strength 45 / 4 (46 / 3). Forts 114 / 53 (122 / 45; the shared no-fort control drew fewer Final Bells at this sample size, so every fort Bell row reads higher together). Last Base Standing 22 / 1, economy 15 / 1 (the War Plan at L7, open), drops 17 / 17.

**Played (production build, 844x390 and 1280x720, no console errors):** a new player from first launch through match 1, both first capsules, the forced upgrade, a first Ladder win, the Wardrobe Crate and a Long War from Arena 1; a returning Arena 4 player with half the collection (wave cards in every age): Home, odds panel, Army, Album, Profile milestones, a Medium War with wave cards, a reload mid-battle, a Short Ladder battle, Jade and Aeon capsules (6 and 9 stacks), an upgrade and the replay viewer (screenshots in the session scratchpad `release/play/out/`).

**Still open:** Field Hospital and AA Screen read -8.3 / -6.5 in their Standard window; the flag ball exploit in Short War reads 46.6% against the 45% limit (43.3% on `main`, within the noise); the turtle exploits win 0% (the band should become a ceiling); tiers VIII and X tie near 95% in the strength table; power share of kills and the Standard and Full length windows, as on `main`; the focused War Plan at L7 (94 days against 42); Last Base Standing median 16:17.

**What the owner should try** (once published): put the Kennel Master in your Medieval War Plan and count the hounds (never more than two), then open a few capsules in Arena 3 or later.

## 2026-10-04: capsule economy re-tuned for the 208-card pool; collection milestones (cloud session, not yet published)

With all eight content waves in, a card took 2-3 times too long to max. From Arena 3 (where every age drops) every capsule now holds one more stack and more copies and Amber (the "all-ages table", DESIGN A6.4); Arenas 1-2 and the first five scripted capsules are unchanged. Engaged player, 30 seeds: Common / Rare / Epic / Legendary to max 105 / 97 / 62 / 107 days (targets 110 / 101 / 69 / 112; before: Common and Rare not within a year, Epic 188, Legendary 223), whole collection 225 days (7.4 months), every card found on day 24. Dust prices and pity are unchanged (reasons in `docs/decisions.md`, "Content re-tune: the all-ages capsule table and collection milestones"). The odds panel shows the table of your arena. Four new earned titles give long-term goals: Card Scout (100 cards), Archivist (every card), Master Smith (50 cards at L10), Grand Curator (every card at L10), with progress bars on Profile.

**Checks (2026-10-04):** typecheck and lint clean, production build OK. Unit tests 6,448 pass, 12 fail, the same 12 as before this change (the arena/format work in progress elsewhere, the boot sound budget, the turret-turtle proxy). The economy gate passes every row except the focused War Plan at L7 (94 days against 42, open since before the waves); `drops --mode smoke` 17 of 17. Screenshots (Card Album, Army, odds panel, capsule reveals, Profile milestones) in the session scratchpad `content/collection/`.

**What the owner should try** (once published): open a few capsules in Arena 3 or later and compare with the odds panel ("Every age drops in your arena…"), then look at Profile → Collection milestones.

## 2026-10-04: the Cosmic content wave ships (cloud session, not yet published)

The eighth and last content wave is in: 13 new Cosmic troops (Crystal Guard, Void Skimmer, Moonlings, Nova Thrower, Asteroid Golem, Star Mortar, Antimatter Rifler, Bio-Weaver, Void Whisperer, Star Fighter, Swarm Matron, Gravity Sage, Star Leviathan), the Swarmling the Matron hatches, 2 turrets (Shard Spitter, Event Horizon), 2 powers (Meteor Drizzle, Pulsar Pulse), 2 forts (Star Bulwark, Stardust Snare) and 3 skins (Starlight Legionnaire, Shadow Stalker, Classic Saucer), each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; the four older Cosmic forts are redrawn in the cartoon style. The Star Leviathan is drawn at Legendary size (172 lu). Bots use the new cards (every new troop, turret and power except the Legendary sits in a General's Cosmic plan; the counter matrix is regenerated; forts are player picks). No sim rule changed. Numbers and details: `docs/decisions.md` ("X0 Cosmic wave shipped"); table in DESIGN A5.6. The dev sandbox now offers `&format=w1.cosmic` (and `last`, `w2.future`) for late-age screenshots.

**Checks (2026-10-04):** typecheck and lint clean, production build OK. Unit tests 6,434 pass, 12 fail, none in Cosmic rows: the arena/format change in progress elsewhere (meta, Last Base, matchmaking and mode-picker tests), the known boot sound budget and the turret-turtle proxy. Battle screenshots in the session scratchpad `content/cosmic/`.

**Still open:** Meteor Drizzle reads -26 / -15 (pinned by the lane damage cap and the 50 gold / 25 s floors); Crystal Guard +6.0, Star Mortar -6.0, Void Skimmer +5.3 and Moonlings -5.0 end just outside ±5 in one window each (inside their confidence intervals; each counter regeneration moves them a few points); the economy time-to-max targets fail by about 2x and the CONTENT_PLAN 8 re-tune can now be measured on the final pool (`docs/requests/content-economy-retune.md`).

**What the owner should try** (once published): put the Star Leviathan, the Swarm Matron and the Moonlings in your Cosmic War Plan, stun a crowd with Pulsar Pulse, and build an Event Horizon at your gate.

## 2026-10-04: the Future content wave ships (cloud session, not yet published)

The seventh content wave is in: 13 new Future troops (Android Pair, Barrier Trooper, Hover Biker, Needle Gunner, Crab Mech, Arc Lobber, Plasma Lancer, Overclock Engineer, Holo Projector, Jetpack Trooper, Particle Cannon, Overload Android, Drone Carrier), the Holo Decoy and the flying Attack Drone they summon, 2 turrets (Cryo Pod, Tractor Beam), 2 powers (Target Painter, Nano Mesh), 2 forts (Skyguard Pylon, Mech Bay) and 3 skins (Space Cadet, Chrome Rail, Grandfather Clock), each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; the four older Future forts are redrawn in the cartoon style. Bots use the new cards (every new troop, turret and power except the Legendary sits in a General's Future plan, as in the earlier waves; the counter matrix is regenerated; forts are player picks). No sim rule changed. Numbers and details: `docs/decisions.md` ("X0 Future wave shipped"); table in DESIGN A5.6.

**Checks (2026-10-04):** typecheck clean, production build OK; lint has one error in `src/content/rosterShape.ts` from the Cosmic wave in progress. Unit tests 6,200 pass, 34 fail, none in Future rows: the Cosmic wave in progress (its table rows, attack mapping and the counters file), the arena/format change in progress elsewhere (meta, Last Base, matchmaking and mode-picker tests), the known boot sound budget and the turret-turtle proxy.

**Still open:** the Needle Gunner reads +14 in the two-age window (the plan without the Pulse Trooper wins more there: even a near-harmless Needle Gunner reads +9; one-age window +4.5); the Tractor Beam row measures nothing (the bot never builds the rare-turret mount); the capsule economy re-tune is overdue (Common and Rare no longer reach max in a year, `docs/requests/content-economy-retune.md`).

**What the owner should try** (once published): put the Drone Carrier, the Crab Mech and the Holo Projector in your Future War Plan, throw a Nano Mesh over a crowd (it catches fliers too), and build a Skyguard Pylon.

## 2026-10-03/04: the Modern content wave ships (cloud session, not yet published)

The sixth content wave is in: 13 new Modern troops (Commando, Sandbag Carrier, SMG Squad, Rifle Grenadier, Assault Gun, Mortar Team, Sticky Bomber, Combat Medic, Bulldog Sergeant, Dive Bomber, Bulldozer, Ghillie Sniper, Sky Fortress), 2 turrets (Anti-Tank Gun, Rocket Battery), 2 powers (Creeping Barrage, Concussion Shells), 2 forts (Rifle Depot with its Rifle Levy, Wire Snare) and 3 skins (Desert Raider, Tin Tankette, Origami Fortress), each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; the four older Modern forts are redrawn in the cartoon style. One sim rule: a bomber's riders shoot their own targets (the Sky Fortress's waist gunners; SIM_VERSION 7.3.0, goldens re-recorded). Bots use every new card (Generals' plans and the counter matrix). Sources: capsules by arena (`cardArena.ts`), Trophy Road 3,700 (Creeping Barrage) and 4,600 (Concussion Shells, Rifle Depot, Wire Snare). Numbers and details: `docs/decisions.md` ("X0 Modern wave shipped"); table in DESIGN A5.5.

**Checks (2026-10-04, after a container restart):** typecheck and lint clean, production build OK. Unit tests 6,190 pass, 27 fail, none in Modern rows: the Future wave's unit-table rows, the Nano Mesh control cap and the content-hash snapshot (Future numbers moved after the snapshot), the arena/format change in progress elsewhere (meta, Last Base, matchmaking and mode-picker tests), the known boot sound budget and the turret-turtle proxy. Battle screenshots in the session scratchpad `content/modern/`.

**Still open:** SMG Squad reads +10 in the two-age window (the plan without the Rifleman wins more; one-age window +2.7); Combat Medic +5.1 and Sticky Bomber / Concussion Shells about -5 to -6 in the two-age window; Creeping Barrage sits at the lane caps (-25 / -17) like every lane volley; the capsule economy re-tune is overdue (Common and Rare no longer reach max in a year; `docs/requests/content-economy-retune.md`).

**What the owner should try** (once published): put the Sky Fortress, the Ghillie Sniper and the Bulldozer in your Modern War Plan, stun a crowd with Concussion Shells, and lay a Wire Snare in front of your gate.

## 2026-10-03: the Industrial content wave ships (cloud session, not yet published)

The fifth content wave is in: 13 new Industrial troops (Coal Miners, Iron Mantlet, Dispatch Rider, Bomb Bowler, Steam Tractor, Trench Mortar, Steam Driller, Bandmaster, Clockwork Tinker, Armoured Car, Alpine Climber, Spark Scientist, Armoured Train), the Tinker's Clockwork Soldier, 2 turrets (Rivet Spitter, Steam Hammer), 2 powers (Shrapnel Shells, Great Magnet), 2 forts (Rail Barricade, Tesla Pylon) and 3 skins, each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; the four older Industrial forts are redrawn in the cartoon style. Bots use every new card (Generals' plans and the counter matrix). No sim rule changed. Numbers and details: `docs/decisions.md` ("X0 Industrial wave shipped"); table in DESIGN A5.4.

**Checks:** typecheck and lint clean, production build OK. Unit tests: the Industrial rows pass; remaining failures belong to the in-progress Modern wave (its Rifle Levy and newly installed sheets), the arena/format change in progress elsewhere (meta, Last Base and mode-picker tests), the known boot sound budget and the turret-turtle proxy.

**Still open:** the two-age window reads about +8 to +11 for the Dispatch Rider, Trench Mortar and Bomb Bowler (the plan without the Riveter or Carbineer wins more; one-age window within ±5); Shrapnel Shells sits at the lane caps (-25 / -24); the capsule economy re-tune is now due (Common 203 / Rare 226 days to max).

**What the owner should try** (once published): put the Armoured Train, the Clockwork Tinker and the Spark Scientist in your Industrial War Plan, drop the Great Magnet on a crowd, and build a Tesla Pylon.

## 2026-10-03: the Bronze content wave ships (cloud session, not yet published)

The second content wave is in: 13 new Bronze troops (Shield Bearer, Thracian Raider, Rhodian Slingers, Discus Thrower, War Elephant, Cretan Archer, Belly Bowman, Aulos Piper, Tragic Chorus, Wooden Horse, Amazon Rider, Minotaur, Hydra), 2 turrets (Net Caster, Polybolos), 2 powers (Sandstorm, Charybdis), 2 forts (Hoplon Line, Skirmisher Camp) and 3 skins, each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; the four older Bronze forts are redrawn in the cartoon style. New sim rule: the Dread aura (the Tragic Chorus slows nearby enemies) and a speed aura (the Aulos Piper), SIM_VERSION 7.1.0, golden 17. Numbers and misses in `docs/decisions.md`; tables in DESIGN A17.9.

**Checks:** typecheck and lint clean, production build OK. Unit tests: the Bronze rows pass; remaining failures belong to the in-progress Industrial wave (its gated cards, sheets, sounds and an emptied `pausedWave` set), an arena/format change in progress elsewhere (meta and mode-picker tests), the boot sound budget and the turret-turtle proxy.

**Still open:** Rhodian Slingers and Discus Thrower read about +11 in the two-age window (the plan without the Javelineer wins more whatever the replacement; one-age window within ±5); the Hydra and Charybdis windows disagree (about -0 / +6 and -6 / +4); Sandstorm sits at the lane caps (-6.6 / -1.1); the capsule economy needs the CONTENT_PLAN 8 re-tune (time to max 176 / 194 / 116 / 163 days, request updated).

**What the owner should try** (once published): put the Hydra, the War Elephant and the Tragic Chorus in your Bronze War Plan, cast Charybdis on a crowd, and watch the Wooden Horse ram the gate and spill out two Hoplites.

## 2026-10-03: the Gunpowder content wave ships (cloud session, not yet published)

The fourth content wave is in: 13 new Gunpowder troops (Highlander, Powder Monkey, Voltigeurs, Blunderbuss, Dragoon, Coehorn Crew, Wall Gunner, Drummer Boy, Bagpiper, Rocket Cart, Hussar, Mesmerist, Grand Marshal), 2 turrets (Carronade, Sea Mortar), 2 powers (Rocket Volley, Cannon Salute), 2 forts (Cavalry Picket, Fougasse) and 3 skins, each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; all six Gunpowder forts are redrawn in the cartoon style. Bots use every new card (Generals' plans and the counter matrix). One small sim rule: the Rocket Cart's rockets scatter like the Congreve Rack's (SIM 7.2.0, replays of older matches stay valid). Numbers and details: `docs/decisions.md` ("X0 Gunpowder wave shipped").

**Checks:** typecheck and lint clean, production build OK. Unit tests: the remaining failures belong to the gated Bronze wave (its table rows and its new wall) plus the known boot sound budget (476 of 300 ms) and the turret-turtle proxy test (not from this wave).

**Still open:** the Wall Gunner row reads +15 (it measures the plan without the Grenadier, not the card); Rocket Volley's two windows disagree (-4.7 / +9.5); the Cavalry Picket is 7 points stronger than the Militia Muster on the same seeds; the capsule economy re-tune (`docs/requests/content-economy-retune.md`) is now more urgent (Common 153 / Rare 169 days to max).

**What the owner should try** (once published): put the Grand Marshal, the Hussar and the Rocket Cart in your Gunpowder War Plan, fire the Cannon Salute into a crowd, and listen to the Bagpiper slow the enemy down.

## 2026-10-03: the Medieval content wave ships (cloud session, not yet published)

The third content wave is in: 13 new Medieval troops (plus the Kennel Master's War Hound), 2 turrets, 2 powers, 2 forts and 3 skins, each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; all six Medieval forts are redrawn in the cartoon style. Numbers and measurements: `docs/decisions.md` ("X0 Medieval wave shipped").

**Checks:** typecheck and lint clean, production build OK. Unit tests: the remaining failures belong to the gated Bronze wave (its table rows, levy, forts) plus two shared items: the boot sound budget (476 of 300 ms, request filed) and the turret-turtle proxy (3 of 4 mounts at 800 s; baseline plans do not use the new cards).

**Still open:** Longbow Volley sits at every lane-power limit and measures about -17 (like Pebble Hail: relax the budget or accept a niche card); the Lindworm's one-age and two-age windows disagree (-3.6 / +5.8); the capsule economy needs the CONTENT_PLAN re-tune (Common/Rare/Epic now 140/146/88 days to max; a measured fix is in `docs/requests/content-economy-retune.md`, best applied once after the Bronze wave).

**What the owner should try** (once published): put the Lindworm, the Greatsword Knight and the Mangonel in your Medieval War Plan, ring the Great Bell on a crowd, and watch the Siege Belfry drop its drawbridge.

## 2026-10-03: the Stone content wave ships (cloud session, not yet published)

The first content wave is in: 13 new Stone troops (plus the Beast Caller's Cave Pup), 2 turrets, 2 powers, 2 forts and 3 skins, each with a cartoon sprite sheet (2-3 attacks, walk by gait, KO death), card portrait, sounds and effects; all six Stone forts are redrawn in the cartoon style. Numbers and measurements: `docs/decisions.md` ("X0 Stone wave shipped").

**Still open:** Bolas Thrower (+12.0 one-age, -7.8 two-age) and Torch Runner (+7.0) sit outside ±5; Pebble Hail is held to the lane-power budget and measures -30.6 / -10.1 against Stampede (a design call: relax the budget for it or accept a niche card); support-slot Epics and the second turret mount barely get used by the Balanced bot, so their deltas say little; the whole-collection capsule time grew from 194 to 222 days (the CONTENT_PLAN re-tune waits for the Bronze wave); the boot sound budget (request filed); equipped skins draw procedural puppets instead of the 3D sheets (as before).

**What the owner should try** (once published): start a Stone battle, put Hunting Wolves, Woolly Rhino and the Elk Chieftain in your War Plan, and cast Tangle Vines on a crowd.

## 2026-10-02: unit animations in every age and the Siege rope, release check (cloud session, not yet published)

All 56 shipped troops in all eight ages now walk with their feet on the ground and have 2-3 different attacks (A plus B, most melee units also C); the Siege rope is in Short, Medium and Long War. Details per age and for the rope in `docs/decisions.md` (2026-10-02 entries).

**Checks (whole tree):** typecheck clean, lint clean, 4,704 unit tests pass (241 files, 1 skipped), production build OK, full e2e suite 286 of 286 pass (Chromium), initial download 964 KB gzip (limit 3 MB).

**Played and measured:**

- **Every age, both sizes (844x390 and 1280x720):** one battle per age (real AI vs autoplayer forced into the age, plus all seven units of the age dev-spawned on both sides, 36 s each). Moving units show their walk on 94-97% of frames in every age; every unit played at least two attack variants (Repair Drone has no attack, it heals). No console errors, no failed requests.
- **Siege rope, live in a Ladder battle from Home (Arena 3 profile), Short, Medium and Long at both sizes:** VS shows "Push or crumble · Siege from 6:30 / 10:00 / 14:30", the clock turns to Siege and Siege II at the right time, tapping it opens the schedule, the side fighting in its own half gets the Crumbling chip and cracked bar, and the Result says "Your walls crumbled at 7:18" or "They led at the Final Bell". No console errors.
- **Balance gates rerun on this tree (same seeds, identical to the rope report):** tier VII Final Bell 8.0 / 5.0 / 4.0% (targets 10 / 8 / 5), no draws, medians 7:39 / 10:58 / 15:21, first mover 48.5 / 53.3 / 51.8%; tier V Bell 8.5 / 9.0 / 5.0%; flag ball 41.0 / 16.5 / 39.5% (limit 45); turtles 0% in every format. Last Base Standing unchanged (median 16:13, already open).
- **Frame cost:** the same as before the animation work (production build, 40 units, Stone and Future): about 3-7 ms of JS per frame median.
- **Download:** unit sheets grew about 37% (phone sheets 11.2 → 15.4 MB in all, 1.7-2.6 MB per age; HD 26 → 36 MB). They load per age, so the first download is unchanged.

**Blocker before this tree goes to `main`:** the paused content expansion (new Stone cards) is live in the content but has no art or sounds yet. AI Generals' Stone War Plans already use these cards, so in a Ladder battle the enemy fields plain team-coloured placeholder shapes (seen vs Captain Kettle), and from Arena 2 the cards can drop from capsules. The published `main` does not have this. Gate the wave (or ship its art) before publishing.

**Still open:**

- Balance: medians are set by age pacing, not the rope (Short 7:39 vs 7:00); the turtle band in A2.14 should become a ceiling (turtles win 0%); tier V Medium Final Bell 9.0% (target 8%); Last Base Standing median 16:13 (band 17:00-23:00).
- Art: Feet-apart gate met by few bipeds (accepted per age); vehicle motion gate 0.23-0.29 on tanks, Cannon, Ram (gate 0.30); Graviton Halberdier 0.89 MB (cap 0.75); some variant muzzles beyond 25 lu (Flare Spotter B, Behemoth B, Starwarden B; deliberate); Repair Drone's heal clips never play (its heal has no clip trigger); the Balloon Admiral and Mothership play attacks while drifting (about 25% / 12% of moving frames).
- Performance: in big Stone fights draw calls reach 100-290 (budget 80); the build before the animation work does the same.

**What the owner should try** (once published)

1. Play a Short War on your phone and watch your troops: they should walk, not slide, and swing in a few different ways.
2. Hold back until 6:30 in a Short War: the clock says Siege, your HP bar cracks and "Crumbling" shows while the fight is in your half. Tap the clock to read the schedule.

## MVP pass 2026-10-01: release check (cloud session, not yet published)

All three MVP tracks (bug hunt and first 30 minutes, sounds/effects/loading, balance) are in the tree and checked together.

**Checks (whole tree, after the last fix):** typecheck clean, lint clean, 4,569 unit tests pass (237 files, 1 skipped), production build OK (initial download 944 KB gzip; the size tool still warns that all art and audio together exceed the 16 MB total budget), full e2e suite 285 of 285 pass (Chromium).

**Playthroughs re-run on phone (844x390) and desktop (1280x720):**

- New player: match 1 works; tapping Hold and waiting brings the "Tap Charge to attack their base!" hand after about 10 s, and Charge clears it. The Arrow Storm drag lands. Match 1 took 2:27-4:11 of game time with the scripted players. Capsule 1 fills the empty slots; match 2's Council hint follows the taps (Council, Economy, Granary, tap again); capsule 2 gives Friar and Onager; Home after match 2 shows the Ladder and War Path unlock.
- Match 2 after the balance pass: headless, a random tapper still wins 100% vs Pip (median 3:33), power spam 100%, "a few, then evolve" 93%. In the browser an active tapper won in 6:08; a very slow scripted tapper (13-16 units in 7 minutes) lost twice.
- Returning player (Arena 2 save): Home, Modes, Army, Capsules, the Daily plate (names the General), a Ladder battle with emote picker (Esc closes it, no pause), the compact Pause card, a reload after 1:00 (toast "counts as a Retreat"; no trophies lost below 400, as the rules say), a full Ladder win (Arena 3 reached), the replay viewer (Esc leaves). No console errors.

**Fixed in this check:**

- The balance pass made Arrow Storm cost 125, but match 1 still granted 100 with its beat, so the "free" first cast cost the player 25 gold. It now grants 125, and a test ties it to the price.
- "AI · " no longer doubles the AI chip on the Home opponent plate and in the replay badge.
- On phones a long AI name in the battle top bar was cut mid-word ("Tessric Bone"). It now refits when space changes, and shows the first name only ("Tessric") when the full name cannot fit.
- DESIGN "Void matches" now mentions the new reload-counts-as-Retreat rule.

**What is left for MVP**

- Balance: tier VII Short War still ends at the Final Bell 23.8% of the time (target 10%; the "rope" idea needs the owner's yes); powers still do 17-20% of the killing (target 5-12%); "no research" wins 41% in Short War (limit 30%); the early-capsule Amber flood; the first Ladder match vs Kettle is still often lost by weak play.
- First 30 minutes: a reload right after losing match 2 skips "Try again"; the War Path teaching order and L2 title; a guided second upgrade; the editable auto name; the trophy count still running when the main button appears.
- Performance: renderer memory in long sessions needs a real-phone check; the boot sound fallback is at the edge of its 300 ms budget.
- Art: the 32 forts are still in the old realistic style.
- Minor: "Watch replay" returns to Home, not to the Result; the "Drag the flag" bubble can sit half off the left edge.

**What the owner should try** (once published)

1. Settings, Reset, then play the training match. When the Charge/Hold tip shows, tap Hold and wait 10 seconds: a hand should point at Charge.
2. Play match 2 and follow the Council hint; you should win if you keep training troops.
3. On your phone, in a Ladder battle, check that the enemy's name at the top right is readable.

## 2026-10-01: MVP pass, sounds, effects and loading speed (cloud session, not yet published)

- The game opens much faster: a splash shows at once and Home shows after about 4 s on a phone over 4G (was 9 s; 10 s on slow 4G, was 32 s). Battle art loads behind Home and per match, so no other age downloads at start (about 9 MB saved). Mid-battle hitches from first-time effects are much smaller (texture upload time in a heavy battle 700 → 200 ms a minute).
- 31 new sounds: real UI sounds instead of stand-ins (unlocks, region opening, stars that climb, cards, sheets), the War Council, a cue per stance, rising Last Base Standing horns and the crumble beat, a "Heavy incoming" warning, the Anti-heavy armour crack, thunder in the Thunderstorm skin, the VS slam, the Sundial claim, and their own sounds for the energy forts. Album and Customize taps now answer.
- New effects: stance cues on the troops, a mark on slowed or snared units, the Brace plant, a research glint at the base, a pennant over levies, a bigger fort-finished pop.
- Checks: typecheck, lint, 4,567 unit tests, build and size (943 KB initial). Details and what is still open in `docs/decisions.md` ("MVP pass: sounds, effects and load performance").

## 2026-10-01: MVP pass, bug hunt and first-30-minutes fixes (cloud session, not yet published)

**What works**

- Match 1 can no longer stall: the stance hint points at Charge, and whenever the army is off Charge for 10 s a hand on Charge says "Tap Charge to attack their base!". The Arrow Storm hand drags to a legal spot in your half, and the line says powers cost gold. No adaptive hints in match 1, at most 2 per match after that.
- Match 2: the Council hint follows your taps (Council, Economy, Granary, tap again) and only one hint shows at a time. Pip's Rookie handicap is stronger (a random-tapping new player won 43% before, 100% now; about 5 minutes).
- Following the main button after a win now leads Home while an unlock waits, and the capsule summary always offers Home. Capsule 1's new cards fill the empty troop slots; capsule 2 brings Friar and the Onager (both play in a Short War). The Starter Capsule show is simpler. The welcome crate holds a Bonker skin.
- The Field power slot works in battle (it said "Coming soon"), and War Path first clears pay their powers. The Daily no longer hands out forts or Field powers before they are taught.
- Reloading during a Ladder battle (after 1:00) counts as a Retreat, with a toast.
- Fixed on phone and desktop: blank Bronze/Industrial/Cosmic badges, the Age Capsule picker, the pause card (lane stays visible, enemy cards in enemy colours), the emote picker, the replay viewer (Esc and Back), AI names, Army's Available cards, the Capsules tab, Settings, Quick Battle's name, the Daily plate (names the General), the same Ladder opponent in every length, and several copy fixes. The first screen shows the game's name.
- Details and the measurements: `docs/decisions.md` ("MVP pass: bug hunt and first-30-minutes fixes").

**Still open**

- Balance track: early capsules give a lot of Amber; the first Ladder match vs Kettle (tier I) is still often lost by weak play.
- Performance track: renderer memory in long sessions needs a real-phone check.
- A reload right after losing match 2 opens capsule 2 instead of offering "Try again"; the War Path's teaching order (L2 "Hold the Line"); a guided second upgrade; the editable auto name.

**What the owner should try** (once published)

1. Start a fresh game (Settings, Reset) and play the training match. When "Charge attacks. Hold guards your base." shows, tap Hold and wait 10 seconds: a hand should point at Charge.
2. Play match 2 and follow the Council hint.
3. After a Ladder win, open the capsule and press the gold button: it should take you Home when something new has opened.

## 2026-10-01: Online-first Home and four battle lengths (cloud session, not yet published)

**What works**

- Home is laid out as the lobby of a 2-player game: Battle plays the mode shown on the switcher next to it ("Ladder · vs AI"); the Modes panel picks a mode and lists "vs players" first. The plate over Battle shows exactly who you fight (always with the AI chip) and the one choice the mode needs.
- Four lengths on the plate from Arena 2: Short (up to 8½ min), Medium (12½), Long (17½) and No clock ("Last Base Standing", from Arena 3, no trophies). No clock has no Final Bell: Siege rises every 2½ min from 14:30 and from 23:00 the side fighting in its own half crumbles, so a base always falls by 25:44.
- Friend Duel is shown on Home as a locked "Later" chip (owner decision: MVP first, online after). The online search, the friend room and the online VS exist only as dev mocks.
- Checks: typecheck, lint, 4,552 unit tests (236 files, 1 skipped), build, the full e2e suite (see the session report), and the Last Base Standing gate at full size (every row passes but the B3 time, which is at this machine's noise floor).

**Still open**

- B3: the longest Last Base Standing war takes about 1.2-1.4 s headless against 1.3 s (the lead decides: profile late Siege or re-baseline per tick).
- Not built yet: the rope marker on the minimap, dedicated escalation and crumble sounds, the length picker's collapse-to-chip fallback for a clipping locale.

**What the owner should try** (once published)

1. On Home, tap the switcher (left of Battle) and pick a mode; Battle then plays it. Tap the "Friend Duel · Later" chip to read what is coming.
2. At Arena 3 or higher, pick "No clock" on the plate and play a war to the end (it lasts at most about 26 minutes).
3. See the online mocks: open https://simnyborg.github.io/ageborn/?dev=1#screens/home-online/mid/844x390 and change `home-online` to `home-online-search`, `home-online-wait`, `home-online-found`, `home-friend`, `home-room`, `home-room-joined`, `home-join` or `vs-online`.

## 2026-09-30: Heavy counter review fixes (cloud session, not yet published)

- Heavy spam is now countered in every age, checked per age (new gate in `sim:exploits`): mono Heavy beats the tier VII bot at most 6.3% in any one-age window (Industrial was 87.5%), and mono Anti-heavy beats mono Heavy in every age (Modern was 0%). Harpoon Gunner ×3.0 and HP 286, Bazooka Trooper HP 363, Grenadier damage 55; the bot's anti-camp turret now reaches Heavies at its gate and it saves for it.
- Match 1: the Spear Hunter comes with its 100 gold, the prompt waits until the Tuskback is on screen and ends when the Spear Hunter walks on; a second (level-10) Tuskback meets it at Grogg's gate.
- The loss tip "Add {card} to {age}: it beats Heavies." is visible on the Result screen with an Open Army button.
- Checks: typecheck, lint, 4,183 unit tests (215 files, 1 skipped), build, 186 e2e tests pass. Exploit smoke has no new failure.
- Open for the owner: the Standard War Final Bell is still high (tier V 41.5%, VII 58%); bots that bank for Heavies still win more mirrors. Details in `docs/decisions.md` ("Heavy counter review fixes").

## 2026-09-29: A18 phases 0-3: longer matches, War Council, three stances (cloud session, not yet published)

**What works**

- Longer ages and matches (DESIGN A18.3): the first evolve comes at about 1:14 and every later age lasts about 1:40-1:55. Formats are age windows: Short War is Stone to Medieval (Final Bell 8:30), Standard War is Stone to Industrial (12:30) and Full War is Stone to Future (17:30). Mode select shows what each format plays. `SIM_VERSION` 3.0.0; old replays keep their result but no longer play.
- The War Council replaces the Treasury (A18.5): a round button right of the gold (key G) opens a sheet with four tracks: Troops per class, Defences, Economy and Command. There are 28 picks, one research at a time, and each pick is a choice of 1 of 2. Research is public (the enemy's ring and their finished picks show in the top bar). The side that is behind pays 20% less. Troop research only helps units trained after it finishes.
- Three stances (A18.4): Charge, Hold at a flag you can drag (or move with arrow buttons) from 320 to 800, and Fall back. There is a 3 s wait between changes. Keys: S and Shift+S.
- Six troop slots in battle and in the War Plan. The War Plan shows which Council troop lines each age can use.
- The AI researches, holds, moves its flag and falls back by tier. From Normal it punishes a thin army.
- Checks: typecheck, lint, 3,615 unit tests (190 files), build and size (527 KB initial) pass. The golden replays re-simulate identically in Chromium. CI now also checks them in Firefox (Online M1).

**Measured** (tier V Balanced mirror, 200 matches per format; exploit proxies vs tier VII, 100 per format)

| | Short | Standard | Full | Target |
|---|---|---|---|---|
| Median length | 8:30 | 11:37 | 14:50 | 7:00 / 10:30 / 15:00 |
| In the 80% band | 97.5% | 82% | 22% | ≥ 80% |
| Final Bell | 52% | 38.5% | 20.5% | ≤ 10 / 8 / 5% |
| Research share of gold | 14.9% | 16.1% | 16.8% | 15-25% |
| "A few soldiers, then evolve" wins vs Normal / Hard | 2.5% / 0% | 8% / 0% | 5% / 1% | ≤ 10% / ≤ 2% |
| No research wins vs a researching player | 20% | 13% | 10% | ≤ 30% |
| Mono Heavy spam | 44% | 44% | 42% | ≤ 35% |

- In the browser, a scripted player that spends all its gold, evolves at once and uses the Council beat Normal in a Standard War (6:10) and lost to Normal in a Short War. It lost to Hard in 4:03 without damaging the AI base.

**Still open**

- Too many matches end at the Final Bell, above all when two equal AIs meet. Stronger Siege damage, weaker Siege turrets and a harsher falling gate barely changed it, and faster decay only turns the Bell into a decay loss. By the A2.14 release rule this goes to the owner check: if the owner also sees standoffs, the Supply Cache (A18.3.5) comes next.
- Full War lengths split in two: about a third end early (4-8 min) and a quarter at the Bell. Mono Heavy spam wins too often (44%). The turtle proxies win far too rarely (the safe side).
- Not built yet: the start-era picker in Quick Battle and Skirmish, the "Suggested" research hint on Easy, the workshop icon over the base (waits for badge art, `docs/requests/wp4-council-badges.md`) and the AI's own flag placement in the HUD (phase 4).

**What the owner should try** (once published)

1. Play a Short War and a Standard War on Normal, then on Hard. Are the matches long enough, and does Hard feel clearly harder?
2. In a battle, press the Council button next to your gold (or G), pick a research, and watch the ring count down. Try both picks of a pair in different matches.
3. Press Hold, drag the flag forward, then try Fall back when their army is bigger. Tell us if matches get stuck with both sides waiting (that decides whether we add the Supply Cache).

## 2026-09-28 night: owner feedback batch 1 (published 7d0452b)

- Home is the hub right after the training match: big Battle button and entries for War Plan, Collection, Capsules, Customize (new), Trophy Road and Conquest; War Plan, Customize, Skirmish and Quick Battle unlock after match 1; a Wardrobe Crate is granted for the first win.
- Charge/Hold stance from match 1, Last Stand from match 2.
- Difficulty picker (Easy II, Normal IV, Hard VI, Expert VIII, Legendary X) for Quick Battle and Skirmish; the Rookie handicap only in the 2 onboarding matches; tiers VI-X play much stronger (waves, economy, turrets, power use).
- Class icons and Strong vs / Weak vs counters on every card surface; class filter in Collection; counter legend in War Plan.
- The Age Power is dragged onto the field (ghost, highlights, cancel, aiming mode on tap).
- Capsule opening rebuilt for impact; base upgrades (evolve, Treasury, new slot, turret build, Modernise) rebuilt for impact.
- Checks: typecheck, lint, 3,493 unit tests and build green on a clean worktree; headless new-player flow OK.

**Running:** A18 phases 0-3 (pacing, War Council, stances), cosmetics collections, UI master plan, ultra-realistic art exploration. See docs/night-plan.md.

## 2026-09-28: A17 step 1, review fixes: long lane, camera, fewer Final Bells (cloud session)

**What works**

- Tutorial: after the first evolve the tray shows the Medieval cards again (Footman, Longbowman, Arrow Storm). The HUD and the battle view now read each side's age from the match format, which skips Bronze in the tutorial. A test covers it.
- Fewer stalled matches: new rule "the falling gate". In Overdrive and Siege, a unit that dies within 120 lu of its own gate costs its base the unit's max HP. A beaten side that keeps spawning into a parked army now loses its base instead of feeding bounties. Golden replays are unchanged; `SIM_VERSION` 2.2.0.
- Pause: the pause panel is a small card under the minimap. The lane stays visible and can be dragged or scouted with the minimap while paused.
- Replays: the viewer has the minimap, the off-screen badges and a camera that follows the middle of the fight.
- HUD: key badges no longer hide card names; gold popups that land together show one sum ("+120", not "+3090"); the base-under-attack badge plays its `alert_base` alarm.
- The "Evolve!" bubble and hand no longer cover the minimap's base button. Tutorial match 1 timings are re-pinned; the Pebbler beat shows again.
- Tools: the balance mirror includes Standard War; `--out` folders are created. New e2e test `tests/e2e/camera.spec.ts` (A17.14 camera row).

**Measured** (Balanced mirror, 200 matches per format; proxies vs tier VII, 200 per format)

| | Before (review) | After | Target |
|---|---|---|---|
| Final Bell, Full War | 17.5-21% | 11.5% | ≤ 5% |
| Final Bell, Standard War | 16% | 10.0% | reported |
| Final Bell, Short War | 9.0% | 9.0% | ≤ 10% |
| Full War median | 9:07-9:14 | 8:39 | 8:30 ± 0:30 |
| Full War in 6:45-10:15 | 46-51% | 55.5% | ≥ 80% |
| Standard War median / in 5:00-8:00 | 7:20 / 79% | 6:59 / 85.5% | 6:30 ± 0:30 / 80% |
| Short War median | 5:06 | 4:58 | 4:45 ± 0:30 |
| Turtle wins, Short / Full (share at the Bell) | 29% / 11% (76% / 99%) | 16% / 8% (74% / 98%) | 35-45% (≤ 50%) |
| Heavy + mass Ranged at the Bell, Short / Full | 83% / 91% | 64% / 75% | reported |
| Mono Heavy, Short / Full | 38.5% / 26% | 43% / 31.5% | ≤ 35% |
| Random spam, Short / Full | 29.5% / 18% | 25% / 17% | ≤ 15% |

- First clash 0:13; contact between the turret covers 66-72% of the time.
- Camera e2e on 844 × 390: the contact point was on screen 96.5% of the time (2 bot matches; target ≥ 90%).
- Checks: `npm run typecheck`, `npm run lint`, `npm run build` and `npm run size` (446 KB initial) pass. `npm test`: 3,386 passed, 7 failed, all from other work in progress: the fake sim stream, the wall prototype (3), the real-sim render map and two eight-age sound and music id checks (`tests/integrity/ids.test.ts`, waiting for the DESIGN merge). The e2e boot, flows and camera specs pass (14 tests) against a local preview.

**Still open**

- The Full War Final Bell (11.5%) and the turtle band still fail. The turtle proxy never attacks, so it can only win at the Bell; in Full War the bot does not attack a 4-turret turtle until Siege (an AI change, WP3). By the release rule these go to the owner.
- Base time to kill in the no-defender scenario is 104-128 s (target 40-60 s). A built but unused lever ("the open gate", `economy.openGateLu`) gets it to 40-70 s but makes Full Wars end at a 7:19 median. Phase 3 and the owner choose.
- The meta Pause screen (ladder, Daily, Conquest, Skirmish) still covers the lane: `docs/requests/wp9-a17-pause-scout.md`.
- Grogg falls at about 2:30 instead of A8's 3:00. The Result screen cuts off the "Also earned" row on phones (WP9). Frame rate and swipe feel need a real phone.

**What the owner should try** (once this is pushed and deployed)

1. On your phone (sideways), play the tutorial. After the first "Evolve!", the cards should change to Footman and Longbowman.
2. In any battle, press pause, then drag the battlefield or tap the map strip at the top: you can look around while paused.
3. Play a Full War to the end. Tell us if matches still end at the Final Bell too often, and whether a match that is clearly won now ends quickly.

## 2026-09-28: Eight-age playtest in the browser (cloud session)

**What works**

- Headless Chromium with the dev autopilot (production build, desktop 1280 x 720 and iPhone 13 landscape): Full War plays Stone, Bronze, Medieval, Gunpowder, Industrial, Modern, Future, Cosmic in that order; Standard War stops at Modern (6 ages), Short War at Gunpowder (4). Every evolve switches to that age's music cue (`music.bronze` ... `music.cosmic`), the stinger plays, the result screen appears, and there were no console errors or failed requests in 8 runs. Every age draws its own units, tray cards, power and backdrop.
- Fixed: the app now bakes Stone and Bronze at boot; the A17 id lists are merged into DESIGN A13, A14.1 and A14.3; two stale tests (fake sim, wall prototype) follow the long lane and eight ages.
- Checks: typecheck, lint, build and size pass (initial download 446 KB). Tests: 3,392 pass, 1 fails (`src/render/test/realSim.test.ts`, the render package's own five-age sound list; already requested in `docs/requests/wp5-a17-eight-ages.md`).

**Still open**

- HUD: the age badge next to each side's health bar is empty for Bronze, Industrial and Cosmic (`AgeGlyph` in `src/ui/hud/icons.tsx` has no case for them; `docs/requests/wp5-a17-eight-ages.md`).
- The old-key music re-render and the balance numbers in the entries below. (A17 and A18 are merged into DESIGN as version 1.3, 2026-09-28.)

## 2026-09-28: A17 art and sound registered for Bronze, Industrial and Cosmic (cloud session)

**What works**

- The 21 new units, 12 turrets and 3 bases draw with their 3D sprite sheets; each also has a procedural puppet in the house style as fallback and card art. All 8 ages load per age (Stone and Bronze baked at boot: 59 ms of the 400 ms budget).
- Code-painted backdrops: Bronze (temples, colonnade, olive hills, volcano), Industrial (chimneys, gas holders, viaduct with a train, smog), Cosmic (nebulae, ringed planet, crystal spires, asteroids). The split-age seam blends them with the old ages.
- Effects: 7 projectiles, 6 beams, 4 ability and 6 power effects; age icons for all 8 ages, the 6 power icons, the 3 camera icons; 4 new signature animations (Colossus stomp, Warp Stalker blink, Starwarden beacon, Harpoon reel).
- Sound: the recorded Bronze, Industrial and Cosmic effect sheets, music and intensity layers, stingers in every key; ZzFX and sequenced fallbacks for all of them; key changes follow +2, +2, +1, +1, +1, +1, +1 with the lead dropping an octave past +6.
- Checks: typecheck and build pass; initial download 446 KB. Visuals (1,105) and audio (152) tests pass except the unit-sheet summary whenever the art task re-renders a unit (rerun the generator). The in-browser art checks pass (136 visuals, 66 effects), and a live bot match shows Bronze and the seam with no console errors.

**Still open**

- Other packages: power and ability effects and the eight-age key steps in the battle view (`docs/requests/wp5-a17-new-age-fx.md`), the app's boot ages (`docs/requests/wp11-a17-boot-ages.md`), the art pipeline's age lists, Riveter and Sapper card stills and a pre-rendered backdrop for the new ages (`docs/requests/art-a17-pipeline-ages.md`), and the DESIGN merge of A17 for `tests/integrity/ids.test.ts`. Lint fails on one unused import in `src/ui/hud/model.ts` (HUD work in progress).
- Audio: the Medieval, Gunpowder, Modern and Future music files are recorded in their old five-age keys, so in an 8-age match the music does not rise at the Medieval evolve and drops a semitone at Modern. They need a re-render in E, F, G and G# (`tools/audio`).
- The gallery's world view shows the backdrop only over the first ~1,460 lu of the long lane (pre-existing since the long lane).

## 2026-09-28: A17 step 2, eight ages as data (cloud session)

**What works**

- Bronze, Industrial and Cosmic are real ages: 56 units, 32 turrets, 16 Age Powers. Short War plays Stone to Gunpowder (4 ages), Standard War Stone to Modern (6), Full War all 8. Conquest plays Standard War (owner decision). The tutorial keeps its five ages.
- Content, strings, schema, counter matrix, the eight Generals' War Plans (The Warden brings all eight Legendaries), arenas and drop pools, Trophy Road, quests, titles and feats follow A17.13. Capsules carry about 1.75 times more copies and Amber so a card takes as long to max as before (owner decision).
- Save version 2: old saves get Bronze, Industrial and Cosmic starter loadouts and cards; nothing owned is lost.
- Sim: every new ability combination has a test; the Harpoon Gunner's Reel In needed a fix. `SIM_VERSION` 2.1.0, golden replays re-recorded (hashes unchanged).
- Checks: typecheck and lint pass. Content, sim, AI, meta, save, tools, UI screens, app, capsule and tutorial tests pass except the known retime test.

**Measured** (tier VII Balanced mirror, 200 per format; proxies 100 per format)

- Full War median 9:07 (target 8:30), 51% in 6:45-10:15 (target 80%), Final Bell 17.5% (gate 5%); Short War median 5:06, Final Bell 9.0%; first clash 0:13.
- Evolves 1:12, 2:08, 2:57, 3:28, 4:06, 4:54, 5:43 (targets 0:52 ... 6:30): early evolves are slow and late ones fast.
- New Legendaries are too strong in the per-card test: Bronze Colossus +14.5, Land Dreadnought +14.0, Mothership +15.0 points; Warp Strike -9.5. Base time to kill 104-128 s (target 40-60 s).
- Exploit proxies: random spam 29.5% / 18.0% and mono Heavy 38.5% / 26.0% (Short / Full); the turtle 29% / 11% with 76% / 99% at the Bell.
- Economy: median card to max 119 / 108 / 68 / 109 days (before A17: 114 / 114 / 71 / 109). Drop tool: 10 of 10 pass.

**Known issues**

- No art or sound for the new ages yet: their units, turrets, bases and backdrops draw placeholders, and the visuals manifest, sound and id tests fail (requests for WP4 and WP6). The DESIGN merge of A17 (A13, A14.1, A14.3 lists) is also needed for `tests/integrity/ids.test.ts`.
- The HUD and battle view read the wrong age in the tutorial, which now skips ages (request `docs/requests/wp5-a17-eight-ages.md`), and their tests still expect the old thresholds.
- Balance for eight ages (A17.16 step 4) is Phase 3 work: the numbers above.

**Next:** WP4, WP5 and WP6 requests, merge A17 into DESIGN, then Phase 3 balance.

## 2026-09-28: Phase 2b meta loop, review fixes (cloud session)

**What works**

- The full meta loop is wired: Home, capsules and the capsule show, Supply Capsule, War Chest, onboarding, Daily Challenge 2.0, feats, stopping cards, ladder, Conquest, Skirmish, replays and AI anti-spam.
- The Phase 2b review found 20 problems. All are fixed, each with a test where possible:
  - Result screen: a War Chest grant shows its bar full, and every extra capsule (Supply, the chest's Age Capsule, a Conquest milestone), the Wardrobe Crate and Clay pips show in the "Also earned" row. The reward list has a new `crate` reward step.
  - Age Capsules: a dialog now asks which age to pick when a match or a quest grants an Age Capsule (Daily first win, Conquest star 3, full War Chest, the Daily quest).
  - Honest copy: the Supply Capsule is never called "Daily Capsule". Every odds panel uses the A15.3 honesty line. Echo of You has its exact AI label. The Warden's Legendaries are disclosed at Standard levels too. The claims "free" and "offline" are gone. The Legendary line reads "Next capsule you earn" and counts capsules already in the tray. A lost Daily copies as "Lost at 6:10". Stale comments about the reel are corrected.
  - First session: the title shows only one Play button until onboarding is done. Every title opponent shows its tier and the Rookie AI line. A Settings gear on the title opens Settings (import, For parents, break reminder) during onboarding. An unreadable save shows a banner with an Import button. "Your army, your plan" appears once after match 3. The "Blocked at their gate" callout is off in scripted matches and uses at most 8 words. The onboarding Result offers only Next or Retry, and its other buttons have text labels. The Daily VS screen shows both sides at Lv 7.
  - Durability: a capsule show saved by another build, or one this build cannot play, is dropped instead of blanking the app. The save already holds the result, so only the animation is lost.
- Checks: `npm run typecheck`, `npm run lint`, `npm run build` and `npm run size` (421 KB initial gzip) pass. Unit tests and e2e pass for everything this step touched; see the known issues for the failures from work in progress.

**Known issues**

- Other agents are changing the sim, content counters, audio and art while this step runs. Their unfinished work makes these tests fail for now (9 unit tests out of 2,919, plus the e2e golden-replay determinism check): the match 1 retime, the wall prototype, the real-sim render map, the fake sim stream, the unit sprite sheet summary and the balance window. The orchestrator must get them green before the phase is committed as done.
- The onboarding Result still looks different from the Ladder Result, although its buttons are fixed. The two should be unified in Phase 3.
- The pause panel in the onboarding battles has no Settings entry; Settings is reachable from the title.
- If the tab is closed while the Age Capsule dialog is open, that match's result is lost (the result is saved once the age is picked).
- The total download (lazy art and audio) is about 55 MB, above the 16 MB budget (B16). This is only a warning from the size check.

**What the owner should try** (once this is pushed and deployed)

1. Open the game in a private window and play the two tutorial matches. The title should show only one Play button and a gear icon in the corner.
2. Tap the gear: Settings should open. Press Back to return.
3. After match 3, look for "Your army, your plan" on Home.
4. Win a Daily Challenge: a window asks which age the Age Capsule should come from.
5. Tell us if anything looks wrong or confusing.

**Next:** get the in-progress sim, content and audio work green, then Phase 3 (`ageborn-phase3-polish`).

## 2026-09-28: Phase 2a playable battle, Checkpoint A/B (cloud session)

**What works**

- A full battle in the browser: the real sim, AI generals, procedural visuals, feel layer, HUD and audio all run together. Quick Battle (Short, Standard and Full War) against an AI-labelled General works from the title screen, as does tutorial match 1.
- Three automated playtests (rules, feel, robustness) played real matches in headless Chromium and fixed what they found:
  - Rules: tapping a card marked ARMY FULL now queues another copy, as the sim allows (C5 #10, A2.7). The HUD now applies Daily Challenge modifiers (XP threshold, prices, income, Siege time); the modifier rules moved to `src/core/modifiers.ts` so render can use them (B2), and `src/sim/modifiers.ts` re-exports them. Golden replays are unchanged. Logged in `docs/decisions.md`.
  - Feel: new Tar Pits ground (uneven glossy tar pools, pebbles, bones, grass, depth scaling) and a new result screen (outcome tint, sunburst on a win, staged recap; reduce-motion respected).
  - Robustness: 10 bot-vs-bot Full Wars at 2x with pause, tab-hide, restart and Play again; no console errors, no stuck matches. Fixed a memory leak of about 0.75 MB per match (backdrop strip textures kept every battle alive); new test `src/visuals/test/backdropDestroy.test.ts`. JS per frame is well within budget (p95 about 11 ms, at most 5 draw calls).
- Checks C5 #8-23 were checked in the browser (phase times, bounties, XP cap, evolve, pop/queue/Legendary limits, turrets, Hold line, Last Stand, keys, pause and speed, auto-pause on tab hide).
- Final gate: `npm run typecheck`, `npm run lint`, `npm test` (2,617 passed, 1 skipped), `npm run build`, `npm run size` (440 KB gzip initial, limit 3 MB) and `npm run test:e2e` (11 passed, 4 skipped until Phase 2b; includes booting at `/ageborn/` and a Quick Battle with no console errors) all pass.

**Known issues**

- Matches drag on: about half of Full War mirror matches end at the Final Bell, often 40%/40%. At the gate only about 3 units can reach the enemy base, so base time-to-kill is 128-167 s against a 40-60 s target (`reports/balance.md`). Phase 3 must decide whether the movement rule or the target changes.
- Units are small on a phone (about 35-40 px tall in landscape), because the whole lane fits on screen (A2.1). Design decision pending.
- Art details: pale blotches on skin at battle size; the pumpkin-head skin hides the blue team colour; the mount price label shows on the title screen.
- The result screen covers the battle instead of showing its last frame.
- Speed resets to 1x on Restart and Play again.
- 60 fps is not confirmed: this machine renders WebGL in software. It needs a check on a real phone.
- About 0.3 MB of heap growth per match remains (looks bounded).
- Quick Battle shows the stance flag and Last Stand button on a fresh profile; the real onboarding flow (Phase 2b) must hide them until matches 4 and 5.
- The AI ignores Daily Challenge modifiers; Daily Challenge itself is not wired yet.
- Congreve Rack rockets can land about 521 lu from the gate (designed scatter) while C5 #14 says 480.

**What the owner should try** (once this is pushed and the Pages deploy has finished)

1. Open https://simnyborg.github.io/ageborn/ on your PC and on your phone (turn the phone sideways).
2. On the title screen pick Short War and press Quick Battle.
3. Tap unit cards to train units, press Evolve when it lights up, try a power, build a turret on your base.
4. Try pause, the speed buttons, and switching to another tab and back (the game should pause).
5. Play to the end and look at the result screen, then press Play again.
6. Tell us: does it look good, does it feel fast enough, and is anything confusing or broken? On the phone: are the units big enough?

**Next:** Phase 2b (`ageborn-phase2-loop`): the full meta loop (onboarding, capsules, War Plan, collection, road, quests, save, replays).

## 2026-09-28: Phase 1 work packages (cloud session)

- All 12 work packages built and each independently reviewed against DESIGN (run as three parallel tracks): content compiler (WP1), simulation with golden replays (WP2), AI generals (WP3), procedural visuals plus a working sprite-sheet tier (WP4), battle view, feel layer and HUD (WP5), audio (WP6), meta rules (WP7), save system (WP8), meta UI screens (WP9), capsule show (WP10), app scaffold, session, onboarding and replay (WP11), tools, integrity tests and e2e skeleton (WP12).
- Whole tree green: typecheck, lint, 2,609 unit tests, build. The production build boots at `/ageborn/` with no console errors; `?dev=1` lists 11 dev pages.
- Design work done alongside: engagement research and addendum `docs/design-engagement.md` (A15), depth and variety research and addendum `docs/design-depth.md` (A16), and a 3D sprite pipeline spike in `art/blender/` (report in `art/blender/SPIKE_REPORT.md`). A15 and A16 are merged into DESIGN.md after the owner's decisions.
- 40 change requests in `docs/requests/`, mostly app wiring; they are applied in Phase 2a (battle) and Phase 2b (meta loop).

**Next:** Phase 2a (`ageborn-phase2-battle`): wire the real sim, AI, visuals, audio and HUD into a playable battle.

## 2026-09-27: Phase 0 foundation (cloud session)

- Scaffold: Vite 8 + TypeScript 6 + Preact + PixiJS 8 with exact pins, ESLint layer and determinism rules, Vitest, Playwright (Chromium), size gate. `npm run dev` shows a Pixi canvas with a Preact shell; `?dev=1` lists dev pages. The build uses base `/ageborn/`.
- All B15 contracts in `src/contracts` (checked type-for-type against DESIGN), fakes for tests and dev pages, `docs/contracts.md`.
- `src/core` (sfc32, xmur3, mulberry32, FNV-1a, bp math, ring buffer, assert) with known-answer tests; i18n loader with EN fallback.
- All Part A tables in `src/content/raw` (35 units, the hidden Training Dummy, 20 turrets, 10 powers, economy, formats), cross-checked against A2, A5 and A14.2; frozen copy in `tests/fixtures/content`.
- Independent verification: typecheck, lint, 171 unit tests, build and size gate (about 134 KB gzip initial) all pass; headless Chromium showed no console errors on dev or on the `/ageborn/` preview. A lint test proves `pixi.js` in `src/sim` is rejected.

**Open:** no e2e specs yet (WP12); WebKit e2e not configured (only Chromium is available here); `emoteCooldownMs` is a placeholder 3 s (WP1 decides).

**Next:** Phase 1 (`ageborn-phase1-packages`).

**Resuming elsewhere (for example on the owner's PC when the cloud credit runs out):** the cloud session works on branch `main-ipy06f` (draft PR #1) and fast-forwards `main` after each green phase. Commits named `WIP ...` are mid-phase snapshots. To resume: `git pull`, check out `main-ipy06f` if it is ahead of `main`, run `npm ci`, then continue with the next workflow named above.

## 2026-09-27: research and design (local session)

- Researched the genre (Age of War 1+2, Stick War, Battle Cats, Clash Royale meta, case-opening presentation, game feel, tech stack, web portals). Reports in `docs/research/`.
- Three design proposals, a synthesis, three critiques (player, builder, balance) and a revision produced `docs/DESIGN.md` v1.1.
- Created the public repo `SimNyborg/ageborn` and a GitHub Pages workflow that shows a placeholder page until the game builds.
- Wrote `CLAUDE.md`, `docs/BUILD_PLAN.md` and the saved workflows in `.claude/workflows/`.

**Next:** Phase 0 (`ageborn-phase0-foundation`), then Phase 1, then Phase 2a so the owner can play a battle. The build is meant to run in a Claude Code cloud session (the owner has promotional cloud credit that expires 2026-11-05).

## 2026-09-30 night: published b1f59be

Published to main after typecheck, lint, 4,121 unit tests, build, 166 e2e tests and a production boot check (no console errors, phone and desktop):

- UI rebuild (docs/ui-plan.md UI-0 to UI-4): design system and motion tokens, War Path Home with an 80-level campaign, six-card battle HUD, Army deck builder, review fixes.
- Capsule tiers v2: Clay, Bronze, Silver, Jade, Gold, Platinum, Aeon; 200-slot Win bag (Aeon exactly 1 in 200); summit strikes; migration of old Aeons to Gold.
- Power rework (A2.9): gold cost and reload, Home and Field slots, target caps, 48 powers, AI, HUD, effects. Open: some balance gates are not met yet (tier VII vs V 57-58% vs 60% target, power share of kills, bait edge, turtle Bell rate).
- Timed hammer strike in the capsule show (Perfect ±60 ms, Good ±140 ms, cosmetic only).
- Realistic Stone Age art (units, turrets, base, backdrop).

Next: heavy counter class, free capsule every 5 h (Field Cache), stationary Fort class, realistic restyle of the other 7 ages.

## Known issues for the MVP pass (2026-10-01)

- Audio: an intermittent page error when two music fades are scheduled on the same gain at the same moment (`src/audio/musicEngine.ts`, `equalPowerRamp`). Seen once in e2e (ux spec); passes on rerun.
- Performance: the longest Last Base Standing war simulates in about 1.2-1.4 s headless against a 1.3 s budget (see decisions, "Last Base Standing timing row").
- Balance: Final Bell share in Standard is too high; bots use forts too little; some cards, powers and forts sit outside their win-delta band.
