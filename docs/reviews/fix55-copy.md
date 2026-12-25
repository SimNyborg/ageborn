# Review of FIX55-COPY (P4 COPY, item 55 audit 2, section 5.4)

Reviewer: REV55-COPY. Each section reviews one READY FOR REVIEW commit; the newest is last.

## fix55-copy round 1: FIX

### How I checked

- Commit `999fd3911e1b04de4b8b5017c7abb86581719bea` (branch head `74532f97` adds only the report). Base
  `origin/main-ipy06f` at `b02b03f6`.
- Trial merge of the commit onto the base in a scratch worktree: clean (auto-merged `content.en.json` and
  `tutorial.en.json`, no conflict).
- On the merge: `npm run typecheck` and `npm run lint` clean. Whole vitest suite: 530 files passed, 1 skipped;
  10,786 tests passed, 3 skipped.
- Simulation: no file under `src/sim` changed, `SIM_VERSION` is still `10.0.0` and the goldens are unchanged.
  36 seeded bot-vs-bot matches (`tools/sim-cli.ts match`; seeds 11, 22 and 33; Echo v Grogg, Kettle v Moss,
  Ledger v Rook, Tempest v Warden; live content and drops 1 and 2) give the same final hash on the merge as on
  the base, 36 of 36.
- Playwright on the dev gallery (`?dev=1#screens/...`) at 844x390 and 1280x720: VS general, VS warm-up (new
  save, "Chief Flintfoot"), Customize quotes (scrolled through all 40), Customize emotes (all 24, art checked
  against the new names), Conquest and the War Path map. The builder's own captures cover the Conquest
  epithet and the longest level name.
- Every new or changed string read against `docs/copy-guide.md` and the AI-tells pass (`ai-tells.md` Part 8).
  Facts checked against the code: the War Path level names against `src/content/raw/warPath.ts` (every named
  General is that level's opponent, "Tank Sale" is the Heavy Metal ramp and "Ahead of Schedule" the Fast
  Forward ramp), the healers' HP per second, the skin names against their troops (`src/content/skins.ts`),
  the quest metric (`powerMultiHit` counts any power's hits, so "Hit 5 enemies with one Age Power" is true
  without the bracket list), and the quick-chat twins (`EmoteWheel.tsx:37`: both equipped starter quotes
  still say "Good luck" and "Well played", so the twin rule stays true).

### What holds

- ui-14 and design-4: the eleven epithets are in each General's voice and still say what is coming. On the VS
  screen "Charges before the tea cools" sits on one line under the tier chips at both sizes
  (`docs/reviews/fix55-copy/r1-vs-general-1280.jpg`). The five rewritten lines are good, and none was voiced.
- ui-9: each healer has its own number and a detail that belongs to it ("Prays loudly and bandages quietly").
  The near-copy check and the emptied allowlist are sound, and the Tendril Nurse reason holds.
- ui-15, ui-4, ui-10: wording as the brief asks. The rope line reads cleanly and stays true to the rule
  (`r1-vs-warmup-844.jpg`). The `SHOWN_FOR_RANKED` lint is a sensible guard.
- ui-8: "Chief Flintfoot" and "Elder Mudtoes" read as Ageborn names and fit the VS plate. The draws are still
  two, so new saves stay deterministic. The schema and the exclusion test are good.
- design-5 and most of ui-5: names by method, mostly good jokes that fit ("Tank Sale", "Plughole", "Bug Nanny"
  and "Nipper", "Pause Button", "Last Orders" beside "Closing Time"). The tray test still passes after the
  Golem short name went.
- Emotes: the five new names match their art ("Glove Clap" is cream gloves with red cuffs, "Nightcap Nap",
  "Party Blower", "Shades On") (`r1-emotes-1280.jpg`).
- The routed items (design-7's capsule strings, the quest's info text, ui-12, art-10 and audio-9) each have a
  sound reason: tests block unused keys, and the voiced line must wait for item 58.

### FIX

1. **S2: fourteen quote names are a template, not a situation.** The brief says "name every quote by its
   situation, not by its own text". The first 26 names do that ("Opening line", "After a close one", "Before an
   evolve"). The age quotes fall back to "<Age> <kind of remark>": Stone hello, Stone grumble, Stone boast, Stone
   fashion, Stone warning, Bronze compliment, Medieval boast, Medieval praise, Gunpowder advice, Industrial
   push, Modern sign-off, Future brag, Robot good game, Cosmic send-off (`src/i18n/cosmetics.en.json`, the
   `quote.*` entries from `mammoth_mood` to `to_the_stars`). At game scale they fill a whole screen of the
   collection as one repeated pattern (`docs/reviews/fix55-copy/r1-quotes-age-template-1280.jpg`). "Boast"
   appears twice, and "Robot good game" is not English. This is the generated-sameness tell (X-1, COPY-5).
   The age is already shown by the line itself. **Fix:** give each one the moment it is for, in the style of
   the first 26 and without repeating a name. Examples, to adapt freely: `wheel` "When they get ahead",
   `back_in_my_age` "When they rush you", `clubs_style` "Showing off your army", `moat` "When they build a
   wall", `powder_dry` "Before they attack", `full_steam` "Starting a push", `over_and_out` "Signing off",
   `upgrade_complete` "After a new age", `beep_boop` "A robot's good game", `to_the_stars` "Leaving the
   battle". Keep the ids. Check the 40 names as a set afterwards: no two alike, and no age word leading more
   than one.
2. **S2: the web check covers 8 of about 60 new names.** The brief says "Do a web search for each name", and
   the copy guide says the report lists what was checked. The report names five clean searches plus Heat Ray,
   Pea Shooter and Air Mail. The powers, forts, troops, turrets, skins, base skins, flags, backdrops, avatar
   backgrounds and level names are not listed. The one claim I spot-checked is also not quite right: "Closing
   Time" is a WarioWare: Smooth Moves microgame (https://www.mariowiki.com/Closing_Time). That is a common phrase
   and harmless here, but it shows that one query per name is needed. **Fix:** search every new name in the V7
   table (one query each; a common phrase may pass) and add a table to the report: name, what came up, and
   kept or renamed. The owner's veto list should rest on that.

### Nits (not blocking)

- `ui.info.rookie` (`src/i18n/ui.en.json:761`, Home info panel, shown to every player) still says "ladder
  opponents adapt", lower case, which is the ui-4 drift in one more string. Something like "After that, your
  opponents adapt to your recent results." would fix it. The text predates this work, so it is your call.
- `docs/reports/fix55-copy/vs-epithet-844.jpg` still shows "Warlord-0457"; it was taken before commit
  `2a779ddf`. Retake it so the report shows the new name.
- `cosmetic.quote.oops_mine.text` "Oops. That one was mine." uses a word the copy guide bans. Chat is one of the
  allowed peaks, the text is older than this work, and the emote "Oops!" is the same joke, so this is only
  worth a look.
- The power descriptions keep their old images under the new names ("Vacuum": "A small black hole...",
  "Sunburn": "A solar flare...", "Welcome Mat": "...a void blast"). These read as the joke name over a plain rule,
  which works. Just confirm that it is meant.

## fix55-copy round 2: PASS (merge-ready cbfd387a59eab35c83ff6b42714605a71f848389)

### How I checked

- Commit `cbfd387a59eab35c83ff6b42714605a71f848389` (branch head `1ac63e69` adds only the report). Base
  `origin/main-ipy06f` at `b02b03f6`, which the commit already contains, so the trial merge is a no-op with no
  conflict.
- Since round 1: `01a47d5e` (FIX 1), `206fdfce` (the rookie nit and its lint row), `82a32853` (three renames from
  the web check), `e3836ebf` (report captures) and the merge of the base. Read every changed string.
- `npm run typecheck` and `npm run lint` clean. Whole vitest suite: 530 files passed, 1 skipped; 10,786 tests
  passed, 3 skipped.
- Simulation: still no file under `src/sim` changed, `SIM_VERSION` `10.0.0`, the goldens unchanged. The same 36
  seeded matches (seeds 11, 22 and 33; four General pairs; live and drops 1 and 2) give the same final hash as
  the base, 36 of 36.
- Playwright on the dev gallery at 844x390: all 40 quotes scrolled through, and the flags tab with the renamed
  flag. The builder's retaken VS and quote captures cover 1280x720.

### What holds

- FIX 1 is done. The fourteen age quotes are now named by the moment they are for ("A friendly wave", "When they
  rush you", "When they build a wall", "Before they attack", "Signing off", "Heading home"). As a set of 40, no
  two names are alike, no name starts with an age word, and each sits on one line under its bubble at 844 px
  (`docs/reviews/fix55-copy/r2-quotes-moments-844.jpg`). Read beside its line, each name says when to use it.
- FIX 2 is done. The report has a table with one search for every new name. The three that were taken in games
  are renamed: Sunburn is now Sunny Spell (it was a Plants vs. Zombies Heroes card), Planet Ring is now Lap
  Marker (a Dreamcast game, and the new name fits the Ring Road arena it belongs to), and Green Dragon is now
  Spadetail (a WoW banner). Spadetail names the barb on the flag's tail
  (`r2-flags-spadetail-844.jpg`). The "kept" verdicts are reasoned: common phrases, and hits that are small
  games or a different kind of item.
- The rookie line now says "your Ranked and Ladder opponents", and the key is in the `SHOWN_FOR_RANKED` lint.
- The answers to the other nits are sound.
- Everything that held in round 1 still holds.

### Nits (not blocking)

- The report's "one thing I noticed" says "Chief Flintfoot" may meet "Mossa Flintfist". "Mossa Flintfist" is
  only in the screen fixtures (`src/ui/screens/fixtures/matches.ts`). No Commander list in `src/content/names.ts`
  has "Flintfist", so the real game cannot pair them. No change is needed.
- For the orchestrator: the DESIGN tables (A5.7 names, A6.1 player names, A7.3 epithets, the honesty line) still
  use the old names. The builder has routed them in the report.
