# Item 55, audit 2: UI and copy

Second "No AI tells" audit (owner queue item 55) of what is live on `main` at release R3 (HEAD `84b0d16c`). This part covers the interface and every player-visible string. Art, audio and game design have their own reports.

Rule IDs refer to `docs/research/ai-tells.md` (X-*, UI-*, COPY-*, GD-*). Voice rules refer to `docs/copy-guide.md`. Earlier findings refer to the first audit, `docs/design-history/item55-ai-tells-audit.md` (T-* IDs). Screenshots are in `docs/design-history/item55-audit-2/ui/`.

Severity:

- **S1**: a player would think "AI made this" on sight.
- **S2**: a trained eye (a reviewer, a games journalist, a designer) notices it.
- **S3**: polish; on its own it says nothing, but it adds to the pile.

## 1. Method

- Built the production bundle (`npm ci`, `npm run build`) and ran it with `vite preview` at `/ageborn/`, the same build Pages serves.
- Played the real flows with Playwright at **844x390** (phone landscape) and **1280x720** (desktop), no page errors in any run:
  - fresh profile: boot, splash, match 1 against Old Grogg (won 2:06), first capsule, Make your General, Home, Army, match 2 against Pip (won 6:23), capsule, forced first upgrade, Ladder Home, Capsules tab;
  - the `tester-midGame` profile: Ranked search, "Opponent found", VS with the Player chip, a live HUD, the emote wheel, a defeat result;
  - the Modes sheet, Mode select ("All options"), Settings, Profile, Customize, Conquest, War Path level sheets.
- Captured all 66 dev-gallery screen variants (`?dev=1#screens/...`) at both sizes, new and mid profiles, and read the visible text of each.
- Dumped every string in `src/i18n/*.en.json`: **4,201 strings, 22,652 words, 18 files**. Scanned for dashes, emoji, residue, banned words and shapes from the copy guide, exclamation marks, quote style, UK/US spelling, and near-duplicate card text (word-set similarity over all card descriptions).
- Read the code behind each finding to give an exact place to fix it (file, line or string key).

Not covered: Danish copy (not shipped), sound, unit art and the battlefield itself except where UI sits on top of it.

## 2. What the first audit fixed

Checked against the live build. These hold and should stay:

| First audit | Status |
|---|---|
| T-U1 system fonts | **Fixed.** Lilita One display and Signika text ship as woff2 with `@font-face`. |
| Default splash | **Fixed.** Own splash. |
| Indigo/violet default palette | **Fixed** across the UI (slate base). The one exception is the Dust icon, finding 1. |
| Em dashes, emoji, generator residue | **Clean.** 0 em/en dashes, 0 emoji, 0 residue in 4,201 strings. |
| Narrator lines | **Fixed.** "New age! The old spears go to the museum." and its siblings have a voice. |
| Toast exclamation spam | **Fixed.** Toasts are plain statements. |
| Cosmic and Future troop names | **Mostly fixed.** Troops renamed; powers, forts and cosmetics were not (finding 5). |
| Premium cosmetic names | **Partly fixed** (finding 5). |
| AI commanders | **Fixed (T-C8).** Commanders are age-themed. |
| Notices too long | **Fixed.** |
| Card detail figures | **Fixed.** Three figures, not a stat sheet. |
| All-caps everywhere | **Reduced** from 98 `text-transform: uppercase` rules to 33. The rest is finding 11. |
| T-C2 identical card text | **Not fixed** (finding 9). |
| Mode select as a row of equal cards with a button each | **Not fixed** (finding 18). |

## 3. Top 10

| # | Sev | Finding | Rule | Where |
|---|---|---|---|---|
| 1 | S1 | The Dust currency icon is the violet four-point "AI sparkle" | UI-1, X-1 | `src/ui/components/icons.tsx` `DustIcon`, Home top bar, Result, craft buttons |
| 2 | S1 | The browser tab shows the rejected placeholder favicon on indigo | X-5, UI-1 | `public/favicon.svg`, every page |
| 3 | S2 | Chat, quotes and emotes are the stock esports set | X-1, COPY-6 | `quickchat.en.json`, `cosmetics.en.json` |
| 4 | S2 | One mode, two names and two contradicting claims: "Ranked" vs "Ladder" | COPY-8, X-4 | Modes sheet, Mode select, offline line, capsules |
| 5 | S2 | Late-age powers, forts, arenas and cosmetics still carry stock sci-fi and fantasy names | COPY-5, X-3 | `content.en.json`, `cosmetics.en.json` |
| 6 | S2 | Clipped and covered text at 844x390 | UI-5, X-5 | Result, Customize, Capsules, Home plate |
| 7 | S2 | "Tier 0" under the first General | X-5 | `src/ui/components/format.ts:44`, VS, Home plate |
| 8 | S2 | Default name "Warlord-5761" is a web handle | COPY-5, X-1 | `src/content/names.ts`, Make your General |
| 9 | S2 | Healer cards share word-for-word text across ages | COPY-3, copy guide | `content.en.json` `card.*.desc` |
| 10 | S2 | The capsule grades your taps ("Perfect!") next to a line that says tapping changes nothing | X-4 | `capsule.en.json` |

Just below the cut, and worth doing in the same pass: stale "coming soon" promises (12), General personality labels on VS (14), jargon density (15), caps pills and kickers (11).

## 4. Findings

### 1. Dust icon is the AI sparkle (S1)

![Dust icon in the Home top bar](item55-audit-2/ui/01-dust-icon-home.png)

- **Where:** `src/ui/components/icons.tsx` around lines 311 to 360, `DustIcon`. Seen in the Home top bar, the Result rewards, every craft button and the Trophy Road.
- **What:** a violet heap (`#c3a2ff` to `#8d5ff6` to `#5a33cc`, ink `#2a1766`, close to Tailwind violet-500) under a large white four-point star with two small ones (`sparklePath`).
- **Why:** the four-point sparkle on violet is the most recognised "AI feature" glyph of the last three years (UI-1, X-1). It is also the only violet left in a UI that otherwise moved to slate, so it draws the eye to exactly the wrong thing. It sits in the top bar on every Home visit.
- **Fix:** Dust is what is left of a card you broke down, so draw it as that: a small heap of ground card grit in warm ash and sandstone (`#d8c7a8` to `#9c8466`, ink `#3b2f22`), with three or four flecks in the rarity colours (green, blue, purple, gold) mixed into the heap. No star, no glow. If it needs life in motion, let one fleck catch the light on the counter tick, not a permanent sparkle.

### 2. Placeholder favicon (S1)

![Browser tab](item55-audit-2/ui/02-favicon-tab.png)

- **Where:** `public/favicon.svg`; `index.html` has no `apple-touch-icon` and no web manifest.
- **What:** the item-3 placeholder that the owner rejected: an indigo square (`#1b1a2e`) with a brown plank, a blue block, a red block and a gold triangle. On a home screen, iOS falls back to a page screenshot.
- **Why:** the tab icon is the first and most persistent thing a visitor sees. A placeholder there says "nobody finished this" (X-5), and the indigo is off the shipped palette (UI-1).
- **Fix:** the game's own emblem, the hourglass inside a shield, on the slate base, drawn for 16 and 32 px (one bold silhouette, no inner detail at 16) plus 180 (touch icon), 192 and 512 (manifest). Keep `theme-color #0f1218`.

### 3. Stock chat, quotes and emotes (S2)

![Emote wheel](item55-audit-2/ui/04-chat-wheel.png)

- **Where:** quick chat `quickchat.en.json` (`chat.wp`, `chat.gg` and siblings), the wheel in battle (`hud-emote-picker`), and the collectible quotes and emotes in `cosmetics.en.json`. The simulated online player sends the same lines.
- **What:** the wheel is "Good luck, have fun!", "Well played!", "Nice move!", "That was close!", "Nice!", "Wow!", "Oops!", "Thanks!", "Good game!". Collectible quotes add "That was legendary!", "Plot twist!", "What a battle!", "Love your flag!", "See you in the next age!", "Well met, across the ages!", "We are making history here." Starter emotes are "Clap Clap", "Big Heart", "Party Time", "Cool Shades", "Sleepy".
- **Why:** this is the default set of every competitive mobile game (X-1); nothing in it knows it is in Ageborn (COPY-6). Quotes also repeat their own text as their name ("Good luck, have fun!" named "Good luck"; "Plot twist!" named "Plot twist"), so the collection screen reads twice.
- **Fix:** keep a few plain lines so the wheel stays usable ("Good game.", "Well played.", "Oops."), and make the rest belong to a game about ages. The collection already has the right voice; promote these to the starter wheel: "Back in my age, we walked everywhere.", "Fire: still a great invention.", "Careful, I just invented the wheel.", "Shiny! Very bronze.", "Nice castle! Mine has a moat.", "Tea break after this wave?". New lines in that voice for the stock ones:
  - "That was legendary!" → "They'll paint that on a vase."
  - "Plot twist!" → "Didn't see that in the history books."
  - "What a battle!" → "Someone write this down."
  - "See you in the next age!" → "Meet you a few centuries on."
  - "Well met, across the ages!" → "Hello from slightly later."
  - "We are making history here." → "Future historians will argue about this."
  - Emotes: "Clap Clap" → "Slow clap (stone)", "Party Time" → "Feast night", "Cool Shades" → "Tinted goggles", "Big Heart" → "Hand on heart", "Sleepy" → "Dozing on watch".
  - Name each quote by its situation, not by its text ("Opening line", "After a close one").

### 4. Ranked or Ladder (S2)

![Modes sheet says Ranked, Mode select says Ladder](item55-audit-2/ui/05-ranked-or-ladder.png)

- **Where:** `ui.vs.mode.ranked` "Ranked" and `ui.modesPanel.ladderDesc` / `warPath.ui.ladderDesc` "Climb the arenas against players online." vs `ui.mode.ladder.help` / `ui.ai.adapts` "Opponent difficulty adapts to your recent results.", `ui.online.noConnectionLine` "Check your connection, or play the Ladder vs AI.", `app.abandoned` "Your last Ladder battle was left…", `ui.capsules.clayNote` "Ladder battles that bring no capsule fill it."
- **What:** the same mode is "Ranked" in one place and "Ladder" in another. One screen says it is against players online; the next says the opponent's difficulty adapts to you; the offline line calls it "the Ladder vs AI".
- **Why:** COPY-8 (one thing, one name) and X-4 (the game contradicts itself). A player who reads both lines learns that the "players online" are adaptive bots, which undoes the online preview the owner asked for.
- **Fix:** pick **Ranked** everywhere the player sees it (it is the word on VS and on the mode plate) and keep "ladder" only in code. Drop the adaptive-difficulty line from the Ranked help; it belongs to Skirmish. Offline line: "No connection. Skirmish works offline." `app.abandoned`: "You left your last Ranked battle, so it counts as a Retreat." `clayNote`: "Ranked battles that bring no capsule fill it."

### 5. Stock names in the late ages and the wardrobe (S2)

- **Where:** `content.en.json` (powers, forts, troops, arenas, War Path levels) and `cosmetics.en.json` (skins, banners, flags, skies, avatar backgrounds).
- **What:** the first audit renamed the Cosmic and Future troops. The rest of those ages, and much of the wardrobe, still uses names any sci-fi or fantasy game could ship:
  - Powers: Black Hole, Solar Flare, Nanite Surge, EMP Blackout, Drone Swarm, Orbital Lance, Point Defense Grid, Glass Rain, Freeze Frame.
  - Forts: Hardlight Barrier, Void Mine, Crystal Guard, Grav Mire, Sentry Pylon.
  - Troops still left: Swarm Matron, Swarmling, Shard Spitter, Shard Launcher, Asteroid Golem, Star Mortar.
  - Arenas: Frostfang Pass (the stem the old syllable generator produced), Neon Harbor, Orbital Ring, Chrono Rift.
  - Future War Path levels: Neon Frontier, Drone Swarm (also a power), Plasma Storm, Signal Jam, The Overclock. Chapter names "Bronze Dawn", "Smokestack Dawn", "Tempest Rising".
  - Skins: Shadow Stalker (a banned shape in the copy guide), Synthwave, Crystal Spire, Aurora Elk, Space Cadet (also a card name). Base skins: Midnight Neon, Nebula Ark, Asteroid Citadel, Solar Sail Ark.
  - Flags: Ember, Dawn, Twin Stars, Lightning, Comet, Wyvern, Phoenix. Skies: Starry Night, Northern Lights, Eclipse, Thunderstorm, Golden Dusk. Avatar backgrounds: Neon Skyline, Nebula, Aurora, Starfield, Time Vortex, Storm.
- **Why:** COPY-5 and X-3: these fit ten other games unchanged. The contrast inside Ageborn proves the team can do better: Cosmic War Path levels are "Moon Customs", "Tin Can Alley", "Sea of Showers", "Square Peg"; early arenas are "Tar Pits", "Kingsmoat", "Powder Bay", "Iron Front". Those are specific, a bit funny and only make sense here.
- **Fix:** run the late ages through the same lens as the good ones: a future seen by people who just came from the past, with a museum label's dryness. Proposals:
  - Powers: Black Hole → "Gravity Well (Mind the Gap)", Solar Flare → "Sunburn", EMP Blackout → "Power Cut", Drone Swarm → "Delivery Drones", Orbital Lance → "Call From Orbit", Point Defense Grid → "Umbrella Grid", Nanite Surge → "Tiny Repairmen", Freeze Frame → "Pause Button" (later "Stop Motion": the R4 release review, F8, found it clashed with the pause control).
  - Forts: Hardlight Barrier → "Solid Light Fence", Void Mine → "Pothole", Grav Mire → "Heavy Ground", Sentry Pylon → "Lamp Post Turret".
  - Arenas: Frostfang Pass → "Mammoth Pass", Neon Harbor → "Container Docks", Orbital Ring → "Ring Road", Chrono Rift → "End of the Timeline".
  - Future levels: Neon Frontier → "Out of Warranty", Drone Swarm → "Parcel Day", Plasma Storm → "Forecast: Plasma", The Overclock → "Fan Noise".
  - Wardrobe: name by age and object, not by mood. Shadow Stalker → "Night Watch Cloak", Synthwave → "Arcade Paint", Nebula Ark → "Museum Ship", Phoenix flag → "Kiln Bird", Time Vortex background → "Clock Shop".
  - Keep every name unique across categories (Drone Swarm, Space Cadet).

### 6. Clipped and covered text at 844x390 (S2)

![Result recap cut and tip covered](item55-audit-2/ui/06-result-clipped-and-covered.png)

![Cut labels](item55-audit-2/ui/10-cut-labels.png)

- **Where:** dev gallery `result-heavyGap` at 844x390 and live defeat results; Customize tab bar; Capsules tab with the Sundial notice; Home mode plate in Friend Duel (mock).
- **What:** on a loss or retreat the "Battle recap" table is cut off mid-row (the "Evolves" row). The tip "Add Pikeman to Medieval Age: it beats Heavies." runs under the "Open Army" button and the Amber pill. The Customize tab reads "Quot". The Sundial notice on Capsules is cut. "FRIEND DUEL" overflows its plate.
- **Why:** UI-5 and X-5: text that runs off its box is the clearest sign nobody looked at the screen at phone size. The phone is the main target.
- **Fix:** on the result at 844x390, show at most three recap rows and move the rest behind "Full recap"; give the tip its own line above the buttons. Customize: "Quotes" fits with a tab gap of 12 px, or use the shorter "Lines". Mode plate: allow two lines or shrink to fit. Add an e2e check that fails when any text node's scroll width exceeds its box at 844x390.

### 7. "Tier 0" (S2)

![Pip, Tier 0](item55-audit-2/ui/03-vs-tier-0.png)

- **Where:** `src/ui/components/format.ts:44`, `const ROMAN = ['0','I',...]`; `tierNumeral` is used by `app.vsTier` (`src/app/ui/TitleScreen.tsx`), the Home plate (`src/ui/screens/home/plate.tsx:159`, `parts.tsx:443`), Mode select and Conquest. Only `ProfileScreen.tsx:259` uses `ui.vs.tierRookie`.
- **What:** the first General on the VS screen and the Home plate shows "Tier 0".
- **Why:** there is no Roman zero; "Tier 0" is an index leaking out of an array (X-5). The game already has the right word.
- **Fix:** tier 0 renders `ui.vs.tierRookie` ("Rookie") everywhere `tierNumeral` is used, as Profile already does.

### 8. "Warlord-5761" (S2)

- **Where:** `src/content/names.ts`, `player: { prefixes: ['Chief','Warlord','Captain','Marshal','Elder','Scout'], digits: 4 }`; prefilled in Make your General.
- **What:** a new player is "Warlord-5761", "Chief-2550" or "Marshal-3380".
- **Why:** Prefix-four-digits is a web account handle from a signup form (X-1). The game is offline; the digits solve a uniqueness problem it does not have. It is also the first thing the game says about the player.
- **Fix:** propose a name that belongs to the first age and has no digits, for example a title plus a camp name: "Chief of the Flint Hill", "Elder of Two Rivers", "Captain Longstride". Keep the field editable and keep the dice button. Digits only come back if online play needs them, and then on the server.

### 9. Identical card text (S2)

- **Where:** `content.en.json`, `card.*.desc`. 188 card pairs score above 0.85 word overlap.
- **What:** Friar and Field Surgeon read word for word "Support. Heals the two most hurt allies nearby. Stays behind the front line." Herbalist and Combat Medic differ only in the number (0.98). Longbow Tower and Sniper Nest 0.97; the camps; Arc Lobber and Star Mortar; Shield Bearer and Barrier Trooper.
- **Why:** COPY-3 and the copy guide (every card says what is special about it). The same template filled per age is what generated content looks like when you open two cards side by side, which a collection screen invites. First audit T-C2; still open.
- **Fix:** one line of role, one line of what this one does that the others do not, in the voice of its age. Examples:
  - Herbalist: "Support. Chews leaves, then presses them on wounds. Heals the two most hurt allies nearby."
  - Friar: "Support. Prays loudly and bandages quietly. Heals the two most hurt allies nearby."
  - Field Surgeon: "Support. Works fast under fire, heals the two most hurt allies nearby and never looks up."
  - Combat Medic: "Support. Heals the two most hurt allies nearby. The best-equipped bag on the field."
  Add a content test that fails when two card descriptions are identical.

### 10. "Perfect!" next to "Tapping only reveals it" (S2)

![Capsule tap and honesty line](item55-audit-2/ui/08-capsule-tap-and-honesty.png)

- **Where:** `capsule.en.json`: `capsule.tap` "Tap on the beat", `capsule.strike.perfect` "Perfect!" and its "Good!" sibling, against `capsule.honesty` / `ui.odds.honest` "The result was decided when you earned this capsule. Tapping only reveals it."
- **What:** the capsule asks for timing and grades it, on the same screen as a line saying timing does nothing.
- **Why:** X-4. The honesty line is right and is one of the best things in the game; the grading makes it look like a skill game wearing a fairness label, which is exactly the kind of mixed signal players read as cynical.
- **Fix:** keep the beat for feel, but call out the hit, not a grade: "Crack!", "Chip!", "Thunk!" by strength of the animation. Change `capsule.tap` to "Tap to crack it open". Keep the honesty line.

### 11. Caps pills and kickers (S2/S3)

![Unlocked pill](item55-audit-2/ui/07-unlocked-pill.png)

- **Where:** unlock cards (`warPath.ui.unlock.new`, `ui.card.powerOwned` "Unlocked" rendered as a green caps kicker); mode plate pairs "RANKED / ONLINE", "QUICK / VS AI", "DAILY / VS AI", "SKIRMISH / VS AI"; "CANCEL"; Conquest "YOU ARE HERE" (blue) and "NEXT" (red); rarity pills COMMON / RARE / EPIC / LEGENDARY.
- **Why:** UI-4 and UI-8: a small caps label above every heading is the default dashboard template. UI-10: red on "NEXT" uses the danger colour for a neutral step, against the colour grammar.
- **Fix:** sentence case for kickers and buttons ("Unlocked", "Cancel"); drop the second label on mode plates where the mode name already says it, and say "Players" only on Ranked; "You are here" in the player's own colour, "Next" in the neutral accent. Keep caps only for rarity on the card face, where it reads as a stamp.

### 12. Coming-soon stubs and a stale promise (S2)

- **Where:** `ui.modesPanel.friendSoon` "Coming with online play" (Friend Duel in the Modes sheet); `ui.power.fieldSoon` "Field powers join battles in a coming update" (`src/ui/screens/model/plan.ts:36`); `cosmetic.ui.source.warPath` "War Path (coming later)" (`model/cosmetics.ts:95`), although War Path is live; Settings shows a disabled "Dansk" with `ui.settings.langSoon` "Danish arrives in the next update." (`SettingsScreen.tsx:303`).
- **Why:** GD-11 and honesty. Greyed-out "soon" items are the shape of a roadmap shipped as UI. The Danish line is a dated promise the owner has already moved (translation waits until the end), and "War Path (coming later)" is simply wrong now.
- **Fix:** remove the Friend Duel entry and the disabled language option until they work. Field powers: hide the slot or say what it does today. Fix the cosmetic source to name the War Path level or chapter that gives it.

### 13. Spelling and punctuation drift (S3)

- **What:** "armor" 113 vs "armour" 10 (ids), "Armored", "Point Defense Grid", "defenses", "Harbor" (banner, Neon Harbor) vs "defence" 13, "Colours", "Harbour" (avatar background, levels), "Honour", "Favourite", "modernise", "centre". Curly apostrophes in cosmetic and card names (Hunter’s Spear, Zeus’s Bolts, General’s wardrobe) and straight ones elsewhere. "…" six times, "..." three times ("Wait for it...", "Hmm...", "Hmm... thinking...").
- **Why:** COPY-9: inconsistency of this kind comes from many authors or many prompts with no editor.
- **Fix:** the copy guide does not name a variety yet. Pick one (UK fits most of the existing text: "defence", "colour", "armour"), write it into the copy guide with one apostrophe and one ellipsis style, and add a lint over the i18n files.

### 14. General personality labels and stock lines (S2/S3)

![Tutorial trainer under Old Grogg](item55-audit-2/ui/09-vs-personality-label.png)

- **Where:** `content.en.json` `general.*.personality` and `general.*.line`, shown on VS at desktop size.
- **What:** VS shows the design note: "Tutorial trainer" (Grogg), "Balanced beginner", "Rusher", "Turtle", "Greedy evolver", "Artillery", "Balanced counters", "Counter-picker", "Power timing", "All-round boss", "Mirror". Lines that could be anyone's: Pip "Ready when you are!", Tempest "Wait for it...", Warden "Every age ends. Yours ends here.", Echo "Let's see how you like it.", Rook "I see what you brought."
- **Why:** an AI role tag shown to the player is a spec leaking into the UI (X-5); the generic taunts are the standard villain bark (COPY-6). Grogg, Kettle, Moss, Ledger and Boomsworth ("Stand still, please.") show the voice works.
- **Fix:** replace the label with a one-line epithet, or remove it: Grogg "Teaches with a club", Moss "Never leaves the wall", Ledger "Counts every coin". Lines: Pip "I've been practising on rocks.", Tempest "Hold on. Almost. Now.", Warden "I've closed older ages than yours.", Echo "Oh, I like your plan. I'll take it.", Rook "Show me your hand. Thank you."

### 15. Jargon density (S2)

- **Where:** match 2 VS (`ui.vs.ropeTitle` "Push or crumble" with "Siege from 6:30: the side fighting in its own half crumbles"); phase names Overdrive, Siege I to III, Crumble, Final Bell, Last Stand, Escalation; Capsules tab "The Sundial 5 of 34 ready", `ui.capsules.supplyLegacy` "Supply allowance left: {n} · {m} more matches", `ui.home.freeCapsules` "Next {n} capsules don't use the Sundial"; `capsuleKind.meter.name` "Clay Meter Capsule" vs "Clay Capsule"; `quest.power_hits_5.name` "Hit 5+ enemies with one Age Power (a bombard, sweep, charge, front barrage, snare, pull or stun)"; `quest.war_chest.name` "War Chest: win {n} counting battles"; "kill" vs "defeated" in quests and feats.
- **Why:** GD-8 and COPY-8: a new noun for every system, introduced before the player needs it, is what a generated design document reads like. The second match puts three new terms on one VS screen.
- **Fix:** introduce one term at a time, when it first matters. Match 2 VS: "After 6:30 the walls start to crack. Keep the fight in their half." Quest: "Hit 5 enemies with one Age Power." "War Chest: win {n} battles that count." One name for the clay capsule ("Clay Capsule"). Pick "defeat" in all player-facing text. Hide the legacy Supply line once it is empty.

### 16. Decimal levels (S3)

- **What:** VS "Plan Lv 4.7", deck "Lv 3.9".
- **Why:** an average shown raw (X-5). Players read levels as whole steps.
- **Fix:** round to whole levels ("Plan level 5"), or show the range ("Levels 4 to 5").

### 17. Home density and a tip that never leaves (S2/S3)

- **What:** Home at 844x390 holds a War Path card, the arena, a trophy bar, capsule slots, an opponent panel with a green "● Online" dot and a grey silhouette named "A player" (`ui.online.unknown`), format tabs, decks A/B/C, the mode plate, and the `ui.decks.hint` "New: 3 decks. Tap one to switch." tip, which stays.
- **Why:** UI-6 and the one-primary-action rule in `ui-principles-short.md`. The silhouette and "A player" are the empty state of a social product.
- **Fix:** move the opponent panel into the search itself, show decks only when the player opens the Army, and dismiss the decks hint after the first switch or after three visits.

### 18. Dashboard furniture (S3)

- **What:** Result rewards with green to-do checkmarks, a "Battle recap" table and "MVP" (`ui.result.mvp`); the Progress tab as a settings list with chevrons; Profile with three KPI tiles and a WIN/LOSS pill table; card detail KPI tiles; Mode select still a row of equal cards each with its own button.
- **Why:** UI-9 and UI-6: SaaS dashboard parts in a game.
- **Fix:** Result: show rewards as objects landing in the chest, and name the best unit as "Hero of the battle" with its portrait. Profile: a trophy shelf, not tiles. Mode select: one big Ranked button and the rest as smaller doors.

### 19. Stock quests (S3)

- **What:** "Win 2 battles", "Play 3 battles", "Train 30 units", "Upgrade 2 cards", `quest.turret_kills_20.name` "Kill {n} units with turrets".
- **Why:** COPY-6: every daily quest list in the genre.
- **Fix:** keep the goal, give it a scene: "Hold the wall: turrets defeat {n} units", "Raise an army of 30", "Visit the smith twice".

### 20. Glass panels (S3)

- **Where:** `home.css:177` (`.home-col .ui-panel`, translucent gradient plus `backdrop-filter: blur(4px)`), `narration.css:26`, `meta.css:26`, `app.css:1012` and `1169`, `cardDetail.css:1136`, `capsule.module.css:356`.
- **Why:** UI-2: frosted glass is the default card of generated UI. Ageborn's own panels are solid, inked and cel-shaded.
- **Fix:** solid panels with the ink border used elsewhere; keep blur only where content scrolls under a fixed bar.

### 21. Smaller ones (S3)

- Blue "i" info buttons and the blue "You are here" use the info colour for things that are not information (UI-10). Use the player's colour or the neutral accent.
- Online gamer tags (`src/content/names.ts`) still combine generator adjectives and animals ("Swift", "Mighty", "Turbo", "Mega", "Hyper", "Cosmic", "Neon", "Mystic", "Pixel" plus "Otter", "Dragon", "Wizard", "Phoenix", "Ember", "Blaze"). "FrostyTaco" was the found player in the test run. Fine as fake players, but prune the words that also name things in the game (Phoenix, Ember, Cosmic, Neon) so a player name never reads like a card.
- The radar search icon is the stock "searching" animation; an hourglass turning would say Ageborn.
- "Legendary" is both a rarity and a difficulty; rename the difficulty, for example "Mythic", which no string uses today.
- The online VS layout (mock) is a flat blue/red diagonal template. Only matters when online ships.

## 5. What works

Keep these, and use them as the measure for the fixes above:

- The fonts, the splash and the slate palette.
- Zero em dashes, emoji or generator residue in 4,201 strings.
- The narrator ("New age! The old spears go to the museum.").
- The best General lines (Grogg, Kettle, Moss, Ledger, Boomsworth's "Stand still, please.").
- Early-age arenas and Cosmic War Path levels (Tar Pits, Kingsmoat, Powder Bay, Iron Front, Moon Customs, Tin Can Alley, Sea of Showers, Square Peg).
- Historical ranks, feat riddles and age-themed AI commanders.
- Result vignettes and hit words.
- The honest odds and the honesty line on capsules.
- "Tough run. Call it here?" on the retreat prompt.
- The For parents copy (plain, complete and specific about chat).

## 6. Suggested order

1. Icons first: Dust icon and favicon (findings 1 and 2). Small, visual, the two S1s.
2. One copy pass over `content.en.json`, `cosmetics.en.json` and `quickchat.en.json`: findings 3, 5, 9, 14, 19, plus the spelling lint (13).
3. One UI pass at 844x390: clipping (6), Tier 0 (7), caps (11), Home density (17), with the overflow e2e check.
4. Naming and honesty: Ranked (4), capsule grading (10), coming-soon stubs (12), jargon (15), default name (8).

## 7. Summary for the owner (Danish)

Anden gennemgang af brugerfladen og teksterne. Meget af det, første gennemgang fandt, er rettet: skrifttyper, splash, farver, fortællerens replikker og alle tankestreger og emojis er væk. To ting ligner stadig AI ved første blik: ikonet for Dust er den lilla "AI-gnist", og fanebladsikonet er den pladsholder, du afviste. Derefter kommer standardchat ("Good luck, have fun!"), at samme spiltilstand hedder både "Ranked" og "Ladder", generiske navne i de sene tidsaldre, tekst der bliver skåret af på telefonen, "Tier 0" og navnet "Warlord-5761". Rapporten har konkrete erstatningstekster til det hele. Du skal ikke gøre noget nu; rettelserne kan bygges som én ikonpakke, én tekstpakke og én UI-pakke.
