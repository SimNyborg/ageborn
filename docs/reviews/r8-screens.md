SHIP 7f458d2e

# R8 SCREENS (7f458d2e)

Reviewer: cloud reviewer R7-SCREENS, 2027-01-02. Candidate `main-ipy06f` at 7f458d2e against R7 live (`main` at
af76cfbe). Production builds of both, served at `/ageborn/`, no dev flag on what I judged (`?dev=1&game=1` only to set
a save and fast-forward).

## Verdict

SHIP. The war's ledger reads right in four real matches and stays simple: one headline, one line on the lane, one short
sentence. Settings' one Voice switch, the announcer's Credits line, the Pause panel and the list screens look right at
every size I tried, and nothing of the leaderboard, ranks, level marks or founder rewards shows. One thing to fix soon:
at 568x320 the ledger card's short line and pennants spill over its chart (finding 1). The Result at that size was
already overflowing in R7, so it is not a regression that blocks.

## Checks

| Check | Result |
|---|---|
| Four Ranked matches from Home, played out (dev autopilot for the wins, nobody playing for the loss, my base cut to 20% at 1:20 for the comeback), Result at 568x320, 667x375, 844x340, 844x390, 1280x720 | see "The ledger" |
| Home and the four tabs, Settings, Credits at 568x320, 667x375, 844x340, 844x390 dark, 1280x720, R7 beside R8 | list screens as in R7 or better (Army's power now named at 568); no leaderboard element on Home at any size |
| Pause in a Quick Battle at 568x320 and 844x390, with hit probes on its three buttons | nothing of the HUD over the panel; every probe lands on the panel (`06-pause-568x320.webp`) |
| Settings | one switch labelled "Voice"; the Voice slider shows under it while it is on; Credits adds "Announcer voice made with ElevenLabs." and fits at 568x320 (`07-settings-credits-568x320.webp`) |
| The R7 finding 1 fix | the foe's age banner no longer covers the follow button (seen at 844x390) |
| e2e on the candidate (Chromium, 1 worker): matchStory, simple-result, hud, simple-hud, onboarding, flows, darkMode, controls, overlap, ui-budget, boot | 523 of 524 passed in one run (34 min); the one failure, "the wallet chip is whole and clear of the first reward at 1280x720", passed 4 of 4 on a rerun (finding 4) |

## The ledger

What each card told me, against my per-10 s log of the sim:

| Match | Card | What happened | Right? |
|---|---|---|---|
| Clear win 4:57 (`02-…`) | "You took the lead at 2:17", "Evolved 7 s ahead" | Even to about 2:10, then my army; their base fell from 3:40 | Yes |
| Close win 5:10 | "You took the lead at 2:23", "Evolved 1 s ahead" | Bases level to 3:40; my big wave at 2:22 turned it | Yes |
| Comeback 4:59 (`01-…`) | "You came back from 2:29", "Your base was down to 20%" | My base at 20% from 1:20; their base held until about 3:40, then fell; the sheet says my base drew level at 4:39 | Yes |
| Loss 2:47 (`03-…`) | "Their army led all match" | Their army took my base; mine never led | Yes |

**Does it ask too much?** No. A player reads the headline and sees their ink on the lane between the two bases; the
rest waits behind the tap. The primary button (Open capsule or Next battle) keeps its yellow style and its focus. I
would not remove anything more from the card.

## Findings

### 1. Fix soon: at 568x320 the ledger card's contents overlap

- **What:** on the smallest phone the card is only about 60 px tall inside. The short line ("Evolved 7 s ahead", "Your
  base was down to 20%") is drawn across the lane and the coin and is cut at the right; the bottom rail's pennants hang
  below the card's edge; in the loss the lane sits on the card's bottom border (`04-ledger-568x320-overlap.webp`). At
  844x340 and up it is clean.
- **Why not blocking:** the Result at 568x320 already overflowed in R7 (the recap and MVP tile ran under the buttons,
  `05-r7-result-568x320-already-overflowing.webp`); R8 keeps the card inside its box, it is the card's own layout that
  is too tight.
- **Fix:** below 340 px of viewport height (`@container ui-root (max-height: 339px)` in `story.css`), drop the short line
  (it is in the sheet) and the bottom pennant rail, and let the chart take the card's height; add 568x320 to the
  `matchStory.spec.ts` sizes with its existing "nothing overlaps" check.

### 2. Nit: notch not checked in a real browser

Chromium in Playwright reports no safe-area insets, so I could not see a notch. R7's notch handling (the tutorial
bubble's side insets) is unchanged; the new screens use the same layout shell. Worth one look on a real phone.

### 3. Nit: the Album's remembered place not verified by me

My scripted back-navigation went two screens back, so I could not confirm that the Album reopens at its place. It has
its own unit tests (`albumPlace.ts`); a manual check on a phone is enough.

### 4. Nit: the wallet-chip e2e check is flaky

`matchStory.spec.ts:212` failed once at 1280x720 in the full run (its ancestor-clip probe found `.ui-screen.result`
cutting the chip) and passed 4 of 4 when run alone. It most likely measures while the chip is still sliding in. Wait for
the chip's entrance animation to finish (`getAnimations()` settled) before the probe, so a release gate does not go red
at random.

## AI-tells pass (Part 8) on the new strings

"You came back from 2:29", "Their army led all match", "Your base was down to 20%", "Opens the war's ledger", "The war's
ledger", the idle-gold and economy lines, "Announcer voice made with ElevenLabs." and the new keyword rules are plain,
sentence case, without em dashes or stock words. The Credits line discloses the generated voice honestly, as the hard
rules ask.
