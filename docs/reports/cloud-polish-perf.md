# POLISH-PERF: memory and load-time follow-ups D12, D13 and D14 (cloud report)

READY FOR REVIEW 23f4b20e (D14)

Branch `polish-perf`, from `main-ipy06f` at f95ca19b. One fix per commit: D14, then D12, then D13. Base numbers are
from a production build of f95ca19b in a separate worktree; head numbers from the same commands on this branch.

## D14: switched-off code out of the boot bundle

### What changed

- **Drop 3's showcase beats** (Fuse, Dive, the hardlight wall's EMP scene, the Heal variants, the primed bait) moved
  unchanged from `src/render/showcase/signature.ts` to `src/render/showcase/signatureDrop3.ts`. `signature.ts` keeps
  the plan types and the family lists, calls the beats through an installed table, and exports `loadDrop3Beats()` (a
  dynamic import) and `needsDrop3Beats(content)` (a card with a drop-3 family, a Heal variant, a primed signature or a
  hardlight Cover). Until the beats are loaded a drop-3 card stages no beat, as on content without drop 3.
- **The founder screens** (`FounderCard`, `FounderWall`, `FounderSkinPick`, `FounderWelcome`, `founder.css`), their
  model (`model/founder.ts`) and the founder looks (`components/avatar/founderArt.ts`) load as one pack
  (`src/ui/screens/founder/pack.ts`) through `src/ui/screens/founder/lazy.ts`. The screens read the model through thin
  wrappers in `lazy.ts`: once the pack is in, each is the model's own function; before that, each gives the model's
  answer for a switch that is off. The places where the screens drew founder components draw slots
  (`founder/slots.tsx`) that render the pack's component once it is loaded. `ProfileArt.tsx` no longer imports
  `founderArt.ts`; the pack installs the Cornerstone frame, its stone colour, the Cave Wall banner and the Founder
  ribbon's hand with `installFounderArt` (and clears the frame URL cache).
- **The app loads what its content needs** (`src/app/lazyPacks.ts`), started in `boot` beside the save load and
  awaited before the first screen: nothing for the live content (founder `phase: 'off'`, `LIVE_SIGNATURE_DROP = 0`),
  the founder pack when the founder switch is on, the drop-3 beats for a drop-3 content (the dev `?sig=3` preview).
- **Dev pages:** `dev/screens` loads the packs for the content it previews; `dev/founder` installs the founder pack.
- **Tests:** the test files are unchanged. A Vitest setup file (`tests/setup/lazyPacks.ts`) loads both packs up front,
  so every unit test sees what the app sees with the switches on. New tests check the lazy path on a fresh module
  graph: `render/showcase/test/signatureLazy.test.ts`, `ui/screens/test/founderLazy.test.ts`,
  `app/test/lazyPacks.test.ts`.

### Decisions where the brief left a choice

1. **Meta, save, content and app founder code stay eager** (`meta/founder.ts` 3.8 kB, `save/founder.ts` 1.1 kB,
   `content/founder.ts`, `app/founder.ts` 0.2 kB; about 5 kB of the 16 kB). They run synchronously inside the
   deterministic pipeline on every save load (the founder repair in the save schema), every win (`addFounderWin`),
   every timer tick and every new save, and each returns at once with the switch off. Loading them lazily would mean a
   mutable registry inside `meta` and `save`, and a missed load would silently skip a Founder's reward or drop a
   founder field on load. Not worth 5 kB. The reviewer's own fix named the screens and model.
2. **`FounderStage` stays in `ResultScreen.tsx`** (it uses Result's own `RewardRow`, `FrameSwap` and timing); it now
   draws the wall and the skin pick through the slots. A founder step only exists with the switch on.
3. **A Vitest setup file rather than changed tests.** The beats and the founder model are synchronous, and the tests
   call them on switch-on content without booting the app. Preloading in the setup keeps every test file unchanged
   and matches the app with a switch on; the new tests cover the lazy path. Cost: the setup shows as 4-10 % of the
   summed test time.
4. **No top-level await anywhere in the build.** The first D14 build had *more* eager gzip than the base (+12 kB,
   95 files): `dev/screens/page.tsx` had a top-level `await` (pre-existing), and Rolldown disables its chunk merging
   for the whole build when any module has one. With the two new dynamic entries the boot bundle shattered into small
   shared chunks. Without the TLA the base build's eager JS is the same size to the byte (checked), and the D14 build gets the merging
   back. The page now renders after a `ready` promise. Recorded in `docs/decisions.md`.

### Measured (production build, `vite build`; `vite preview`)

| | base f95ca19b | D14 | change |
|---|---|---|---|
| Eager JS (entry + modulepreload), raw | 5,289.6 kB | 5,276.1 kB | -13.5 kB |
| Eager JS, gzip -9 | 1,554.0 kB | 1,551.7 kB | -2.3 kB |
| Eager JS files | 54 | 61 | +7 |
| Eager CSS, raw / gzip | 642.0 / 125.9 kB | 636.3 / 124.5 kB | -5.7 / -1.4 kB |
| JS decoded before Home (resource timing) | 5,563,212 B | 5,549,451 B | -13.8 kB |
| Time to Home, CPU 4x, median of 5 (round 1 / round 2) | 2,124 / 2,173 ms | 2,103 / 2,230 ms | within noise |
| Main-thread task time to Home, median | 2,452 / 2,520 ms | 2,532 / 2,531 ms | within noise |

Time to Home: a returning profile (past onboarding), a cold cache per run, 1280x720, Chromium with CPU throttling 4x,
`[data-screen="home"]` first in the DOM (MutationObserver), 5 runs per round. The lazy chunks: `pack-*.js` 12.1 kB
(+ `pack-*.css` 5.9 kB), `signatureDrop3-*.js` 8.8 kB; neither is requested with the switches off (checked on the
preview and on the dev server; `?dev=1&sig=3` requests `signatureDrop3.ts`). In the eager chunks `signature.ts` went
from 32.3 to 24.4 kB minified. The 7 extra eager files are shared chunks Rolldown keeps apart because the packs import
them too (ProfileArt, path, keys, release, ...); all are modulepreloaded in parallel.

Honest summary: the switches now keep about 19 kB raw (3.7 kB gzip) of JS and CSS out of the boot, and a player with
both switches off never downloads the founder or drop-3 code. Time to Home does not move measurably, as the review
predicted.

### Behaviour unchanged

- Showcase plans and scripts (normal and Reduce motion) for every unit of the live, drop-1, drop-2 and drop-3 test
  content: a JSON dump from the base worktree and from this branch is byte-identical (760,775 bytes).
- Founder screens: screenshots through `?dev=1&founder=1#screens/<variant>` at 844x390 and 1280x720 (welcome, Profile
  with two and three hands, Result hands 1-3, Customize, Settings, Home), plus plain Home, Profile and Settings, base
  against head: identical apart from the live Home island, the waving flag on Profile and a 1 px scroll offset of the
  Result rewards list (its smooth scroll), which differ between two runs of the same build too.
- Unit tests: `src/ui`, `src/render`, `src/app`, `src/dev` and `tests/integrity` pass (3,154 tests).

## D12: era ambience beds

Not started yet.

## D13: per-family cloud sets

Not started yet.

## Not done

- D12 and D13 (next commits).

## Questions for the reviewer

- Is the Vitest setup file acceptable as the way the unchanged tests meet the lazily loaded code (decision 3)?
