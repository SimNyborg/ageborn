# REVIEW, job 9b: signatures drop 1, the player's side (a second reviewer, in parallel with job 9)

You are the Ageborn team's strict reviewer and playtester, working in your own cloud session on your own machine.
Another reviewer works through `docs/art-round/review-9.md` in parallel, in another session. It judges every
mechanic's readability, the tells, the art, the UI and teaching, the copy, uniqueness, formations, the bots, frame time
and the AI-tells pass. **Your job is the part a player meets around the battles**, from the drop-1 lead's checklist.
Read `review-9.md` too, so you know the context. Where it already judges a point, judge yours from the player's side,
not twice.

**Drop 1.** One clear signature per troop with a visible tell and named counters, and formations that form by
themselves, for Stone, Bronze and Medieval. It adds a new Bronze Epic, the Legion, with the tortoise formation.
- **The design:** `docs/DESIGN.md` A18.17.
- **The plan:** `docs/signatures/PLAN.md`; R's steps are in section 9.
- **The reports:** `docs/signatures/reports/`.
- **How to run it:** in a dev build, `?dev=1&sig=1` plays drop 1. Run `npm install`, then `npm run dev`, then open
  `http://localhost:5173/?dev=1&sig=1`. The dev server's base is `/`; `/ageborn/` is only the preview and build base.
  The dev page list is at `?dev=1`.

Read first: `CLAUDE.md` (hard rules, the "No AI tells" rule), `docs/research/ai-tells.md` Part 8,
`docs/copy-guide.md`, `docs/ui-principles-short.md`.

## Setup

- Work on the branch you were given, and commit and push your report as you go, at least every 45 minutes. Your
  container can be reclaimed without warning. Never push to `main`, `main-ipy06f` or any `claude/*` branch.
- **Write your report to `docs/art-round/reports/review-drop1b.md`** (a new file). Put no images in git, and describe
  each finding so precisely that someone can act on it without your screenshots.
- Do not change game code. Probe scripts may go in `tools/review-drop1b/`.
- Chromium and Playwright are pre-installed: `require('playwright')` works from any directory. Use phone 844 x 390 and
  desktop 1280 x 720.

## What to judge

Give findings by severity: S1 blocks the switch-on, S2 must be fixed before or soon after it, nits are optional.

1. **Audio.** Each family's sound must land on its beat at a sane level:
   - charge_rise, shield_glance, armour_clink, shield_shatter, aim_draw, raid_dash, plunder_coins, shield_lock,
     pike_set;
   - the three War Cry calls (horn, tune, fanfare);
   - the Legion's lock, glance and break.

   War Cries repeat every 10-15 s and must not tire in a long battle. List any sound id that is still silent.
2. **Graphics Lite and Reduce motion.** Every tell must still read with either setting on.
3. **Colour vision.** Check the formation bands and glyphs, the state icons and the keyword chips under deuteranopia,
   protanopia and tritanopia (a simulation filter on your screenshots is enough).
4. **The named counters, read as a player.** Would a player believe and use the "Weak:" lines? The renamed ones in
   particular: the Siege Belfry is countered by the Kennel Master, the Wooden Horse by the Bronze Colossus, and the
   Mammoth Matriarch keeps a class answer. Does the keyword name "Shove" still read right, now that drop 1's shove only
   staggers?
5. **The strings against the tuned numbers.** Every `sig.desc`, `strong`, `weak`, `kw.*`, `formation.*` and
   `card.legion.*` string, and the captions, against what the sim does. Examples:
   - "about 1.4 s" (Belly Bowman) and "about 1.7 s" (Crossbowman);
   - "every third bonk/blow staggers";
   - the Elk's and the Aulos Piper's War Cry numbers;
   - the Kennel Master's "every 9 s, two at a time";
   - Plunder 3.
6. **A new player.**
   - Play onboarding matches 1-2 on a fresh `?sig=1` profile: Stone, Grogg's scripted match, where the Bonker now
     staggers and hits for 17. Then play match 3.
   - Does each signature's first caption teach it: one at a time, 5 s, never over a tutorial prompt, once per profile?
   - Do raids in early games feel unfair (A18.17.12)?
7. **The War Path on `?sig=1`.** Play the first two levels of Stone, Bronze and Medieval, and check every map text that
   names a changed card or mechanic (e.g. "Ledger's hounds run at the Bear Snares").
8. **The Stone and Bronze camps.** Their levies now hit for 5 and 6 instead of 7 and 8. Is a camp still worth its
   price, and does a levy read as plain militia, with no stagger?
9. **The Legion.** Should it ship at the switch-on, or stay held back (`released: false`) until its art and sounds are
   right? Give the reasons.
10. **The owner's video.** `docs/signatures/video-1.md` scripts ten real-battle shots, one per mechanic, each with a
    seed, the cards, the time and the tell that must show. Play each setup at 844 x 390 and say for each shot whether
    its tell reads at phone size and what would make it read better. Do not record the video itself.
11. **The live save.** The preview must never write the live save. Drop-1 storage lives under `ageborn.sig1/`; check
    this with a live profile in the same browser.

## The verdict

Can drop 1 switch on, from the player's side? List the S1s and S2s, each with a concrete fix. Commit and push the final
report with a commit message starting "REVIEW job 9b: final", then stop.
