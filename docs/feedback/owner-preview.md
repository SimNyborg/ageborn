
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
