# FIX55-COPY: one editor over every string (P4 COPY, item 55 audit 2, section 5.4)

DONE. Review round 2 passed (merge-ready cbfd387a59eab35c83ff6b42714605a71f848389). No new feedback in the four hours after the last push (polled to 2026-12-26 00:00 UTC). Waiting on the owner: the V7 rename veto list and the player name style.

## Push 2 (2026-12-25): answers to review round 1

Review round 2: PASS (merge-ready cbfd387a59eab35c83ff6b42714605a71f848389). Waiting for "DONE fix55-copy".

READY FOR REVIEW: cbfd387a59eab35c83ff6b42714605a71f848389 review round 1: FIX 1 (age quote names), FIX 2 (web check of every new name, three renames) and the nits

### FIX 1: the fourteen age quotes are named by their moment (01a47d5e)

| Quote id | Text | Round 1 name | Now |
|---|---|---|---|
| mammoth_mood | My mammoths say hi. | Stone hello | A friendly wave |
| back_in_my_age | Back in my age, we walked everywhere. | Stone grumble | When they rush you |
| fire_invention | Fire: still a great invention. | Stone boast | Proud of old tricks |
| clubs_style | Clubs never go out of style. | Stone fashion | Showing off your army |
| wheel | Careful, I just invented the wheel. | Stone warning | A mock threat |
| shiny | Shiny! Very bronze. | Bronze compliment | Admiring their gear |
| moat | Nice castle! Mine has a moat. | Medieval boast | When they build a wall |
| knightly | A fine joust. My horse agrees. | Medieval praise | A fair duel |
| powder_dry | Keep your powder dry! | Gunpowder advice | Before they attack |
| full_steam | Full steam ahead! | Industrial push | Picking up speed |
| over_and_out | Roger that. Over and out. | Modern sign-off | Signing off |
| upgrade_complete | Upgrade complete. Feeling futuristic. | Future brag | After an upgrade |
| beep_boop | Beep boop. That means good game. | Robot good game | Robot talk |
| to_the_stars | To the stars, and back by dinner! | Cosmic send-off | Heading home |

Checked as a set of 40: no two names alike, no age word in any name, no word repeated as a pattern except the situation openers "After" (3), "When" (2) and "Before" (2), which name different moments. "Full steam" did not become "Starting a push", because "The big push" and "Pushing on" already exist. Capture: `docs/reports/fix55-copy/quotes-age-1280.jpg`.

### FIX 2: one web search for every new name

One query per name, mostly `"<name>" game` or `"<name>" <item kind> game`. The level names that carry a General's name (Pip, Ledger, Boomsworth, Rook, Mama Moss, Tempest, the Twins) were checked in three grouped queries, since a General's name makes them our own; none came up. Search engine results only: a miss means nothing well known, not a trademark search.

| Name | What came up | Verdict |
|---|---|---|
| Sunburn (power) | A Plants vs. Zombies Heroes trick card (a lane game) | **Renamed: Sunny Spell** (nothing found) |
| Planet Ring (banner) | A 2000 Sega Dreamcast game | **Renamed: Lap Marker** (nothing found) |
| Green Dragon (flag) | "Green Dragon Banner", a World of Warcraft banner item | **Renamed: Spadetail**, after the flag art's gold tail barb (nothing found) |
| Heat Ray (round 1 idea) | A Magic: The Gathering card | Not used; Sky Ruler instead |
| Pea Shooter (round 1 idea) | Plants vs. Zombies | Not used; Shard Launcher kept |
| Vacuum | A card in Vampire Crawlers | Kept: plain word, different game type |
| House Call | An unreleased small Steam game of that title | Kept: common phrase |
| Power Cut, Sky Ruler, Bottle Rockets, Moon Glass, Pause Button (later Stop Motion) | Nothing close (a City of Heroes card game hero "Bottle Rocket"; a small HTML5 game "Sky Rulers") | Kept |
| Air Mail | A Pokémon move name | Kept: common phrase |
| Light Fence, Welcome Mat, Heavy Going, Lamp Post | Nothing in games (a D&D homebrew "Welcome Mat of Death") | Kept |
| Rock Candy | A WarioWare microgame | Kept: common word, a microgame |
| Bug Nanny, Nipper, Moon Rock | Nothing in games | Kept |
| Geode | GEODE, a small survival tower-defence game on Steam | Kept: plain word; it is also the card's DESIGN label |
| Night Light | A small Steam game of that title | Kept: common phrase |
| Mammoth Pass, Glass Docks, Ring Road | Nothing (a Sqmegapolis quest "Ring Road") | Kept |
| Closing Time | A WarioWare: Smooth Moves microgame (found by the reviewer) | Kept: common phrase |
| Last Orders | Several small games of that title (a pub game on Steam, itch.io jam games) | Kept: common phrase, pairs with Closing Time |
| Mammoth Tusk, Dock Light | A LOTRO yard decoration "Giant Mammoth Tusk"; nothing for Dock Light | Kept |
| Lap Marker, Sunny Spell, Spadetail | Nothing in games | New names |
| Fishbowl Long Shot, Unseen Queue Jumper, Cut-Glass Tower, Star Pelt Elk | Nothing in games | Kept |
| Arcade Knight | Small itch.io and Construct games of that title | Kept: common phrase |
| All-Night Tower, Ribbon Rocket, Hover Rock, Sunflower Rocket | Nothing in games | Kept |
| Campfire, Sun over Hills, Thundercloud, Kiln Bird | Nothing as game cosmetics | Kept |
| Clear Night, Dusk Towers, Hourglass Spiral, Planet Rise | Nothing in games | Kept |
| Star Nursery | "Stellar Nursery", a small idle game from 2026 | Kept: the astronomy term, a different word |
| Polar Night | Several small games of that title | Kept: the natural phenomenon |
| Cloudburst | A Fortnite weapon wrap | Kept: common word, a different item kind |
| Glove Clap, Nightcap Nap, Party Blower, Shades On | Nothing as emotes | Kept |
| Heartbeat | A Fortnite weapon wrap | Kept: common word, a different item kind |
| Tank Sale, Ahead of Schedule | Nothing as levels | Kept |
| Clay Capsule | Nothing | Kept |
| Flintfoot (player byname) | Nothing (Dragonlance has a mule called Fleetfoot) | Kept |

### Nits

- `ui.info.rookie` now says "After that, your Ranked and Ladder opponents adapt to your recent results." (206fdfce). I checked that it is true: both run through the same ladder matchmaking (`src/meta/matchmaking.ts`). The key joins the `SHOWN_FOR_RANKED` lint.
- The stale 844 capture is replaced by `docs/reports/fix55-copy/vs-general-844.jpg` ("Elder Mudtoes" against Captain Kettle).
- `oops_mine` "Oops. That one was mine.": left as it is. Chat is an allowed peak, the line predates this work, and it is the player's own apology, where "Oops" is the natural word.
- The power descriptions keep their plain images under the joke names ("Vacuum": "A small black hole..."). That is meant: the name is the joke and the description is the rule, so a player can still read what it does.

### One thing I noticed

The warm-up capture shows the player "Elder Mudtoes" against the AI "Mossa Flintfist". The player bynames and the AI names come from different lists, so "Chief Flintfoot" against "Mossa Flintfist" can happen. It reads as a coincidence, not a bug; I left both lists alone and mention it for the reviewer. Correction after review round 2: "Mossa Flintfist" exists only in the screen fixtures (`src/ui/screens/fixtures/matches.ts`); no Commander list in `src/content/names.ts` has "Flintfist", so the real game cannot pair them.

### Measured

- After merging main-ipy06f again: typecheck and lint clean; the whole vitest suite has 530 files passed, 1 skipped; 10,786 tests passed, 3 skipped.

## Push 1 (2026-12-25)

Was ready for review: 999fd3911e1b04de4b8b5017c7abb86581719bea P4 COPY items ui-14, ui-3, ui-5, ui-9, ui-15, ui-4, ui-8, ui-10, design-5 and the string halves of design-4 and design-7, merged with main-ipy06f at f2ba3e4e

### What was built, per item

- **ui-14 and design-4 (242f41e0).** The Generals' personality field was a design label ("Turtle", "Greedy evolver") shown to players on the VS screen and the Conquest detail. Each General now gets an epithet in its own voice, short enough for one line at 844 px: Grogg "Teaches with a club", Pip "Still learning, like you", Kettle "Charges before the tea cools", Moss "Never leaves her garden", Ledger "Counts every coin", Boomsworth "Brings the big guns", the Twins "Finish each other's counters", Rook "Answers whatever you bring", Tempest "Saves her powers for the moment", Warden "Has ended every age so far", Echo "Plays your plan back at you". Five lines that would fit any game were rewritten (Pip, Rook, Tempest, Warden, Echo). The design label stays in DESIGN A7.3 as a design term.
- **ui-3 (db96f223, a725c49c).** The 16 starter quotes in the generic chat voice ("Good luck, have fun!", "What a battle!") now speak from an age or an object ("Good luck. May your walls stand.", "Someone write this down."). Every quote is named by the moment it is for ("Opening line", "After a close one", "Stone grumble"), so no name repeats its own text. The five generic emote names are named after their art ("Glove Clap", "Nightcap Nap"). Every quote is still at most 40 characters (the bubble test).
- **ui-9 (89e1c69e).** The five healers had copied text, and two of them had no number. Each now states its HP per second (from the content: 30, 40, 55, 65) and one detail of its own. The Tendril Nurse gets no number, because merge15 rescales it (135 now, 100 under merge15) and the text must hold for both. The copy lint gets a near-copy check: two card texts with a word overlap (Jaccard) of 0.9 or more fail, except for 8 listed pairs of levy and camp cards that share a template on purpose. The copy guide's Heal and Support templates now ask for "one detail of its own".
- **ui-15 (5136463f, d7a58c3d).** Quest names in plain words: "Hit 5 enemies with one Age Power" (the bracket list of seven power kinds goes; see the routed info-button item below), "War Chest: win {n} battles that count". Quests and feats say "defeat", not "kill". The match-2 VS rope rows become one title and one line: "Push past the middle." and "From {from}, a base whose army fights in its own half crumbles." "Clay Meter Capsule" becomes "Clay Capsule", the name the rest of the UI already used.
- **ui-4 (7bf17f6e).** Three strings called Ranked "the Ladder". The War Chest hint, the Clay meter note and rule, and the abandoned-battle line now name Ranked and Ladder together or neither. A new lint (`SHOWN_FOR_RANKED`) keeps "Ladder" from standing alone in those keys; I checked that it fails on the old text. The Mode select's Ladder card keeps its name (owner decision b).
- **ui-8 (3967217b, 2a779ddf).** A new player was called "Warlord-5761". Now "Chief Flintfoot": a title (Chief, Elder, Scout) and one of 24 Stone Age bynames, still two seeded draws, so determinism is unchanged. The schema checks the shape, and a test keeps every byname plus title within 16 characters and clear of General names, Commanders and the name blocklist. Fixture saves follow.
- **ui-10 (f66a70f5).** The capsule honesty line on the first capsule and every odds panel now says what the taps do and what they do not: "Your taps swing the hammer. What is inside was decided when you earned it." "Perfect!" and "Good!" stay (owner decision c). The copyReview constant follows.
- **design-5 (80b403b5).** War Path levels named after what they hold instead of a mood: "Ledger at the Agora", "Rook at the Mill", "Mama Moss's Sandbags", "Tank Sale", "Boomsworth's Barrage". The level role "Puzzle" becomes "Trial", because the levels are fixed-army fights, not puzzles.
- **ui-5 (ec6ac830, 609a28d7, 1f641bb8, 5f6e496b, 91adb53c).** The late-age and wardrobe names that would fit ten other games (Neon Harbor, Black Hole, Swarm Matron, Synthwave) are renamed by object and job, through the Future's line "the future we were promised" and the Cosmic age's homely moon. The full list is the veto table below. Tray names: "Moon Rock" fits the HUD tray, so the short name "Golem" goes (trayNames test).
- **design-7 (1a7a84bc, reverted in 75d60c70).** A Sundial-only form of the reveal note failed the "no unused ui keys" test, because nothing reads it yet. It is routed to P6 below.

No voiced line was changed: none of the changed keys is in `src/audio/voice.gen.ts`. The audio track has nothing to re-render from this push.

### V7: renames for the owner's veto

(Updated in push 2: three names replaced after the web check, and the fourteen age quote names. The table is the current list.)

Every name changed in this push, old -> new. The owner can veto any line; the old name then comes back as a one-line change.

| Area | Old | New |
|---|---|---|
| Arena 2 | Frostfang Pass | Mammoth Pass |
| Arena | Neon Harbor | Glass Docks |
| Arena | Orbital Ring | Ring Road |
| Arena | Chrono Rift | Closing Time |
| Banner | Frostfang / Neon / Starfield / Rift | Mammoth Tusk / Dock Light / Lap Marker / Last Orders |
| Power | Black Hole | Vacuum |
| Power | Solar Flare | Sunny Spell |
| Power | Nanite Surge | House Call |
| Power | EMP Blackout | Power Cut |
| Power | Drone Swarm | Air Mail |
| Power | Orbital Lance | Sky Ruler |
| Power | Point Defense Grid | Bottle Rockets |
| Power | Glass Rain | Moon Glass |
| Power | Freeze Frame | Pause Button (renamed Stop Motion in the R4 release review, F8: it clashed with the HUD pause control) |
| Fort | Hardlight Barrier | Light Fence |
| Fort | Void Mine | Welcome Mat |
| Fort | Grav Mire | Heavy Going |
| Fort | Sentry Pylon | Lamp Post |
| Troop | Crystal Guard | Rock Candy |
| Troop | Swarm Matron | Bug Nanny |
| Troop | Swarmling | Nipper |
| Troop | Asteroid Golem | Moon Rock |
| Turret | Shard Spitter | Geode |
| Turret | Star Mortar | Night Light |
| Unit skin | Space Cadet | Fishbowl Long Shot |
| Unit skin | Shadow Stalker | Unseen Queue Jumper |
| Unit skin | Synthwave | Arcade Knight |
| Unit skin | Crystal Spire | Cut-Glass Tower |
| Unit skin | Aurora Elk | Star Pelt Elk |
| Base skin | Midnight Neon | All-Night Tower |
| Base skin | Nebula Ark | Ribbon Rocket |
| Base skin | Asteroid Citadel | Hover Rock |
| Base skin | Solar Sail Ark | Sunflower Rocket |
| Flag | Ember / Dawn / Lightning / Wyvern / Phoenix | Campfire / Sun over Hills / Thundercloud / Spadetail / Kiln Bird |
| Backdrop | Starry Night | Clear Night |
| Avatar bg | Neon Skyline / Nebula / Aurora | Dusk Towers / Star Nursery / Polar Night |
| Avatar bg | Storm / Starfield / Time Vortex | Cloudburst / Planet Rise / Hourglass Spiral |
| Emote | Clap Clap / Big Heart / Sleepy / Party Time / Cool Shades | Glove Clap / Heartbeat / Nightcap Nap / Party Blower / Shades On |
| Capsule | Clay Meter Capsule | Clay Capsule |
| Level role | Puzzle | Trial |
| Bronze 1 / 8 | Bronze Dawn / Phalanx Puzzle | Pip's New Shield / Ledger at the Agora |
| Industrial 1 / 8 | Smokestack Dawn / Gear Puzzle | Boomsworth Clocks In / Rook at the Mill |
| Modern 4 / 5 / 7 / 9 | Armor Column / Tempest Rising / Airfield / Night Offensive | Mama Moss's Sandbags / Tempest Holds Fire / Tank Sale / Boomsworth's Barrage |
| Future 1 / 2 / 7 | Neon Frontier / Drone Swarm / Plasma Storm | Rook Reads the Manual / The Twins' Test Drive / Ahead of Schedule |
| Future 8 / 9 | Signal Jam / The Overclock | Rook Changes the Channel / Boomsworth Works Overtime |
| New player name | Warlord-5761 | Chief Flintfoot (title + Stone Age byname) |
| General epithets | Tutorial trainer, Balanced beginner, Rusher, Turtle, Greedy evolver, Artillery, Balanced counters, Counter-picker, Power timing, All-round boss, Mirror | see ui-14 above |
| Quote names (40) | Good luck, Well played, Nice move, Bold strategy ... | Opening line, After a good fight, A clever move, An odd plan ... (full list in cosmetics.en.json) |

Kept on purpose after a look: Shard Launcher, Comet, Twin Stars, Northern Lights, Eclipse, Thunderstorm, Golden Dusk. Each either names its own object or has no better name that is still clear.

Name checks (web search, one query each): Glass Docks, Closing Time, Mammoth Pass, Bug Nanny and Rock Candy hit no game. "Heat Ray" is a Magic: The Gathering card, so the lance became Sky Ruler. "Pea Shooter" is Plants vs. Zombies, so Shard Launcher keeps its name. "Air Mail" is also a Pokémon move name; that is a common phrase, so I kept it.

### Measured

- `npm run typecheck`, `npm run lint`: clean after the merge.
- Whole vitest suite after the merge: 521 files passed, 1 skipped; 10,715 tests passed, 3 skipped.
- `npm run build`: passes.
- Captures (dev screen gallery), all fitting on one line with no clipping:
  - `docs/reports/fix55-copy/vs-epithet-1280.jpg`: "Never leaves her garden" and the rope line on the match-2 VS. (The 844 capture was retaken in push 2: `vs-general-844.jpg`.)
  - `docs/reports/fix55-copy/conquest-epithet.jpg`: the epithet on the Conquest detail.
  - `docs/reports/fix55-copy/quotes-844.jpg`: the quote collection, names under the bubbles.
  - `docs/reports/fix55-copy/warpath-longest-name-844.jpg`: the longest level name, "Boomsworth Works Overtime" (25 characters against 22 before), placed in the level card at 844 px. It fits on one line.

### Routed to other packages (not mine to build)

- **P6 (capsules):** `capsuleKind.script.name` "Grogg's Capsule" and `ui.capsules.revealNoteSundial` "Sundial Capsules show their tier when you open them." Both fail the "no unused key" tests until code reads them, so they land with that code.
- **P3 / UI:** an info button on the quest `power_hits_5`, proposed text: "Counts the area powers: a bombard, a sweep, a charge, a front barrage, a snare, a pull or a stun." This is the bracket text the quest name dropped.
- **merge15:** the Tendril Nurse's m15 description could state its 100 HP per second once merge15 ships; the live text has no number for that reason.
- **Orchestrator, DESIGN updates:** A7.3 (epithets and the five lines), A6.1 (new player names and the Echo examples), A15.3 honesty line (DESIGN lines 1498, 2110, 2632), A5.7 card and power tables and the arena tables (the renames above). Code comments still use some old names (`src/content/raw/powers.ts`, `cosmic.ts`, `future.ts`, `merge15/`); they are not player strings, and I left them for the owners of those files.

### Not done, and why

- **art-10 hat names:** wait for P3's redraw of `hat_horned_helm` and `hat_tin_crown`; naming art that is about to change would need a second pass.
- **ui-12 deletions:** the code still reads `ui.power.fieldSoon`, `ui.power.fieldSoonShort`, `cosmetic.ui.source.warPath`, `ui.settings.langSoon` and `ui.modesPanel.friendSoon`, so the keys cannot go until the code that shows them goes.
- **audio-9 / `tutorial.upgrade.gain`:** a voiced line. It must wait for item 58's +3.5% upgrade step (`levelStepBp` is still 500) and then a re-render, or the narration test fails and the line plays silently.
- **"Skirmish works offline"** (ui-4 audit line): the copyReview test bans "offline" in strings, so I did not write it.
- **Echo's Ranked help line** `ui.ai.adapts` is left as it is; it is accurate and not generic.

### Notes for the reviewer

- The branch never touches lines other tracks added this week. d3-ui adds tutorial hints after "square" in tutorial.en.json; my only tutorial.en.json change is `app.abandoned`. d3-ui's `coverHardlight` hint names "EMP Saboteur" and the material "hardlight", both still valid after the renames.
- `SHARED_DESCRIPTIONS_ALLOWED` and `RARITY_PUN` are now empty sets: no card text is shared any more, and no rarity pun is left.

### Questions for the owner

1. Do you want to veto any of the new names in the table above? The boldest ones are "Unseen Queue Jumper", "Tank Sale", "Welcome Mat" (a mine) and "Closing Time" (the last arena).
2. Is "Chief Flintfoot" the right feel for a new player's name, or would you rather have something closer to the old "Warlord" style?
