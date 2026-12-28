# Cloud builder SHIP-READY: report

Branch `ship-ready`, from `origin/main-ipy06f` daea4ebe (merged up to date before each push). Brief:
`docs/briefs/ship-ready.md` on `main-ipy06f`. Small jobs that turn later switch-ons into data changes. Nothing here
changes live behaviour: no switch moved, no SIM_VERSION, golden, content hash or save version change.

## 1. Ranks: design 6.9's copy pass on the forty names and lines

**For the orchestrator to approve.** After round 1, six names (ranks 1-5 and 17) and six lines (ranks 1, 3, 4, 10, 17 and 39) differ from the design's drafts; the rest stay as drafted. Ids are untouched
(they are stable forever; the frozen-table test still passes), and so are `ranks.enabled`, frames and thresholds.

| # | Id | Name before | Name after | Line before | Line after |
|---|---|---|---|---|---|
| 1 | `pioneer` | Pioneer | **Leader of One** | First in, carrying the shovel. | **Leads a war band of one. It always agrees.** (round 1) |
| 2 | `leader_five` | Leader of Five | **Leader of a Hand** | Five warriors and one good idea. | (kept; round 1 restored it) |
| 3 | `leader_ten` | Leader of Ten | **Leader of Two Hands** | Counts the band on both hands. Exactly. | **Ten warriors around one fire. Somebody has to fetch the wood.** (round 1) |
| 10 | `strategos` | (kept) Strategos | | The word 'strategy' is named after this job. | **The word 'strategy' comes from this job.** (round 1 nit) |
| 4 | `leader_fifty` | Leader of Fifty | **Leader of Ten Hands** | Needs a friend to help with the counting. | **Ran out of fingers. Borrows everyone else's.** |
| 5 | `leader_hundred` | Leader of a Hundred | **Leader of Twenty Hands** | Stopped counting. Started shouting. | (kept) |
| 17 | `lieutenant` | Lieutenant | **Adjutant** | French for 'place-holder'. Hold the place well. | **Calls the drill. Knows who stepped off on the wrong foot.** |
| 39 | `admiral_of_the_fleet` | (kept) Admiral of the Fleet | | The highest rank at sea. Space has more sea. | **The highest rank at sea. Space turned out to be bigger.** |

Why these, and why only these (each name must belong to its age's army, not be a generic title):

- **The Stone Age war band** had the two weakest fits. "Pioneer" is a British Army rank of 1939 (the Royal Pioneer
  Corps), the one name in the band from another army entirely. "Leader of Five/Ten/Fifty/a Hundred" are our
  translations of Qin, Roman and Greek ranks, which is the Hellas army's job, and "Leader of N" on its own reads like
  any fantasy title. A war band without writing counts on its fingers: early number words are hands (five) and, in
  twenties, a whole person. So the band now counts in hands, from **Leader of One** (you lead yourself, a joke in the
  same method) up to **Leader of Twenty Hands** (a hundred). It keeps design 6.2's method (counts of heads in plain
  English). Round 1 moved the lines off the finger joke, since the names now tell it. The
  ids still match the numbers (`leader_ten` is two hands of ten). The Danish pass translates them as words, as 6.9
  already planned for "Leader of Ten".
- **The Lieutenant overlap.** "Lieutenant" equalled War Path's mini-boss role label, and the word was in five rank
  names (Lieutenant, Second Lieutenant, Lieutenant General, Flight Lieutenant, Lieutenant Commander), so All ranks read
  as one long list of lieutenants. Rank 17 is now **Adjutant**: the regiment's drill officer of the musket armies, the
  officer (usually a lieutenant or captain) who ran the drilled lines the Gunpowder Age is about ("Drums, drilled lines
  of muskets"). It is an appointment more than a rank; I chose it over the alternatives because each was worse:
  "Cornet" is the cavalry's ensign, so two flag-carriers in a row; "Captain-Lieutenant" adds two repeated words;
  "Sergeant Major" was a 17th-century field officer above a captain, so the ladder would run backwards. The four
  other "Lieutenant" names stay: each is the real rank of its own army (the Great War's platoon officer, the corps
  commander, the RAF, the navy), and none equals another name in the game.
- **Line 39**: "Space has more sea" did not parse; the new line keeps the joke and says it.
- **Kept, with reasons.** Hellas (Ouragos to Strategos) and Medieval (Man-at-Arms to Constable) are specific and
  real, with lines that each hold one fact. Gunpowder's Ensign and Captain General, the Great War's Second Lieutenant
  and Brigadier General, and the RAF set are tied to their period. The sky navy's age-of-sail ranks (Midshipman,
  Post-Captain, Commodore) are the joke of a navy that flies, and the lines carry it. I re-checked every line's fact
  (the archer's wage, the banneret's cut pennon, the colonel's "little column", the red cap band, the RAF's two
  stripes, the broad pennant, "vice" as "in place of", "amir", the Lord High Admiral held by the Crown since 2021):
  all hold.

Checks: `tests/integrity/strings.test.ts`, `copyLint.test.ts`, `copyReview.test.ts`, `src/content/test/ranks.test.ts`
and `src/meta/test/ranks.test.ts` pass (50 tests). A web search for the new names was not needed for clashes with
other games: they are plain military words, not brand names, and the in-game clash test passes.

**Seen at game scale** with the switch on locally (the dev screens' `&ranks=1`, which builds `ranksPreview`; nothing
committed): the Promoted step for Leader of Twenty Hands, Leader of a Hand and Adjutant, a Ranked VS and Profile with
the player at Leader of Twenty Hands, at 844x390 and 1280x720. The longest new name, "Leader of Twenty Hands", stays on
one line with no overflow on VS at 740x330, 812x375, 844x340, 844x390 (133 px, `scrollWidth` = `clientWidth`) and
1280x720 (184 px). Screenshot: `docs/reports/img/ship-ready-ranks.jpg` (phone: the Promoted step and VS; desktop: the
Adjutant step).

**One test change for another owner:** `src/content/test/ranks.test.ts` still filters out the "Lieutenant" clash,
which now matches nothing. `docs/requests/ship-ready-ranks-allowlist.md` has the one-line diff (checked: the test
passes without the filter).

## 2. Founder reward: Playwright e2e

New `tests/e2e/founder.spec.ts`, 7 tests at each of 844x390 and 1280x720, on the production build's screen previews
(`?dev=1&founder=1#screens/founder-*`, the switch on as in the launch build; without `&founder=1` the live content):
switch off shows no welcome, wall or About line even for a Founder save; the welcome comes up over Home, fits the
viewport, its buttons are at least 44 px, and Play closes it; the close button closes it; Profile shows the wall, at
three hands Pick opens the sheet, choosing another skin renames Take, and taking it closes the sheet and the button
goes; the info modal opens; the Result step for hand 2 shows the wall and gift and Wear it puts the looks on; hand 3's
pick from the step shows the chosen skin; Settings › About has the line. No page errors in any test.

Run in Chromium (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`): **14 passed**, one of them
an expected failure (below).

**It found a bug.** On short landscape screens (844x390 and 844x340) the welcome's wall picture lies over the close
button and takes its taps: `elementFromPoint` at the X returns the wall's `<svg>`. At 1280x720 it works. The fix is one
CSS line in `src/ui/screens/founder/founder.css` (not mine): `docs/requests/ship-ready-founder-welcome-close.md`, with
the check that `z-index: 2` on `.fd-card__close` puts the button on top at all three sizes. Until it lands, the phone
case is `test.fail(...)` pointing at the request, so the suite stays green and Playwright says so the moment it passes.
Behind the switch, so no player sees it today.

## 3. Leaderboard: no privacy sentence while `BOARD_CONTACT` is null

`src/ui/screens/board/BoardSettings.tsx`: the privacy text now comes from `privacyParagraphs(t, contact)`. With a
contact it is the text as before; with none, the sentence that would name it ("To ask about your data ... write to
{contact} and give your call sign.") is left out and the rest is word for word the same. It finds the sentence by a
marker passed as the placeholder's value, so it works for any locale's wording, and drops a paragraph left empty.
Before, the modal showed the raw "{contact}". Tests in `src/ui/screens/board/test/boardSettings.test.tsx` (4): only that
sentence goes, the named address shows in full, an emptied paragraph goes, and the mounted Settings modal shows no
contact sentence or brace. The integrity test that blocks a release with a null contact is unchanged and passes.

## 4. Status lines

Each checked in code on `main-ipy06f` daea4ebe before marking:

- `docs/requests/quality-audio-evolve.md`: applied (`feel.config.json` `evolve.start.own` `duckDb: -8`, pushed for
  `ascendMs` in `eventMapper.ts` ~1105; `EVOLVE_CUE_FADE_MS` = 150; tested).
- `docs/requests/d3-ui-caption-moment.md`: applied (`setMomentProbe` in `battle.ts` ~71/267, `moment` in the gate
  ~217, the `.hud-moment` probe in `BattleScreen.tsx`).
- `docs/requests/r2f-ui-caption-view.md`: applied (`setViewProbe` ~80/270, `inView` in the gate ~218, the
  `unitScreenRect` probe).
- `docs/reviews/r4-followups-open.md`: all seven (D8, D9, D12, D13, D14, A2, A3) shipped in R5; each item now has a
  status line saying where, and I confirmed the code is on `main` too. A2's owner listen on a phone stays an open page
  in PROGRESS.
- The i61-*/item61-* requests are untouched.

## 5. `.gitignore`

`reports/` (line 12) matched `docs/reports/`. Added `!docs/reports/` after the existing art-round exception. Checked
with `git check-ignore`: `docs/reports/*` and `docs/reports/img/*` are no longer ignored, while `reports/` and
`tools/reports/` still are. The new screenshot above showed up as untracked at once, which proves it.

## Checks before the push

With `origin/main-ipy06f` merged in (no conflicts; no change to `package.json` or the lockfile): `npm run typecheck`
and `npm run lint` clean; the whole vitest suite passes (620 files, 11,932 tests, 3 skipped); `npm run build` green;
the founder e2e in Chromium as above (14 passed, one of them the expected phone failure).

## Not done / questions

1. Approve the rank table above (the Stone Age hands are the bigger call; the fallback is the old "Leader of N"
   names with only "Pioneer" replaced, for example by "Leader of One").
2. The army name "Star fleet" (`rank.army.cosmic`) sits close to a famous franchise's "Starfleet", and admirals in
   space is the genre's default. I left it, since the climb from sea to sky to space is our joke and the badge and
   frame are drawn for it; say if you want a pass on it (for example "Moon fleet", after the Cosmic cards).
3. The two requests (welcome close button; the test allow-list) need their owners.

## Round 1 (review `docs/reviews/ship-ready-r1.md`, FIX)

- **Finding 1, applied exactly:** `rank.pioneer.line` "Leads a war band of one. It always agrees.",
  `rank.leader_five.line` "Five warriors and one good idea.", `rank.leader_ten.line` "Ten warriors around one fire.
  Somebody has to fetch the wood." No line repeats its name now, and every line is in the third person.
- **Nit 3, taken:** `rank.strategos.line` "The word 'strategy' comes from this job."
- **Nit 4:** the READY line below names the commit that is actually pushed (round 0's READY commit was ca0dde8a).
- **Suggestion 2 ("Star fleet" to "Space navy"):** not applied; the review and the feedback leave it to the
  orchestrator. It is one string (`rank.army.cosmic`) if you want it.
- **Note 5** (the Result's sticky Dust counter over "+30" at 1280x720) is for the Result screen's owner; untouched.
- Checks: `origin/main-ipy06f` merged in; strings, copyLint, copyReview and both ranks tests pass (50 tests, 1
  skipped); typecheck and lint clean. The longest new line (61 characters) is shorter than Lord High Admiral's, which
  the review saw wrap cleanly on two lines at 844x390.

READY FOR REVIEW 310459680c8b9530a8102e48c8361473081e0bca
