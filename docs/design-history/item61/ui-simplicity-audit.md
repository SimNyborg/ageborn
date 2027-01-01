# UI simplicity audit (owner queue item 61)

Build audited: `27972e5d` (production build, `vite preview` on port 8461), read-only. Viewports: 844 x 390 (phone held sideways, the main target) and 1280 x 720, deviceScaleFactor 1. Screenshots: `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/` (file names end in `_phone.png` or `_desk.png`). Raw per-screen numbers: `/tmp/claude-0/s/448263306536/scratchpad/item61/metrics.jsonl`.

The owner's rule (2026-12-27, on the capsule summary): *"There should not be so many buttons in this menu, it is too complicated. Remember that all interface must be as simple and user-friendly as possible."*

## Summary

- **What was covered:** 59 gallery states (dev screens route) and about 60 real-game moments: a fresh profile through the tutorial, both onboarding matches, three capsules, Make your General and the forced upgrade, then a returning profile through Home, its mode switcher, Profile, Settings with Reset and For parents, War Path with a level sheet, Progress, Army with its slot and card actions, Card detail, Customize, Capsules with its odds sheet, and a ranked match (search, found player, VS, HUD, emote wheel, live menu, War Council, result, capsule summary). 238 screenshots across both sizes.
- **The main pattern:** many screens show every option at once instead of showing what the player needs now and putting the rest one tap deeper. The same action often has two to five entrances on screen or across screens: capsule odds in 5 places, opponent mute in 3, Back on tab roots next to the tab bar, capsules on both Home and the Capsules tab. Invented words show up before they are explained (Plan Lv, Tier, Sundial, Scouted, Overdrive, Economy research, Last Stand, "1/1").
- **Worst for a new player, in order:** (1) the capsule summary the owner reported (up to 7 buttons; being fixed now); (2) the very first battle, which already shows the full HUD, 11 controls including the stance, speed, emotes and minimap buttons; (3) Home right after onboarding: 22 controls with three things lit at once; (4) the Army tab: 25 controls on first open, 32 to 37 later, with 12 in the top bar; (5) the ranked HUD: 18 controls plus a 16-option emote wheel; (6) the result screen and the capsule summary after it, which ask the same "what next?" twice.
- **Already simple, keep as models:** the War Path map (one gold "Play level 7"), the first result (one button), Make your General, the Mode switcher sheet, the Reset confirmation, For parents, Trophy Road, and the opponent-found plate.
- **Basics are mostly fine.** Measured hit areas are 44 px or more almost everywhere. The misses are on the capsule show (Odds chip 46 x 22, Skip 75 x 40) and the Army advice icon (38 x 36). Small text is mostly 11 px bold tags, which ui-principles rule 5 allows. One contrast miss: the NEW tag on capsule summary tiles (about 2.9:1).

## How it was measured

- **Controls** are the visible, unblocked elements a player can tap (`button`, links, tabs, switches, sliders, inputs), counted from the DOM after the screen settles. The count includes the 5-tab bar where it shows. The battle canvas is not counted (base mounts and the lane), so HUD counts are a floor.
- **Styled as primary:** gold (`data-kind="primary"`) or green (`progress`) filled buttons.
- **Small text:** computed font size under 12 px. **Contrast** is a rough check against the nearest solid background and skips gradients and images, so it under-reports. Each flagged item was checked by eye on the screenshot.
- The gallery uses fixture saves (new, mid, maxed), so a few of its states do not match a real save exactly. The headline findings were confirmed in the real game.

## Ranked findings

Ranked by how much each would confuse or slow a new player: how early they meet it, how often, and how much is on screen.

### 1. Capsule summary: up to 7 buttons and 5 status marks per card (being fixed now under item 61)

- **Screen:** the capsule summary after every capsule (and the Wardrobe Crate summary).
- **What is wrong:** in the owner's screenshot there are 4 buttons in the bar (Upgrade, Open all (2), Done, Open next (2)), 2 "Equip now" buttons, an "Equipped" pill, the Guarantees panel with "Odds", and on every tile NEW, xN, a "1/1" copies bar and an "UPGRADE READY" stamp. "Open all" and "Open next" are two ways to keep opening, and "Done" and "Open next" both leave. When every tile says UPGRADE READY, the stamp stops meaning anything. Before the owner's case, the starter capsules already show "Equip now" and "Equipped for Bronze" on tiles. From a result screen the bar is Upgrade, Home, Next battle, which repeats the choice the result screen just offered. The Wardrobe Crate tile clips its quote text ("...that on a vase."). The NEW tag is about 2.9:1 contrast.
- **Simpler:** one primary on the right ("Next (2)" while capsules wait, else "Done", or "Next battle" when opened from a result), and nothing else in the bar. Tiles show the card, NEW and "+N copies" only. Equip, upgrade and "ready" move one tap deeper: tapping a tile opens the card's sheet with Equip and Upgrade. Drop "Open all" here (it stays on the Capsules tab). Show the Guarantees panel only from the Odds chip.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/orch/owner-capsule-summary.jpg`; `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-18-capsule2-summary_phone.png`; `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m32-capsule-summary-many_phone.png`; `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-23-capsule3-summary_phone.png` (Wardrobe Crate).

### 2. The very first battle shows the whole HUD (11 controls in the first 10 seconds)

- **Screen:** battle HUD, tutorial match 1 vs Old Grogg (also match 2 and onward).
- **What is wrong:** on the player's first ever screen of play, these are already live: Emotes, the minimap's "Your base" and "Follow the fight" buttons plus its collapse arrow, Pause, Game speed "1x", the gold readout (it is a button: "Tap for income research"), Evolve, the card, and the full stance control (Back, Hold, Charge, with "Army 0/60"). There is also a "?" on the opponent chip, a locked card well and a "+" mount marker on the base. The tutorial teaches exactly one thing ("Tap to send a Bonker"). ui-plan 2.6 and 4.7 say "a control never shows before it is taught" and "stance from L2", but `src/tutorial/scripts.ts` sets `stanceFromMatch: 1` ("was match 4"). The tutorial's pause is also a different design (a strip with Resume and Quit while the battle stays visible) from every later pause (a card with Retreat, Settings and Resume).
- **Simpler:** match 1 shows the card tray, gold (as text, not a button), the bases' HP and Pause, nothing else. The stance arrives in match 2 with its hint, as the plan says. Speed, minimap buttons, income research and Evolve arrive when a tutorial beat uses them. The emote button shows only in matches against a found player (never vs AI). Use one pause card everywhere.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-t02-tutorial-start_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-t04-after-first-card_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-08-hud-match1-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-t06-pause-tutorial_phone.png`, desktop `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-t02-tutorial-start_desk.png`.

### 3. Home after onboarding: 22 controls, three highlights at once, pickers that could live one tap deeper

- **Screen:** Home (Battle tab), the moment onboarding ends, and every visit after.
- **What is wrong:** right after match 2 the Home jumps from 10 controls to 22, and three things light up together: the War Path card, the trophy bar, and an "Unlocked: Ranked and War Path" notice with its own "Open" button (a second way into the War Path card next to it). ui-plan 2.6 allows one new Home thing per visit. On a returning save Home has 20 to 25 controls: profile chip, trophy bar, Amber chip, Dust chip (both buttons), gear, War Path card, 3 capsule slots plus "+3" (the same capsules as the Capsules tab, whose badge already says 6), the length picker (Short, Medium, Long, No clock, the last one a glyph on phones), deck picker A/B/C (or Rush/Turtle/Air) with a permanent "New: 3 decks. Tap one to switch." caption, the mode switcher, Battle, and 5 tabs. ui-plan 2.3 budgets about 17.
- **Simpler:** the match plate shows one summary line ("Short war · Deck A") with one "Change" that opens a small sheet holding length and deck (or put both in the mode switcher sheet the player already knows). Remove the capsule slots from Home (the Capsules tab and its badge are the one home for capsules; ui-plan 2.3's own table lists "the same content twice" as a past mistake). Make the currency chips plain readouts, with their caption on first earn only. Retire the "New: 3 decks" caption after the first deck switch or after 3 visits. Show one unlock highlight per visit. Target: 14 or fewer controls.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-21b-home-ladder-settled_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m01-home_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-home-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-home-campaign-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-home-mid_desk.png`.

### 4. Army tab: 25 controls on first open, 32 to 37 later; 12 in the top bar, icons without words on phones

- **Screen:** Army tab (War Plan), unlocked right after match 1.
- **What is wrong:** the top bar alone holds Back (on a tab root), Undo, the deck name with a rename pencil, decks A/B/C, five age tabs (on a phone only the selected age has its name; the others are bare icons with a check or a "!" badge), a scroll arrow, Auto-fill and "Who beats whom" (a triangle icon). Below it: 12 slots, available cards, a locked strip and Album. On phones the board cards lose their names and class labels, which desktop shows. "!" never says what is wrong. "Lv 3.9" and "Bronze 4 or 400" (Fort slot, 11 px) are unexplained. The "New: 3 decks" caption sits on the board's top edge.
- **Simpler:** remove Back on tab roots (see 8). Show Undo only after a change. Put Auto-fill, Who beats whom and rename into one "More" button. Turn the age tabs into one labelled picker ("Bronze ▾") or show every age's name. Replace "!" with words in the panel ("2 empty slots"). Keep names under board cards on phones, even at 11 px bold. The first open (after match 1) already hides decks and later ages, which is right, but it still shows Back, a disabled Undo, Who beats whom, the locked strip and Album (25 controls). Show only the board, the new card and the hint until the player has made a first change.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-14-army-first_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m11-army_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-army-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-army-warn-mid_phone.png`, desktop `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-army-mid_desk.png`.

### 5. Ranked battle HUD: 18 controls, a 16-option emote wheel, mute in three places

- **Screen:** battle HUD in a ranked match (from about match 3).
- **What is wrong:** the clock (a button, "Overdrive in 4:58" under it), Emotes, minimap buttons, a "Scouted 1" chip, the Menu with a LIVE tag, Speed "1x" (here it asks the other player), the gold button, War Council, Evolve, up to 7 cards, the three stance buttons, Army count, the Age Power with a countdown, and on the canvas the base mount "+". A card tip can pop open over the lane on its own. The emote wheel opens 6 faces, 4 long lines, 5 short lines and "Mute opponent". The live menu also has "Mute opponent", and Settings has "Mute opponents in every match". The War Council sheet adds 4 tracks and "Behind: -20%".
- **Simpler:** keep Mute in the emote wheel only (the menu keeps Settings and Retreat). Collapse the emote wheel to 6 faces plus 4 lines. Show Scouted only in Pause (it is already listed there). Put the clock's Siege schedule and "Overdrive" one tap deeper (the clock alone on the HUD). Hide Speed in live matches unless the other player asks.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m23-hud-ranked_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m24-emote-wheel_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m26-live-menu_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m27-council_phone.png`, desktop `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m23-hud-ranked_desk.png`.

### 6. Result screen, then the capsule summary: the same "what next?" asked twice

- **Screen:** Result (win, loss, ranked), followed by the capsule summary.
- **What is wrong:** a win shows Watch replay, Next battle, Home and the gold "Open capsule", plus "Tap to skip": two forward paths. After "Open capsule" the summary asks again (Upgrade, Home, Next battle). A ranked loss also shows Open capsule, Next battle, Home and Watch replay. Unlabelled marks: a "+15 ⌄" chip, and on the War Path result a green pill with a flag and a check and no words. Replays are also on Profile › Last matches (two paths).
- **Simpler:** when a capsule was earned, the result has one primary "Open capsule" and Home as the only secondary. The summary's primary is then "Next battle". With no capsule: "Next battle" plus Home. Watch replay moves to Profile › Last matches only. Every chip gets a word ("+15 Amber", "Flag earned").
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-result-win-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m30-result-ranked_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-result-warPath-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m32-capsule-summary-many_phone.png`.

### 7. Capsule odds in five places; the Capsules tab shows two Odds buttons

- **Screen:** Capsules tab, capsule show, Card detail, Settings.
- **What is wrong:** the Capsules tab has an "i" in the header and an "Odds" button that open the same panel (both read "Odds" to a screen reader). Odds also live in Settings › About ("Capsule odds"), on every Card detail ("Capsule odds" at the bottom left) and in the capsule show (an "Odds" chip 46 x 22 px, under 44; "Skip" is 75 x 40). The tab also shows Back on a tab root, a long legacy notice ("Five capsule tiers: Jade and Platinum are retired..."), and Sundial lines a new player cannot parse ("Next 10 capsules don't use the Sundial", "5 of 34 ready"). Its shelf cuts the fifth tile at the edge.
- **Simpler:** one Odds entry on the Capsules tab (the button next to Open; drop the header "i") and the chip in the capsule show (made 44 px tall). Remove odds from Card detail and Settings. Show the legacy notice only to saves that held Jade or Platinum. Rewrite the Sundial lines as one plain sentence that says what the player gets for playing and how many it holds, with no internal counts like "Next 10 capsules don't use the Sundial".
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-capsules-tab-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-capsules-ladder-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-11-capsule1-show_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m19-odds-sheet_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m33-capsule-upgrade-tap_phone.png`.

### 8. A Back button on every tab root, next to the tab bar

- **Screen:** Army, Capsules, Progress and Customize tab roots.
- **What is wrong:** each tab root has a Back button top-left, which duplicates the Battle tab and adds a sixth way to move between top-level places. ui-principles rule 4 puts Back on sub-screens (panels, sub-screens, jumps). On a tab root a new player cannot tell where Back goes.
- **Simpler:** no Back on the five tab roots. Keep it on everything opened from a tab (Card detail, Album, Trophy Road, Settings, Profile, War Path). Hardware back and Esc still go to Battle.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-14-army-first_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-22-capsules-tab-real_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m09-progress_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m17-customize_phone.png`.

### 9. "All options" mode screen: every card has its own options and its own Battle button

- **Screen:** Choose a battle (from the Mode switcher › All options).
- **What is wrong:** 17 controls in a row that scrolls sideways, with the fourth card cut off. Ladder has 4 length options and a gold Battle. Quick Battle has 5 difficulty options and its own Battle. Daily has 3 levels and Play. Skirmish has "Set up". That makes three big start buttons on one screen, and ui-principles rule 2 says the mode panel "only selects, never starts". The Mode switcher sheet one step before is already simple (Ranked, Quick Battle, Daily Challenge, All options).
- **Simpler:** cards only select: tap a card, return to Home, and the plate shows that mode's options with the one Battle button. No options and no start buttons on the cards. Or drop this screen and add Skirmish and Conquest rows to the switcher sheet.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-modeSelect-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m02-mode-switcher_phone.png`, desktop `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-modeSelect-mid_desk.png`.

### 10. Customize: 31 to 36 controls and two rows of tabs, both cut off at the right

- **Screen:** Customize tab (General shown; the other tabs are similar).
- **What is wrong:** 8 top tabs (General, Troops, Bases, Backdrops, Flags, Decorations, Emotes, Quotes; "Quo..." clipped at 844 px), then 7 face-part sub-tabs ("Mouth" and "Beard" clipped), Undo and Shuffle icons, 8 skin-tone swatches and 5 face shapes. A new player cannot see that more tabs exist past the edge.
- **Simpler:** group into 4 top tabs that fit: General (face and name), Army (troop and base skins), Battlefield (backdrops, flags, decorations), Voice (emotes and quotes). Show the face parts as a labelled list on the left or as one row that fits (icons with short labels). Show Undo only after a change.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m17-customize_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-customize-general-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-customize-emotes-mid_phone.png`.

### 11. Words a new player does not know (across the game)

- **What is wrong:** invented or internal terms appear without an icon, caption or info panel (ui-principles rule 8). Examples: "Plan Lv 4.5" and "Tier III" (VS), "Lv 3.9" / "Avg Lv" (Army), "Sundial 5/34", "Clay meter 2/2", "Next 8 capsules don't use the Sundial" (Capsules, Result), "1/1" and "UPGRADE READY" on every tile, "Bronze foil!", "Equipped for Bronze" (capsule summary), "Overdrive in 4:58", "Scouted", "Behind: -20%" (HUD), "Win without Economy research", "Win after using Last Stand" (quests given before those systems are taught), "4 wins" on a locked tab (reads like a record, not a goal), "Bronze 4 or 400" (Fort slot), the cracked-tower glyph for "No clock" on phones, and bare age icons.
- **Simpler:** say what it does in plain words ("Unlocks at 4 wins", "Army strength 4.5", "Copies 1 of 1"). Hide a term until its system is unlocked (no quests about Last Stand or research before they are taught). Every icon-only control gets a label on phones.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-vs-player-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m10-quest-reroll_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-result-loss-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-capsules-sundial-mid_phone.png`.

### 12. Pause: two ways to leave in Skirmish, and three pause designs

- **Screen:** Pause.
- **What is wrong:** Skirmish pause shows "Retreat" (red) and "Quit battle" (slate) side by side, and a new player cannot tell them apart. The tutorial uses a top strip (Resume, Quit), other matches a card (Retreat, Settings, Resume), and live matches a "No pause" menu. "Scouted (0) / None yet" is jargon in small salmon text.
- **Simpler:** one pause card everywhere with Resume (primary), Settings and one "Leave battle". Its confirmation says what leaving costs (for example "Counts as a loss" or "No result"). Rename "Scouted" to "Enemy cards seen".
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-pause-skirmish-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-pause-early-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-t06-pause-tutorial_phone.png`.

### 13. Progress tab: an unlabelled swap icon and links to things that already have a home

- **Screen:** Progress tab.
- **What is wrong:** each quest row has a ↻ icon (its label is "Swap quest (once a day)") that swaps at once with no confirmation and no visible word. The right column links to War Path stars (also on Home), Trophy Road (also Home's trophy bar), Card Album (also Army › Album), Feats and Record. A "How quests arrive" info icon sits on the Quests header. Back shows on the tab root.
- **Simpler:** a small "Swap" text button that shows "1 swap left today" and can be undone. Keep Quests, War Chest, Trophy Road and Feats here; drop the War Path and Album links (each has one home already).
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m09-progress_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m10-quest-reroll_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-progress-mid_phone.png`.

### 14. Card detail: four actions in the bar plus showcase controls

- **Screen:** Card detail (from Army, Album or the capsule summary's Upgrade).
- **What is wrong:** the bar holds "Capsule odds", "Craft copy · 100", "In army" and Upgrade. Craft copy shows even when the upgrade is already ready. The showcase adds "Idle ›" and a pause button. Below: More stats, and "Card by card" strong/weak lists. Power cards add "Per enemy 94% of an Infantry · 27% of a Heavy".
- **Simpler:** bar = Upgrade (primary when ready) and In army / Use. Craft copy only when copies are short. No odds link. The showcase plays on its own; its controls hide until tapped.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m33-capsule-upgrade-tap_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-card-bonker-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m14-card-detail_phone.png`.

### 15. VS screen: too much text for a 3-second screen

- **Screen:** VS (before every match).
- **What is wrong:** per side: portrait, name, trophies, signal bars, Plan Lv, flags. For the AI: Tier, Lv, epithet, a quote bubble, "Plays by the same rules as you". Below: mode chip, length chip, a rule banner ("Push past the middle. From 6:30, a base whose army fights in its own half crumbles."), "Rookie AI: makes extra mistakes while you learn", then "Tap to start now". No one reads this in the time it is up.
- **Simpler:** names, portraits, the AI or Player chip and trophies. One short line for the match ("Short war"). The crumble rule appears in the battle when it starts mattering, and it stays in Pause.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-vs-general-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m22-vs-ranked_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-16-vs-match2_phone.png`.

### 16. Profile: two edit pencils, a replay button on every row, a scrolling page

- **What is wrong:** one pencil for the name and one on the avatar. A play button on every match row (replays, also offered on the result). "More stats" toggle. "Favourite card" and "Results by AI tier" sit below the fold on a phone.
- **Simpler:** one "Edit" for name and look. Tap a match row to open its replay. Fold the extra stats into one "Stats" panel that fits.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-profile-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m03-profile_phone.png`.

### 17. Card Album: filter row of icon-only age chips

- **What is wrong:** 22 controls. All, Have, Missing, a filter button, then age chips that show only an age icon and "20/34". "No. 001" style labels at 11 px.
- **Simpler:** one age picker with names ("Stone age · 20/34 ▾") and the filter button. Have/Missing go inside the filter.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-collection-mid_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-collection-new_phone.png`.

### 18. Small text, contrast and touch targets (low, but cheap)

- **What is wrong:** under 44 px: the capsule show's Odds chip (46 x 22) and Skip (75 x 40), and the Army advice icon (38 x 36). Contrast: the NEW tag on capsule tiles, about 2.9:1. 11 px non-tag text: the Fort slot's "Bronze 4 / or / 400", "Opponent" and "Training match" captions, HUD card names. The rest of the 11 px text is bold tags (AI, Online, Arena 4, Hard), which rule 5 allows.
- **Simpler:** 44 px tall hit areas for Odds and Skip. A darker red behind NEW (or dark text on light). Lift the Fort slot and plate captions to 12 px.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-11-capsule1-show_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-11-capsule1-summary_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-army-warn-mid_phone.png`.

### 19. Settings: long scrolling page with a duplicate odds entry

- **What is wrong:** Back up banner, Sound (4 sliders and Narrator), About (For parents, Capsule odds, Credits), Gameplay and more below the fold. Capsule odds duplicates the Capsules tab. Reset lives at the bottom, with a clear red confirmation (good).
- **Simpler:** remove Capsule odds here. Group into fewer panels (Sound, Game, Save, About) so most of the page fits on a phone without scrolling.
- **Screenshots:** `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m05-settings_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m05c-settings-bottom_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m06-reset-confirm_phone.png`.

## Patterns behind the findings

| Pattern | Where | Rule it breaks |
|---|---|---|
| The same action in several places | Capsule odds (5: Capsules "i" + Odds, capsule show, Card detail, Settings); Mute (3: emote wheel, live menu, Settings); capsules (Home slots + Capsules tab); War Path (Home card + unlock notice "Open" + Progress link); Album (Army + Progress); replays (Result + Profile); Back on tab roots + tab bar | "Every thing has exactly one home" (rule 3) |
| Everything shown at once instead of when needed | First battle HUD, Home after onboarding, Army first open, mode cards with their own options | Progressive disclosure (rule 7, ui-plan 2.6) |
| Several forward buttons on one screen | Capsule summary (Open all, Open next, Done), Result (Next battle, Open capsule), All options (3 start buttons) | One obvious primary (rule 1) |
| Actions on tiles and rows | Equip now and UPGRADE READY on summary tiles, swap on quest rows, replay on profile rows | Put them one tap deeper |
| Icons and words without meaning | "!" badges, age icons, ↻, triangle, green flag pill, Plan Lv, Sundial, Scouted, Overdrive | Plain words, recognition over recall (rules 6, 8) |

## Screens that already meet the rule

War Path map (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-warPath-mid_phone.png`), its level sheet (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m08-warpath-level-sheet_phone.png`), the first results (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-09b-result1-settled_phone.png`), Make your General (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/r-12-make-general_phone.png`), the Mode switcher sheet (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m02-mode-switcher_phone.png`), the ranked search and found plate (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m21-ranked-found_phone.png`), Reset progress and For parents (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m06-reset-confirm_phone.png`, `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m06b-parents_phone.png`), Trophy Road (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-trophyRoad-mid_phone.png`), Army's slot and card action pop-ups (Info / Remove, Use / Info: `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/q-m12-army-slot-tap_phone.png`), the gallery Pause for normal matches (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-pause-early-mid_phone.png`), and the first Home (`/tmp/claude-0/s/448263306536/scratchpad/item61/audit/g-home-first-mid_phone.png`).

## Appendix: control counts per captured screen

`g-` = dev screens gallery (fixture save), `r-` = real game from a fresh profile (onboarding), `q-` = real game: tutorial with a tap on Battle (`t..`) and a returning profile (`m..`). Columns: visible controls at 844 x 390 and at 1280 x 720, gold or green filled buttons (phone), controls under 44 px (phone), text items under 12 px (phone). Screenshot: `/tmp/claude-0/s/448263306536/scratchpad/item61/audit/<name>_phone.png` and `_desk.png`.

| Screen | Controls phone | Controls desktop | Gold/green | Under 44 px | Text < 12 px |
|---|---|---|---|---|---|
| `g-home-mid` | 24 | 24 | 1 | 0 | 6 |
| `g-home-new` | 18 | 18 | 1 | 0 | 6 |
| `g-home-first-mid` | 2 | 2 | 1 | 0 | 2 |
| `g-home-campaign-mid` | 23 | 23 | 1 | 0 | 7 |
| `g-home-unlock-mid` | 10 | 10 | 1 | 0 | 4 |
| `g-home-search-mid` | 12 | 12 | 0 | 0 | 5 |
| `g-home-found-mid` | 12 | 12 | 1 | 0 | 5 |
| `g-home-quick-mid` | 22 | 22 | 1 | 0 | 6 |
| `g-home-daily-mid` | 23 | 23 | 1 | 0 | 6 |
| `g-home-skirmish-mid` | 21 | 21 | 1 | 0 | 6 |
| `g-home-last-mid` | 25 | 25 | 1 | 0 | 6 |
| `g-modeSelect-mid` | 17 | 17 | 1 | 0 | 1 |
| `g-warPath-mid` | 12 | 13 | 1 | 0 | 4 |
| `g-home-cleared-mid` | 12 | 13 | 1 | 0 | 4 |
| `g-capsules-mid` | 10 | 11 | 1 | 0 | 0 |
| `g-capsules-new` | 3 | 3 | 0 | 0 | 0 |
| `g-capsules-tab-mid` | 15 | 16 | 1 | 0 | 0 |
| `g-capsules-ladder-mid` | 11 | 13 | 1 | 0 | 0 |
| `g-capsules-sundial-mid` | 11 | 12 | 1 | 0 | 0 |
| `g-capsules-sundial-full-mid` | 10 | 11 | 1 | 0 | 0 |
| `g-progress-mid` | 9 | 9 | 1 | 0 | 0 |
| `g-progress-board-mid` | 9 | 10 | 1 | 0 | 0 |
| `g-leaderboard-joined-mid` | 9 | 9 | 0 | 0 | 2 |
| `g-trophyRoad-mid` | 2 | 4 | 1 | 0 | 2 |
| `g-profile-mid` | 11 | 16 | 0 | 0 | 5 |
| `g-settings-mid` | 9 | 31 | 0 | 0 | 0 |
| `g-conquest-mid` | 12 | 13 | 1 | 0 | 4 |
| `g-collection-mid` | 22 | 36 | 0 | 0 | 16 |
| `g-collection-new` | 22 | 36 | 0 | 0 | 18 |
| `g-collection-skins-mid` | 8 | 18 | 0 | 0 | 4 |
| `g-card-bonker-mid` | 7 | 9 | 1 | 0 | 0 |
| `g-card-bonker-l3-mid` | 6 | 8 | 1 | 0 | 0 |
| `g-card-spear_hunter-mid` | 6 | 13 | 1 | 0 | 0 |
| `g-card-meteor_shower-mid` | 4 | 5 | 0 | 0 | 0 |
| `g-card-archer_tower-mid` | 7 | 7 | 1 | 0 | 0 |
| `g-warPlan-mid` | 32 | 42 | 0 | 0 | 6 |
| `g-army-mid` | 37 | 42 | 0 | 0 | 6 |
| `g-army-new` | 36 | 41 | 0 | 0 | 6 |
| `g-army-first-mid` | 37 | 42 | 0 | 0 | 6 |
| `g-army-warn-mid` | 37 | 40 | 0 | 1 | 9 |
| `g-army-fort-mid` | 37 | 46 | 0 | 0 | 2 |
| `g-customize-general-mid` | 31 | 33 | 0 | 0 | 0 |
| `g-customize-troops-mid` | 13 | 23 | 0 | 0 | 4 |
| `g-customize-look-mid` | 26 | 28 | 0 | 0 | 8 |
| `r-01-first-screen` | 2 | 2 | 1 | 0 | 2 |
| `g-customize-emotes-mid` | 23 | 44 | 0 | 0 | 0 |
| `g-result-win-mid` | 5 | 6 | 1 | 0 | 1 |
| `g-result-loss-mid` | 5 | 4 | 1 | 0 | 1 |
| `g-result-player-mid` | 6 | 6 | 1 | 0 | 1 |
| `g-result-warPath-mid` | 4 | 4 | 1 | 0 | 1 |
| `g-result-draw-mid` | 4 | 4 | 1 | 0 | 1 |
| `g-result-retreat-mid` | 3 | 3 | 1 | 0 | 1 |
| `g-result-heavyGap-mid` | 6 | 5 | 1 | 0 | 1 |
| `g-vs-general-mid` | 0 | 0 | 0 | 0 | 0 |
| `g-vs-player-mid` | 0 | 0 | 0 | 0 | 1 |
| `g-vs-warden-mid` | 0 | 0 | 0 | 0 | 0 |
| `g-vs-daily-mid` | 0 | 0 | 0 | 0 | 0 |
| `g-pause-early-mid` | 3 | 3 | 1 | 0 | 0 |
| `g-pause-skirmish-mid` | 4 | 4 | 1 | 0 | 0 |
| `g-pause-tutorial-mid` | 2 | 2 | 1 | 0 | 0 |
| `r-07-hud-match1` | 11 | 11 | 0 | 0 | 3 |
| `r-08-hud-match1-mid` | 13 | 13 | 0 | 0 | 6 |
| `r-09-result1` | 1 | 1 | 1 | 0 | 1 |
| `r-09b-result1-settled` | 1 | 1 | 1 | 0 | 1 |
| `r-10-capsule-odds` | 1 | 1 | 0 | 0 | 0 |
| `r-11-capsule1-show` | 2 | 2 | 0 | 2 | 3 |
| `r-11-capsule1-summary` | 1 | 1 | 0 | 0 | 8 |
| `r-12-make-general` | 12 | 12 | 1 | 0 | 0 |
| `r-13-home-hub1` | 10 | 10 | 1 | 0 | 4 |
| `r-13b-home-hub1-settled` | 10 | 9 | 1 | 0 | 4 |
| `r-14-army-first` | 25 | 30 | 0 | 0 | 13 |
| `r-16-vs-match2` | 0 | 0 | 0 | 0 | 0 |
| `r-17-result2` | 1 | 1 | 1 | 0 | 1 |
| `r-18-capsule2-show` | 2 | 2 | 0 | 2 | 2 |
| `r-18-capsule2-summary` | 2 | 2 | 0 | 0 | 12 |
| `r-19-first-upgrade` | 3 | 3 | 1 | 0 | 0 |
| `r-20-first-upgrade-done` | 3 | 3 | 1 | 0 | 0 |
| `r-21-home-ladder` | 22 | 22 | 1 | 0 | 7 |
| `r-21b-home-ladder-settled` | 22 | 22 | 1 | 0 | 7 |
| `r-22-capsules-tab-real` | 11 | 11 | 1 | 0 | 1 |
| `r-23-capsule3-show` | 2 | 2 | 0 | 2 | 2 |
| `r-23-capsule3-summary` | 2 | 2 | 0 | 0 | 4 |
| `q-t01-vs-or-countdown` | 11 | 11 | 0 | 0 | 3 |
| `q-t02-tutorial-start` | 11 | 11 | 0 | 0 | 3 |
| `q-t03-tutorial-later` | 11 | 11 | 0 | 0 | 3 |
| `q-t04-after-first-card` | 11 | 11 | 0 | 0 | 3 |
| `q-t05-tutorial-more` | 11 | 11 | 0 | 0 | 3 |
| `q-t06-pause-tutorial` | 13 | 13 | 1 | 0 | 3 |
| `q-m01-home` | 20 | 20 | 1 | 0 | 6 |
| `q-m02-mode-switcher` | 5 | 7 | 0 | 0 | 2 |
| `q-m03-profile` | 5 | 5 | 0 | 0 | 0 |
| `q-m05-settings` | 12 | 34 | 0 | 0 | 0 |
| `q-m05b-settings-scrolled` | 12 | 34 | 0 | 0 | 0 |
| `q-m05c-settings-bottom` | 12 | 34 | 0 | 0 | 0 |
| `q-m06-reset-confirm` | 3 | 3 | 0 | 0 | 0 |
| `q-m06b-parents` | 1 | 1 | 0 | 0 | 0 |
| `q-m07-warpath` | 11 | 11 | 1 | 0 | 2 |
| `q-m08-warpath-level-sheet` | 8 | 8 | 1 | 0 | 1 |
| `q-m09-progress` | 15 | 15 | 0 | 0 | 0 |
| `q-m10-quest-reroll` | 12 | 12 | 0 | 0 | 0 |
| `q-m11-army` | 32 | 38 | 0 | 0 | 8 |
| `q-m12-army-slot-tap` | 33 | 44 | 0 | 0 | 8 |
| `q-m13-army-card-tap` | 33 | 40 | 1 | 0 | 12 |
| `q-m14-card-detail` | 3 | 4 | 0 | 0 | 0 |
| `q-m17-customize` | 36 | 38 | 0 | 0 | 0 |
| `q-m18-capsules` | 8 | 8 | 0 | 0 | 0 |
| `q-m19-odds-sheet` | 1 | 1 | 0 | 0 | 0 |
| `q-m20-ranked-search` | 8 | 8 | 0 | 0 | 5 |
| `q-m21-ranked-found` | 8 | 8 | 1 | 0 | 5 |
| `q-m22-vs-ranked` | 0 | 0 | 0 | 0 | 1 |
| `q-m23-hud-ranked` | 18 | 18 | 0 | 0 | 6 |
| `q-m24-emote-wheel` | 33 | 34 | 0 | 16 | 10 |
| `q-m25-hud-ranked-mid` | 18 | 18 | 0 | 0 | 6 |
| `q-m26-live-menu` | 20 | 21 | 0 | 0 | 6 |
| `q-m27-council` | 16 | 16 | 0 | 5 | 0 |
| `q-m30-result-ranked` | 5 | 5 | 1 | 0 | 1 |
| `q-m31-capsule-show` | 2 | 2 | 0 | 2 | 3 |
| `q-m32-capsule-summary-many` | 3 | 3 | 0 | 0 | 12 |
| `q-m33-capsule-upgrade-tap` | 7 | 9 | 1 | 0 | 0 |
