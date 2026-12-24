# Track SIG-UI report: UI-2, the drop-2 UI (signatures drop 2, Gunpowder and Industrial)

Brief: `docs/signatures/PLAN-2.md` sections 1-5 and 6.5 (the UI-2 row of section 5). Branch `d2-ui` from `orch-check`
b1349a3 in `S/wt-sig-ui`, with orch-check 113930a merged in (cd90347); scratch and evidence `S/sig-ui/d2/`
(S = `/tmp/claude-0/s/448263306536/scratchpad`), lock tag UI2 for heavy jobs and SIGU for captures, ports 8200-8202.

## State (keep current)

| Item | State | Commits |
|---|---|---|
| First-seen captions: a Sapper at your gate (on its telegraph), Focus, Burn, Overrun, the Firing Line, the Square | done | 3900262, 5cf4cd2 (the sim-driven test), the wording pass below |
| The Info preview's beats for drop-2 cards (the `signature` showcase move) | done | 5cf4cd2 |
| The keyword glyphs of the drop-2 families on the chip | done | c639d43, and the Overrun revert after it |
| The Strong and Weak lines on every drop-2 card | checked: no change needed in my files | - |
| The Collection's family filter on drop 2 | checked: data-driven, no change needed | - |
| Screenshots at 844 x 390 and 1280 x 720 on `?dev=1&sig=2`, Lite and Reduce motion | done; the frames led to three fixes | af0282e, 4612acf, 0cc51ef |
| `ui-budget.spec` and `hud.spec` | 301 of 301 pass (Chromium) | - |

Nothing changes on live content: every new path acts only on drop-2 events, drop-2 fields or cards with a drop-2
family (tests below).

## The captions

`src/tutorial/hints.ts` (`SignatureCaptions`), `src/i18n/tutorial.en.json` (`hint.sig.*`).

| Caption | Fires on | Text |
|---|---|---|
| Tunnel | an enemy tunneler's `tunnel { phase: 'surfacing' }` | "Tunnel: a Sapper is coming up at your gate. Meet it there with melee or a gate turret." |
| Focus | `attackStarted.focus` of 2 or more (the second hit in a row) | "Focus: every hit in a row on one target hits harder. Swarms, stuns and staggers reset it." |
| Burn | `statusApplied { kind: 'burn' }` | "Burn: the flames keep hurting for a few seconds and halve healing. Bring down the burner fast." |
| Overrun | `trampled` | "Overrun: it tramples through small and medium troops. Braced and bigger troops stop it." |
| Firing Line | `formed { kind: 'firingLine' }` | "Firing Line: line troops side by side shoot harder over a kneeling front. Shells break it up." |
| Square | `formed { kind: 'square' }` (waits for a line troop on the field when carried) | "Square: line troops close ranks and brace against a charge or a leap. Shoot or shell it instead." |

- Every line keeps drop 1's template, "Keyword: what it does. What stops it." (the copy guide's signature hint row):
  sentence case, no exclamation mark, no em dash. Each says what its chip's rule says, in the rule's own terms (one term
  per concept): Overrun's "small and medium" and "braced and bigger", the Firing Line's kneeling front (only the front
  kneels), the Square against "a charge or a leap". Each fits the bubble in two lines at 844 x 390 (under 95
  characters; a first wording of Overrun and the Firing Line took three).
- **The Sapper warning is urgent.** PLAN-2 6.5 wants it on the telegraph, "so the player can still answer it". It shows
  at the surfacing tick itself: past the calm (no tutorial prompt in the last 10 s) and past the 10 s rest between
  captions, and it replaces a calmer caption that is on screen. It still never shows beside another teaching text (it
  waits while one is up), it waits no longer than the 1.5 s telegraph, and it is never carried to the next match (a
  warning about a Sapper that is gone teaches nothing). The player's own Sapper, and every other phase, fire nothing.
- Rampage and Backstep have no caption: the brief names the six above, and both read on their own (the stack pips, the
  hop).
- Tests (`src/tutorial/test/sigCaptions.test.ts`): each family from its own events (focus 1, a slow, a rampage and a
  backstep fire nothing); the urgent warning past the calm and the rest, replacing Momentum; the wait only as long as
  the telegraph and never carried; a carried Square waiting for a line troop; live and drop-1 content have none of the
  six; and one test drives the real sim: an enemy Sapper spawned on Charge digs in, and the warning shows at the sim's
  own surfacing tick, 30 ticks before it is up, and is still on screen when it breaks out.

## The Info preview's beats

`src/render/showcase/signature.ts` (the beats), `script.ts` and `stage.ts` (the fields they pass through),
`src/ui/components/keyword.ts` (the caption's parts, the same list as render's). Every beat emits the events a battle
does, so the stage runs them through the battle's mapper and the signature overlay: VIEW-2's effects, sounds and poses.

| Family | Card | The beat | Reduce motion |
|---|---|---|---|
| Burn | Lindworm | the breath sets the dummy alight (the status in the hit's batch); six flares on the sim's half-second grid | the burning dummy, held |
| Focus | Steam Driller | three hits in a row with their steps (1, 2, 3: the glow and the climbing whine from the second), the last heavy | the chip only |
| Backstep | Voltigeurs | the dummy steps into reach; each of the three hops back (a 42 lu dash and `backstep`), then they shoot again and all walk back | the chip only |
| Tunnel | Sapper | it steps in 40 lu left of its spot and digs in; its mound runs under the lane (the body hidden); the cracks for the whole 1.5 s telegraph; the breakout and a heavy blow | the four phases where it stands |
| Overrun | Mammoth Matriarch | it steps in 48 lu left; two small foes of its age (Bonkers) stand in its way; it walks through them (`trampled` and the trample's blow each) and stomps the dummy | the chip only |
| Rampage | Hydra | two small foes of its age (Hoplites) step up in front of the dummy and fall to its bites; a stack each (it grows and roars); then the raging bite on the dummy | the two stacks, held |
| Spotting | Flare Spotter | the age's long gun (the Trench Mortar) stands behind it; the flare marks the dummy; the gun lobs a spotted shell on the mark (the dotted arc) | the marked dummy, held |
| Firing Line, then the Square | Fusilier, Carbineer | a second of the card steps in behind; the line forms (the front kneels) and both fire; the age's charger (Cuirassier, Steam Golem) comes in at the charge; the line becomes the Square in one batch as the caption moves on; it fires into the charge; the charge breaks on the braced front (the run-up ends, a plain blow, no knockback); the charger is gone, the Square opens | the line, then the charger at the line with its pip and the Square, held |

- **One part per formation.** A role chip no longer repeats the family: the Fusilier's family is the Firing Line, so its
  role chip says "Forms: Square" and its caption's parts are the Firing Line, then the Square (`unitKeywords`; render's
  `formationShow` skips the same formation). The tray's inline label reads the same function, so it follows.
- **Framing.** No drop-2 beat widens the stage more than drop 1's widest beat other than Momentum (1.27 x, the
  Sabertooth's Pack): the Sapper 1.24, the Voltigeurs 1.22, the Matriarch 1.15, the Flare Spotter 1.14, the line troops
  1.10. A hero that starts further left (the tunnel, the overrun) and the gun start inside the beat's framing.
- **Length.** Every drop-2 signature move ends under 8.5 s (drop 1's longest is 7.2 s): Focus shows three hits, the
  Square's charger comes in from just past the edge, and the dummy walks back while the Square opens.
- **Seen in the frames, then fixed** (af0282e, 4612acf): the Cuirassier's drawn horse covered the whole Firing Line at
  contact, and the Trench Mortar's crew stood on the Flare Spotter. The charger now stops with its drawn front (1.1 of
  its body past its centre) at the bayonets, 12 lu from the front man, a row back in depth so the braced line draws
  over it: at both sizes the line stands with its bayonets levelled into the reared horse, and the Steam Golem's blow
  still reaches. The gun stands 22 lu behind the spotter, and the Voltigeurs' hop lifts 12 lu. In Reduce motion the
  dummy fades out before the charger fades in at the line (0cc51ef; the next move fades it back).
- **The stage** passes `focus` on `attackStarted`, `spotted` on `projectileFired` and burn ticks as `hit { burn }` (no
  flinch, no dummy count); it shows a tunneler again once it is no longer under (the overlay hides it and leaves the
  showing to the view's owner, which the battle view does by culling every frame); and a tap that cuts a beat short
  clears drop 2's state with drop 1's (flames, phases, tumbles, rage, spotted arcs, hops), so the next move starts at
  the body's own size.
- Tests (`src/render/showcase/test/signature.test.ts`): every drop-2 troop with a beat family gets its beat and the
  same parts as the UI; no drop-1 card gets a drop-2 beat; the widening and length bounds above; each beat's events
  (the burn in the blow's batch and six ticks 500 ms apart; focus 1-3; three hops of 42 lu, then three shots; the four
  phases with the 1.5 s telegraph; two tramples; two deaths with stacks 1 and 2; the mark and a spotted arcing shell;
  the line into the Square in one batch, no charge blow, no knockback); Reduce motion with no walk, dash, shot,
  attack, pop, trample, hop or burn tick; and the stage plays each drop-2 beat to its end, hides the Sapper only while
  under, leaves no extra actor, rage, tunnel or flames behind, and grows the Hydra with its stacks.
- **The stale stagger test.** With F1-VIEW's mapper on orch-check, the stage's stagger test added a second
  `unitStagger` to the real one and failed before this job. Both branches fixed it; d2-ui keeps the version whose
  mapper path is the real mapper (no action added) and whose stage path filters the action out.

## The keyword glyphs

`src/core/keywordGlyphs.ts`. Seen at chip scale beside drop 1's (ai-tells rules 1 and 2), three of SIG-VIEW's drop-2
glyphs were icons any app has; each is redrawn from what its troop does, in drop 1's style and line weights.

| Family | Before | After |
|---|---|---|
| Focus | a target with an arrow in its gold heart | the Steam Driller's bit boring into an armour plate, sparks where it bites |
| Backstep | a U-turn arrow | a Voltigeur leaning back from the fight, its musket still levelled and firing, the dash of its hop behind it |
| Spotting | an open eye | the Flare Spotter's star shell bursting over the foe it marks, in the brackets the battle snaps on it |
| Burn, Tunnel, Overrun, Rampage, the Firing Line | kept | kept |

Overrun was tried too: SIG-VIEW's "hoof" reads as a stamping boot. Four drafts of the Matriarch's foot (folds, nail
arcs, gold nails, a flared or straight column; `S/sig-ui/d2/glyphs/var4-6*.png`) read as a jar, a bell or a bin at
18-22 px, so the stamping glyph stays: at chip size it says "stomp", which is what Overrun does.

The board (`S/sig-ui/d2/glyphs/board_glyphs_d2.png`) shows each at the phone chip's 18 px badge, the desktop's 22 px
and enlarged, before and after, the after in greyscale, and every chip of both drops in one row at both sizes, in
colour and in greyscale.

## The Strong and Weak lines

Probe over all 43 drop-2 signature cards (the 40 of Gunpowder and Industrial and the three showpieces) on the merged
tree (`S/sig-ui/d2/probe_sw.txt`):

- Every card has its sig text, its Strong line and its Weak line: no raw key.
- The class rows beside them (F1's `detailCounterClasses`) never contradict a named line. With F1-CONTENT's "Armored"
  sweep merged, "the Armored Car" and "the Armored Train" in the Steam Driller's, the Harpoon Gunner's and the Riveter's
  lines now read as their cards.
- Live content keeps every class row (215 of 215).
- One omission, no request: the Flare Spotter's Strong line names the player's own Trench Mortar ("Letting the Trench
  Mortar shell a marked target beyond its range"), so its Weak row drops "Ranged" although its Weak line names an enemy
  Trench Mortar. F1's rule drops a class whenever the other line names a card of it; letting a row keep a class its own
  line names would also bring back the Boulder Hurler's "Weak vs Infantry", which F1 removed on purpose, so the rule
  stays as it is.
- Pairing lines: F1-CONTENT's new Strong lines teach pairings ("Slowing a Tuskback for your Spear Hunters"), and the
  name reader took the player's own Spear Hunters for a named target, so a class row could drop their class (also the
  Tragic Chorus's Phalangites and the Longbowman's Pikemen). The coordinator fixed it on orch-check 0530d59:
  `readsName` (`src/ui/screens/model/cards.ts`) skips a name right after "your" (`OWN_BEFORE`), with an assertion in
  `src/ui/screens/cardDetail/test/signatures.test.tsx`; it merges cleanly with `d2-ui`.

## The Collection's family filter

`src/ui/screens/collection/keywordFilter.ts` is data-driven. On drop 2 the sheet has 40 keyword chips (28 on drop 1),
sorted by name; none has a class chip's name and no name repeats (`S/sig-ui/d2/probe_album.txt`). "Stagger" (F1-CONTENT's
rename of Shove) sorts in its place.

## Checks

On the final tree (0cc51ef) unless said:

- `npx tsc -p tsconfig.json --noEmit` and `npx tsc -p tsconfig.node.json --noEmit`: clean.
- `npx eslint` on every file this job touched: clean.
- Vitest over `src/render`, `src/ui`, `src/tutorial`, `src/core`, `src/i18n`, `src/sim/test/golden.test.ts` and
  `src/content/test`: 130 files, 2,771 tests, all pass. (After the merge, the card detail's name-reader test was given
  a line of its own: F1-CONTENT's Bolas Thrower line now names the Spear Hunters it helps.)
- `ui-budget.spec` and `hud.spec` in Chromium (`tests/e2e/playwright.local.config.ts`, 2 workers, a production build
  of af0282e on port 8202): 301 passed in 32 minutes. The two later commits change only drop-2 beats, which the live
  content these specs play never reaches (the beat tests prove live content has none). A first run at load 42-46 was
  stopped after 87 passed and 5 load-sensitive failures, when the kernel killed a process for memory while two e2e runs
  overlapped; the full rerun at load 12-20 passed everything, those 5 included.

## Evidence

All under `S/sig-ui/d2/` (S = `/tmp/claude-0/s/448263306536/scratchpad`), taken on `?dev=1&sig=2` through
`capture.sh` (tag SIGU) with `S/sig-ui/shots2.mjs`, Playwright's fake clock for the beats (a frame every 160 ms of
stage time).

- The beats, as boards: `boards_<card>_phone.png` (Lindworm, Voltigeurs, Sapper, Matriarch, Hydra, Flare Spotter),
  `boards_<card>_desktop.png` (Lindworm, Steam Driller), `boards2_*` (the retakes after the layout fix: Flare Spotter
  and Voltigeurs at both sizes, Steam Driller and Carbineer on the phone), `boards3_*` (the line troops after the
  charger moved to the bayonets), `boards_<card>_phone_reduce.png` (Sapper, Hydra, Fusilier, Lindworm, Flare Spotter).
  The frames: `shots/clock_<card>_<phone|desktop>[_reduce|_lite]/`.
- The Album: `shots/album_filters_phone_final.png` and `album_filters_end_phone_final.png` (the sheet's 40 chips),
  `album_tunnel_phone_final.png` (filtered), `album_tip_desktop_final.png` (the Fusilier's tip: "Firing Line" and
  "Forms: Square").
- The card details: `shots/detail_<card>_<phone|desktop>.png` for the eight cards, and the rules:
  `detail_fusilier_rule_phone.png`, `detail_fusilier_formsrule_phone.png`, `detail_sapper_rule_phone.png`.
- The captions in the battle's bubble: `board_captions_phone.png` (all six), `board_captions_v2.png` (Overrun and the
  Firing Line after the two-line pass, phone and desktop), `shots/caption_*_staged_*.png`.
- Glyphs: `S/sig-ui/d2/glyphs/board_glyphs_d2.png` (the board), `before.png`, `after1.png`, `var*.png` (the drafts,
  Backstep's a-h, Focus's a-b, Spotting's a-b, Overrun's b-f).
- Probes: `S/sig-ui/d2/probe_sw.txt` (the Strong and Weak lines), `probe_album.txt` (the filter),
  `probe_beats.txt` (widening and lengths), `probe_your.txt`, `probe_alt.txt` (the class-row rule).

## Open and requests

- VIEW-2's question on the Burn number (its report, note 3): UI-2 keeps it as VIEW-2 made it, the ticks rolled into one
  small number per troop. The flames and the pip carry the burn; the small number says it is doing damage.
- No change requests: everything this job needed was in its own paths.
- **For Danish (v1.1): the own-troop marker must be translatable.** The name reader's "your" skip (`OWN_BEFORE`,
  orch-check 0530d59) is English only. When the lines are translated, the word or words that mark the player's own
  troops before a card name ("din", "dit", "dine" for "your") need to come from i18n (a key per language, for example
  `ui.card.sig.ownBefore`, holding the possessive forms), or the lines need a marker of their own; otherwise a Danish
  pairing line reads its own troops as targets again and a class row drops their class.
- REVIEW job 10's quiet window: one `tsc` run (about a minute, around 22:05 UTC) went outside `heavy.sh`; reported to
  the coordinator, who told REVIEW to discount 22:04-22:07 UTC.
