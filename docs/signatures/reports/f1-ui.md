# Track SIG-UI report: F1-UI, the teaching and the Info preview before the switch-on (signatures drop 1)

Brief: `docs/signatures/PLAN.md` section 10.3 "F1-UI" (with sections 10 and 2), from REVIEW job 9 item 3 and REVIEW
job 9b items 6 and 7. Branch `f1-ui` from 2d0da75 in `S/wt-sig-ui`; scratch and evidence `S/sig-ui/`
(S = `/tmp/claude-0/s/448263306536/scratchpad`), lock tag SIGU, ports 8200-8202.

## State (keep current)

| Item | State | Commits |
|---|---|---|
| 1. The Info preview on phones, and nothing drawn over the card | done | f403241, ae480ae, bf374ca |
| 2. The captions: one template, Momentum without "Charge", Hardened and the Stagger, the raider on Plunder | done | a029402 |
| 3. Match 1 is not crowded; never two teaching texts at once | done | a029402, 6787fb1, ac30505 |
| 4. The class rows never contradict the named Strong and Weak lines | done | 0d363e9 |
| 5. Nits: the flag hint leaves after 10 s; the Album's keyword chips by name, one "Siege" | done | f403241 |
| The coordinator's notes from F1-CONTENT: "stagger or stun"; the preview staggers instead of pushing | done | a029402, e934e05, 4baa8b3 |

The live game does not change, except the flag hint (a nit the brief names; it was older than drop 1).

## Item 2: the captions

`src/tutorial/hints.ts` (`SignatureCaptions`), `src/i18n/tutorial.en.json` (`hint.sig.*`).

| Caption | Fires on | Text |
|---|---|---|
| Momentum | `charged` on | "Momentum: a running start makes its first hit deal double. Braced spears stop it." |
| Cover | a cover `glanced`, a Shield Wall `formed` | "Cover: shields stop straight shots at the troops behind them. Arcs and melee get through." |
| Raider | `raidPast` | "Raider: runs past shooters to your base. Block it with melee." |
| Raider (plunder) | the first enemy `plundered` against the player | "Raider: steals gold when it hits your base. Block it with melee." |
| Aimed Shot | the first windup of an aimed attack | "Aimed Shot: a long aim, then one heavy shot. Stagger or stun the shooter to spoil it." |
| Tortoise | the testudo closing, a testudo glance | "Tortoise: arrows glance off the shell. Melee breaks it." |
| Hardened (new) | a small hit (not heavy, not burn) by a troop or turret on a Hardened troop | "Hardened: small hits barely hurt it. Big hits and Shatter still do." |
| Stagger (new) | a stagger swing (`attackStarted.shove`) | "Stagger: every third blow staggers the target and spoils its swing. Big troops shrug it off." |

- Every line has one shape, "Keyword: what it does. What stops it." (the copy guide's row for a signature hint). The
  review's plunder line ("Raiders steal gold when they hit your base. Block them with melee.") is put into that shape.
- The raider caption is one caption per profile, whichever of its two triggers comes first. The player's own plunder
  never fires it.
- Tests (`src/tutorial/test/sigCaptions.test.ts`): the template for every line, Momentum without "charge", "Stagger or
  stun", each family from its own events, plunder by side, Hardened only on drop-1 content and only on a small hit.

## Item 3: a quiet match 1, one teaching text at a time

- **The scripted training match shows no drop-1 caption** (`captionsQuiet` in `battle.ts`: the training format vs Old
  Grogg; ac30505). The onboarding's match 2 is tutorial mode too (a scripted Short War vs Pip), and it does show
  captions, on a calm screen. What the training match meets waits and carries to the next match (`controller.ts`
  keeps `battle.captions.waiting()` at the match's end and hands it to the next battle). A carried caption shows at
  the first calm moment once a troop of its family is on the field.
- **A caption counts the screen busy** while a tutorial prompt (or an adaptive hint) is on screen, was shown in the
  last 10 s, or is due within 10 s (`TutorialDirector.dueWithin`: a timed beat for the player's current age within 10
  s, or a beat whose trigger already holds and waits for its turn), and for 10 s after the last caption left. Beats for
  another age never count, so a beat waiting a whole age cannot hold the captions back.
- **Never two teaching texts at once:** a caption on screen gives way to a director prompt or the HUD's one-time power
  hint (`BattleScreen` registers a probe for `hud-power-hint`); cut within 2 s it goes back to the front of the queue
  and does not count. The power hint waits while a `hint.sig.*` caption shows (`PowerButton.tsx`, one line).
- A caption met while the screen is busy waits up to 15 s; met again meanwhile, its wait starts over.
- Files: `src/tutorial/hints.ts`, `src/tutorial/director.ts`, `src/app/battle.ts`, `src/app/controller.ts`,
  `src/app/ui/BattleScreen.tsx`, `src/ui/hud/PowerButton.tsx`.
- Tests: the calm gate, the 15 s wait, the requeue, the 10 s rest between captions, the training match's quiet and the
  carry (twice), `dueWithin` on match 1's script, a triggered beat and a beat for another age, and `captionsQuiet`
  on the two onboarding setups.
- **In play** (`S/sig-ui/probe-onb.mjs`, after REVIEW 9b's probe): a fresh `?dev=1&sig=1` profile plays onboarding
  matches 1-3 at 844 x 390 with the dev autopilot. The probe wraps the battle's `captions.update` and the director's
  prompt stream, so every tick below is exact (polling the bubble adds the probe's own screenshot pauses). Log:
  `S/sig-ui/shots10/onb-log.txt`. No page errors.

  | Match | Tutorial prompts (on to off, s) | Drop-1 captions (on to off, s) |
  |---|---|---|
  | 1, training vs Old Grogg | 17.1-22.1, 24.0-30.1, 38.0-51.0, 52.4-53.0, 64.0-64.5, 87.5-93.5, 138.1-141.1 | none |
  | 2, Short War vs Pip | 20.0-25.0, 46.3-47.0, 61.8-65.8, 98.6-99.5 | Stagger 4.5-9.5 (carried from match 1), Momentum 82.0-87.0, Cover 231.0-236.0 |
  | 3, the first Home "Play" | 48.8-52.8 (power ready), 96.5-100.5 (Hold) | Raider 192.4-197.4 |

  Every caption shows for exactly 5 s, alone. The closest calls are both in match 2: the next prompt came 10.5 s
  after the Stagger caption, and the Momentum caption started 16.2 s after a prompt. The HUD's power hint never
  showed beside a caption. Before F1 (REVIEW 9b), match 1 showed Cover between two prompts, and match 2's Momentum
  came up while a power tooltip was open.

## Item 4: the class rows against the named lines

`detailCounterClasses` in `src/ui/screens/model/cards.ts`, used by `CardDetailScreen.tsx` for the unit class rows and
their notes. The class table in `src/core/cardClass.ts`, the tray's tip and the Album's tip keep the measured rows.

- A class leaves "Strong vs" when the Weak line names a card of it (the signature's `counters`), and leaves "Weak vs"
  when the Strong line names one: troops of the card's age (not itself, not hidden) whose name the translated line
  reads as whole words, plurals too ("Bonkers", "Pikemen").
- On drop-1 content 19 of the 60 signature cards lose a class: 17 through the Weak line, 2 through the Strong line
  (Bolas Thrower: Weak vs Heavy goes, its Strong line names the Tuskback; Boulder Hurler: Weak vs Infantry goes, its
  Strong line names Hide Shield). No card loses every row. F1-CONTENT's new lines (f41990a) give the same 19.
- Hide Shield: "Strong vs Anti-heavy, Support" goes (its Weak line names the Boulder Hurler and the Rockfall Shaman);
  "Weak vs Heavy" stays.
- Probe: `S/sig-ui/classline-base.txt` and `S/sig-ui/classline-f1.txt` (every changed card with its rows before and
  after).
- Tests (`src/ui/screens/cardDetail/test/signatures.test.tsx`): the rule on every drop-1 card, the name reading
  (plurals, whole words), Hide Shield's detail, every live unit unchanged.

## Item 1: the Info preview makes room for a keyword beat

- **On a short stage** (the `ui-root` container 480 px tall or less: 844 x 390, 844 x 340, 800 x 360) the lg card
  shrinks to a badge in its corner while the signature move plays, and the level and copies fade out; both come back
  when it ends. The corner stays put through the shrink (`translate(-28%, 28%) scale(0.44)`), with the motion tokens
  (`--ui-dur-medium`, `--ui-ease-out`; back with the card's own ease-back). Reduce motion: the 150 ms fade-length step.
- **The live stage follows the card:** `CardShowcase` measures the card's edge every frame through the transition
  (`follow`), so the beat's framing widens as the card shrinks.
- **The controls hold still:** the caption and play/pause keep their place while the card changes size, so a button
  never moves away from the finger that taps it.
- **At every size a keyword beat keeps clear of the card** (`src/render/showcase/stage.ts`): the framing fits right of
  the card during the beat (eased in and out with the beat's own framing, even where the card sits below the floor
  line), and the beat's troops step in just past the card's edge instead of out of the card. That is the Torch Runner
  over the cost badge at 1280 x 720. The live preview keeps its walk-in out of the card.
- **Momentum's running start is in view** (bf374ca, `signature.ts`): the beat's framing holds the whole run-up and the
  Wedge mate behind it, so the charger walks in building its run-up, then charges. It used to start behind the card
  and burst out of it; kept clear of the card, it stood at the card's edge until its charge. The troop is a little
  smaller in this beat on a phone.
- **A formation's glyph stays below the controls row** (ae480ae): with the card a badge, the troops grow to the top of
  a phone's stage, and the Shield Wall and Wedge glyphs sat under the caption pill. In the preview only, a mark over a
  troop never rises above 78 px from the stage's top.
- Tests: `src/ui/screens/cardDetail/test/sigRoom.test.tsx` (the room, the frame measured again, never during the
  upgrade ceremony), the showcase suites.

## The coordinator's notes from F1-CONTENT

- `hint.sig.aimedShot` says "Stagger or stun".
- **The preview's Stagger shows the stagger, not a push** (`src/render/showcase/signature.ts`): the content's push (0
  in drop 1; the 12 lu floor is gone). The dummy winds up a swing, and the third blow lands inside that windup and
  spoils it: its blow never comes.
- **One stagger, from F1-VIEW's action:** the blow's hit and its zero-length knockback (with `spoiled`) go in one
  `map()` batch, so F1-VIEW's mapper reads them as one `unitStagger`. The stage takes that action by its shape
  (`isStagger`, in the default case: it compiles before and after the action joins `ViewAction`). A view with
  `stagger` reels. A view without it but with the knockback's arc (today's atlas view) takes a knockback of no
  length, which ends a swing short of its impact in the hit pose (4baa8b3: a plain hit never cuts a running swing, so
  the dummy used to finish its blow); any other view plays its flinch. Where the mapper stages no stagger (before
  F1-VIEW lands), the stage staggers the victim itself, once.
- Tests (`src/render/showcase/test/signature.test.ts`): the beat's batch, and one reel per stagger with and without the
  mapper's action.

## Item 5: the nits

- **"Drag the flag"** (`src/ui/hud/HoldFlag.tsx`) leaves after 10 s on screen in a match. Only time on screen counts.
  A press on the flag still ends it for good, and the next match shows it again until then. Test:
  `src/ui/hud/test/flagHint.test.tsx`.
- **The Album's keyword chips** (`src/ui/screens/collection/keywordFilter.ts` `keywordChips`, used by `CardDex.tsx`) are
  sorted by name. A keyword that reads like a class chip of the same sheet, and whose cards all belong to that class,
  is left to the class chip: the sheet says "Siege" once (the two Siege cards, the Wooden Horse and the Battering Ram,
  are siege-class). "Siege Range" stays, because it is its own name with its own cards.

## Checks

- `npx tsc -p tsconfig.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit`: clean.
- `npx eslint` on every changed file: clean.
- vitest on everything F1-UI touched, plus `src/sim/test/golden.test.ts`, `src/content/test/signatures.test.ts` and
  `tests/integrity`: 89 files, 1,250 passed, 1 skipped (at 4baa8b3; `S/sig-ui/vitest-final.log`). The machine's load
  average was 28-50 all afternoon: `hard-rules` hit its own 30 s limit there and passes alone (4/4); goldens 12, 13
  and 15 and `uxFlow` timed out at the 5 s default and pass at `--testTimeout 90000`. After ac30505: `matchSetup`,
  `battleScreen`, `onboarding` and `src/tutorial` green (79).
- **e2e (POLISH's rules): `ui-budget.spec` and `hud.spec` in Chromium, 301 of 301 passed** (27.5 min, 2 workers;
  the production build of ac30505 served from `S/sig-ui/dist` on 8202 through `tests/e2e/playwright.local.config.ts`;
  log `S/sig-ui/e2e4.log`). Earlier runs at load 40-50 timed out across the board, untouched screens included; at one
  worker, hud.spec and every card and Album page passed 54 of 57, and the 3 that timed out passed on rerun on f1-ui and
  on a 2d0da75 build alike.

## Evidence

All under `S/sig-ui/`. Beats are taken on Playwright's fake clock (`shots.mjs beatclock`): the clock is installed
before the first load and paused at the beat, and a frame is taken every 140 ms of stage time, so the frames are
exact on a loaded machine (load 35-50 today). CSS transitions run in real time, so the card is already a badge in the
first frame.

| What | Where | Read |
|---|---|---|
| Raider at 844 x 390 | `boards/f1c_torch_runner_phone.png` (`shots7/clock_torch_runner_phone/`) | the card a corner badge; the raider steps in past it, runs past the shooter, meets the dummy; the card back for Idle |
| Raider at 1280 x 720 | `boards/f1c_torch_runner_desktop.png` (`shots8/`) | the runner steps in right of the card; nothing over the cost badge (before: `boards/beat2_torch_runner_desktop.png`, frame 02) |
| Cover and Shield Wall, 844 x 390 | `boards/f1c8_hide_shield_phone.png` | the friendly dummy and the second shield in view (before: `boards/beat2_hide_shield_phone.png`, it came from behind the tile) |
| Cover and Shield Wall, 1280 x 720 | `boards/f1c_hide_shield_desktop.png` | right of the card |
| Momentum and Wedge, 844 x 390 and 1280 x 720 | `boards/f1c8_tuskback_phone.png`, `boards/f1c9_tuskback_desktop.png` | the charger walks in right of the card building its run-up, the Wedge mate joins, the charge lands; the Wedge glyph below the caption |
| War Cry, 844 x 390 and 1280 x 720 | `boards/f1c8_elk_chieftain_phone.png`, `boards/f1c_elk_chieftain_desktop.png` | the ring sweeps out in view (before: cut by the tile) |
| Phalanx, 844 x 390 | `boards/f1c8_spear_hunter_phone.png` | the shield in front, the glyph below the caption |
| Stagger, 844 x 390 | `boards/f1c_bonker_phone.png`; `boards/f1c_bonker_stagger_zoom.png` (before 4baa8b3) and `boards/f1c9_bonker_stagger_zoom.png` (after) | three blows, the dummy winds up, the third lands in its windup with dust at its feet; nobody slides. Before 4baa8b3 the dummy still finished its kick; after it, the swing ends in the hit pose |
| Reduce motion, 844 x 390 | `boards/f1c_hide_shield_phone_reduce.png`, `boards/f1c_torch_runner_phone_reduce.png` | the badge in one step, the pose and chip only |
| The class rows | `shots7/detail_hide_shield_phone.png`, `shots7/detail_bolas_thrower_phone.png` (and `_desktop`) | Hide Shield: "Weak vs Heavy" only; Bolas Thrower: "Strong vs Support" only |
| The Album's keyword chips | `shots7/album_filters_phone.png`, `shots7/album_filters_desktop.png` | A to Z, no keyword "Siege" (the class chip "Siege" above) |
| The new captions in the bubble | `boards/f1_captions_phone.png`; `shots7/caption_*_staged_{phone,desktop}.png` | Momentum, Hardened, Stagger, Raider (plunder), Aimed Shot: two balanced lines each at 844 x 390 |
| "Drag the flag" | `shots7/flaghint_on_phone.png`, `shots7/flaghint_off_phone.png` | on at Hold; gone 11 s later with the grip still there |
| The captions at 1280 x 720 | `shots7/caption_*_staged_desktop.png` | three balanced lines in the bubble (the Stagger line, the longest) |
| Onboarding matches 1-3 | `shots10/onb-log.txt`, `shots10/onb-m*.png` | see item 3 |

## Open and requests

- **The tray's and the Album's tips keep the measured class rows** (the brief names the card detail only). A player can
  read "Strong vs Anti-heavy" on Hide Shield's tray tip; if that should follow the card detail, it is one call to
  `detailCounterClasses` where the tips build their rows.
- **The Strong line has no list of its cards in data.** The card detail reads it by name (the Weak line has
  `signature.counters`). A `strongCards` list beside `counters` would let the rule drop the name reading; Danish lines
  (v1.1) will need it or their own plural forms.
- **After the f1-view merge**, the stage's `isStagger` check in the default case can become a plain
  `case 'unitStagger':`.
- **Merging with f1-content** (f41990a): `git merge-tree` finds one conflict, `docs/decisions.md`, where both tracks
  append an entry; keep both.
- **Seen, not changed:** at 1280 x 720 the War Cry ring passes over the card's top edge for a moment as it sweeps out
  (a translucent effect; the troops stay clear of the card). The card detail's "Card by card" lists under the class
  rows are the measured matchups and still name, for example, a support Hide Shield beats. They never name a card the
  named lines put on the other side (a probe over the 60 signature cards finds 0 either way,
  `S/sig-ui/cardbycard-probe.txt`), so the brief's rule (classes only) leaves them.
