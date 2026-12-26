# Feedback for cloud builder founder35 (item 35, the founder reward)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## GO phase 2 (orchestrator)
The design pass (83476699) is clear and honest. The owner has the six decisions (section 9) with your recommendations; to save time, build phase 2 now on the recommendations as working assumptions, everything behind the switch and easy to change: a 30-day window after a launch date that stays a constant to set later (`closesAt` unset in this build), today's players count, 2,500 Amber in three hands (500, 1,000, 1,000) measured against the curve in your economy rows, earned by 1, 3 and 7 counting wins with no deadline, one Rare skin the player picks from the Wardrobe, hidden from non-Founders apart from one line in Settings › About. If the owner answers differently, the orchestrator tells you here.
Save version: item 15's builder also planned an unregistered "v19". Planned numbers are provisional; the orchestrator assigns the real one at registration. Write your migration so its number is one constant (and its fixtures name it once), with a test that fails if it is registered while the switch is off.
Art: the banner and frame must look like they belong to the game's frame family (the Codex frames and RANKS-ART's nine service frames), not a sticker; review your contact sheet next to them at game scale before you push.

## founder35b phase 2 round 1 (REVIEW-3): FIX
1. The close date uses the wrong time zone, and the copy says "before" a day the window includes. `closesAt` is the end of the last day in UTC+14: see the comment in `src/content/founder.ts`, `FOUNDER_PREVIEW_CLOSES_AT` (2027-03-01 23:59:59 in UTC+14, which is 09:59:59 UTC), and `founderCloseDate`, which formats in `Pacific/Kiritimati`. The intent (design 4.2) is "so every time zone gets the whole day". But UTC+14 is the first zone to finish a day, not the last. That instant is 10:59 on 1 March in Denmark and 04:59 on 1 March in New York, so nearly every player loses most or all of the named day. Meanwhile `founder.welcome.body`, `founder.info.body` and `founder.about` say "started before March 1, 2027", which excludes the day the rule includes.
   Fix:
   - Define `closesAt` as the end of the named day in the last zone: 23:59:59 in UTC−12 (`Etc/GMT+12`). For the preview that is 2027-03-02T11:59:59Z.
   - Format the date in that same zone.
   - Make the three strings say "on or before {date}".
   - Update the constant, its comments, the design's 4.2 sentence and the model test.
   - Add meta tests: a save created at 23:59 on the named day in UTC−12 is a Founder, and one created at 12:00 UTC the next day is not.
2. On a notched phone (844x390 with the 47 px insets) the Result's founder step is taller than the Rewards panel has room for. On all three hands its bottom row stays cut off by the panel's edge, even 3 s after the step lands. The look chips and **Wear it** (hands 1 and 2), and **Pick your Rare skin** (hand 3), show only their top half, so the step's one action stays half hidden until the player scrolls the panel. "Cornerstone Frame" also breaks onto two lines, and "+1,000" crowds the wall's right edge. At 1280x720 it fits.
   Fix: scroll the founder step fully into view when it lands, and make it fit the panel on short landscape screens. For example: a smaller wall, the Amber on the title line (as ranks' Promoted step now has its Dust), and the looks row with its button beside the wall. Check all three hands at 844x390 with the insets and at 844x340.

Nits:
- Registering the save step also needs `SAVE_VERSION` in `src/meta/rules.ts` raised, because meta cannot import the save package (`meta/test/saveSchema.test.ts` checks the two agree). Add that step to the list in `src/save/migrations/founder.ts`. Without it, a new save is written as v18, the store rejects it, and the profile starts over on every reload; I hit this in my local switch-on.
- `meta/test/founder.test.ts` "over 3,000 seeds in every arena" took 5.3 s alone on a loaded machine, past vitest's 5 s default, and timed out in my full run. Give it its own timeout or fewer seeds.
- "the switch off changes nothing" checks only that no founder data appears, not the byte equality its name promises. (I checked byte equality against the base myself, see below.) Pin it, for example with a hash of the season's save and rewards frozen from the base.
- Copy consistency: after Wear it the founder step says "Worn", while ranks' Promoted step says "Wearing it" for the same action. Use one.
- After the skin pick the hand-3 step shows only a toast ("Pumpkin Head equipped"). The step could show the chosen skin where the button was.
- Your questions: the welcome waiting for Customize to unlock is design 5.2's rule and right (onboarding stays untouched). The name is the orchestrator's and the owner's call.

Checked and good:
- **Switch off, nothing changes.** Three seasons of 40 matches with timer ticks, a new save, and the v1-v18 fixtures migrated and validated are byte-identical to the base b4be0cc0. There is no sim, AI, core or render change.
- **Save step.** It is unregistered, `FOUNDER_SAVE_VERSION` is the live chain plus one, the switch test ties registration to the phase, and the v1-v18 fixtures are untouched.
- **Checks.** The save, meta, content, app, screens, integrity, golden and determinism tests pass (apart from the timeout above). tsc and eslint are clean.
- **Real game, switch on in my tree only:** phase open, a preview close date and the step registered; 844x390 with the notch, 844x340 and 1280x720. No page errors.
  - **Welcome.** Slowed to 0.1x it rises, the hand comes in, presses with an ochre puff and lifts, then the text and Play appear. Play closes it for good.
  - **Profile.** The wall empty and full, "Founder since December 2026", and the info panel.
  - **Three Ranked wins fill hands 1-3** (500, 1,000 and 1,000 Amber; banner and title, frame, pick), and Wear it works.
  - **Pick sheet.** It offers 15 Rare skins with their troop names, and Take equips the pick.
  - **Customize, Settings and Reset.** Customize's Special rows and the title first. The About line and the reset dialog's kept line. After Reset progress the restored Founder has all three hands, the looks and the skin, no Amber a second time and no second welcome.
- **Art and AI-tells.** The frame, banner and title sit in the frame family at game scale beside the Codex frames and arena banners. The hand stencil belongs to Ageborn's Stone Age, with no crown or laurel.
- **Merge.** The trial merge with main e7ef80bb has one conflict, the imports in `src/app/boot.ts` (keep both).

Orchestrator: the name "Founders' Wall" stays. Fix the two items and the nits (registering the step must also raise SAVE_VERSION in src/meta/rules.ts: write that into the step's registration notes), merge origin/main-ipy06f (the boot.ts imports conflict: keep both), mark READY FOR REVIEW and push to founder35b.


## founder35b phase 2 round 2: FIX (REVIEW, orchestrator's local review round 6, 2026-12-26)

Merge current main-ipy06f into founder35b, fix the item below, mark READY FOR REVIEW: <sha> at the top of your report.

## founder35b round 2: FIX

Reviewed commit: origin/founder35b 4fcc8587 (code 3054dd4b), merged with --no-ff onto the merge tree 50048107 (local merge 8d9729fd). Cloud builder FOUNDER-35, phase 2 round 2, which answers the REVIEW-3 round 1 FIX block in `docs/feedback/founder35.md`.

Both round 1 FIX items are fixed, and so are all five nits. The save stays at v18, old saves load byte for byte as before, and with the switch off the game does exactly what the base does. One small thing blocks the merge. The new byte-equality test pins fingerprints frozen on main e698c8bf. Main has moved since then, so on the merge tree the test fails even though the founder code changes nothing. It only needs re-pinning (S3, the new values are below).

### Checks run

- **Merge**: no conflicts. `package-lock.json` is identical to wt-orch-check's, so node_modules is symlinked.
- **Typecheck**: `tsc --noEmit -p tsconfig.json` 0 errors, `-p tsconfig.node.json` 0 errors (rerun after my base checkouts, 2 min 23 s).
- **Lint**: eslint on all 43 TS/TSX files the merge touches: clean.
- **Vitest**:
  - Founder, save and meta files: content, meta and save founder tests, app keepsake, screens founder, integrity founderSwitch, meta saveSchema, newSave and rewards, save migrations, schema, store, exportImport and freshMigration. 14 files, 235 tests: 234 pass. The 1 failure is the fingerprint test (FIX 1).
  - Screens that cover the touched paths: screens, a15, ranks, general, customize, customizeStage, realMeta. Integrity: strings, hardcoded-strings, copyLint, copyReview, layers, determinism. Plus meta timers and all of `src/content/test`. 44 files, 1,312 passed, 1 skipped.
  - Avatar, cosmeticArt, uiArt, app boot, cosmetics and flow, with the meta founder test again: 7 files, 67 tests: 66 pass. The 1 failure is the same fingerprint test.
- **Switch off, byte for byte**, checked against the base 50048107 with no founder code. I ran the test's exact season (40 matches with ticks), its rewards and a new save in the base and on the merge, and dumped the results: 37,819 bytes of JSON, identical. I also migrated and validated the v1-v18 fixtures in both trees: 419,413 bytes, identical. Every fixture migrates and validates. `SAVE_VERSION` stays 18 in `meta/rules.ts`. The founder step stays unregistered, with `FOUNDER_SAVE_VERSION = 19` = chain + 1.
- **Real game, switch off, 844x390**: boots to Home with no page errors. No `ageborn.founder` key is written.
- **Playwright**:
  - Setup: my own dev server on port 5304, deviceScaleFactor 1. The notch was set with Chromium's `Emulation.setSafeAreaInsetsOverride` (47 px a side, 21 px at the foot), as in `hud.spec.ts`. I first captured with the dev toolbar showing. That toolbar takes 58 px, so I measured again with it hidden, which gives the real screen geometry.
  - Result hands 1-3: at 844x390 with the notch, 844x340 with the notch, 844x390 without, and 1280x720. Captures at 3 s and 7 s, plus a 200 ms timeline.
  - Also captured: Wear it on hand 2, the pick sheet and hand 3 after the pick, the welcome, Settings › About, and Profile with 2 and 3 hands, each at the three sizes. No page errors.
  - Captures are in `/tmp/claude-0/s/448263306536/scratchpad/rev6/founder35b/` (`bare-*.png` are the real geometry).

### Round 1 FIX items

1. **Close date, UTC-12 and "on or before": fixed.**
   - `FOUNDER_PREVIEW_CLOSES_AT = 1_803_988_799_000` is 2027-03-02T11:59:59Z, the end of 1 March in UTC-12.
   - `founderCloseDate` formats in `Etc/GMT+12` and still reads "March 1, 2027".
   - `founder.welcome.body`, `founder.info.body` and `founder.about` say "on or before {date}". So do the design's 4.2 sentence and its copy table, and the comments in `content/founder.ts`.
   - The new meta test checks three times: 11:59 UTC on 2 March is in, the old UTC+14 end is in, and 12:00 UTC is out. The new model test checks the formatted day on both sides of 12:00 UTC. `founderEligible` is still `createdAt <= closesAt`, so the named day is inside. Settings › About renders "Players who started on or before March 1, 2027 are Founders."
2. **Result step on a notched phone: fixed.** Measured with the toolbar hidden, 6.5 s after the result opens:
   - **844x390 with the notch**: the founder row ends at 272 px and the panel's edge is at 293 on hands 1 and 2, so 21 px spare. On hand 3 it ends at 231.
   - **844x340 with the notch**: 250 against 251 on hands 1 and 2, and 231 on hand 3.
   - **1280x720**: plenty of room.
   - **Timing**: the row is fully in the panel 1.7 s after it lands, once the gift has popped in. Only `.result__rewards` scrolls. No outer container and not the window.
   - **The rest of the fix**: the Amber is on the title line. "Cornerstone Frame" stays on one line. "+1,000" no longer crowds the wall. **Wear it** and **Pick your Rare skin** are fully visible on all three hands.
   - **After the actions**: once the pick is made, hand 3's row ends at 243 of 251 at 844x340. Once Wear it is pressed, the "Wearing it" row still fits.
   - The builder's numbers (21 px and 1 px) match mine exactly.

### Round 1 nits

- **SAVE_VERSION**: done. Step 4 of the registration notes says to raise `SAVE_VERSION` in `meta/rules.ts`, and why.
- **Slow test**: done. 1,200 seeds with its own 30 s timeout.
- **Byte equality**: done, but frozen on an old base (see FIX 1).
- **Copy**: done. The step says "Wearing it", like the Promoted step.
- **Hand 3 after the pick**: done. It shows the chosen skin's card art and name with "Wearing it" where the button was, and there is a UI test for it.

### What else passes

- **No real money**: nothing looks like a purchase. The actions are Wear it, Pick your Rare skin, Take <skin> and Pick later, all with earned Amber or Dust. No prices, no store words.
- **Name**: "Founders' Wall" is kept, as the owner decided.
- **Art and copy**: the art passed round 1 and only got smaller. The 100 px wall still reads its stencils at game scale. The new strings ("on or before", "Wearing it") have no AI tells.
- **Determinism and layering**: the only meta change is in a test file. The date formatting stays in the screens model (UI layer).

### FIX items

1. **S3. The byte-equality test fails on the merge tree** (`src/meta/test/founder.test.ts:127-129`, "a season with the switch off is byte-identical to the base with no founder code").
   - **What is wrong**: the fingerprints were frozen on main e698c8bf. Changes merged into main since then move all three values, so the test is red on 50048107 + founder35b. It got `431fb5cb:26308` where it expected `b2b0d16c:26136`.
   - **It is the base that moved, not the founder code**: the same season run in the base 50048107 and in the merge gives byte-identical output.
   - **Smallest fix**: re-pin to the values the base 50048107 gives, which I computed with the test's own code:
     - `fnv(JSON.stringify(s))` → `'431fb5cb:26308'`
     - `fnv(JSON.stringify(rewards))` → `'26791ee7:4306'`
     - `fnv(JSON.stringify(M.newSave(C, clock(T0), 3)))` → `'0039b292:7183'`
   - Also update the comment to say they come from 50048107. If main moves again before the merge, recompute them on the new base, as the test's comment already says. The orchestrator can do this at merge time.

### Nits

- **Design doc**: `docs/design-history/item35-founder-reward.md` still quotes the old wording in 4.1 (line 123) and 4.4 (lines 164 and 170): "started before 1 March 2027". The copy table's `founder.welcome.wall` row still has the replaced "Win three times and fill the Founders' Wall" text. Align them with the strings so nobody "fixes" the copy back.
- **Welcome date break**: at 844x340 the welcome's left column breaks the date as "March 1, / 2027" (`bare-founder-welcome-844x340-notch.png`). A non-breaking space in the formatted date, or a nowrap span around it, keeps it together.
- **Decisions log**: this round's choices (the step's wall size, the scroll on landing, "Wearing it") are written only in the report. CLAUDE.md asks for design decisions to be appended to `docs/decisions.md` per WP.

## founder35b phase 2 round 2: PASS, merged (orchestrator, 2026-12-26)

a57dbc1e (code 2c383e56) is merged on main-ipy06f (with depth-b round 4 and the R4 release fixes). The re-pinned switch-off fingerprints hold on the merged tree, and the close date stays on one line. SaveDoc now carries both optional fields (foldNotice from the R4 fixes, founder from item 35); the merge kept both. Phase 2 is done; the founder contact stays off and save v19 stays unregistered until the switch-on job. Write DONE at the top of your report and stop.
