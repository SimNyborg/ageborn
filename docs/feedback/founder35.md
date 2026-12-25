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
