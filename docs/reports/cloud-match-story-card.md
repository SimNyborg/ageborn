# MATCH-STORY-CARD: the war ledger on the Result (item 58 change 6, part b)

Branch `match-story-card`, from `origin/main-ipy06f`. Behind `MATCH_STORY_RELEASED` (off). With the switch off nothing
new renders: the Result's DOM is identical to `main-ipy06f` (checked, see "Measured").

## Danish summary for the owner

Resultatskærmen kan nu vise en "krigsbog" i stedet for de gamle statistik-rækker: to linjer over kampens tid (hvem der
havde den største hær på banen, og hvem der havde mest baseliv), små vimpler hvor hver side skiftede tidsalder eller
brugte Last Stand, en streg hvor Siege begyndte, og en guldmønt der bliver stemplet ned på vendepunktet. Under
grafen står vendepunktet i ord ("You took the lead at 1:05", "Their big wave at 0:55") og tre tal: hvor længe du
havde hærføringen, tidsalder-kapløbet og guld fra drab. Et tryk åbner hele bogen med de samme ting i sætninger, Siege-
forfaldet som en målt kendsgerning, ledigt guld og hvad hver økonomi-forskning eller Mint betalte tilbage. Der er
ingen skyld-sætning (kendelse b). Det hele er slukket for spillere; prøv det med `?dev=1&story=1&stakes=1&game=1`.

## What I built

- `src/ui/screens/result/story/model.ts`: the pure card model (`ledgerView`): the two lines in chart coordinates from
  the player's seat ("you ahead" above one zero line, each line scaled to its own peak with a floor), the pennants
  (evolves and Last Stands; yours on the top rail, theirs on the bottom, pushed apart when they would overlap), the
  Siege line, the crumble bands, the turning point's coin on the line it belongs to, its headline and moment keys, the
  three numbers, idle gold and the economy rows on one bar scale. `LedgerStory` is the part of `MatchStory` the card
  reads (the UI layer may not import `src/app`); the app passes the recorder's story as it is.
- `src/ui/screens/result/story/StoryLedger.tsx` and `story.css`: `StoryRecap` (the card, a button that opens the
  ledger), `LedgerChart` (shared by card and sheet), `LedgerSheet` (the shared `Sheet`, widened for this panel only).
  The lane's own `SvgPennant` flies as the markers, in the HUD's team colours; a stamped gold coin marks the turning
  point; the chart sits on a dark ruled ledger page.
- Motion (transform and opacity only): the ink draws in left to right in 280 ms (two counter-moving boxes), each
  pennant pops up as the ink passes it, the coin stamps down (anticipation high and turned, squash past rest, bounce,
  ring ripple, the `ui_stamp` sound), then the turning point and the numbers rise in. It starts when the recap
  appears after the victory moment. Reduce motion (setting or OS) fades each part in 150 ms and keeps the sound.
- `src/ui/screens/result/ResultScreen.tsx`: with `info.story` the recap's heading carries the legend and the card
  stands where the stats rows were; without it the recap is untouched.
- `src/ui/router.ts`: optional `story` on `ResultInfo`. `src/app/metaUi.ts`: passes `battle.story.finish(outcome)`
  (the recorder exists only while the switch is on). `src/app/matchStory.ts`: read-side `frameMs` (each sample's time).
- `src/i18n/stakes.en.json`: `stakes.story.*`.
- Tests: `src/ui/screens/result/story/test/model.test.ts` (20 tests), `tests/e2e/matchStory.spec.ts` (8 tests).

## Decisions where the brief left a choice

In `docs/decisions.md` (MATCH-STORY-CARD, 2027-01-01). In short: the Result has two columns since item 61, so the card
is the recap's width (about 350 x 150 at 844 x 390) and the tap opens the ledger at most of the screen's width; on
phones the MVP tile steps aside; the onboarding Result (`src/app/ui/ResultScreen.tsx`) shows no ledger; Overdrive has
no marker; "Bounty" and "Even" instead of "Trade gold" and "Level" (glossary clash).

## Measured

- `tests/e2e/matchStory.spec.ts`, 8 of 8 pass: a real Ranked match from Home with the dev autopilot, two minutes
  fast-forwarded, ended as a win, a loss and a draw (by setting the bases' HP); at 844x390, 844x340, 667x375,
  1280x720 and Reduce motion. Each checks the card stays in the recap box, chart, turning point and numbers never
  overlap, text at least 12 px (tags 11 px bold), nothing clipped, the ledger opens within the screen, closes with
  Escape, no blame words, the played animations (Reduce motion: fades only), and the switch-off Result keeps its rows.
- Switch off, against `origin/main-ipy06f` in a second dev server: gallery Results win, loss, War Path and player at
  844x390 and 1280x720, DOM identical in all 8; pixels identical in 7, and the 8th (loss 844x390) also differs between
  two runs of `main-ipy06f` itself (a timing difference in the screen, not this branch).
- `ui-budget.spec.ts`, `overlap.spec.ts`, `simple-result.spec.ts`: 423 passed (run, not edited).
- typecheck and lint clean; full vitest 12,138 passed, 3 skipped (633 files); `npm run build` passes (the e2e web server builds it).

## AI-tells pass (Part 8)

1 Specific: the lane's own pennants and team colours, a stamped gold coin, the game's own words (evolve, Last Stand,
Siege, crumble, Age Power, bounty); no web-chart axis grid. 2 Seen in its set: shots at every size next to the rewards
column; the card's strings read in order. 3 No residue: no placeholder or raw key (the e2e reads the real text).
7 No web defaults: the game's fonts, no glass, no gradient text, no emoji. 8 Hierarchy: the chart and the turning point
lead, numbers second, details behind the tap; each animation has a job (draw: continuity, pennants and coin:
attention, rise: state). 9 Plain: sentence case, no em dash, no exclamation. One "no" fixed on the way: "Level" and
"Trade gold" clashed with the glossary.

## Screenshots

`docs/reports/cloud-match-story-card/`: phone win, the open ledger, desktop draw, 844x340 (JPEG, small).

## Not done

- No Danish strings (v1.1 rule).
- The ledger's moments do not link to replay ticks (Review, A16.16, later).
- The forced-dark check relies on the page's `color-scheme: only dark` (darkMode.spec); I did not add the card to that
  spec, which uses the gallery (package 1's file).

## Questions for the orchestrator

- The owner-preview link row for `?dev=1&story=1&stakes=1&game=1` is package 3's (`ownerPreviewLinks.tsx`); nothing
  needed from me.

## Round 2 (review of 0ea1c37f): FIX, answered

Dansk kort: kortet siger nu langt mindre og ligner en side af spillets egen krigsbog (pergament, banen mellem de to
baser, tidsalder-bånd, vimpler og mønten); linjen og ordene siger det samme, og et comeback bliver nævnt som
vendepunktet. Resten står i arket. Den lille live-rettelse af tegnebogs-chippen ligger i sin egen commit.

- **1. Say less.** The card holds the headline, one inked line over the lane, your age bands, the pennants, the coin
  and one short line (the age race). The base line, the moment, the army time and the bounty are in the sheet.
- **2. Ours.** Parchment with an ink rim; the lane strip is the zero line between the two bases (the minimap's caps,
  each with its side's last age); your ink above, theirs below, in the team colours darkened toward ink; pale bands
  per age with the age glyph at the foot instead of grid rules and minutes; no legend, tiles or area fill on the card.
  Two variants drawn (`cloud-match-story-card/r2-variants-a-b.jpg`): A, the headline at the top left; B, the headline
  as a tag beside the coin. **A chosen:** at card size B covered the line and the lane and left the page's top empty;
  A reads in order (headline, then the picture) and keeps the chart uncovered.
- **3. The line and the words agree.** Part a's `armyShown` lies on the lane while neither army leads by the lead
  rule, and `armyAheadMs` counts the time it spends on each side; the sheet states that time. Tests: the recorder
  (time on each side of the drawn line equals `armyAheadMs`) and the model (time above the lane equals the stated time
  within one sample, both seats). A zero never prints: "Their army led for 2:18 of 2:21. Yours never did."
- **4. The comeback.** Rule in part a (`comebackTick`): the winner was behind on the base by at least a decisive lead
  (15%) and its base lead turned positive for good in the last third. Unit tests for the rule and for the model.
  **SK14 part 1** (`tools/matchStory.ts --losses 0`, 200 tier VII mirrors, 200 decisive pairs): the turning-point
  leader wins 96.0% to 97.0% of mirrors and 99.5% to 99.5% of pairs; 21% of mirror turning points are now comebacks (a
  comeback's leader is the winner by definition, so part of the rise is by construction). A 5% floor marked 32%, too
  many small swings, so the floor is the decisive lead.
- **5-7.** The side chips are gone (the bases say who is who). The Siege tag flips to the left of its line after 80%
  of the match. The card has no `aria-label`: its text is read, and "Opens the war's ledger" is its description.
- **8-9.** "No race" is gone from the card (no line when no age was raced by both). Idle gold reads as the gold
  ("Over 400 gold waited behind your flag for 1:22 (at most 895)."). The sheet is "The war's ledger" in its title
  only; the card has no name. The model test uses `LedgerStory` fixtures only. `story.css` went from 775 to about 560
  lines (one Reduce-motion rule set per source, one block per size). The MVP rule lives in `result.css`.
- **10, live, own commit (ef91c05).** The wallet chip plays inside the Rewards panel (the collect root), in the
  heading row's empty end, scaled to clear the first row at all four sizes:
  `cloud-match-story-card/wallet-chip-before-after.jpg` (left before, right after: 844x390, 844x340, 667x375,
  1280x720). It merges only after R7.

### Fifteen real matches from Home (natural endings, Ranked, dev autopilot on your side unless noted)

Each row: what my 10-second log of the sim said (base HP, ages), and what the card and sheet said. The autopilot won
every match it played, so the three losses are matches where nobody played for you (n10-n12); I tried stopping the
autopilot mid-match (n13-n15) and it kept winning.

| Match | What happened (log) | Card headline / short line | Sheet army line |
| --- | --- | --- | --- |
| n1 win 4:38 | Even to 2:00, then my army cleared theirs; their base fell from 2:44 | You took the lead at 1:57 / Evolved 8 s ahead | Your army led for 2:42 of 4:38. |
| n2 win 6:39 | Long even war; my base slipped to 92% at 3:46; my push from 5:40 broke them | You took the lead at 4:08 / Evolved 11 s ahead | Your army led for 2:55 of 6:39. |
| n3 win 5:01 | I was pressed early (93%), turned it at about 2:45 and won on the base | You took the lead at 2:42 / Evolved 1 s ahead | Your army led for 2:20 of 5:01. |
| n4 win 3:49 | My army led from under a minute; their base fell from 2:13 | You took the lead at 0:46 / Evolved 26 s ahead | Your army led for 3:05 of 3:49. |
| n5 win 4:45 | Even, then mine from about 1:40; their base fell from 2:13 | You took the lead at 1:39 / Evolved 30 s ahead | Your army led for 3:12 of 4:45. |
| n6 win 5:10 | Bases even to 3:45; my army was the larger from about 2:25 and its push broke their base | You took the lead at 2:25 / Evolved 2 s ahead | Your army led for 2:22 of 5:10. |
| n7 win 6:43 | Bases even to 5:47; a big wave of mine at about 3:20 gave me the larger army, which broke them late | You took the lead at 3:32 / Evolved 12 s ahead | Your army led for 2:50 of 6:43. |
| n8 win 5:08 | Bases even to about 3:10; my army the larger from about 2:20 | You took the lead at 2:22 / Evolved 14 s ahead | Your army led for 2:47 of 5:08. |
| n9 win 5:51 | Their army crushed mine to 23% base by 3:46; I came back and broke their base from 4:47 | **You came back at 5:31** / Evolved 17 s behind | Your army led for 2:08 of 5:51. |
| n10 loss 2:21 | Nobody played for me; their army took my base | They took the lead at 0:04 | Their army led for 2:18 of 2:21. Yours never did. |
| n11 loss 2:09 | The same | They took the lead at 0:04 | Their army led for 2:06 of 2:09. Yours never did. |
| n12 loss 2:21 | The same | They took the lead at 0:04 | Their army led for 2:18 of 2:21. Yours never did. |
| n13 win 7:15 | My base fell to 19% by 3:16; I held and wore theirs down from 4:18 | **You came back at 7:03** / Evolved 19 s behind | Your army led for 3:44 of 7:15. |
| n14 win 6:38 | Even, my army the larger from about 2:20; their base broke late | You took the lead at 2:19 / Evolved 23 s ahead | Your army led for 4:15 of 6:38. |
| n15 win 3:38 | Even to about 1:40, then my army, and their base fell from 2:10 | You took the lead at 1:41 / Evolved 7 s ahead | Your army led for 2:04 of 3:38. |

All fifteen agree with the log. The two comebacks (n9, n13) are named. In n2 my base was behind by 8% until the end
push; below the 15% floor, so the army change stays the turning point, which is also what the log shows deciding it.

### Gates (round 2)

typecheck and lint clean; vitest `src/ui/screens/result src/app/test/matchStory.test.ts tests/integrity` pass (265
tests); e2e `matchStory`, `ui-budget`, `overlap`, `simple-result` 431 passed against the production build (so `npm run
build` passes). Screenshots: `cloud-match-story-card/` (win 844x390, the ledger, 844x340, desktop draw, the two
variants, the card beside Trophy Road and the Card Album). The minimap strip is not in the neighbours sheet (it needs a
battle on screen); the card's base caps copy its look.

## Round 3 (review of d4d70f06): FIX, answered

Dansk kort: de fire overskrifts-regler er bygget, chippen har fået luft, og egenskabstesten er skrevet. Den holder på
16 kampe, men brydes i 29 af 200: vinderen tog hærføringen sent, efter at taberens hær havde ført længst. Jeg har ikke
skrevet en femte regel; sagen står herunder til orkestratorens afgørelse.

- **1. Draws name the army.** When one army led for more than half of the match: "Your army led; both bases fell" (both
  destroyed) or "Your army led; it ended even" (the Final Bell), and the same for theirs. Otherwise "Neither side
  pulled clear". Part a adds `endReason` (the outcome's reason) for the wording. The orchestrator's example "both bases
  fell together" did not fit one line at 667x375, so "together" is dropped.
- **2. For good.** When the leader had already held the army lead for more than a quarter of the match before its last
  change: "You led for good from 5:11" ("took the lead for good at" did not fit one line at 667x375 and 1280x720).
- **3. A comeback is dated where it began.** Part a's comeback now carries `atMs` (the last sample at the deepest
  deficit before the turn) and `levelMs` (the turn). The card says "You came back from 3:50" with the coin there, on
  the army line; the sheet adds "Your base drew level at 5:41." The rule that decides a comeback is unchanged.
- **4. All match.** An army lead taken in the first 30 s and never lost: "Your army led all match" (no time).
- **5. The wallet chip (live, own commit fd32c32).** It now rides the Rewards panel's top edge (the collect layer may
  draw past the panel's edge): 8 px of air above the first row at all four sizes.
  `cloud-match-story-card/wallet-chip-before-after.jpg` is updated.
- **Copy.** The longest headlines ("They led for good from 10:59", "Their army led; both bases fell", "Their base
  pulled clear at 10:59") are checked to fit one line at 844x340, 667x375, 1280x720 and 844x390 in the e2e spec.

### The property: the headline never favours the side whose ink is the smaller (the comeback aside)

Test in `src/app/test/matchStory.test.ts`, from both seats, plus the model fixtures: it **holds on the 16 seeds that
run by default**, and on the model's win, loss and draw fixtures. With `MATCH_STORY_PROPERTY=200` (the review's 200
headless Short War matches, tier V-VII bots) **it breaks in 29 matches of 200 (14.5%)**: seeds 26, 39, 43, 46, 52, 74,
80, 82, 90, 92, 100, 104, 106, 112, 115, 119, 131, 139, 142, 143, 144, 148, 160, 166, 172, 178, 190, 194, 196.

The case, in every one: the winner took the army lead late (4:22 to 7:44) and held it to the end, after the loser's
army had been the larger for longer, and no comeback applies (the winner was never 15% behind on the base, or the turn
was before the last third). 27 read "took the lead at", 2 "led for good from". Examples, ink in seconds (winner :
loser): seed 39 "You took the lead at 6:48", 70 : 296; seed 80 "They took the lead at 5:52", 90 : 292; seed 115
"They took the lead at 5:26", 24 : 229; seed 90 "You led for good from 6:38", 178 : 179. The headline names the side
that won and the moment its army took over, which the log confirms; but the picture shows the other side's ink for most
of the match. No fifth rule written, as asked. Two directions, for the ruling: name it as a late turn ("You took the
lead late, at 6:48"), or, when the winner's ink is the smaller, fall back to the base ("Your base pulled clear at ...").

### Gates (round 3)

typecheck and lint clean; vitest `src/ui/screens/result src/app/test/matchStory.test.ts tests/integrity` 288 passed,
1 skipped; e2e `matchStory` 8 passed and `simple-result` passed (production build).

## Round 4 (orchestrator's reading of 5bfc427f): the fifth rule and a whole wallet chip

Dansk kort: den femte regel ("You turned the war at 6:48") er bygget, og egenskaben holder nu i 200 af 200 kampe fra
begge sæder. Tegnebogs-chippen sidder nu hel på Rewards-panelets øverste kant i alle fire størrelser.

- **The fifth rule.** When the last leader's ink is the smaller and no comeback applies: "You turned the war at 6:48" /
  "They turned the war at 5:52", the coin where it was. It comes before "led all match" and "led for good". The
  property now reads: the headline favours the side with the larger ink, or it says the war turned or someone came
  back. **200 of 200 matches, from both seats** (`MATCH_STORY_PROPERTY=200`, 96 s); 16 seeds by default. Model tests
  for the rule from both seats; "They turned the war at 10:59" fits one line at all four sizes.
- **The wallet chip (live, own commit 148a4b7).** It was cut because the Rewards panel scrolls (its overflow clips).
  The collect layer now plays in the right column, so the chip rides the panel's top edge whole, as a tab at the
  heading row's right end, with 11 px of air above the first reward row. I chose the edge over the heading row: inside
  the row the chip would have to shrink to about 60% to keep 4 px of air at 667x375, and its number would drop under
  9 px. A new e2e check (four sizes) finds no ancestor cutting the chip's box, its top on screen and at least 4 px of
  air. Pictures: `cloud-match-story-card/wallet-chip-before-after.jpg` (left before, right after).

### Gates (round 4)

typecheck and lint clean; vitest `src/ui/screens/result src/app/test/matchStory.test.ts` 74 passed, `tests/integrity`
214 passed; the property at 200 matches passed; e2e `matchStory` (with the chip checks) and `simple-result`: 34 passed
against the production build.

## Round 5 (PASS on 05a9b231, the last small push before the switch)

Dansk kort: et comeback viser nu, hvor langt nede basen var ("Your base was down to 20%"), de grå tidsalder-tegn er
væk, og uafgjort ved Final Bell hedder "Your army led to the Final Bell". Kontakten er klar: én linje slår kortet til.

- **1. A comeback shows the deficit.** The short line under the lane reads "Your base was down to 20%" ("Their base
  ..." when they came back), the comeback side's true base share at the coin (part a's `lowBp`, the deepest sample),
  in whole percent. Model test (2,460 bp reads 25%); two real comebacks from Home (my base cut to 20% at 1:20, then
  played out): "You came back from 2:08 / Your base was down to 20%" and "You came back from 1:51 / ... 20%".
- **2. The age glyphs at the band feet are gone** at every size; the bands, the bases' caps and the pennants stay.
- **3. The Final Bell draw.** "Your army led; the Final Bell rang" did not fit one line at 667x375 or beside the MVP at
  1280x720, so it reads "Your army led to the Final Bell" / "Their army led to the Final Bell" (the glossary's term;
  checked on one line at all four sizes in the e2e spec).
- **4. The Dust chip's "0".** Not a one-line change on the Result: the chip's count starts in
  `src/ui/components/collect.ts` (not this package's file), so I left it.
- **The switch.** One line turns the card on for players: `export const MATCH_STORY_RELEASED = false;` in
  `src/app/matchStorySwitch.ts` (line 12) becomes `true`. It already gates the recorder, and the Result shows the
  ledger exactly when a story was recorded; `?dev=1&story=1` and `?dev=1&story=0` still override it. `matchStoryOn`
  takes the switch as a defaulted parameter, so a new test covers both values (and the flags needing `dev=1`). This
  touches `matchStorySwitch.ts`, which my brief kept out of my paths; the change is that parameter and a comment only.
- **The stakes line on VS can stay off.** The ledger reads the story recorder alone, never `STAKES_RELEASED`; the
  Siege, the crumble and Last Stand it names are live rules of the match with or without the stakes view. Turning the
  stakes on too would add their explanations (the Siege call, the Last Stand bands), which helps but is not needed.

Pictures: `cloud-match-story-card/r4-comeback-844x390.jpg`, `r4-comeback-ledger-844x390.jpg`, `r4-draw-844x390.jpg`,
`draw-1280x720.jpg`.

Gates: typecheck and lint clean; vitest `src/app/test/matchStory.test.ts src/ui/screens/result tests/integrity` 289
passed, 1 skipped; e2e `matchStory` 12 passed and `simple-result` passed (Chromium, production build). No merge of
main-ipy06f this round (no conflict).

## Round 6 (after R8's screens review): the ledger at 568x320 and the flaky chip check

Dansk kort: på den mindste telefon (568x320) viger den korte linje, den nederste vimpel-række og recap-overskriften,
så grafen får højden; testen af tegnebogs-chippen venter nu, til chippen er landet.

- **568x320 (finding 1).** Under 340 px of height the short line and the bottom pennant rail step aside, the recap's
  heading too (the ledger's own headline says what it is; rule in `result.css`), and the chart takes the card's height
  (at least 28 px where a long player name wraps the banner to four lines). The headline is 13 px there and may take
  two lines on the 568 px phone; the one-line bar stays checked from 667 px up. `matchStory.spec.ts` adds 568x320 in a
  win, a loss and a comeback (a new case: your base cut to 20% at 1:20, then the win), each with the "nothing
  overlaps" check, which now also checks that every pennant on show hangs inside the card. Picture:
  `cloud-match-story-card/r5-568x320-win-loss-comeback.jpg`: who led reads from the ink above or below the lane and
  the headline. (The forced loss reads "You turned the war at 1:29": the spec ends the match by setting your base to
  0, so the last army change before the end was yours; a real loss does not do that.)
- **The chip check (finding 4).** The probe waits until the chip's own animations have ended (`getAnimations()`).

Gates: typecheck and lint clean; e2e `matchStory` 15 passed, `simple-result` passed (Chromium, production build).

## Round 7 (4c619798): the turning point belongs to the winner; the chip check

Dansk kort: vendepunktet tilhører nu altid vinderen, så et nederlag kan ikke længere sige "You turned the war". Chip-
testen venter nu på, at chippen er landet, og er grøn fem gange i træk i alle fire størrelser.

- **The winner's turning point (finding 3).** In `turningPoint` (part a): when the last army change before the
  winner's decisive base lead was the loser's, the turning point is the winner's base at the decisive tick (`by:
  'base'`, the winner as leader). `leader` is now the winner in every decided match. Recorder test: side 0 leads the
  army, side 1 retakes it, side 0's base lead becomes decisive and side 0 wins: the turning point is side 0's at the
  decisive tick, and the headline names side 0 from both seats (here "You turned the war at 0:25" / "They turned the war
  at 0:25", because side 1's ink led longer; "Your base pulled clear" otherwise). The 200-match property test now also
  checks that the turning point is the winner's: 200 of 200 from both seats. **SK14 part 1:** the turning-point leader
  wins 100.0% of the 200 tier VII mirrors (was 97.0%) and 100.0% of the 200 decisive pairs (was 99.5%).
- **The chip check (finding 4).** The probe waits for the chip to be in the wallet, awaits its own entrance
  animations' `finished`, then measures in the same task. `--repeat-each=5` at the four sizes: 20 of 20 passed.

Gates: typecheck and lint clean; vitest `src/app/test/matchStory.test.ts src/ui/screens/result tests/integrity` 295
passed, 1 skipped; e2e `matchStory` and `simple-result` 37 passed (Chromium, production build).


READY FOR REVIEW 043b2fc5
