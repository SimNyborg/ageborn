Resultatskærmen har nu færre knapper: "Se genafspilning" er væk (den findes under Profil › Seneste kampe), så der er én guldknap, højst én anden vej frem og Hjem.
Et nederlag med en kapsel viser nu også "Åbn kapsel" først, ligesom en sejr, og på "hård stime"-kortet er der kun én knap til næste kamp ("Opvarmningskamp").
Alle små belønningsmærker siger nu, hvad de er ("+15 Amber", "Quest done", "Clay Capsule 1/2"), og kapselshowets Odds- og Skip-knapper er lettere at ramme.

# Cloud report: item 61 P3b (Result, finding 6)

Branch `item61-p3b`, from `origin/main-ipy06f` at `3a0c5bf` (item61-capsule merged), with `origin/main-ipy06f` at `9df6805` merged in (P3a, P4, P5, P6 and merge15 push 37); typecheck, lint, the unit tests and the e2e specs below reran green after that merge, and the replay tests now go through P3a's match rows. Plan section: `docs/design-history/item61/simplicity-plan.md` § P3b, with the Step 0 corrections.

## What I built

- **Watch replay left the Result bar in every mode** (`resultActions` no longer has a tertiary; `ResultActionId` lost `replay`; the app's onboarding Result lost its "after onboarding" replay too). Profile › Last matches is its one home; the replay's Back returns to Profile.
- **The action table** (`src/ui/screens/model/result.ts`), as the plan's table: Ranked, Ladder · vs AI, Quick and Skirmish with a capsule (win, loss or draw) show Open capsule, Next battle, Home; without one Next battle, Home. War Path win: Continue (Open capsule first with Continue when a capsule was earned). War Path loss: Try again, Home (Try Easy after 3 losses). **New:** a War Path loss with a capsule shows Open capsule, Try again, Home, and the summary's gold button then leads to Try again (it led Home before). Daily, stopping cards and onboarding as before.
- **The tilt card**: its Warm-up match was a second "next battle" next to the bar's. Now the bar's Next battle reads "Warm-up match" and the card keeps only its Watch (A15.6 lists one next battle, labelled Warm-up match). The card scrolls itself into the rewards column's view when it lands (it sat half below the fold on a phone). Break card unchanged (Keep playing only closes the card); wrap card unchanged.
- **Every summary chip says what it is**: "+15 Amber", "+3 Dust", "Quest done" / "Quest 2/3", "Clay Capsule 1/2", "Star 2". The staged Clay row reads "Clay Capsule 1/2" over its pips (the shared meter's "Clay meter 2/2" caption is hidden inside the Result only, by CSS).
- **Capsule show and summary (src/capsule)**: the Odds chip is now drawn inside a 44 px tall button (a negative margin keeps the row height; the look is the same), Skip's minimum height went from 40 to 44 px, and the NEW tag's background went from #ff6a3d to #cf3f17 (white label 2.8:1 to 4.8:1).
- **Dev gallery** (one appended block): `result-lossCapsule`, `result-warPathLossCapsule`, `result-tilt`, `result-wrap`, `result-break`.
- **Docs**: ui-plan 2.5 and 4.9 updated; `docs/decisions.md` entry "Item 61 P3b".

Strings added (`ui.result.chip.*`): `amber` "+{n} Amber", `dust` "+{n} Dust", `questDone` "Quest done", `quest` "Quest {n}/{max}", `clay` "Clay Capsule {n}/{max}", `star` "Star {n}". No save, rule or economy change.

## Targets (chrome, `tests/e2e/controls.ts`)

Settled = after the rewards have landed and the victory moment has played (the plan's "Tap to skip adds 1 while the moment plays"). Gallery rows are at 2.2 s, as the audit script takes them (the moment may still count there).

| Target | Baseline | Plan target | Now (phone / desk) |
|---|---|---|---|
| Result with a capsule, action bar (g-result-win-mid) | 4 | 3 | 3 / 3 |
| Result with a capsule, whole screen, settled | 5 (6 in the gallery row) | (3 + toggle) | 4 / 4 (Rewards, Next battle, Home, Open capsule) |
| War Path win, whole screen, settled (g-result-warPath-mid) | 3 desk / 4 phone | 2 | 2 / 2 (Rewards, Continue) |
| Ranked loss with a capsule (q-m30, real flow) | 5 | 4 | 4 (phone) |
| Ranked loss, no capsule, bar (g-result-loss-mid) | 3 | (2) | 2 / 2 |
| Tilt card, whole screen, settled | 6 (Watch, Warm-up match, Next battle, Home, Watch replay, Rewards) | none set | 4 |
| Capsule show Odds chip / Skip size | 46x22 / 75x40 | 44 px tall | no target under 44 px (audit `under44` empty) |
| Summary NEW tag contrast | 2.85:1 | 4.5:1 | 4.8:1 (audit `lowC` empty) |

Gallery rows before → after (phone, chrome / bar): win 6/4 → 4/3; loss 4/3 → 3/2; player 5/4 → 4/3; warPath 4/2 → 3/1; draw 4/3 → 3/2; retreat 3/3 → 2/2; heavyGap 5/3 → 4/2. Desk follows the same steps.

## Flow measure (production builds, phone, `Math.random` fixed at 0 on both for the shortest search)

| Path | Before | After |
|---|---|---|
| (a) Ranked Result with a capsule → Next battle → VS | 1 tap, 4.2 s | 1 tap, 4.3 s |
| (b) the same → Open capsule → show (Skip) → summary's Next battle → VS | 3 taps, 8.3 s | 3 taps, 8.1 s |
| (c) Ranked loss without a capsule → Next battle → VS | 1 tap, 4.3 s | 1 tap, 4.3 s |

Note: with the dev fast-forward the AI won every run, so (a) and (b) were losses with a capsule, not wins; the path and the buttons are the same for a win. The 0.1-0.2 s differences are noise (the search time dominates).

## Tests

- New `src/ui/screens/test/simple-result.test.tsx` (26): the table row by row (including a loss with a capsule, Try Easy, the stopping cards), at most one other forward action, U2, the summary's path after a War Path loss, the mounted bars, the tilt card's Watch and relabelled Next battle, the chips' words.
- Changed assertions about the Result only: `foundations.test.tsx` (no tertiary), `interactions.test.tsx` (no replay on the Result), `a15.test.tsx` (tilt: Warm-up match on the bar), `strings.test.ts` (`ui.result.replay` in the retired set, see below).
- New e2e `tests/e2e/simple-result.spec.ts` (22): bar buttons and chrome caps on 9 Result states at 844x390 and 1280x720, every Result button at least 44x44, no `result-replay`, the tilt card, the chips.
- `modes.spec.ts`: the two replay tests open the replay from Profile › Last matches (the per-row button, or the row itself once P3a makes it the button) and come back through Profile.
- Ran green: typecheck, lint, the whole vitest suite, e2e `simple-result`, `modes`, `flows` (36 passed, 1 skipped as before) against a `vite preview` of this branch.
- `determinism.spec.ts`, `memory.spec.ts`, `helpers.ts`: checked; none of them opens a replay from the Result, so nothing to change.

## Committed shots (phone, `docs/design-history/item61/p3b/`)

`before-result-win.png` / `after-result-win.png`, `before-m30-result-ranked.png` / `after-m30-result-ranked.png`, `after-result-warPath.png`, `after-result-warPath-loss-capsule.png`, `after-result-tilt.png`, `after-capsule-summary-new-tag.png`.

## Decisions where the plan left a choice

- **Try Easy with a capsule**: the rule allows one other forward action, so on a War Path loss with a capsule after 3 losses, Try Easy takes Try again's place (the player who needs help gets it in one tap; Try again stays one tap away through the summary).
- **Tilt card**: merged the two next-battle buttons into the bar's (labelled Warm-up match) instead of keeping both.
- **Clay meter caption**: hidden only inside the Result's staged row, because `Meters.tsx` is not this package's.

## Not done, and requests

- **The Result's Sundial line**: the Result has no Sundial line in this build (the "Next {n} capsules don't use the Sundial" text lives on Capsules and Mode select, P5/P2), so there was nothing to reword here.
- **Wrap card's best-moment Watch**: A15.6 describes one, but `src/app/stopping.ts` never built it (the wrap card carries no replay index). Kept as it is; if wanted, it is a change to `stopping.ts` and `router.ts` (not mine).
- **Unused key** for the orchestrator to remove after the last merge: `ui.result.replay` (added to the retired list in `strings.test.ts` so the suite stays green).
- **`ui-budget.spec.ts` rows** (request): the Result rows that counted Watch replay drop by one; War Path win 2, a capsule Result's bar 3.
- **DESIGN edits** (for the lead): A9 #7 "Buttons: Next battle, Watch replay, Home" → "Buttons: one primary, at most one other forward action and Home (ui-plan 4.9); Watch replay lives in Profile › Last matches"; A15.6 tilt row: the Warm-up match is the action bar's Next battle.

## Questions

None.

READY FOR REVIEW 6ef02eef
