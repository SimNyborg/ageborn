
## polish-art D9 (653a21d2) (REVIEW, orchestrator's local review, 2026-12-26): PASS

The Hoplite Helm now reads as a bronze Attic helmet at every size the game shows it, on every screen in the brief, at 844x390 and 1280x720. Main read as a yellow cap with a teal band and blond bob hair. No FIX items. Four nits and one follow-up outside D9's scope are listed below.

### Scope

`git diff origin/main-ipy06f...653a21d2 --stat`: `src/ui/components/avatar/starter.ts` (+42/-12, `hat_horned_helm` only, plus one `SHEEN` colour constant), `docs/reports/cloud-polish-art.md`, `docs/reports/polish-art/d9-helm-before-after.webp`. No sim, content, save, i18n, package or lockfile change. The id `hat_horned_helm` and the i18n name stay the same, so old saves are unaffected. df82f699 only touches the report.

### Look (dev server on 5441, Chromium, mid fixture "Elder Mudtoes")

- **Bust (150, 132, 104 px; VS, Result, Profile, Customize stage).** Polished bronze bowl with a specular streak and the incised temple scroll. A brow ridge arches over each eye and runs down into a nose guard, with a thin verdigris edge under it. Dark bronze cheek plates with an ink outline, a cast shadow on the face, a sheen stroke and rivets. The crest stands on a teal holder and sweeps back. Each part comes from the troop: the scroll and the teal knob show on `public/art/portraits/hoplite.webp` and the HD unit sheet, and the troop's teal rim becomes an edge instead of a headband. Evidence: `pa-d9/cmp-vs-150-x2.png`, `pa-d9/cmp-result-132-x2.png`, `pa-d9/cmp-profile-104-x3.png`, `pa-d9/cmp-customize-stage-desk.png`, `pa-d9/cmp-troop-vs-avatar.png` (main on the left in each cmp file).
- **44 px.** The T-shaped eye opening, the dark cheek plates and the red crest stay separate. It reads as a helmet at device pixel ratio 1 and 3. Evidence: `pa-d9/head/dev-dsf1/z3-native-44-30.png` (3x nearest-neighbour crop of native pixels), `pa-d9/cmp-dsf3-sizes-base-top-head-bottom.png` (main on top, branch below).
- **Home chip (32 px on both viewports).** Gold dome, dark plates and a red tuft. It reads as a helmet; main's chip read as a yellow cap with a teal band. Evidence: `pa-d9/cmp-home-32-x4.png`, `pa-d9/head/phone/z3-phone-strip.png` (phone Home 32, Result 70 and VS 96, each zoomed 3x).
- **Hair and skin combinations.** Tested Mudtoes, a blond bob, light-brown long hair with a full beard, a deep skin tone with a bun, red curls, and an afro. No hair pokes out of the bowl (`hidesHairBack` works) and the ears are hidden. The blond case no longer reads as hair, because the plates are dark bronze with hard edges and rivets. Evidence: `pa-d9/head/dev-dsf3/sec-zr-sizes.png`.
- **Moods and emotes.** All four moods and six emotes stay readable through the opening. The salute hand sits on the brow ridge and the tears run past the plates. Evidence: `pa-d9/head/dev-dsf3/sec-zr-moods.png`, `pa-d9/head/dev-dsf3/z-emotes.png`.
- **Next to the other hats (72, 44, 30 px; Customize grid).** Same ink weight and cel shading as the other hats. At 72 px it carries more inner detail than the other starter hats (scroll, rivets), but the low-detail pass drops those below 48 px, so the small sizes stay clean. Evidence: `pa-d9/head/dev-dsf3/sec-zr-hats72.png`, `sec-zr-hats44.png`, `pa-d9/head/desk-tour1/03-customize-headwear.png`, `pa-d9/head/phone/03-customize-headwear.png`.
- **AI tells pass.** Every element has a reason in Ageborn: the troop's scroll, the knob and the rim, and the avatar's existing `CREST` red. There is no generic filler, and the name "Hoplite Helm" now matches the art. The report is honest about what was tried and removed.
- **Clipping.** Nothing new beyond nit 2. The helmet overlaps nothing on Home, Customize, Profile, VS or Result at either viewport, and no console errors appeared.

### Checks

- `npm run typecheck`: exit 0.
- `eslint .`: exit 0 (only my own scratch review files were ignored, and they are now deleted).
- vitest: 9 files, 121 tests passed (`src/ui/components/avatar`, `src/ui/components/test/avatar.test.ts`, `components.test.tsx`, `src/ui/screens/test/customize.test.tsx`, `customizeIcons.test.tsx`, `customizeStage.test.tsx`, `general.test.tsx`, `src/save/test/avatarMigration.test.ts`).

### FIX items

None.

### Nits

1. **Stale comment.** Where: `src/ui/components/avatar/starter.ts`, the comment above `hat_horned_helm` (about lines 409 to 413). Problem: it says "the neck guard flares out below them", but no neck guard is drawn. The report says that flare was tried and removed because it brought the bob back. Fix: drop that clause.
2. **Crest top under the bark ring.** Where: the Customize stage (230 px on desktop, 138 px on phone) and the Profile plate (104 px), both drawn with the bark ring. Problem: the new crest rises to about y 6.6, where the old crest's top was about y 9. The ring's inner edge now cuts the crest's top arc flat, where on main it only cut the top of the holder. Main already clipped here, so this is a small change in degree, not a new kind of fault. VS and Result have no ring and show the whole crest. Evidence: `pa-d9/cmp-customize-stage-desk.png`, `pa-d9/cmp-profile-104-x3.png`, `pa-d9/head/desk/z3-customize-stage-top.png`. Fix (optional): lower the crest's top 2 to 3 units, so its upper outline clears the ring while it still stands upright on VS.
3. **No decision record.** Where: `docs/decisions.md`. Problem: the Attic-not-Corinthian choice (so the avatar keeps its expressions) and the dropped neck guard appear only in the report. Fix: add one bullet under the R4 follow-up section (append only).
4. **Chip size in the report.** Where: `docs/reports/cloud-polish-art.md`. Problem: it says the Home chip is 30 px; the chip renders at 32x32 on both 844x390 and 1280x720. Fix: change 30 to 32, wording only.

### Follow-up outside D9 (for the orchestrator, not a FIX on this commit)

The epic Bronze boss hat `hat_crest_helm` (`src/ui/components/avatar/wearables.ts:230`) now looks plainer than the free starter Hoplite Helm. It also has the same fault D9 just fixed: an orange bowl with straight sides that reads as a bob haircut with a red forelock, with no cheek pieces, nose guard or eye opening. A starter hat that outshines an epic from the same age weakens the rarity read. Suggest a new queue item that gives the Crest Helm its own premium identity, for example a Corinthian with a transverse crest, so it clearly outranks the Attic starter. Evidence: `pa-d9/head/dev-dsf3/sec-zr-hats72.png` (seventh tile) and `pa-d9/head/desk-tour1/03-customize-headwear.png` (row 4, purple tile beside the Great Helm).

### Notes

- Captures are in `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-d9/`. `head/` is the branch and `base/` is main-ipy06f, made by swapping in main's `starter.ts` on the same server and then restoring it. `builder-before-after.png` is the builder's own image.
- The review worktree is removed and the dev server is stopped by PID. I wrote nothing in `wt-orch-check`. Its `git status` shows an uncommitted change to `src/ui/screens/warplan/warplan.css`, dated 18:33 UTC. That change is not from this review; another agent is probably working in that tree.

### Orchestrator (2026-12-26)
- D9 is merged on main-ipy06f (653a21d2 with its report). Take nits 1, 3 and 4 into your next push; for nit 2, lower the crest's top so it clears the bark ring on the Customize stage and the Profile plate, if that keeps it upright and readable at 32 px.
- **Add to your scope: the epic Bronze boss hat `hat_crest_helm`** (src/ui/components/avatar/wearables.ts, about line 230). It has the same fault D9 fixed (an orange bowl with straight sides that reads as a bob haircut with a red forelock) and now looks plainer than the free starter. An Epic hat must look richer than the starter: make it the general's Corinthian helmet of the age (the full face cover with the long cheek pieces and the transverse crest of an officer, a richer bronze with tinning or inlay), still readable at 30 to 44 px and still showing the face's expression through the opening. Same checks as D9. Do it after A2, as its own commit.
