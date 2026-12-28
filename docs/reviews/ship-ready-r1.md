## SHIP-READY round 1 (9a0c1e33): FIX

Reviewer REV-SHIP-READY, 2026-12-28. Branch `origin/ship-ready` at 9a0c1e33 (READY commit ca0dde8a) against its
merge-base with `origin/main-ipy06f`, 39e9374e (the branch is merged up to date).

**Summary.** Almost everything holds. The scope is clean and no switch moved. The founder e2e is green in Chromium
and fails when the flow breaks. The privacy fix and its test work and the test bites. All seven status lines match the
code. The `.gitignore` exception works without un-ignoring anything else. The rank names are good: the hands
method gives the Stone Age band a way of counting that is its own, and "Adjutant" fixes the Lieutenant overlap well.
One small copy fix remains: three Stone Age lines either repeat what their new name already says or slip between
"he" and "you". Fixing that is three strings in `src/i18n/content.en.json`. Everything else below is a nit or a
suggestion and does not block.

### What was checked

- **Scope (1).** `git diff 39e9374e origin/ship-ready --stat`: 13 files. All are in the brief's list (`rank.*` keys
  in `content.en.json`, `tests/e2e/founder.spec.ts`, `BoardSettings.tsx` and its new test, the three named request
  status lines, `docs/reviews/r4-followups-open.md`, `.gitignore`), plus the builder's own report, one screenshot
  and two new requests. In `content.en.json` only `rank.pioneer`, `rank.leader_*`, `rank.lieutenant` and
  `rank.admiral_of_the_fleet` changed. Nothing changed under `src/content`, `src/meta`, `src/save` or `src/sim`, so
  `ranks.enabled`, the founder phase and the `released` flags are unchanged.
- **Ranks on screen (2).** With the switch on locally (the dev screens' `&ranks=1`, which builds `ranksPreview`) and
  six Promoted variants added locally and not committed (`pioneer`, `leader_five`, `leader_hundred`, `lieutenant`,
  `lieutenant_commander`, `lord_high_admiral`), I looked at the Ranked Result at 844x390 and 1280x720, and at
  Profile › All ranks at both sizes, scrolled through all 40 rows. No element overflows (`scrollWidth` >
  `clientWidth`): none on the Result's rank elements, none in the All ranks modal. "Leader of Twenty Hands" stays on
  one line on the phone. The longest line, Lord High Admiral's, wraps cleanly to two lines at 844x390. No page errors.
- **Founder e2e (3).** `vite preview` of the branch's build, then `E2E_BASE_URL=http://localhost:5212/ageborn/
  PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test -c tests/e2e/playwright.local.config.ts
  tests/e2e/founder.spec.ts --project=chromium --workers=1`: **14 passed** (37.6 s; the phone close-button case is the
  expected failure). Mutation: in a separate build I made the welcome's Play button a no-op and applied the request's
  `z-index: 2` to `.fd-card__close`. "Play closes it" then **failed at both sizes** (`toHaveCount(0)`, got 1), and the
  phone close-button case reported **"Expected to fail, but passed"**. So the spec bites on the flow, and the fix in
  `ship-ready-founder-welcome-close.md` is confirmed to work.
- **Leaderboard privacy (4).** `privacyParagraphs` drops only the sentence that holds the marker; with a contact the
  text is unchanged. `{contact}` occurs only in `ui.board.privacyText`, and `BoardSettings` is the only place it is
  shown. Mutations: with the filter disabled, 3 of 4 tests fail; with the contact branch returning nothing, the
  "shows the whole text" test fails. The unit test bites in both directions.
- **Status lines (5).** Each checked in code on main-ipy06f, and D12/D14/A3 also on `origin/main`.
  `quality-audio-evolve`: `feel.config.json:406` `evolve.start.own` `duckDb: -8`, `eventMapper.ts:1108` pushes it for
  `ascendMs`, `EVOLVE_CUE_FADE_MS = 150` (line 315). `d3-ui-caption-moment`: `battle.ts:75/217/267`,
  `BattleScreen.tsx:60` (`.hud-moment`). `r2f-ui-caption-view`: `battle.ts:80/218/270`, `BattleScreen.tsx:62-66`
  (`unitScreenRect`). R4 follow-ups: D8 `grounds.py:1029-1151`, D9 `starter.ts:409`, D12 `service.ts:360/589/849`,
  D13 `backdropView.ts:1633` plus `cloudStrips` unit and e2e tests, D14 `lazyPacks.ts` plus `signatureDrop3.ts`, A2
  `remaster_eras.py`, A3 `master_eras.py:66-72` (`seam_clicks`/`fix_seam`, imported from `remaster_eras.py`). All are
  correct.
- **.gitignore (6).** After `npm run build`, `git status --short --ignored` lists only `dist/` and `node_modules/` as
  ignored and nothing as untracked. Probe files: `reports/x.txt` and `tools/reports/y.txt` are still ignored
  (`.gitignore:12`), while `docs/reports/zz-test.md` shows up as untracked. Correct.
- **Gates (7).** `npm run typecheck` clean, `npm run lint` clean, `npx vitest run src/i18n src/ui tests/integrity`:
  125 files, 1,534 passed, 1 skipped. Also `src/content/test/ranks.test.ts` and `src/meta/test/ranks.test.ts`:
  24 passed. With the allow-list request (`ship-ready-ranks-allowlist.md`) applied locally, the clash test still
  passes (5/5), so the request is correct.

### Findings

**1. FIX: three Stone Age lines repeat their new name or mix "he" and "you"** (`src/i18n/content.en.json`, `rank.pioneer`,
`rank.leader_five`, `rank.leader_ten`).
*Why.* The new names now carry the finger-counting joke. Two lines still tell it again, so a reader gets the same
joke four times in five rows: name 2 plus its line, name 3 plus its line, then line 4. The copy guide's delete test
says a line that adds nothing to the thing it sits on goes. Its line "Counts the band on both hands. Exactly." was the
best line under "Leader of Ten", but under "Leader of Two Hands" it only says the name again. Rank 1's line starts
in the third person and ends on "yourself" ("Leads one warrior into battle: yourself."), which reads like a slip.
*Exact fix:*
- `rank.pioneer.line`: "Leads one warrior into battle: yourself." → **"Leads a war band of one. It always agrees."**
  (the same joke, in the third person the other lines use).
- `rank.leader_five.line`: "Five warriors, one for each finger." → **"Five warriors and one good idea."** (the design's
  own draft, which was dropped only because the name changed, and it does not repeat the name).
- `rank.leader_ten.line`: "Counts the band on both hands. Exactly." → **"Ten warriors around one fire. Somebody has to
  fetch the wood."** (a Stone Age detail of its own; 61 characters, shorter than Lord High Admiral's line, which
  fits on two lines at 844x390).
Then update the table in the report and rerun the strings, copyLint and copyReview tests.

**2. Suggestion (not blocking): "Star fleet" → "Space navy"** (`rank.army.cosmic`). The builder raised this as their
question 2, and I agree it is worth changing. "Star fleet" is one space away from a famous franchise's "Starfleet"
and uses the stock "Star-" stem the copy guide warns about. "Space navy" sits right after "Sky navy" and finishes
the joke the ladder is built on (sea, then sky, then space) in the same words. The five admiral names under it stay:
they are the Royal Navy's flag ladder in its real order, and the lines carry the space joke. This is the
orchestrator's call, because the army label is not a rank name.

**3. Nit: Strategos' line** (`rank.strategos.line`, unchanged). "The word 'strategy' is named after this job." A word
is not "named after" a job; it comes from one. Suggested: **"The word 'strategy' comes from this job."**

**4. Nit: report bookkeeping** (`docs/reports/cloud-ship-ready.md`). The last line says "READY FOR REVIEW 03eadd82",
but the READY commit is ca0dde8a (03eadd82 is the report commit before it). Point it at the commit that is actually
pushed.

**5. Note for the owner of the Result screen (pre-existing, not this branch).** At 1280x720, once the rewards list is
scrolled (a Promoted step with a frame row is tall enough to need it), the sticky Dust counter ("820") sits over
the Trophies row's "+30". It shows in my Lord High Admiral screenshot. It has nothing to do with this package. It is
listed so it is not lost.

The founder close-button bug (`ship-ready-founder-welcome-close.md`) and the allow-list request are correct as filed
(both checked above). They need their owners before the founder and rank switch-ons.

### The 40 rank names

Verdict: **ok** = keep as is. **ok (line)** = the name is fine and the line changes per finding 1.

| # | Age (army) | Id | Before | After | Verdict |
|---|---|---|---|---|---|
| 1 | Stone (war band) | `pioneer` | Pioneer | Leader of One | ok (line). Fine as the joke of a starting rank (0 wins, never a promotion). "Pioneer" was another army's rank |
| 2 | Stone | `leader_five` | Leader of Five | Leader of a Hand | ok (line). Counting by hands is the band's own method; the "hired hand" double reading is a bonus |
| 3 | Stone | `leader_ten` | Leader of Ten | Leader of Two Hands | ok (line) |
| 4 | Stone | `leader_fifty` | Leader of Fifty | Leader of Ten Hands | ok. Line "Ran out of fingers. Borrows everyone else's." is good |
| 5 | Stone | `leader_hundred` | Leader of a Hundred | Leader of Twenty Hands | ok. Long but fits on one line on phone and desktop; a top Stone rank to be proud of |
| 6 | Bronze (Hellas) | `ouragos` | Ouragos | Ouragos | ok |
| 7 | Bronze | `enomotarch` | Enomotarch | Enomotarch | ok |
| 8 | Bronze | `lochagos` | Lochagos | Lochagos | ok |
| 9 | Bronze | `taxiarch` | Taxiarch | Taxiarch | ok |
| 10 | Bronze | `strategos` | Strategos | Strategos | ok (line nit, finding 3) |
| 11 | Medieval | `man_at_arms` | Man-at-Arms | Man-at-Arms | ok |
| 12 | Medieval | `knight_bachelor` | Knight Bachelor | Knight Bachelor | ok |
| 13 | Medieval | `knight_banneret` | Knight Banneret | Knight Banneret | ok |
| 14 | Medieval | `castellan` | Castellan | Castellan | ok |
| 15 | Medieval | `constable` | Constable | Constable | ok |
| 16 | Gunpowder (musket) | `ensign` | Ensign | Ensign | ok |
| 17 | Gunpowder | `lieutenant` | Lieutenant | Adjutant | ok. Resolves the War Path "Lieutenant" clash. It is the musket regiment's drill officer, the line says so, and it reads as an earned step between Ensign and Captain |
| 18 | Gunpowder | `captain` | Captain | Captain | ok |
| 19 | Gunpowder | `colonel` | Colonel | Colonel | ok |
| 20 | Gunpowder | `captain_general` | Captain General | Captain General | ok. Its echo of Captain is the line's joke |
| 21 | Industrial (Great War) | `second_lieutenant` | Second Lieutenant | Second Lieutenant | ok |
| 22 | Industrial | `major` | Major | Major | ok |
| 23 | Industrial | `brigadier_general` | Brigadier General | Brigadier General | ok |
| 24 | Industrial | `lieutenant_general` | Lieutenant General | Lieutenant General | ok |
| 25 | Industrial | `field_marshal` | Field Marshal | Field Marshal | ok |
| 26 | Modern (air force) | `pilot_officer` | Pilot Officer | Pilot Officer | ok |
| 27 | Modern | `flight_lieutenant` | Flight Lieutenant | Flight Lieutenant | ok |
| 28 | Modern | `squadron_leader` | Squadron Leader | Squadron Leader | ok |
| 29 | Modern | `wing_commander` | Wing Commander | Wing Commander | ok |
| 30 | Modern | `air_chief_marshal` | Air Chief Marshal | Air Chief Marshal | ok |
| 31 | Future (sky navy) | `midshipman` | Midshipman | Midshipman | ok |
| 32 | Future | `lieutenant_commander` | Lieutenant Commander | Lieutenant Commander | ok |
| 33 | Future | `commander` | Commander | Commander | ok |
| 34 | Future | `post_captain` | Post-Captain | Post-Captain | ok |
| 35 | Future | `commodore` | Commodore | Commodore | ok |
| 36 | Cosmic (star fleet) | `rear_admiral` | Rear Admiral | Rear Admiral | ok (army label, finding 2) |
| 37 | Cosmic | `vice_admiral` | Vice Admiral | Vice Admiral | ok |
| 38 | Cosmic | `admiral` | Admiral | Admiral | ok |
| 39 | Cosmic | `admiral_of_the_fleet` | Admiral of the Fleet | Admiral of the Fleet | ok. The new line parses where the old one did not |
| 40 | Cosmic | `lord_high_admiral` | Lord High Admiral | Lord High Admiral | ok |

No duplicates or near-duplicates across ages. Four names still contain "Lieutenant" (21, 24, 27, 32), but each is
the real rank of its own army, and none equals another name in the game (the clash test passes without its
allow-list).

**AI tells pass (Part 8, rules 1, 2, 3, 9, 10):** the names follow a method (the age's real ladder, or the band's
counting by hands), not a stock pool. They were read in order on All ranks and checked at game scale. There is no
residue, no em dashes and no banned words. Every "no" is in finding 1 (COPY-6: a line that repeats its name). The
Starfleet closeness in finding 2 is COPY-5.
