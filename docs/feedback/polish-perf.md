
## Orchestrator: one more item for your scope (2026-12-26)
The R5 release review found that about 82% of R5's first-load growth is drop 3's VIEW-3 view code, switched off for every player (src/visuals/effects/signatureRecipes.ts in the index chunk, src/render/hardlightScreens.ts, src/render/signatureFeel.ts's drop-3 parts and the like). Take it after D13, or together with D14's pattern if it fits: load drop 3's view code only with drop 3's switch (dynamic import), measure the eager JS before and after, and keep the drop-3 dev previews and the VIEW-3 tests working unchanged.

## polish-perf D14 (23f4b20e) (REVIEW, orchestrator's local review, 2026-12-26): PASS

Reviewed 23f4b20e (report d31ad090, branch `polish-perf`) against `main-ipy06f` f95ca19b, in detached worktrees under
`rev7/` with the shared `node_modules` (both lockfiles match it). The worktrees have been removed.

### What was checked

**Code.**
- **The switches gate the import.** `app/lazyPacks.ts` imports `founder/pack.ts` only when `content.founder.phase` is
  not `'off'`, and imports `signatureDrop3.ts` only when the content has a drop-3 card. `boot` starts the load next to
  the save load and awaits it before the first screen. Nothing eager imports the moved modules: grep finds no static
  importer outside the pack and the dev founder sheet, and the build has no INEFFECTIVE_DYNAMIC_IMPORT warning for
  either chunk. The pack chunk's source map lists exactly founderArt, the four founder screens, `model/founder` and
  `pack.ts`. The drop-3 chunk holds only `signatureDrop3.ts`.
- **The beats moved unchanged.** A line diff of the code removed from `signature.ts` against `signatureDrop3.ts`
  shows the whole beat body identical. The only changes are new `export`s, the `DROP3_BEATS` table, `maxX` taken out
  of `signatureShow`, and calls routed through `drop3?.` / `d3()`. A drop-3 beat can only exist in a plan built after
  the beats are loaded, so `d3()` cannot throw at play time.
- **The founder wrappers give the off answers.** Before the pack loads, the wrappers in `founder/lazy.ts` return
  exactly what `model/founder.ts` returns with the switch off (`founderShown` false, `founderOf` null, `wornFrame` is a
  Codex or service frame else `'none'`, `founderSpecial` all null). `isFounderTitle` is the model's own one-liner.
  `founderUiNeeded` uses `phase !== 'off'` without the `closesAt` check, so it errs on the side of loading.
- **No flash, no race.** The slots read the pack synchronously, and the pack is installed before the first render, in
  `boot` and behind `ready` on `dev/screens`. Vite's preload helper resolves the import only after `pack-*.css` has
  loaded, so the founder styles are never late. founder.css now loads after the eager CSS, but every rule it shares a
  class with (`.fd-step__gift .result-rank__worn`, `.result-reward__icon .fw--mini`) has higher specificity, so the
  later order changes nothing. `installFounderArt` clears the frame URL cache.
- **Save.** `src/save` and `src/meta` are untouched. `repairFounder` in the save schema and meta's founder rules stay
  in the boot bundle, so a save that carries `founder` still loads and keeps it with the switch off. The founder save
  tests (`founderMigration.test.ts`: "the schema never erases a Founder", the keepsake tests) pass.
- **Layering and determinism.** `app` imports `render` and `ui`, and `dev` imports `app`, both allowed. No change in
  sim, ai, meta, core or content. The only new mutable state is in render and ui.

**Measured** (production builds, `vite build`, gzip -9; decimal kB):

| | base f95ca19b | D14 23f4b20e | change |
|---|---|---|---|
| Eager JS (entry + modulepreload), raw | 5,416.5 kB | 5,402.8 kB | -13.7 kB |
| Eager JS, gzip -9 | 1,587.5 kB | 1,585.1 kB | -2.4 kB |
| Eager JS files | 54 | 61 | +7 (ProfileArt, avatar, counter, inputQuiet, lazy, path, release) |
| Eager CSS raw / gzip | 657.5 / 128.7 kB | 651.6 / 127.4 kB | -5.9 / -1.3 kB |
| Lazy chunks | none | `pack` 12,053 B JS (5,192 gz) + 5,890 B CSS (1,981 gz); `signatureDrop3` 8,772 B (3,170 gz) | |
| Time to Home, returning profile, cold cache, CPU 4x, 6 interleaved runs each (quiet lock) | median 2,193 ms | median 2,194 ms | none |

These numbers match the builder's report: theirs are in KiB, and the deltas agree. In the head eager chunks, grep
finds no founder screen strings (`fd-welcome`, `fd-card`, `fw-stencil`, `founder.welcome`). The base eager chunks
contain all of them.

**Playwright** (Chromium /opt/pw-browsers/chromium, `vite preview` on 5451 base / 5452 head, then dev servers on the
same ports; all servers stopped by PID):
- **Switches off, production preview.** I opened a first launch, then a returning profile (past onboarding, plain
  reload to Home), then Profile, then Settings. Home loaded every time. No `pack-*`, `signatureDrop3-*` or founder
  file was requested on head, and there were no console errors on either build.
- **Founder switch on, production preview** (`?dev=1&founder=1#screens/<v>/mid/<vp>`). I checked eight variants at
  844x390 and at 1280x720: welcome, home, profile-2, profile-3, result-1, result-3, customize and settings. Head
  requests `pack-*.js` and `pack-*.css`. The same founder test ids render on both builds, and so does the ribbon
  hand. Pixel diffs against base: 0 px on customize, settings, welcome-844 and result-1-844. Everything else differs
  only in animated parts: the waving flag on Profile, the Home island, and the Result wallet pill. A timed capture
  shows the wallet pill on the same schedule in both builds (visible at 2 s, gone by 4 s); it differed only because
  head reached the step later in one cold load.
- **Drop 3, dev server.** With plain `/`, head boots to Home with no `signatureDrop3.ts` request and
  `drop3BeatsLoaded()` false. With `?dev=1&sig=3`, head requests `src/render/showcase/signatureDrop3.ts`, the beats
  are loaded at Home, and the plans plus normal and Reduce-motion scripts for every unit of
  `contentFor({ signatures: 3 })`, built in the page through the app's own module instances, hash to
  `86fb73ad6e669911`. That is the same hash base gives, with Fuse and Dive beats present.

**Plans and scripts, Node.** I dumped showcase plans and normal plus Reduce-motion scripts for every unit, power,
turret and fort of the live, drop-1, drop-2, drop-3 and `drop3ShowContent` content, in both trees. Head with the
beats loaded is byte-identical to base on all five. Head on a fresh module graph without the beats is identical to
base on live, drop 1 and drop 2, and differs only on the two drop-3 contents, as designed.

**Gates (head).**
- `npm run typecheck`: pass.
- `npm run lint`: pass.
- Vitest, 98 files passed and 1 skipped, 1,005 tests passed. The files: `src/render/showcase`; the showcase, staging
  and drop-3 render tests; founder, founderLazy and cardShowcase; `ui/components/avatar` and avatar; cardDetail
  signatures; all of `src/save`; all of `src/app`; meta and content founder; `tests/integrity` layers, founderSwitch,
  lint-rules, determinism and hard-rules.
- A verbose run of `layers.test.ts` (the import-graph test, all 8 cases), `founderSwitch`, `lazyPacks`,
  `founderLazy` and `signatureLazy`: 23 of 23 pass.

### FIX items

None.

### Nits

1. **Boot leaves the pack promise floating for a moment** (`src/app/boot.ts`, `const packs = loadLazyPacks(...)`).
   With a switch on, if the import rejects while the save is still loading, the browser reports an unhandled
   rejection before `await packs` handles it. If `saveStore.load()` or `settleAbandoned` throws, `packs` is never
   awaited at all. Base would fail the boot the same way on a failed eager chunk, so this is only about the stray
   console error. Fix: add `packs.catch(() => {})` right after creating it and keep `await packs` (or load the packs
   and the save in one `Promise.all`).
2. **Two comments in `signature.ts` say things the code does not do.**
   - The header says the exports that `signatureDrop3.ts` reads are "marked 'drop 3 shares'", but no export carries
     that mark: grep finds only the header.
   - `installDrop3Beats`'s doc says `signatureDrop3.ts` calls it when it loads; it is `loadDrop3Beats` that calls it.

   Fix both comments, or add the marks.
3. **Nothing guards the "no top-level await" decision.** A future top-level `await` in any module, dev pages
   included, silently turns Rolldown's chunk merging off and costs about +12 kB gzip of eager JS (the builder's own
   measurement), more than D14 saves. A small integrity test that scans `src` for a top-level `await` would keep the
   gain. Optional.
4. **The founder looks are not drawn when the switch is off.** Recorded only; nothing to change now.
   - What changed: with phase `'off'`, a save that already wears the Cornerstone frame, the Cave Wall banner or the
     Founder title now draws differently. It gets the default banner, no ring art on Home's hub chip and VS, and the
     ochre ribbon without the hand. Base drew the founder art there, and only Profile's ring went through
     `wornFrame`. The save data itself is kept.
   - Why it is fine today: such a save can only exist after a build with the switch on. None has shipped (the
     founder save version registers only with the switch on), and "nothing is shown" with phase off is what
     `content/founder.ts` says.
   - Later: if the switch ever goes back to off after launch, decide then whether the looks should still draw. If
     they should, also load the pack for a save that has founder data.
5. **Builder's question (the Vitest setup file):** acceptable.
   - Loading both packs up front matches the app with the switch on, and the three new tests cover the lazy path on
     fresh module graphs.
   - The cost is that every test file, sim, ai and tools included, now imports the founder screens and the beats.
     The builder measured that at 4 to 10 % of summed test time; worth noting in the decision, not changing.

### Orchestrator (2026-12-26)
D14 is merged on main-ipy06f. Take nits 1 and 2 (the floating pack promise, the two comments) with your next push; nit 3 (a guard against top-level await) is welcome if cheap.
