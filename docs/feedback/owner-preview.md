
## owner-preview (7633e683) (REVIEW, orchestrator's local review, 2026-12-26): FIX

Two FIX items. The live build is safe: it is byte for byte the same as main-ipy06f's. In a normal browser the preview kept every write behind `ageborn.preview/`, across every link, a real battle, setting changes, the reseed button, and older, newer and corrupt live saves. But if the storage swap fails, the preview carries on and writes the owner's live save. And a hung preview step can still fail the deploy job.

### What I checked and found

1. **Live build.** I ran `vite build` on main-ipy06f (f95ca19b) and on 7633e683. `diff -rq -x '*.map'` finds no difference in 3,714 files. Both builds have 103 JS chunks. The eager JS is 54 files and 5,416,511 bytes in each. Only four source maps differ, by 2,373 bytes in all, and that is just comment text in changed files. None of these appear in any live JS or HTML: `ageborn.preview/`, `__AGEBORN_OWNER_PREVIEW__`, `noindex`, `ownerPreview`, `sigPreview`, `mintPreview`, `pathsPreview`, `contentFor`, or the preview strings. On the live build, `#sigfx` still shows the dev-server notice, so the live build ignores the switches as before.
2. **Preview build.** `vite build --mode preview` gives `dist-preview/`: 3,779 files, 328 MB (du -sb), no maps, and the `robots` meta set to `noindex, nofollow`. The entry chunk imports `ownerPreviewStorage-*.js` first, and that chunk has no imports. So the swap runs before any other module. index.html has no inline scripts.
3. **Storage audit.** I checked every `localStorage`, `sessionStorage` and `indexedDB` use in src: the save slots, replays, event log and backups, the founder keepsake, the HUD and Home flags, the capsule show, stakes, board cache, strips.recent, abandon, the feel and save dev pages, and the sig, mint and paths prefixes. Each one reads the global at call time, so the view covers it. Nothing listens for `storage` events, and there are no cookies. The Cache API (`ageborn-strips-v1`) is not namespaced. Its keys carry the base path, so no wrong art can cross between the builds (nit 2).
4. **Browser proof** (my own scripts: `rev7/op-scripts/storage-proof.mjs` and `play-proof.mjs`). One profile, one origin, on port 5471: live at /ageborn/, preview at /ageborn/preview/. An init script logged every raw Storage write, every IndexedDB open and delete, and every CacheStorage open.
   - Setup: a real v18 veteran save, flags, and another project's key. Then a live autopilot battle and a live setting change.
   - In the preview: open (seed), a full autopilot battle (2,370 ticks, to result), a settings change (reduceMotion on, music 0.81), all 16 in-preview links on the link page, and the reseed button (two taps).
   - Result: 0 unprefixed writes from any preview page. All 11 live keys were byte-identical before I reloaded live. After the reload, live still had its own settings (reduceMotion off, music 0.37). The other project's key was untouched. There were no sessionStorage writes and no IndexedDB use.
   - Version cases: live slot at v17, live slots at v19 (envelope `v` raised), and a corrupt live slot. In all three, the live keys stayed byte-identical and there were 0 unprefixed writes. The preview migrated or replaced only its own copy: it wrote `ageborn.preview/ageborn.backup.pre-v18` and kept the v19 slot under its own prefix.
   - Logs: `rev7/op-proof-main.log`, `op-proof-play.log`, `op-proof-versions.log`, `op-proof-failopen.log`.
5. **Workflow.** actionlint 1.7.7 (release binary from github.com, sha256 checked) reports nothing. The live steps, triggers (push to main and `claude/**`, `workflow_dispatch`), permissions, concurrency, upload path and the 30-minute deploy timeout are unchanged. The diff only adds steps between the live build and the upload. Each preview step uses `continue-on-error`, and each later one is gated on the earlier step's `outcome`. The new env names have no `VITE_` prefix, so the live build cannot see them.
   - Size: live 352 MB plus preview 328 MB is 680 MB and 7,592 files, against the 1 GB Pages limit.
   - Time: the last deploy (run 51977674913) took 92 s to build and 26 s in deploy-pages. I expect about 1.5 minutes more to build and about 1 minute to deploy, well inside 30 minutes.
6. **Preview UI** at 844x390 and 1280x720 (captures in `rev7/preview/`):
   - The tag is a paper bookmark at the left edge, halfway down. It reads "Preview", ignores taps, and has role=note with a full aria-label. It sits beside Home's War Path card without covering it. In battle it sits over trees and the fort and covers no control.
   - The link page has three groups, 17 links and the reseed button. Rows are 59 to 76 px tall. It uses the game's faces and surfaces.
   - Every link opens with 0 page errors and loads its preview chunk: sig 1 to 3, merge, sig 3 with merge, mint, paths, all-in, ranks, ranks screens, lead, stakes, sound, founder, plain. The live link leaves the preview as it should.
   - `#sigfx` runs the real page (about 12 s on this loaded machine).
   - The strings live in `preview.en.json`, go through i18n, and pass copyLint. No em dashes, and "Copied" has no "!".
7. **Gates.** `npm run typecheck` clean. `npm run lint` clean. `npx vitest run src/app src/save src/i18n src/dev tests/integrity`: 105 files passed, 1 skipped, 1,126 tests passed. The branch's own tests (17 plus 1) and the save browser tests pass.

### FIX

1. **Where:** `src/app/ownerPreviewStorage.ts`, `installPreviewStorage` and the install at the bottom of the module.
   - **Problem:** If the view cannot replace `window.localStorage`, `replace()` returns false. Nothing acts on that, so the preview game boots on the real storage. It then writes the owner's live save with the preview's newer code, while the tag says "the live game is not touched". The code already expects this failure (it catches it), but it fails open. Any browser or extension that pins Web Storage would trigger it.
   - **Evidence:** `op-proof-failopen.log`. An init script pinned `window.localStorage` (same storage, `configurable: false`) and the preview was opened twice. Result: 21 unprefixed writes and 7 live keys changed, including `ageborn.save.B`, `ageborn.eventlog`, `ageborn.home.troopBoxes`, `ageborn.strips.recent` and `ageborn.sig1/*`. The tag was still on screen. None of the 17 unit tests covers this path.
   - **Fix:** Fail closed. When a real localStorage (or sessionStorage) exists but its view did not take, stop before any other module runs. For example, throw from this first module, which stops the whole entry graph. Put a one-line notice on the page through i18n, such as "This browser would not give the preview its own save, so the preview did not start. Your live game is untouched." Add a unit test: on a fake window with a non-configurable `localStorage`, the install must refuse, and no write may reach an unprefixed key.
2. **Where:** `.github/workflows/pages.yml`, the three preview steps.
   - **Problem:** `continue-on-error` handles a step that fails, but not one that hangs. A stalled checkout, `npm ci` or `vite build` would hold the job until the 360-minute job timeout. That timeout fails the job, so the live game does not deploy. The brief says the preview steps must not be able to fail the job or the deploy.
   - **Evidence:** No step-level or job-level `timeout-minutes` in the file. Today the whole build job takes about 1.5 minutes.
   - **Fix:** Add `timeout-minutes` to each preview step, for example 5 for the checkout, 15 for the build and 5 for the copy. A timed-out step then counts as failed, `continue-on-error` applies, and the live deploy goes ahead.

### Nits

1. The size guard caps only the preview, at 450 MB. That keeps the site under 1 GB only while live is less than about 100 MB bigger than the preview. Today it is 24 MB bigger, the size of the maps. Make the guard compare live plus preview against a site budget (for example 950 MB), so live growth alone can never push a deploy with the preview over the limit.
2. The Cache API store `ageborn-strips-v1` is shared. The 40-strip cap counts both builds' strips, so the preview and the live game evict each other's kept strips, and Home's still island draws again. No wrong art can cross. The decisions entry says "the sprite cache" is covered, but only `ageborn.strips.recent` is. To fix, prefix CacheStorage names in the install, as IndexedDB is, or correct the wording.
3. The seed does not copy the `ageborn.founder` keepsake. If the preview's copy of the save is unreadable or too new for the preview's code, the fresh preview save loses Founder status, though the live game would keep it. Copy it read-only with the slots.
4. Stale headers: `sigPreview.ts`, `mintPreview.ts` and `pathsPreview.ts` still say "Dev builds only ... behind `import.meta.env.DEV`".
5. Quota: the preview shares the origin's roughly 5 MB with the live game and other Pages projects. Each switch namespace inside the preview keeps its own replay ring (about 17 KB per short replay, up to 20) and event log. Heavy preview play could make the live game drop its own replays to fit a save write. To fix, show the preview's storage use next to "Copy my live save again" (which already clears it), or keep smaller rings in the preview.
6. In "Add the owner preview to the site", a `cp -r` that fails partway (for example, a full disk) leaves a partial `dist/preview` in the deploy. Use `cp -r ... || { rm -rf dist/preview; exit 1; }`.
7. Copy: the intro says "one unreleased feature switched on". But "Drops 1 to 3 with the Mint and upgrade paths" switches on three, "The preview" switches on none, and the two rank links open dev pages with sample data. For example: "Each link opens the game, or a dev page, with unreleased features switched on."

### Orchestrator (2026-12-26)
Fix both items. FIX 1 is the one that matters most: if the storage cannot be namespaced, the preview must not run the game at all (stop before any other module runs, show an i18n notice, test it). FIX 2: a timeout-minutes on each preview step. Take the nits that are cheap: the size guard over live plus preview together, a cp that cannot leave a partial dist/preview (copy to a temp folder, then move), the founder keepsake in the seed, the stale headers, and the link page's intro.

## owner-preview round 2 (f9e9ec5f) (REVIEW, orchestrator's local review, 2026-12-26): FIX

One FIX item. Commit 8008916c fixed both round 1 items as asked, and in a real browser nothing reaches a live key. But the merge with main-ipy06f changed how the bundler packs the preview. The storage install is no longer the first code to run. In f9e9ec5f, 53 chunks of game code (content, the sim, i18n, the UI kit, cards, Pixi and more) run before it. Today none of them touch storage while they load, so nothing leaks. But one such read or write in any of those modules would hit the owner's live save, in a normal browser too, and the preview is rebuilt from main-ipy06f on every deploy with no review in between. The code comment, the decisions entry and the report all say the module runs first. The verifier cannot see the difference.

### What I checked and found

1. **FIX 1 in a real browser** (my scripts `rev7/op3-scripts/storage-proof-r2.mjs` and `order-probe.mjs`, built from the round 1 scripts; one profile, one origin, live at /ageborn/, preview at /ageborn/preview/; an init script logs every raw Storage write, IndexedDB open and delete, and CacheStorage open). Log: `rev7/op3-proof-all.log`, 97 checks, 0 failed.
   - Pinned `localStorage` (non-configurable accessor, and non-configurable value), a configurable getter whose `defineProperty` is silently ignored, and a pinned `sessionStorage`: every preview page (plain, `?dev=1&sig=1&game=1`, `?dev=1`) shows the i18n notice with role=alert. `#app` stays empty, with no tag, no dev hooks and no dev list. The preview makes 0 raw storage writes of any kind, and the live keys stay byte-identical. A frozen `indexedDB` also refuses.
   - `Object.freeze(localStorage)` and `Object.freeze(window)` throw "Cannot freeze" in Chromium, so those cases cannot happen. The normal path ran, with 0 unprefixed writes.
   - A storage getter that throws: the preview runs without storage, with 0 writes.
   - Normal path: seed (7 keys, the founder keepsake included), a preview autopilot battle, a setting change, all 17 links, a sig=1 battle and the reseed button (two taps). There were 0 unprefixed writes: 124 prefixed sets and 93 prefixed removes, no sessionStorage, no IndexedDB. All 12 live keys were byte-identical before the live reload. The other project's key was untouched. The v17, v19 and corrupt live-slot cases each changed no live key and made 0 unprefixed writes.
   - The two preview autopilot battles in that log stopped at the title. That is not the preview: the same flow on the live game stops in the same place, because the first battle leaves a capsule to open (`autopilot-flow.mjs`). In a fresh profile the preview battle starts in about 6 s.
   - The committed verifier (`tools/preview/verifyOwnerPreview.mjs`) passes all 76 checks (`rev7/op3-verify.log`).
2. **Run order** (`rev7/op3-order-probe.log`, `op3-order-mutation.log`, `op3-chunk-order.log`). This is the FIX below.
   - As pushed, in five preview URLs, pinned and normal: no module touches storage before the install. The only earlier access is the install reading the global itself.
   - Built, though: the install sits in the body of the entry chunk `index-B57ggOn-.js`, which imports 53 chunks first. In 8008916c and in round 1's 7633e683, the entry's first import was a chunk of its own, `ownerPreviewStorage-*.js`, which imports only the strings. The merge's source changes (no changes to the preview's own files) made the bundler fold the module into the entry.
   - To prove it, I added one load-time write to `src/i18n/index.ts` (review only, not committed). On f9e9ec5f, `ageborn.reviewprobe` reached the live storage before the install. It did so with storage pinned, and also in a normal browser, where it was unprefixed. On 8008916c with the same change, the write never reached a live key.
3. **Live build.** I ran `vite build` on main-ipy06f as merged (17ebc0e6) and on f9e9ec5f. Of 3,832 files, `diff -rq -x '*.map'` finds 0 differences. Both have the same 112 JS chunks, the same entry `index-D862uXB1.js` and an identical index.html. The eager JS is 58 files and 4,518,410 bytes in both. Only four source maps differ.
4. **FIX 2 and the workflow.** actionlint 1.7.7 reports nothing. Each preview step has `timeout-minutes` (5, 15, 5) and `continue-on-error`, and each step is gated on the previous step's `outcome`. A timed-out step fails, `continue-on-error` turns that into success, and the live upload and deploy go ahead. The live steps are unchanged.
   - The guard now compares live plus preview against `SITE_BUDGET_MB: 950`. Here that is 344 + 321 = 665 MB (du -sm) and 7,567 files.
   - The copy is now one same-file-system `mv -T`, after checks that `dist/preview` does not exist and that both folders are on the same device. I ran the step's own script on dummy trees. Normal: the move is complete. Over budget: exit 0, no `dist/preview`. `dist/preview` already present: exit 1, nothing touched. A rename cannot leave a partial tree.
5. **Nits from round 1.** All answered.
   - The budget, the `mv`, the founder keepsake in `SEED_KEYS` (with tests), the three loader headers and the intro text are done.
   - The Cache API wording is corrected and the store stays shared, by choice. Nit 5 (quota) was left out by the orchestrator.
6. **Merge.** Apart from the docs, the tree of f9e9ec5f matches a fresh automatic merge of 8008916c and 17ebc0e6. `docs/decisions.md` has no conflict markers, and nothing in it was deleted compared with main.
   - The merge adds no URL switch, so the 17 links still cover every switch. Each one opens with 0 page errors and loads its chunk.
   - The drop-3 lazy view (`signatureDrop3-*.js`) loads on `sig=3`, `sig=3&merge=1` and the all-in link. The founder pack (`pack-*.js`) loads on `founder=1#screens`.
   - Current main-ipy06f (d0ce3b76) merges into the branch with one conflict, in the append-only `docs/decisions.md`. No source file conflicts.
7. **Gates.** `npm run typecheck` and `npm run lint` are clean.
   - `npx vitest run src/app src/save src/i18n src/dev tests/integrity`: 99 files passed and 8 timed out at 5 s with the machine at load 37. Those 8 files pass when rerun with a 60 s timeout (76 passed, 1 skipped). In all, 1,139 tests passed and 2 were skipped.
   - The branch's own tests and the save store, slot and browser tests pass (5 files, 81 tests).

### FIX

1. **Where:** the preview build's chunking (`vite.config.ts` and `src/app/main.tsx`). The claims about it are in the header of `src/app/ownerPreviewStorage.ts`, in the decisions entry "Owner preview, review follow-ups" and in the report.
   - **Problem:** The fail-closed design depends on the install running before any other module. Since the merge, 53 eager chunks run before it, because the install is now part of the entry chunk's own body. Any module among them that reads or writes storage while it loads would act on the owner's live save. So would one that keeps a reference to `localStorage` at module scope. This is not only a pinned-storage problem: it happens in a normal browser as well. An example would be i18n reading a language choice for the Danish v1.1. The order depends on a bundler heuristic, which a merge has already broken once without anyone noticing. The Pages workflow builds the preview from main-ipy06f on every deploy, so the next break would ship unreviewed.
   - **Evidence:** `rev7/op3-chunk-order.log` and `rev7/op3-order-mutation.log`. One load-time `setItem` in `src/i18n/index.ts` writes the live key `ageborn.reviewprobe` before the install on f9e9ec5f, with storage pinned and in a normal browser. On 8008916c it does not. The verifier's 76 checks and my 97 checks all pass on f9e9ec5f, so neither notices.
   - **Fix:**
     - Give the install a chunk of its own in the preview build only. I tried this config on f9e9ec5f, and it gave `ownerPreviewStorage-*.js` with no imports, loaded by the entry straight after the rolldown runtime. With the same test write, nothing reached a live key, pinned or not. The live build is unaffected, since the setting sits behind `ownerPreview`:

       ```ts
       ...(ownerPreview ? { outDir: 'dist-preview', rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'ownerPreviewStorage', test: /[\\/]src[\\/]app[\\/]ownerPreviewStorage\.ts$|[\\/]src[\\/]i18n[\\/]preview\.en\.json$/ }] } } } } : {}),
       ```

     - Then make the order a checked fact. Add a small preview-only plugin (`generateBundle`) that fails the preview build unless the entry chunk's first import, after the rolldown runtime, is the install chunk and that chunk imports nothing. A failed preview build only leaves the preview out of the deploy. Also add a verifier step that logs reads of the storage globals by chunk before the redefine, as `order-probe.mjs` does.
     - Correct the module header, the decisions entry and the report.

### Nits

1. `namespaceIndexedDb` in `src/app/ownerPreviewStorage.ts` checks `idb.open !== open`, but `open` is a fresh `bind`. So the check is true even when the rename did not take, and the IndexedDB part of the fail-closed install never refuses unless the assignment throws. Proof (`rev7/op3-scripts/idbcheck.mts`): on a factory whose prototype accessor ignores writes, it returns true, and the page then opens `ageborn.cache` without the prefix. The same thing happened in the browser (`idb-noop-setter` in the proof log: the preview started). Today this does no harm, because no code opens a database. Compare against the installed wrappers instead, and add that case to the unit test.
2. The comments on `src/app/sigSwitch.ts` lines 30 and 37 still say "(dev builds only)" and "always none in a production build", but the branch made the owner preview honour these switches too. Line 7 of `src/app/mintPreview.ts`, which the rewrap touched, is 188 characters long.
3. Housekeeping, not the builder's: an earlier, interrupted run of this review left the worktrees `rev7/op2-*` and a static server on port 5531 (PID 5332). I left them alone and served on port 5533 instead. The disk filled up once during this review (I freed my own builds). Removing `rev7/op2-*/dist*` would free about 1 GB.

### Orchestrator (2026-12-26)
Fix the one item: give the storage install its own preview-only chunk that runs before every other module (a codeSplitting group or an inline entry), add a build-time guard that fails if any chunk runs before it (and a test like the reviewer's load-time setItem probe), and correct the header, decisions and report. Take nit 1 (namespaceIndexedDb must check the real rename) and nit 2.

## owner-preview round 3 (eaea7a11) (REVIEW, orchestrator's local review, 2026-12-26): PASS

No FIX items. Commit eaea7a11 fixes round 2's FIX 1 as asked. The storage install runs first again, and the preview build now fails if it does not. The live build is the same as main-ipy06f's, byte for byte. Nits 1 and 2 from round 2 are done. Three small new nits are below. Report commit 45c44564 only changes the status line.

### What I checked and found

Builds: `vite build` and `vite build --mode preview` on eaea7a11, plus live builds of main-ipy06f as merged (9298a254), of current origin/main-ipy06f (30fc5477), and of a local test merge of eaea7a11 with 30fc5477 (clean, no conflicts). All ran in my own worktrees under `rev7/op4-*`, with the lockfile identical to `wt-orch-check`'s. I served them on one origin, port 5535 (live at /ageborn/, preview at /ageborn/preview/). Logs are `rev7/op4-*.log` and the scripts are in `rev7/op4-scripts/`.

1. **FIX 1 (run order), as built.**
   - The preview entry `index-9g55FEeZ.js` statically imports 54 chunks. The first is `rolldown-runtime-hePW80VL.js` (716 bytes: bundler helpers only, no imports). The second is `ownerPreviewStorage-DdBFruBq.js` (5,689 bytes: the install and its strings, no import statements). That chunk runs the install at top level (`typeof window<'u'&&y(window,document)`), not behind a lazy init function. index.html has no other script.
   - Order probe (`op4-order-probe.log`). I tried five URLs (plain, `?dev=1`, `sig=1&game=1`, `merge=1&sig=3`, `shogun=1`), each pinned and normal. In every run the first redefine of the storage globals comes from the install chunk. The only access before it is the install reading the global. Pinned: the notice shows and there are 0 raw writes. Normal: 0 writes outside `ageborn.preview/`. The three seeded live keys (including another project's key) stay byte-identical.
   - Load-time mutation (`op4-order-mutation.log`; review only, never committed). In `src/i18n/index.ts` I added a load-time `setItem`, plus a module-scope `localStorage` reference written 2.5 s later. In `src/core/rng.ts` (the `ids-*.js` chunk) I added a load-time `setItem`. Pinned: every page refuses, with 0 raw writes. Normal: all three keys land as `ageborn.preview/ageborn.reviewprobe*`, and no live key changes. That includes the write through the kept reference.
   - Control (`op4-step10.log`): the same tree without the codeSplitting group and without the guard plugin, plus the i18n write. The install is back inside the entry chunk. The verifier's step 10 (copied unchanged) fails 8 checks and names `i18n-*.js` and the entry. My probe shows the unprefixed `ageborn.reviewprobe` written to the live storage. On the real build, the same step 10 passes. So both checks catch the round 2 failure.
   - **Breaking the order on purpose.** Each case makes the preview build exit 1 with the guard's message:
     - A: the install import moved below `@/dev/router` in `main.tsx`. Message: "assets/hooks.module-... runs before the install chunk", and two more lines like it.
     - B: the install imports `@/core/assert`. Message: "the install chunk ... also holds src/core/assert.ts".
     - C: the group removed, which is the round 2 state. Message: "src/app/ownerPreviewStorage.ts is in the entry chunk ..., not in a chunk of its own".
     - On tree A, the live `vite build` still exits 0 and matches eaea7a11's live build (0 files differ, maps aside).
   - **A failed preview build cannot fail or change the live deploy.**
     - The guard plugin is only added when `ownerPreview` is set.
     - I ran the workflow's "Build the owner preview" script under `bash -eo pipefail` on tree C (with `npm ci` left out). It exits 1, so the step's outcome is failure, and the "Add the owner preview" step is skipped by its `if`. No `dist-preview/index.html` is left behind. A copy of the live `dist` hashes the same before and after.
     - `.github/workflows/pages.yml` has not changed since round 2. That round checked `continue-on-error`, the timeouts and the outcome gating.
   - Against current main: the test merge with 30fc5477 also passes the guard. The entry's first two imports are the same, the install chunk has the same hash, and the size is 346 + 322 = 668 MB of the 950 MB budget.
2. **Round 2 nits.**
   - Nit 1 (`op4-idbcheck.log`, `namespaceIndexedDb` on stubbed factories):
     - A plain factory returns true, and the page's opens and deletes get the prefix.
     - A prototype accessor that ignores writes returns false. So does a factory where only `databases` or only `deleteDatabase` ignores writes.
     - A non-writable or frozen factory throws, and the installer treats that as a refusal.
     - `installPreviewStorage` with the ignoring factory throws `PreviewStorageRefused('indexedDB')`.
     - In the browser, the `idb-noop-setter` case now refuses on every preview page with 0 raw writes. In round 2 the preview started in this case.
     - The new unit test covers the case.
   - Nit 2: the `sigSwitch.ts` comments were fixed in the merge commit (637d5d1d), along with `mintSwitch.ts` and `pathsSwitch.ts`. `mintPreview.ts` line 7 is wrapped.
   - The header of `ownerPreviewStorage.ts`, the new decisions entry "Owner preview, run order" (additions only) and the report now describe the real mechanism. Their claims match what I measured.
3. **Live build** (`op4-build.out`).
   - eaea7a11 against 9298a254: `diff -rq -x '*.map'` finds 0 differences in 3,842 files, and only 4 source maps differ.
   - The test merge against 30fc5477: also 0 differences, maps aside.
   - Chunk list: 113 JS chunks in all four builds.
   - Entry: `index-BQpCsHLQ.js` for eaea7a11 and 9298a254, and `index-CUpmOqK6.js` for 30fc5477 and the merge.
   - Eager JS (the entry's static-import closure): 59 files and 4,541,780 bytes in all four.
   - eaea7a11 against 30fc5477 directly: the only differences are 36 renamed chunks and index.html. Since the merge equals 30fc5477, all of them come from main's own six files since 9298a254.
4. **The normal preview path.**
   - My full proof (`op4-proof-all.log`, round 2's script on port 5535, with screenshot timeouts made non-fatal): 99 checks, 0 failed.
     - The seed copied 7 keys, including the founder keepsake.
     - The link page lists 18 links. Every link opens with 0 page errors, the new `shogun=1` link among them (it loads `sigPreview` and `drops`). The live keys stay byte-identical after each one.
     - The reseed button works.
     - The write log shows 0 unprefixed local, session or IndexedDB writes from preview pages.
     - The v17, v19 and corrupt live-slot cases and every pinned, frozen and throwing mode pass.
   - The two battles in that proof run on the veteran save and stop at the title, as in round 2 (a capsule waits to be opened; the live game does the same).
   - So I ran preview battles in a fresh profile (`op4-battle.log`). Plain `?dev=1&autopilot=1` starts in 3.7 s and runs to the result screen (2,528 ticks). `sig=1` starts in 4.8 s and finishes after 2,858 ticks. Each makes 35 prefixed writes, 0 unprefixed writes and 0 page errors.
   - The committed verifier (`tools/preview/verifyOwnerPreview.mjs --base http://127.0.0.1:5535`) passes 96 of 96 checks (`op4-verify.log`).
5. **Gates.**
   - `npm run typecheck` and `npm run lint` are clean.
   - The branch's tests pass: `ownerPreview`, `ownerPreviewStrings` and `installFirst`, 3 files and 34 tests.
   - `npx vitest run src/app src/save src/i18n src/dev tests/integrity tools/preview`: 108 files passed and 3 timed out at 5 s with the load at 40 to 58 (`controller`, `session`, `damageBundles`). Rerun alone with `--testTimeout=60000`, all 3 pass (60 tests).
   - In all: 111 files and 1,175 tests passed, with 1 file and 2 tests skipped.
   - The save tests in `src/meta` (`newSave`, `saveSchema`) pass: 2 files, 12 tests.

### Nits

1. `vite.config.ts` imports the guard at top level, so the live build now loads `tools/preview/installFirst.ts` too.
   - It also prints a new warning on every live build: "uses features that are unsupported by `configLoader: 'native'` ... import ... without a file extension".
   - If that file ever failed to load, the live build would fail, not just the preview.
   - Suggested fix: load it only when building the preview (an async config with `await import(...)` behind `ownerPreview`).
2. Verifier step 10 puts a logging getter on `indexedDB`, but the install renames the factory's methods and never replaces the global. So the getter stays for the whole page. If a game chunk ever read `indexedDB` after the install, step 10 would report it as "before the install". That would be a false alarm, not a leak. Record reads only until `localStorage` is redefined.
3. Comments and line length.
   - `src/app/boot.ts` line 81 still says "(dev builds only)" for `previewOptions`, which the owner preview uses too. The branch does not touch this file, so it is a one-line follow-up.
   - The new `listView` line in `ownerPreviewStorage.ts` (line 145) is 186 characters, the same kind of long line as round 2's nit.

Housekeeping: I stopped my server on port 5535 (PID 26356) and removed my worktrees `rev7/op4-{head,base,main,mrg,mut}` and their builds. Logs and scripts stay in `rev7/`.

### Orchestrator (2026-12-27)
PASS, merged on main-ipy06f. Take nit 1 (load installFirst.ts only when building the preview, so a failure there can never fail the live build) in a small follow-up push; nits 2 and 3 in the same push. The owner gets the preview link once the next Pages deploy carries it.

## owner-preview round 3 nits (42008868) (REVIEW, orchestrator's local review, 2026-12-27): PASS

No FIX items. Commit 42008868 does all three round 3 nits.

- The live build no longer reads `tools/preview/installFirst.ts` at all. A broken guard file cannot fail it or change it.
- The live build is byte for byte the same as current main-ipy06f's (maps aside).
- The "configLoader: 'native'" warning is gone, and no new message appears.
- The preview build still passes the guard, and the order probe still holds.

Report commit c29117db only changes the status line. I reviewed `git diff dc77e85c 42008868` only.

### Setup

I made two detached worktrees under `rev7/`:

- `op5-main`: origin/main-ipy06f at 6f5bd1ed.
- `op5-mrg`: the same commit, merged with 42008868 using `--no-ff` (local commit 6d85ad67, never pushed).

`docs/decisions.md` conflicted with main's new "Signatures drop 3 (AI-3): round 5" entry. Both sides touched the same spot at the end of the file. I kept both, with the branch's `###` section first so it stays under "## Owner preview" and main's `##` entry after it. Do the same when this lands.

`package.json` and `package-lock.json` match `wt-orch-check`'s, so I linked its node_modules. Logs and scripts are `rev7/op5-*` and `rev7/op5-scripts/`.

### What I checked and found

1. **The live build is byte-identical to main's** (`op5-build.out`, `op5-build-{main,mrg}.log`).
   - `diff -rq -x '*.map'` finds 0 differences in 3,856 files. Only `index-BIgoqHn5.js.map` differs, from the `boot.ts` comment.
   - Both builds have:
     - the same 118 JS chunks (the chunk lists match);
     - the entry `index-BIgoqHn5.js`;
     - an eager closure of 61 files and 4,489,968 bytes;
     - 63 modulepreload links;
     - an identical `index.html`.
   - Messages: the merge's live log matches main's, line for line, with one difference. Main's three-line "Your Vite config uses features that are unsupported by `configLoader: 'native'`" warning is gone. There is nothing new.
   - The report's "0 of 3,742 files differ" counts files without maps. That count is right: 3,742.

2. **Breaking the guard file on purpose** (`op5-break.out`, `op5-break2.out`, `op5-brk*-{live,prev}.log`).
   - I tried five cases in my merge worktree, restoring the files after each:
     - A: a syntax error in `installFirst.ts`.
     - B: a `throw` at load in `installFirst.ts`.
     - C: the file removed.
     - D: Node run with `--no-experimental-strip-types`. This stands in for a Node 22 older than 22.18.
     - E: the chunk group removed from `vite.config.ts`.
   - The live `vite build` passes in all five cases: it exits 0, its output matches the clean merge's `dist` (0 files differ, maps aside), and its messages are the same.
   - The preview build exits 1 in all five, with a clear message:
     - A: "failed to load config from .../vite.config.ts", then `SyntaxError [ERR_INVALID_TYPESCRIPT_SYNTAX]` with the file, line 110 and a caret under the bad token.
     - B: "failed to load config", then "Error: installFirst broken on purpose (review) at .../tools/preview/installFirst.ts:18:7", called from `loadInstallFirstGuard`.
     - C: `ERR_MODULE_NOT_FOUND` with the full path. The computed `new URL(..., import.meta.url)` resolves against the real config file, not Vite's temp copy.
     - D: `ERR_UNKNOWN_FILE_EXTENSION ".ts"` for the guard file.
     - E: the guard's own "owner preview: the storage install does not run first. src/app/ownerPreviewStorage.ts is in the entry chunk ..., not in a chunk of its own". This proves the guard still loads and runs through the new path.
   - No preview build left an output folder behind.
   - The workflow's preview step still finds `mode === PREVIEW_MODE` in `vite.config.ts`.
   - With the async config, `vite` (dev, port 5541) still serves `/` with 200, and `vite preview` (port 5542) still serves `/ageborn/` with 200.

3. **The preview build and the run order** (`op5-build-prev.log`, `op5-order-probe.log`).
   - The preview build exits 0, so the guard passed.
   - The entry `index-DMVZ8FDR.js` has 56 static imports:
     - first, `rolldown-runtime-hePW80VL.js` (716 bytes);
     - second, `ownerPreviewStorage-DdBFruBq.js` (5,689 bytes, no imports, and the install runs at top level: `typeof window<\`u\`&&y(window,document)`).
   - The install chunk has the same hash as in round 3. The wrapped `listView` line minifies to the same code.
   - Size: 347 MB live plus 323 MB preview is 670 MB, under the 950 MB budget.
   - Order probe: I served live and preview on one origin (port 5536) and ran round 3's probe on five URLs (plain, `?dev=1`, `?sig=1&game=1`, `?merge=1&sig=3`, `?shogun=1`), each pinned and normal.
     - In all 10 runs, the first redefine of the storage globals comes from the install chunk. The only access before it is the install's own read of `localStorage`.
     - Normal runs: 0 writes outside `ageborn.preview/` (11 raw writes on most pages, 1 on `?dev=1`) and 0 page errors.
     - Pinned runs: 0 raw writes, and the refusal notice shows.
     - The three seeded live keys stay byte-identical in every run. One of them belongs to another project.

4. **Nits 2 and 3, and the verifier.**
   - The committed verifier (`--base http://127.0.0.1:5536`) passes 96 of 96 checks (`op5-verify.log`). Step 10 now records one read per page: the install's.
   - Nit 2 (`op5-step10.log`; I ran the old and new step 10 alone, each copied unchanged from the verifier):
     - N2: the real config, plus a read of `window.indexedDB` from the i18n chunk 1.5 s after load. This is review code only, never committed. The round 3 step 10 fails 4 checks, naming `i18n-*.js`. That is the false alarm the nit described. The new step 10 passes.
     - Control: no chunk group, no guard, and a load-time `localStorage.setItem` in the i18n chunk. This is round 2's failure. The new step 10 still fails 8 checks, naming `i18n-*.js` and the entry `index-*.js`.
     - The real build passes both versions.
     - The new code stops logging once `localStorage` no longer has the probe's getter. A read by a game chunk before the install is still logged.
   - Nit 3:
     - `boot.ts` now says "dev and owner preview builds only".
     - The 186-character `listView` line is wrapped.
     - The longest added lines are now 156 characters (the chunk-group regex in `vite.config.ts`) and 129 (the `boot.ts` comment).

5. **Gates** (`op5-gates.out`).
   - `npm run typecheck` (both `tsconfig.json` and `tsconfig.node.json`) and `npm run lint` are clean.
   - `npx vitest run src/app src/save tools/preview`: 82 files. On the first run, 77 passed, 1 was skipped and 4 failed (7 tests) while the machine load was 28 to 34. Six of the seven were 5 s timeouts. The seventh was a follow-on null `click` in `firstUpgradeRace`.
   - I reran those 4 files alone with `--testTimeout=60000`: all 77 tests pass (`op5-vitest-rerun.log`).
   - In all: 784 tests passed and 1 was skipped. The branch's `installFirst` tests are among them.

### Nits

1. `package.json` says `"node": ">=22.12.0"`, but Node strips types by default only from 22.18.
   - On a local Node 22.12 to 22.17, the preview build fails with `ERR_UNKNOWN_FILE_EXTENSION` (case D). The live build is unaffected, and CI uses the latest Node 22.
   - The decisions entry already names 22.18. A short note in the `loadInstallFirstGuard` comment would help, or a request to raise `engines`. Both are optional.
2. The new `boot.ts` comment line is 129 characters, a little over the 120 that the wrapped comments around it use. If someone touches the file again, this is a one-line fix.

### Housekeeping

- I stopped my servers by exact PID: 3606 (port 5536), 16965 and 16967 (ports 5537 and 5538), and 3110 and 3112 (the dev and `vite preview` servers).
- I removed the worktrees `rev7/op5-main` and `rev7/op5-mrg` and all their builds.
- The quick dev-server start re-optimized the shared Vite dependency cache, `/home/user/ageborn/node_modules/.vite/deps`, because its config hash differs. That folder is only a cache, and the next dev start rebuilds it.
- Vite's temporary bundled configs in `node_modules/.vite-temp` were cleaned up, and the folder is empty.
- I wrote nothing in `wt-orch-check`. Its staged art files belong to another session.

### Orchestrator (2026-12-27)
PASS, merged on main-ipy06f. The engines note (Node 22.18 for native type stripping) is optional. DONE OWNER-PREVIEW.
