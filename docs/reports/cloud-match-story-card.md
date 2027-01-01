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

READY FOR REVIEW 0ea1c37f
