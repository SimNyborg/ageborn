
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

## polish-perf D12 (0c7074e2) (REVIEW, orchestrator's local review, 2026-12-26): FIX

One FIX: the half-rate path does not check that a bed is low-passed, and POLISH-ART's A2 is about to add a bright layer
to the Future bed. Everything else holds. Today's four beds sound the same through the half-rate path, every loop seam
is as clean as before, the old era's sheet goes 3.0 s after the cross-fade starts, the full decoded sheets are really
freed, and the new memory gate fails on the base build and passes on this branch.

Worktrees of 0c7074e2 and origin/main-ipy06f (no audio change between f95ca19b and main-ipy06f). Chromium
/opt/pw-browsers/chromium. Captures, scripts and logs: /tmp/claude-0/s/448263306536/scratchpad/rev7/pp-d12/
(`snd/` for the sound comparison, `timeline-*.json`, `gc-*.json`, `memspec-*.log`, `trace-g7-*.txt`).

### FIX items

**1. Halving is applied to any looped bed, whatever its content.**
- Where: `src/audio/files.ts` `compactSheet` (and its header comment), `src/audio/halfRate.ts`.
- Problem: a sheet is compacted whenever its looped beds come after its one-shots. Nothing checks that the bed is
  low-passed; that is only a comment ("more than 99% of their energy under 2 kHz"). The brief asked that the halving
  apply only where the content is low-passed, and that it keep working with new bed files of the same ids. The half
  path changes the top of every bed: in Chromium, -1.0 to -1.6 dB at 4-8 kHz, -3 to -4 dB at 8-10 kHz, -5 to -8 dB at
  10-12 kHz, and nothing above 12 kHz. Most of that is the browser's linear interpolation when it plays a 22.05 or
  24 kHz buffer, not the filter. WebKit's AudioBufferSourceNode interpolates the same way (checked in its source).
  Today that is inaudible, because those bands sit 33 to 57 dB under each bed. POLISH-ART's A2
  (`tools/audio/eleven/remaster_eras.py` on polish-art acd281e9; A2 not committed yet) adds "bright electrical
  crackle" to the Future bed (shaped 1.7-11 kHz) and high-passed crackle grains to the Gunpowder bed.
- Evidence: I ran that script in A2 mode for era_powder and era_future into scratch (it wrote both beds, then stopped
  in its zap step) and played the beds through both paths in Chromium. Future bed: energy above 4 kHz is -21.6 dB
  (shipped bed: -49.7). The half path takes 1.0 dB off its 4-8 kHz band, 2.9 dB off 8-10 kHz and 5.3 dB off 10-12 kHz
  at 48 kHz (1.2, 3.6 and 6.6 dB at 44.1 kHz). The residual is -35.6 dB overall and -39.4 dB under 16 kHz, against
  -54.5 dB for today's Future bed. That is exactly the layer A2 adds for brightness, dulled without anyone being told.
  Numbers: `snd/out-a2/table.txt`.
- Fix: make the halving depend on the bed itself. Measure the bed's share of energy above about 4 kHz (a cheap
  high-pass in the same sliced loop as `halveRate`, or before it) and keep the full-rate bed when the share is over a
  limit. Measured shares above 4 kHz: today's beds -33.5 (Ancient AAC) to -57 dB, POLISH-ART's A3 beds -49.5 to -57 dB,
  the A2 Future bed -21.6 dB, so a limit near -30 dB separates them. Add a unit test where a bright bed stays whole.
  (An opt-in per bed in the manifest, written by the audio tool that measures the master, would also do.) Note in the
  report that A2's beds need the same Chromium comparison when they land.

### What I checked and found right

- **The filter.** 47 taps, Blackman-windowed half-band. Computed response: within 0.02 dB to 0.2 of the input rate,
  -6.0 dB at the new Nyquist, -55 dB from 0.30 and -76 dB from 0.31. Only 0.25-0.30 of the rate can fold back, and
  the beds hold -49 to -81 dB there. Zero phase: output j is centred on input 2j, so the bed is not delayed (lag 0
  against the full-rate render at 48 kHz).
- **Only the era beds.** The battle sheet's bed sits among its sounds and stays whole. The one-shots are copied, not
  filtered: the copied head matched the full decode sample for sample in all 24 decodes (4 sheets, Ogg and AAC,
  44.1 and 48 kHz, plus A3's two sheets in both formats). Their clip offsets are unchanged, and the head runs 10 ms
  past the last one-shot.
- **Loop points.** The loop window keeps its seconds: 720,000 frames at 24 kHz and 661,500 at 22.05 kHz, exact. At
  22.05 kHz the window starts on a half frame (0.25 s is 5,512.5 frames). Chromium and WebKit both keep fractional loop
  points and wrap with the sub-sample position, and both read past the loop end into the 0.25 s margin, which holds
  the wrap's own samples. So the seam cannot click from the halving. The half path's start sat one full-rate sample
  off at 44.1 kHz (start-offset rounding); harmless, since the service starts a bed at a random place.
- **WebKit.** `BaseAudioContext::isSupportedSampleRate` in current WebKit is 3,000-384,000 Hz, so `createBuffer` at
  22,050 or 24,000 Hz is allowed (old webkitAudioContext had 22,050-96,000, still fine). No OfflineAudioContext is
  needed. If `copyToChannel` or `createBuffer` throws (Safari before 14.1), the rejection handler keeps the whole sheet.
- **Release timing.** `stopSilentAmbience` releases only after `stopVoice` on the faded bed (3 s at a 0.6 s time
  constant, about -43 dB), so never while it is audible. A one-shot already playing keeps its buffer through its
  source node, and no old-era one-shot starts after the cue changes (`ambientEvent` uses the cue's era).
- **Memory really freed.** `done` drops the `fileLoads` entry, `settled` is a WeakMap, and release clears the clip
  cache. After driving the service through four eras, CDP `Runtime.queryObjects(AudioBuffer)` (which collects garbage
  first) found no whole era sheet alive on head and one on base (its current sheet). On head only one 22,050 Hz buffer
  was alive (the Future bed). Head: 20 live buffers, 172.5 MB, the service holds 17 (156.9 MB). Base: 19 live,
  175.2 MB, the service holds 16 (159.6 MB). The 3 extra buffers are the same in both.

### Sound (all four beds, plus A3's re-masters)

Each bed decoded by Chromium at 48 and at 44.1 kHz, compacted by the branch's own `compactSheet` (bundled from
src/audio/files.ts), then looped by an OfflineAudioContext exactly as `loopOf` loops it, against the full-rate sheet
looped the same way. 32 s renders, the wrap at 30 s. Lag taken out before the residual.

| bed (Ogg, 48 kHz) | level change | residual | seam step full / half (loop p99.9) | seam 1 ms RMS > 3 kHz full / half (loop p99.9) |
|---|---|---|---|---|
| ancient | -0.027 dB | -42.0 dB | 0.0047 / 0.0045 (0.0049) | -61.6 / -62.1 dB (-54.9) |
| powder | -0.004 dB | -46.3 dB | 0.0010 / 0.0009 (0.0054) | -68.2 / -69.1 dB (-54.4) |
| machine | -0.003 dB | -54.6 dB | 0.0252 / 0.0134 (0.0038) | -46.0 / -47.5 dB (-64.7) |
| future | -0.005 dB | -54.5 dB | 0.0066 / 0.0039 (0.0023) | -54.6 / -57.3 dB (-75.8) |
| machine, A3 file | -0.003 dB | -55.7 dB | 0.0016 / 0.0016 (0.0038) | -75.8 / -75.7 dB (-64.9) |
| future, A3 file | -0.004 dB | -54.9 dB | 0.0026 / 0.0016 (0.0022) | -69.1 / -72.2 dB (-77.1) |

AAC and 44.1 kHz give the same picture (residual -40.0 to -53.0 dB). In 24 renders the half path's seam is never
worse than the full path's (at most 0.0001 higher: the Ancient AAC step at 44.1 kHz, 0.0058 half against 0.0057 full, already
over its own p99.9 of 0.0053 on main, as A3's report noted). The machine and Future clicks above are main's known A3 clicks; they are softer on the half
path, and A3's files remove them on both. The residual sits in bands 33 dB or more under the bed and is mostly the
interpolation images at 12-24 kHz (-45 to -58 dB relative, about -83 dBFS before the ambience gain). Not audible in my
judgement, for today's beds and for A3's. No person listened on speakers here.

### Measurements (Chromium, 1280x720, DPR 2, context at 44.1 kHz)

- **Three era changes, driven directly** (`era-timeline.mjs`: the service's own `music.setCue` stone, medieval,
  industrial, future, ambience at full level, sampled every 100 ms): era sheets held at most **11.0 MB on head,
  16.4 MB on base**. The old sheet went 3.0, 3.0 and 3.0 s after the cross-fade started on head, and 6.8, 5.4 and
  5.0 s after on base (the next 5 s idle check). The new sheet was ready 0.7-1.3 s after the cue on head and
  0.8-1.2 s on base.
- **Standard War** (memory.spec G7, mirror, to tick 12,822: Stone, Bronze, Medieval, Gunpowder, Industrial, so four
  evolves and two era-sheet changes, ancient to powder and powder to machine; a Standard War never reaches the Future,
  hence the direct run above): era sheets at most **11.0 MB on head, 16.4 MB on base**. Head held two sheets for one
  100-tick step at each change; base held two for one step at Medieval and three steps at Industrial. Decoded audio at
  most: head 148 MB (G7) and 189 MB (round 3, review 2); base 174 MB (G7). Those peaks are set by when two 34 MB music
  loops overlap, so they move from run to run. The like-for-like saving is the era part: 5.4 MB at 44.1 kHz (5.9 MB at
  48 kHz), and 2.7 MB less held for as long as one era plays.
- **The gate.** Head's memory.spec.ts run against the base build: G7 fails on the new era limit ("Expected: <= 13,
  Received: 16.4"). On head all four tests pass: G7 (5.1 min), review 2 (3.7 min), the forced upgrade stage (59 s) and
  round 3 (2.7 min). Round 3 lost its renderer once ("Target crashed" at tick 6,083) while three browsers ran on this
  loaded machine and passed when run alone. The base build lost its renderer the same way in its first G7 run, so this
  is the environment, not D12. I ran the spec with a trace line added behind an env switch (`memspec-trace.patch`);
  no assertion changed.

### Gates

`npm run typecheck` exit 0, `npm run lint` exit 0, `npx vitest run src/audio` 15 files, 235 tests passed.

### Nits

1. Compact only when the context runs at 44.1 kHz or more. At a 16 or 32 kHz context (an iPhone with a Bluetooth
   headset in call mode, some Android outputs) the halved bed would lose its 3-8 kHz band. WebKit accepts the rate, so
   nothing throws; it would just sound duller. Rare, but a one-line guard.
2. The report and decisions.md say the difference lies "in bands that are already 36 dB or more below the bed". The
   Ancient bed's 4-8 kHz band is at -34 to -35 dB and loses about 1 dB, and most of the difference is the browser's
   interpolation, not the filter. Say which bands move and by how much, so A2's reviewer can judge its beds.
3. Battle start: an era sheet now stays `loading` through its compaction too, so the battle bed can start and
   cross-fade away within a moment (seen once in the head timeline, for 0.1 s). The same could happen before D12 while
   the sheet decoded; on a slow phone the window is a little longer. Consider not starting the fallback bed at a
   battle's start while the cue's era sheet is still loading. Optional.
4. The builder's question: AUDIO_BUDGET_MB 240 at 48 kHz is right. My three wars peaked at 148-189 MB at 44.1 kHz
   (at most 206 at 48 kHz); the headroom is about one music loop. The era limit has 1.0 MB of headroom at 48 kHz (two
   compacted sheets are 12.0 MB). No run held a third era sheet, and the full sheet held in `fileLoads` during
   compaction is keyed by its file path, so it never counts toward the era limit.
5. `withAudio` is printed but not gated. Fine as is, since audio has its own two limits.

### Orchestrator (2026-12-26)
Fix the one item: halve a bed only when its energy share above about 4 kHz is under a limit (today's beds measure -33.5 to -57 dB, POLISH-ART's new Future bed -21.6 dB; put the limit near -30 dB and say why), decide it per sheet at decode time, and add a test where a bright bed stays whole. Test it against POLISH-ART's new beds too: they are on origin/polish-art (A2 at 0b9cebe9; its A3 fix for era_future is coming), so fetch that branch and check your rule keeps the bright Future bed whole and still halves the dark ones. Take the cheap nits (compact only at 44.1 kHz or more, the report's wording). Then D13 is in review and R17 (drop 3's view code out of the boot bundle) is next.

## polish-perf D12 fix and D14 nits (7d5f9eb7, 2374a175) (REVIEW, orchestrator's local review, 2026-12-26): PASS

The round 1 FIX is fixed. On the beds main-ipy06f now ships, the new rule keeps the two bright beds whole (Gunpowder and
Future) and still halves the two dark ones (Ancient and Machine), at 48 and at 44.1 kHz, in Ogg and in AAC. In the real
app the Future and Gunpowder beds play the exact samples main plays, so they lose nothing. The halved beds keep round 1's
quality. The new tests fail when the gate is taken out, the era memory gate passes on this branch and fails on main,
and all three D14 nits are done. Three nits below, none blocking.

Reviewed 59cc217e (7d5f9eb7 and 2374a175 merged with main-ipy06f d0ce3b76; report dc4226a6), against d0ce3b76. Detached
worktrees under `rev7/`, now removed. The disk was nearly full, so the base worktree was sparse (no `public`, `docs`,
`art`, `reports`, `assets-src`) with `public` linked to head's (the trees are identical between the two commits). Both
builds skipped copying `public` and the source maps, and their `dist` linked to `public`'s folders. None of that changes
what runs. Chromium /opt/pw-browsers/chromium. Scripts, tables and logs: /tmp/claude-0/s/448263306536/scratchpad/rev7/pp-d12f/
(`snd/out-ogg/table.txt`, `snd/out-m4a/table.txt`, `era-gc-*.log`, `bedclip.log`, `memspec-*.log`).

### FIX items

None.

### 1. The gate on the real merged beds

Each era file was decoded by Chromium (OfflineAudioContext) at 48 and at 44.1 kHz. Head's own `compactSheet` and
`highShareDbSync` were bundled from `src/audio` and run on it, with the sync shift worked out as `files.ts` does.

| bed (file Ogg / AAC) | share above 4 kHz, head's measure, Ogg / AAC | brick wall at 4 kHz, Ogg / AAC | head, both rates |
|---|---|---|---|
| ancient (faecca2f / 3cf5a4f1, unchanged) | -33.4 / -32.2 dB | -34.6 / -33.5 dB | halved |
| powder (986c25d6 / 6e3d9634) | -28.2 / -27.5 dB | -29.0 / -28.4 dB | **whole** |
| machine (725857e5 / f0fe82b6) | -35.5 / -34.9 dB | -44.6 / -44.1 dB | halved |
| future (e5184658 / 4fd0b0ec) | -17.4 / -17.1 dB | -17.9 / -17.5 dB | **whole** |

The two rates agree within 0.05 dB. The builder's numbers match these. All four files are mono, and the AAC files are
AAC-LC, so every browser's decoder gives the same samples, give or take rounding.

**The bright beds lose nothing.** In the production preview (44.1 kHz context, the service driven through the four
eras), the Future and Gunpowder bed clips the service plays are the whole decoded sheet at 44,100 Hz, with the
manifest's offsets (15.81 s and 15.92181 s) and the same frame counts as on main. An FNV hash of each clip's samples is
the same on head and on main (`975bf99f`, `38884b2d`). Their band levels are therefore the full path's, exactly. What
the old code (0c7074e2, no gate) would have done to them:
- Future: -1.1 / -1.2 dB at 4-8 kHz, -2.9 / -3.5 dB at 8-10 kHz, -5.3 / -6.4 dB at 10-12 kHz (48 / 44.1 kHz). Residual
  -32 / -31 dB.
- Gunpowder: -0.8 dB at 4-8 kHz, -3.1 dB at 8-10 kHz, -6.0 dB at 10-12 kHz, -8.2 dB at 12-16 kHz (48 kHz).

**The dark beds still halve with round 1's quality.** These are 32 s renders looped as `loopOf` loops them, with the
wrap at 30 s, half path against full path:

| bed, file, rate | level | residual | seam step full / half (loop p99.9) | seam 1 ms > 3 kHz full / half (loop p99.9) |
|---|---|---|---|---|
| ancient Ogg 48 | -0.027 dB | -42.0 dB | 0.0047 / 0.0045 (0.0049) | -61.6 / -62.1 (-54.9) |
| ancient Ogg 44.1 | -0.032 dB | -40.6 dB | 0.0050 / 0.0047 (0.0053) | -61.6 / -62.1 (-54.9) |
| ancient AAC 48 | -0.028 dB | -41.4 dB | 0.0057 / 0.0046 (0.0049) | -58.7 / -60.2 (-54.1) |
| ancient AAC 44.1 | -0.033 dB | -40.0 dB | 0.0057 / 0.0058 (0.0053) | -58.8 / -60.1 (-54.2) |
| machine Ogg 48 | -0.025 dB | -41.6 dB | 0.0040 / 0.0040 (0.0084) | -65.7 / -65.7 (-48.5) |
| machine Ogg 44.1 | -0.030 dB | -40.1 dB | 0.0044 / 0.0043 (0.0092) | -65.7 / -65.8 (-48.6) |
| machine AAC 48 | -0.025 dB | -41.4 dB | 0.0044 / 0.0043 (0.0085) | -65.4 / -65.3 (-48.3) |
| machine AAC 44.1 | -0.030 dB | -39.9 dB | 0.0048 / 0.0048 (0.0092) | -65.4 / -65.4 (-48.2) |

- Ancient matches round 1 to the digit (same file). The AAC step at 44.1 kHz is again 0.0001 over the full path's, and
  over its own p99.9 on main too.
- Machine is A2's new file, the comparison the report left as not done:
  - At 2-4 kHz, where A2's phone layer sits (-15.6 to -15.9 dB of the bed), the half path takes 0.2 to 0.3 dB.
  - At 4-8 kHz (-44 dB) it takes 0.8 to 0.9 dB, at 8-10 kHz (-61 dB) 3.0 to 3.8 dB, and it removes what lies above
    12 kHz (-68 dB and lower).
  - The residual is -40 to -42 dB, against -55 dB for the old Machine bed, because the new bed carries far more at
    2-4 kHz, where the browser's interpolation droops a little. Most of the residual is the images at 16-24 kHz.
  - Not audible in my judgement. No person listened on speakers.
- The seams are never worse on the half path except that one 0.0001, and they sit under the loop's own p99.9.
- One-shots: copied sample for sample (largest difference 0) in all 8 halved decodes. The head buffer ends exactly
  10 ms after the last one-shot, so their offsets are the manifest's. The half bed's loop window is 0.25 to 30.25 s at
  24 and at 22.05 kHz.

**The threshold and its reason are documented** in three places, with the measured beds:
- `halfRate.ts` (`BRIGHT_CUT_HZ`, `BRIGHT_LIMIT_DB`, the filter's doc).
- `decisions.md` ("Only a dark bed is halved").
- The report ("Why -30 dB": it sits between the brightest dark bed and the darkest bright one).

**Code.**
- The 8th-order Butterworth is four RBJ high-pass biquads with the right Q values for order 8.
- It is measured after a 10 ms settle, in the same time-budgeted slices as the filter, per channel and per bed, before
  any buffer is made.
- On cancel it returns null, and the bank's `ready` check then drops the stale load.
- A whole sheet is dropped from `fileLoads` when it is released (`forgetSheetFiles`). The GC census after four eras
  found only the current Future sheet alive as a whole era sheet. The Gunpowder whole sheet was freed.
- The gate costs 8 to 26 ms per sheet with no pauses.

**Mutation checks.**
- With the brightness check taken out (`db > BRIGHT_LIMIT_DB`), both new `files.test.ts` tests fail. On the old code the
  new `halfRate.test.ts` test cannot even import `highShareDb`.
- With the 44.1 kHz guard taken out, every test still passes (nit 1).

### 2. Memory

**Three era changes, driven directly** (`era-gc.mjs`: `music.setCue` stone, medieval, industrial, future, ambience at
full level, 100 ms samples, 44.1 kHz context):

| | era sheets at most | per change | old sheet gone after the new bed starts |
|---|---|---|---|
| head | **13.7 MB** (14.9 at 48 kHz) | 5.5 + 8.2 at each change (half Ancient + whole Gunpowder, whole Gunpowder + half Machine, half Machine + whole Future) | 3.0, 3.2, 3.1 s |
| main d0ce3b76 | 16.4 MB (17.9 at 48 kHz) | 8.2 + 8.2 | 5.4, 10.1, 4.6 s (the idle check) |

- Round 1's head peak was 11.0 MB. The 2.7 MB difference is the whole Gunpowder or Future sheet.
- Two whole sheets never meet, because Ancient or Machine always sits between Gunpowder and Future.
- Live AudioBuffers after GC: head 17 (159.5 MB), and the service holds 15 (151.3 MB). Main 19 (175.2 MB), and the
  service holds 16 (159.6 MB).
- The load times varied from 4 to 13 s on both builds (load average 25 to 40), so they cannot be attributed.

**memory.spec in Chromium.**
- On head, all four tests pass (11.1 min):
  - G7 Standard War: era sheets at most 13.7 MB (14.9 at 48 kHz, limit 15.5), decoded audio at most 181 MB.
  - Round 3: 8.2 MB and 158 MB.
  - Review 2: 13.7 MB and 192 MB (209 at 48 kHz, limit 240).
  - The onboarding stage test passes.
- Head's spec against main's build: G7 fails on the era limit, "Expected: <= 15.5, Received: 16.4". Main's stats carry
  no sample rate, so that number is not scaled; at 48 kHz it would be 17.9.
- The headroom at 48 kHz is now 0.6 MB (one half sheet of 6.0 beside a whole one of 8.9).

### 3. D14 nits

- **Pack promise:** `boot.ts:118` attaches `packs.catch(() => undefined)` when the promise is made. `await packs`
  further down still rejects, so a failed import fails the boot as before, with no stray unhandled rejection.
- **Comments:** both are fixed in `signature.ts`, and the same claim is gone from `signatureFeel.ts` and
  `signatureRecipes3.ts`. grep finds no "drop 3 shares" left in `src`.
- **Top-level await guard:** `tests/integrity/topLevelAwait.test.ts` parses every non-test `.ts`/`.tsx` under `src` with
  TypeScript and skips function bodies and static blocks. With an `await` added at the end of `src/dev/sigfx/page.tsx`,
  it failed and named the line. Restored afterwards.

### 4. Gates (head)

- `npm run typecheck`: exit 0. `npm run lint`: exit 0.
- `npx vitest run src/audio src/app tests/integrity/topLevelAwait.test.ts tests/integrity/layers.test.ts`: 68 files,
  683 passed and 1 skipped. Four tests in `artDrop.test.ts` and `session.test.ts` hit the 5 s timeout while the load
  average was 25 to 40. Those two files rerun with `--testTimeout=60000`: 29 of 29 pass. Alone, the slowest test takes
  2.7 s on head and 3.2 s on main, so this is the machine, not the branch.
- memory.spec: as above.

### Nits

1. **The 32 kHz case passes for the wrong reason** (`src/audio/test/files.test.ts:656`).
   - The fixture copies the 48 kHz sheet's samples into a 32 kHz buffer, so the bed's span holds the one-shots'
     sawtooth ramp. The brightness gate rejects that (it measures over -30 dB).
   - With `if (rate < MIN_COMPACT_RATE) return null;` (`files.ts:182`) removed, all 43 tests stay green.
   - Fix: put the dark 300 Hz tone at the bed's place at 32 kHz (and check that the same layout at 48 kHz compacts),
     so that only the rate guard can keep it whole.
2. **Three comments describe the beds from before the merge.**
   - `halfRate.ts:3`: "more than 99% under 2 kHz; above 4 kHz -32 to -51 dB".
   - `files.ts:23-24`: "today's beds -32 to -51 dB".
   - `decisions.md` ("Only a dark bed is halved"): "the shipped beds ... -32.2 to -50.9 dB".
   - On main-ipy06f the halved beds are Ancient (-33.4 / -32.2 dB) and Machine (-35.5 / -34.9 dB), with about 97 to
     99 % of their energy under 2 kHz.
   - The report's "Not done" item on the Machine comparison can point to the numbers above.
3. **Say what a crossing would cost.** Optional.
   - The measure is a filter, not a brick wall, so it counts part of the 3-4 kHz band: Machine reads -35.5 dB, but
     -44.6 dB above a hard 4 kHz cut. That errs toward keeping a bed whole, which is fine.
   - The margins are 2.2 dB under the limit (Ancient AAC) and 2.5 dB over it (Gunpowder AAC).
   - If a re-master of Ancient or Machine crossed -30 dB, its sheet would stay whole. A war would then hold two whole
     sheets at an era change, 17.8 MB at 48 kHz, and memory.spec's era limit would turn red.
   - The report says such a crossing "would only keep its whole sheet". Add that the memory gate then fails, so the
     next audio pass knows what that red test means.

### Orchestrator (2026-12-26)
D12 with its fix and the D14 nits pass. They merge together with D13 and the drop-3 view code once those two reviews finish (they sit before the fix in your branch). Take the three nits (the 32 kHz case, the stale bed comments, the re-master note) with your next push if you have one.

## polish-perf D13 (7cf93113) (REVIEW, orchestrator's local review, 2026-12-26): FIX

One FIX: a released strip stays in the backdrop's cached Pixi batch, and if nothing else in the backdrop changes that
frame, the next draw binds the destroyed texture and the render loop throws. Today every path that releases a strip
also changes something else in the backdrop, so the game does not hit it, but that is luck, and the fix is one line.
Everything else holds. The clouds are the same clouds in the same places at 844x390 and 1280x720, in High, Lite and
Reduce motion. The report's memory numbers reproduce to the hundredth of a MB. A family change costs about what it did.

Worktrees of 7cf93113 and 0c7074e2, production builds (`vite preview` on 5501 and 5502), Chromium
/opt/pw-browsers/chromium at DPR 2. Captures, scripts and logs: /tmp/claude-0/s/448263306536/scratchpad/rev7/pp-d13/
(`look/` sky captures and diffs, `mem/` war and table JSON, `stale*.log` the FIX probe, `frames.log`, `memspec-*.log`).

### FIX items

**1. A released strip can still be bound by the backdrop's cached batch.**
- Where: `src/visuals/adapters/procedural/backdropView.ts` `releaseCloudStrips` (with `BakedStrip.destroy` in
  `src/visuals/bake.ts`).
- Problem: the backdrop root is its own Pixi render group, so its instruction set is kept until something marks it
  dirty. When a cloud switches from one family's strip to another strip that is already in the same batch, Pixi 8.21
  does not rebuild (`SpritePipe.validateRenderable` calls `Batcher.checkAndUpdateTexture`, which finds the new source in
  the batch and patches the sprite in place). The old strip is then destroyed, but the cached batch still lists its
  source, and `GlBatchAdaptor.execute` binds every source in the batch each frame. Binding a destroyed source makes
  `GlTextureSystem` create a new GL texture for it and read `source.style`, which `TextureSource.destroy()` set to null.
  That throws inside the render loop. It happens in the most common mixed case: the halves are Medieval and Industrial
  (both strips in one batch), then the player's half reaches Industrial and every tower cloud takes the bank strip.
  Today `rebuildAmbient` also destroys and re-adds every ambient node, and the evolve wipe swaps the half's layer
  textures, and either change forces a rebuild before the next draw. So the release only works because of those side
  effects, in a render group whose whole point (its own comment) is to rebuild rarely. A later change that keeps
  unchanged ambient nodes, or a backdrop with no ambient, turns this into a crash.
- Evidence: `scripts/stale.mjs` on the head build, halves Medieval|Industrial with the clouds on both sides: one batch
  holds `bake page strip cloud.tower` and `bake page strip cloud.bank`. Left half set to Industrial and
  `rebuildAmbient()` called with no ambient nodes: the instruction set then lists
  `bake page strip cloud.tower [DESTROYED]`, and the next frame throws
  `Cannot read properties of null (reading 'addressModeU')` (2 of 2 runs). The same steps on 0c7074e2: no error. With
  the fix below patched in at runtime: the batch is rebuilt without the tower strip, no error. Through the real wipe
  (with and without ambient nodes) and the texture-version path (High, 48-71 ambient nodes; Lite, 23-50): the batch is
  rebuilt by the side effects, no error (`stale.log`, `stale2.log`, `stale3.log`).
- Fix: when `releaseCloudStrips` destroys a strip, make the render group rebuild before its next draw, for example
  `if (this.root.renderGroup) this.root.renderGroup.structureDidChange = true;` next to `strip.destroy()`. Say why in
  a comment. A browser check of the Medieval|Industrial to Industrial|Industrial switch with no other change (the probe
  above as a dev or e2e test) would keep it from coming back; the Node test cannot see it.

### What holds

- **Code.** `bakeStrip` draws each part with the same transform and 2 px padding as `PartBaker` (both use whole-pixel
  slot offsets, so the same subpixel phase), with the same origin, bounds and frame size, and `cloudLook` uses
  `fxSprite`'s anchor formula. Lite uses the baker's own scale (strips 188x203, 270x91 and 229x74 instead of 371x392,
  536x167 and 453x134). Medieval to Gunpowder keeps the same strip. With the halves in two families both strips stay
  while clouds show both. `destroy()` destroys each texture and the source (Pixi unloads and deletes the GL texture),
  empties the canvas, and the Map entry goes, so nothing else holds it; it is safe to call twice. The dev hook counts
  the strips as `bake` by their label and stops counting them once destroyed. The Legendary walkout builds a one-age
  backdrop (one family) and destroys it at the end (`walkout.ts` 759-762); the showcase diorama builds a view per look
  and destroys the old one after its fade, each with its own strip. Nothing in the strip path depends on Reduce motion.
  Only `src/visuals` changed; determinism and layering are untouched (integrity tests pass).
- **Look.** Every scene's own sky sets the drifting clouds to 0, so in a plain battle no cloud shows in any age: plain
  captures of both builds match to the pixel at both sizes. To compare the clouds themselves I put a sky skin on each
  half (golden_dusk, winterfall), set the clouds at fixed places across the view and moved them down into it, in 8 pairs
  of halves (Stone, Medieval, Gunpowder, Industrial, Future, Cosmic, Medieval|Industrial, Stone|Future), camera home and
  mid. Every cloud has the same part, position, scale, anchor, texture size, tint and alpha in both builds (0 mismatches
  in all 96 rows). Pixel differences, all on cloud edges:
  - 844x390 High: at most 15 px differ, by at most 1/255.
  - 1280x720 High: up to 1,234 px differ (Gunpowder), at most 4/255, at most 15 px by more than 2/255. At zoom 0.8 the
    same (at most 6 px over 2/255); at 844 and zoom 0.8 the clouds sit above the view.
  - 844x390 Lite: up to 1,757 px, at most 8/255, at most 232 px over 2/255 (Lite magnifies the clouds about twice as
    much).
  - 844x390 Reduce motion: at most 4/255, at most 22 px over 2/255.
  At 4x zoom the frames cannot be told apart (`look/zoom-*.png`, `look/pair-*.png`). Not a visible difference. Drift
  code is untouched, so the motion is the same.
- **Memory** (dev hook `bake`, CPU plus GPU, 1280x720). The report's table reproduces exactly: before 37.75 / 39.85 /
  48.23 / 50.33 MB at Bronze, Medieval-Gunpowder, Industrial-Modern and Future-Cosmic, after 37.75 / 38.91 / 38.46 /
  38.23. In the G7 war, fast-forwarded from Stone to Industrial (heap, tower and bank families): before 37.75, then
  39.85, then 48.23 at the end; after 37.75, then 38.91, 39.63 while Gunpowder and Industrial share the lane, and 38.46
  at the end. The war baked the tower strip at tick 3,606 (Bronze|Medieval) and the bank strip at 8,754, released the
  tower strip at 9,406, and baked nothing twice. Lite at 844: at most 36.15 MB against 37.75. In `memory.spec` G7,
  `bake` at the image peak is 39 MB, as the report says.
- **Frame time.** The clouds' share of the backdrop rebuild at a family change, 1280x720: a family's first bake
  1.2 / 4.9 / 0.5 ms (tower, bank, lens) against 2.6 / 3.1 / 2.4 ms before (no silhouettes now); a family coming back
  0.5-0.8 ms against 0-0.7 ms before, when it was cached. At 844x390 with the CPU throttled 4x (2 runs): first bakes
  2.5-11.6 ms against 4.8-14.2 ms before, a family coming back 0.5-5.2 ms against 0-1.9 ms. Frames in this
  software-GL container run 50-150 ms (median), so a few ms cannot show; no frame spike can be tied to the strips in
  either build.
- **Gates.** `npm run typecheck` and `npm run lint`: clean. Vitest `src/visuals`, `src/render` and the integrity tests
  (layers, determinism, hard rules, lint rules): 129 files, 5,386 tests passed. `tests/e2e/memory.spec.ts` on the
  head build: both G7 tests pass. Round 3 and review 2 failed in the first run with stand-ins for
  `unit.hunting_wolves` at the war's start, while the machine's load was 26-35 and the disk was full; round 3 alone
  then passed (`bake` 38 MB at the peak; the base build's run reached 48 MB, then stopped writing its trace on a full
  disk). Review 2 alone then passed too (`bake` 39 MB at the peak, no stand-ins). So all four pass on this build;
  the first-run failures were the busy machine, not this change.

### Nits

1. The release rule is "no drifting cloud shows the family", not "neither half shows its ages", and it is checked on
   every `rebuildAmbient` (wipe start, wipe end and each arriving texture file), not only "when the halves change" as
   the report says. So a family can go while its half still shows its ages, when every cloud happens to sit on the
   other side of the seam (seen in the probe: halves Medieval|Industrial, tower strip released on a texture arrival),
   and it bakes again at a later rebuild (0.5-0.8 ms at 1280, up to 5 ms at 844 with the CPU throttled 4x). Fine as
   is; fix the report's wording, or keep a strip while its family is on a half.
2. Strips bake for clouds no one sees. All 24 scene `layers.json` files set `"clouds": 0`, so in a battle without a
   sky skin no drifting cloud shows, yet the family's strip still bakes and uploads (0.5-1.2 MB with its GPU copy).
   This was true before D13 too. Skipping the bake while all of a family's clouds are at alpha 0 would save it; a
   follow-up, not this brief.
3. The report says the textures read back as the same pixels for 11 of 12 shapes. On screen the sampled pixels differ
   a little at cloud edges (at most 4/255 at 1280, 8/255 in Lite), most likely because the same texels sit at another
   place on a texture of another size. Not visible, but worth one line in the report.
4. `cloudLook` looks a shape up by its index among the parts that exist (`ids.flatMap` with `getPart`, then
   `strip.parts[ids.indexOf(id)]`). If one part id were ever missing, the later shapes would shift by one. All nine
   exist today; keeping a slot (an empty texture) for a missing part would make it safe.

### Orchestrator (2026-12-26)
Fix the one item (structureDidChange on the backdrop render group when a strip is destroyed, with a test that throws without it, the reviewer's minimal rebuild case), and take the nits that are cheap: release a family only when the halves change (or say why every rebuild is right), skip baking strips for scene skies with clouds 0, the edge-difference note in the report, and a lookup by id instead of index in cloudLook. Then D12, D13, the drop-3 view code and the D14 nits merge together.

## polish-perf R5 follow-up (1bacbad8) (REVIEW, orchestrator's local review, 2026-12-26): FIX

Reviewed `git diff d7ae3679 1bacbad8` only (D12 and D13 are reviewed elsewhere). The split itself is right: drop 3's
view code now loads with drop 3, the live game no longer downloads it, the drop-3 tells on the sigfx page and in the
app with `sig=3` draw as before, and all gates pass. One drop-3 dev preview broke: the art gallery's effects section
now draws empty cells for drop 3's effects. That is a small fix, so the verdict is FIX.

### FIX items

1. **The art gallery's effects section no longer draws drop 3's effects.**
   - Where: `src/dev/gallery/stage.tsx` (the shared stage that builds every gallery section) and
     `src/dev/gallery/effects.tsx` (`buildEffects` plays every `FX_RECIPES` entry).
   - Problem: the gallery plays all recipes, drop 3's included, but nothing on the gallery page loads drop 3's
     players. Before the load, a drop-3 recipe's `custom` returns `NOTHING` by design, so 16 of the 17 drop-3 cells
     are now empty (`fx.fuse_hand` is too short to catch in a still on either commit). The sigfx page got
     `await loadDrop3View()`; the gallery did not. The decisions entry says only drop-3 content could ask for a drop-3
     recipe, and the gallery is the exception. The task asked to keep the drop-3 dev previews working unchanged.
   - Evidence: `?dev=1#gallery/section=effects&filter=<id>` on the dev servers, 1280x720. Base d7ae3679 draws the fuse
     charge, blast and dud, the dive shadow, bomb and spoil, the hardlight glance, panel, off and dead looks and the
     EMP switch ring. Head 1bacbad8 draws empty cells for all of them, and no drop-3 module is requested. Eight stills
     350 ms apart on head show the non-drop-3 `fx.fuse_spark` drawing next to empty `fx.fuse_charge`, `fx.fuse_blast`
     and `fx.fuse_dud` cells in every frame. Captures: `rev7/pp17r/gal/pairs.png` (base row above head row, per
     filter) and `rev7/pp17r/gal/t-head-fuse-sheet.png`.
   - Fix: load drop 3's players before the gallery builds a section. For example, in `stage.tsx`, add `loadDrop3Fx()`
     (from `@/visuals/effects/signatureRecipes`) to the promises the stage already awaits before it calls `build`, or
     await `loadDrop3View()` there as the sigfx page does. The gallery is dev only, so loading the chunk there costs the
     live game nothing. Then recheck the five filters above against base. Nit 3 below would have caught this.

### Checks done

**Code.**
- The moved code is unchanged. Every line removed from `signatureFeel.ts` and `signatureRecipes.ts` turns up again
  in `signatureFeel3.ts` or `signatureRecipes3.ts`, except the plumbing. Drop 1's and drop 2's recipe code is the same
  apart from added `export`s on the shared helpers and constants, and the drop-2 tells in the overlay are untouched.
- `FX_RECIPES` is the same with or without the drop: the 17 drop-3 heads keep their old order, durations, loops and
  `maxInstances: 1`, and the test compares them against the lazy module's own recipes.
- The overlay runs `d3.update` where the four drop-3 update calls used to run, and `d3.destroy` where their cleanup
  used to be. `gatherOf` returns a diver's shift exactly as before. Tuning goes through a closure, so `setTuning`
  still reaches drop 3. The `leaving` list is shared by reference and is never reassigned.
- The switch gates the import. `loadLazyPacks` calls `loadDrop3View` only when `needsDrop3View(content)` is true:
  false for the live content and for drops 1 and 2, true for drop 3 and its showcase (unit test).
- No race in the app. `boot` awaits the packs before the save step, so before any screen. The sigfx page awaits the
  view before it makes the battle view. An overlay made before the load has no drop-3 tells, and a drop-3 recipe
  plays nothing before it. Both are safe, but both are silent (nit 3).
- Layering holds. `signatureFeel3.ts` imports only contracts, pixi and render, and `app/lazyPacks.ts` is app layer.
  `layers.test.ts` and `lint-rules.test.ts` pass and lint is clean.
- Determinism holds. Nothing in sim, ai, meta, core or content changed, and the signatures3 hash test and the
  eventMapper drop-3 no-op test pass.
- The primed anchors still read correctly. The ART-3 file is `src/visuals/primedAnchors.gen.ts`, not under
  `src/render`. It is the same in both commits and the render reads it in neither. The view's own `PRIMED_ANCHORS`
  table is the same, stays eager in `signatureFeel.ts`, and is read by `signatureFeel3.ts` with the same lookup. The
  primed scene shows the same glint counts in both commits (5, 5, 4, 3, 4).

**Switch and drawing, in the browser.**
- Production previews of both commits, 844x390, drop 3 off: no `signatureFeel3`, `signatureRecipes3` or
  `signatureDrop3` chunk was requested at first launch, at a returning Home, or through a quick battle with the
  autopilot, fast-forwarded about 8,400 ticks. No console errors.
- Dev server, head, `?dev=1&game=1`: with `sig` 0, 1 and 2, none of the four drop-3 view modules is requested. With
  `sig=3`, `signatureDrop3.ts`, `signatureFeel3.ts`, `signatureRecipes3.ts` and `hardlightScreens.ts` load before
  the title.
- Sigfx page, `?dev=1&sig=3#sigfx`: scenes fuse, dive, hardlight, sandbag and primed at ticks 12, 28, 48, 72 and 100,
  on phone and desktop. I dumped the scene graph of the ground, vfx and bars layers, plus the sizes of drop 3's maps
  (charges, marks, pitch, walls, dead, glints, screens, boots).
  - The map sizes match in 25 of 25 frames at both sizes.
  - Apart from particle sprite motion, the structure matches. The page's particles move with wall time, so two base
    runs also differ: base against base is strict-identical in 13 of 25 frames, base against head in 13 of 25, in the
    same frames. On desktop, head against base is strict-identical in 22 of 25 frames, and the three differences are
    twinkle or spark motion only.
  - The held-screen probe reports the same frames, matched and shown, in both commits (idle_02 and idle_00, ready_00
    and walk_03, attack_c_03 and idle_00).

**Measurements** (production builds, vite 8.3.1; eager JS means the entry plus its modulepreload links).

| | base d7ae3679 | head 1bacbad8 |
|---|---|---|
| Eager JS files | 61 | 63 |
| Eager JS raw | 5,409,796 B | 5,356,986 B (-52,810 B, -52.8 kB) |
| Eager JS gzip (level 6) | 1,595,112 B | 1,580,968 B (-14,144 B, -14.1 kB) |
| Entry's static import closure, raw / gzip 9 | 4,516.8 / 1,331.5 kB | 4,463.9 / 1,317.4 kB |
| All JS chunks, count / bytes | 112 / 7,792,889 B | 116 / 7,796,975 B (+4,086 B) |
| Time to Home, CPU 4x, 10 interleaved pairs, median | 1,394 ms | 1,398 ms |

- Chunk changes:
  - `index`: 2,630,465 B to 2,501,036 B (-129,429).
  - `inputQuiet`: 149,950 B to 95,517 B (-54,433).
  - New eager chunks `signatureRecipes` (100,387 B) and `signatureFeel` (30,564 B). The bundler splits them out
    because the lazy chunks import from them.
  - New lazy chunks `signatureRecipes3` (31,405 B) and `signatureFeel3` (25,081 B). The latter holds
    `hardlightScreens.ts`.
- The sourcemaps confirm where the code went. In base, `signatureRecipes.ts` sat in `index`, and
  `hardlightScreens.ts` and `signatureFeel.ts` sat in `inputQuiet`. In head, `hardlightScreens.ts` and the two `*3`
  modules appear only in their lazy chunks. D14's `signatureDrop3` chunk is unchanged.
- Time to Home: returning profile, cold cache, measured inside the quiet lock with the system load at about 3. An
  earlier run of 5 pairs at load 3 to 11 gave 1,635 against 1,738 ms with a spread of about 250 ms, too noisy to use.
  The builder's 21 runs show no change either (medians 2,488 and 2,540 ms, means 2,553 and 2,549 ms). The extra two
  eager files cost nothing measurable.

**Gates (head).** `npm run typecheck`: exit 0. `npm run lint`: exit 0. `npx vitest run src/render src/visuals
tests/integrity src/app/test/lazyPacks.test.ts`: 151 files, 5,554 passed, 1 skipped, exit 0. The run includes
`signatures3.hash`, `signatures3`, `eventMapperDrop3NoOp`, `hardlightScreens`, `signatureFeelLazy`,
`signatureFxLazy`, `layers`, `lint-rules` and `determinism`.

### Nits

1. The report's table gives -51.6 kB raw and -13.4 kB gzip. Those numbers are KiB: the same report's "JS decoded
   before Home" row moves by exactly 52,810 B, which is 52.8 kB. Label them KiB, or give kB (-52.8 raw, about -14.1
   gzip).
2. The header comment of `src/app/lazyPacks.ts` says drop 3's tells are in `signatureFeel.ts` and its effect players
   in `signatureRecipes.ts`. They now live in `signatureFeel3.ts` and `signatureRecipes3.ts`, which those modules load.
3. The fallback before the load is silent: a recipe plays `NOTHING` and an overlay gets no drop-3 tells. That silence
   hid FIX 1. D14's beats throw instead. A dev-only warning, once per id (`import.meta.env.DEV`), when a drop-3 recipe
   plays or an overlay is made before the load would flag the next caller that forgets to load drop 3.
4. In this environment the sigfx page's particles are not pixel-reproducible from run to run, even in base. The
   report's "identical to the pixel" claim could say what kept time still, so the next reviewer can repeat it.

### Housekeeping

- An earlier, interrupted run of this review had left two worktrees inside `wt-orch-check/rev7/` (made through a
  relative path). They were clean and on the same two commits, so I removed them, and `wt-orch-check` is clean again.
  During the review the disk briefly reached 0 bytes free because of other jobs; removing those worktrees freed about
  900 MB.
- I stopped the dev servers (ports 5511 and 5512) and preview servers (5513 and 5514) by PID and removed the review
  worktrees. The evidence stays in `rev7/pp17r/`.

### Orchestrator (2026-12-26)
Fix the one item (the dev art gallery awaits the drop-3 loaders before it builds, as the sigfx page does) and take the nits, especially the dev-only warning when drop-3 code is used before it loads. Together with the D13 fix this closes your branch; then everything merges in one go.

## polish-perf D13 fix, R17 fix and D12 nits (d28d5765) (REVIEW, orchestrator's local review, 2026-12-26): PASS

Both FIX items are fixed, and the D12 nits are done. A released cloud strip can no longer be drawn from a stale batch.
The round's failing case throws on a build with the fix taken out and is clean on the branch, and the new Node and
WebGL tests both fail without the fix. The art gallery's drop-3 cells draw again, pixel-identical to main's pre-lazy
gallery at 844x390 and 1280x720. The drop-3 view code stays lazy. The merged branch plays the same as main, and every
gate passes. Four nits below, none blocking.

Reviewed: `origin/polish-perf` 05ab6f73 merged into `origin/main-ipy06f` 30fc5477 (5fd981b0, local only, not pushed).
The merge was clean, and `docs/decisions.md` only gains the branch's 49 lines; none of main's lines go. Base: main
30fc5477. Pre-fix: main merged with 15639416, the branch before these three commits. Production builds, `vite preview`,
Chromium /opt/pw-browsers/chromium. main-ipy06f moved to 1756e15e during the review (motion-b45 pushes 2-3: unit sheets
and their generated tables only). None of those files is on the branch, and `git merge-tree` of 1756e15e and the branch
is clean. Scripts, logs and captures: /tmp/claude-0/s/448263306536/scratchpad/rev7/ppfx/ (`scripts/`, `logs/`, `gal/`,
`live/`, `look/`, `mem/`, `frames/`).

### FIX items

None.

### 1. D13: a released strip and the cached batch

**Pixi 8.21.0, read in node_modules.**
- `RenderGroupSystem._updateRenderGroups` runs `validateRenderables` only while `structureDidChange` is false. That is
  the path where `SpritePipe.validateRenderable` calls `Batcher.checkAndUpdateTexture` and patches a sprite in place
  when its new texture's source is already in the batch.
- When the flag is true it skips that step and calls `_buildInstructions`, which resets the group's instruction set and
  collects it again from the sprites as they are now. A destroyed strip that no sprite shows cannot get back in.
- `GlBatchAdaptor.execute` binds every texture of every batch, so a stale entry is a real bind.
- The mark goes on `this.clouds.renderGroup ?? this.clouds.parentRenderGroup`. The backdrop root is built with
  `isRenderGroup: true` and `clouds` is its child, so that is the root's group, the one that batches the cloud sprites.
  It is set inside `update()`, before the frame's render. So it is the right call.

**The round's failing case, before and after** (`scripts/stale.mjs`, halves Medieval | Industrial with sky skins, then
the left half to Industrial with nothing else changed):

| build | batch after the release | next frames |
|---|---|---|
| fix taken out (head with the 4-line mark removed, built separately) | still lists `bake page strip cloud.tower [DESTROYED]` | throws `Cannot read properties of null (reading 'addressModeU')` |
| head | rebuilt with only `cloud.bank` | no error |

On head the `noambient` and `natural` (real wipe, 43-48 ambient nodes) modes are clean too.

**The dev page `?dev=1#cloudprobe`:**
- Head, 3 runs: the marked run is clean each time. The `unmarked` control throws each time, so the case still reaches
  the bug.
- Fix taken out, 2 runs: both throw.

**Tests guard it.**
- `tests/e2e/cloudStrips.spec.ts` passes on head and fails on the build without the fix, with the error above.
- `cloudStrips.test.ts` with the mark removed: 1 of 5 fails, the mark test.

**Frame time at a sky family change** (`scripts/frames.mjs`, measured inside the quiet lock at load 2 to 6). A live
battle with sky skins on both halves; each half is moved to a new family by the battle's own wipe. It times the
backdrop rebuild at the wipe's end and the clouds' part of it, each `renderer.render`, and each instruction rebuild of
the backdrop group.
- **The mark costs nothing in play.** All 25 strip releases across five head runs found the group already marked
  (`structureDidChange` true before the release), because the wipe's ambient rebuild marks it anyway.
- **1280x720, 2 pairs.**
  - The clouds' part of a family's first bake: head 0.6-1.2 ms against main 1.1-7.7 ms.
  - A family coming back: head 0.4-0.9 ms against main 0-0.2 ms.
  - Worst of the 3 renders after the rebuild: head 1.9-2.7 ms against main 1.0-5.0 ms.
  - Median render: head 1.1-1.4 ms against main 0.9-1.4 ms.
  - Backdrop group rebuilds: median 0.4 against 0.3-0.4 ms, max 1.1-1.3 against 1.0-9.2 ms.
- **844x390 with the CPU throttled 4x, 3 interleaved pairs.**
  - First bake: the whole rebuild takes head 1.1-10.3 ms against main 7.7-30.4 ms; the clouds' part 0.7-5.9 against
    4.5-14.8 ms.
  - A family coming back: head 4.3-10.9 ms against main 1.9-4.0 ms. That is D13's own trade, a released strip is baked
    again, and it was accepted in the D13 review. It is not this fix.
  - Worst render after a rebuild, per run: head 17.4, 12.7 and 10.3 ms against main 16.0, 16.2 and 17.7 ms.
  - Median render per step: head 4.1-7.2 ms against main 3.7-6.2 ms. Head's medians were higher in two runs and lower
    in the third, so this is noise at this throttle.
- So the frame at a family change is not worse than main: the biggest spike is lower, and the steady frames are the
  same within noise.

**Memory through a war** (`scripts/mem.mjs`, the G7 mirror, `bake` from the dev hook, 1280x720):

| war | main | head |
|---|---|---|
| plain (scene skies, `clouds: 0`) | 37.75 → 48.23 MB | 37.75 MB all war, no strip baked |
| sky skins on both halves | 37.75 → 48.23 MB | 37.75 → 38.91, at most 39.63, 38.46 at the end |

- In the skinned war the tower strip bakes at tick 3,606, the bank strip at 8,754, and the tower strip goes at 9,224.
  Nothing bakes twice.
- `memory.spec` on head, all 4 tests pass (11.2 min), with 0 stand-ins:
  - G7: `bake` 38 MB at the image peak, era sheets at most 13.7 MB.
  - Round 3: `bake` 38 MB, era sheets 13.7 MB.
  - Review 2: `bake` 38 MB.
  - Onboarding stage: passes.

**The review's D13 nits.**
- A strip stays while a half or the incoming age is in its family (`releaseCloudStrips`, Node test).
- Hidden clouds ask for no strip.
- Each strip keeps its shapes by part id.
- The report's wording and the note on edge pixels are fixed.
- Cloud alpha is only written in `rebuildAmbient` (and at spawn), so a cloud that shows `Texture.EMPTY` at alpha 0 can
  never become visible without taking its shape first.

### 2. R17: the art gallery's drop-3 cells

**Frozen gallery frames** (`#gallery/section=effects&filter=…&zoom=1.4&t=…`, a fresh browser context per load).
- 8 frames per size, covering all 17 drop-3 effects: fuse (t 150 and 600), dive, strafe, hardlight, sand glance, EMP
  switch and primed.
- Head against main (drop 3 still eager there, so the pre-lazy look): 0 pixels differ in 16 of 16 frames, at 844x390
  and at 1280x720.
- The cells draw the real effects: the fuse charge, hand, blast and dud, the dive shadow and bomb, the strafe line and
  stitch, the hardlight panel and dead glass, the sand glance, the EMP ring and the primed glint.
- The pre-fix build draws empty fuse and dive cells. Sheets: `gal/pairs-844.png`, `gal/pairs-1280.png`,
  `gal/prefix-vs-head-1280.png`.

**The e2e guard.** The new `gallery.spec.ts` test passes on head and fails on the pre-fix build (`waitForRequest`
timeout).
- On a run with the machine at load 50 it hit its 90 s limit once. Alone it took 47 s, and later 18 s.

**Dev warnings.** Checked on a dev server of head.
- The gallery's effects section and `?dev=1&sig=3#sigfx` give no `[signatures]` warning.
- Playing `fx.fuse_blast` twice and `fx.dive_bomb` once on a page that never loads drop 3 warns once per id:
  `[signatures] fx.fuse_blast played before drop 3's effects were loaded (loadDrop3Fx): it draws nothing`.
- In the production build the recipes' warning is gone entirely, and the overlay's compiles to
  `if(this.warned3||1)return;`.
- The overlay's warning fires only on drop-3 events. Those land in `SignatureState` (eager code fed by the event
  mapper), so the check is right.
- Both are unit tested.

**The entry stays lean.**
- The three fix commits add 880 B raw (+329 B gzip) to the eager JS:
  - `index` +184 B: the dev page registry's lazy entry for `cloudprobe`.
  - `provider` +345 B: the backdrop.
  - `signatureFeel` +351 B: the dead warning body.
- `signatureRecipes3` (31,405 B) and `signatureFeel3` (25,109 B) stay lazy chunks, the same size as before the fixes.
- Against main the eager set is 45.6 kB smaller.
- No drop-3 or founder chunk is requested in live play (Home and a battle to Industrial, both sizes, both builds).

**R17 nits.** All four are done: KiB labels, the `lazyPacks.ts` header, the warnings, and how the frames were held still.

### 3. D12 nits

1. **The 32 kHz test.** With `if (rate < MIN_COMPACT_RATE) return null;` removed, 1 of 43 tests in `files.test.ts`
   fails: the 32 kHz sheet now compacts. The same dark layout at 44.1 kHz compacts in the test, so only the guard keeps
   it whole.
2. **The bed comments.** `halfRate.ts`, `files.ts` and the decisions entry now give the shipped beds. Ancient and
   Machine (-32 to -36 dB, 97 to 99 % under 2 kHz) are halved, and Gunpowder and Future (-17 to -29 dB) stay whole. That
   matches round 2's measurements.
3. **What a crossing costs.** The report and decisions now say the memory test turns red, and what to do then.

### 4. The merged branch

**Live play.**
- Home (returning profile) and a G7-mirror battle at Stone (tick 400), Medieval (5,600) and Industrial (10,900), at
  844x390 and 1280x720 (`live/pairs-*.png`).
- Same layout, art and HUD. The differences are animation and wall-clock frames, and the generated player name.
- The frozen backdrop at Stone, Industrial and Future, camera home and mid (`scripts/look.mjs`, moving layers hidden):
  0 pixels differ in 12 of 12 frames against main at both sizes.
- No console errors.

**Gates on the merge.**
- `npm run typecheck`: exit 0. `npm run lint`: exit 0.
- `npx vitest run src/render src/visuals src/audio src/ui tests/integrity src/app/test/lazyPacks.test.ts`: 257 files,
  7,013 passed and 1 skipped. 5 tests hit the 5 s limit at load 40 to 77; their 5 files rerun with `--testTimeout=60000`
  pass, 155 of 155.
- The full suite, once (load 16 to 27): 596 files, 11,539 passed and 3 skipped. 18 failed: 17 on the 5 s limit, and
  `perf.test.ts`'s wall-clock budget at 1,889 ms against 1,500. Those 11 files rerun with `--testTimeout=60000` pass,
  146 of 146, perf included. None of them is in a file the branch touches except `topLevelAwait.test.ts` (nit 2).
- Playwright in Chromium:
  - `cloudStrips.spec.ts` and `gallery.spec.ts`: 4 of 4 pass.
  - `memory.spec.ts`: 4 of 4 pass.
- The merged signature code is complete. Every code line of main's `signatureFeel.ts` and `signatureRecipes.ts` is in
  head's split files, apart from helpers that gained `export` and the drop-3 plumbing, and ART-3's dive `impactAtMs`
  is in `signatureFeel3.ts`.

### Nits

1. **A plain battle can still bake a strip.** The report says a battle without a sky skin bakes none. That holds while
   a half's scene file is in before the half changes, as in normal play (the war run in steps baked none).
   - After a big jump (fast-forward 5,200 ticks; a slow connection would do the same), the new half has no scene data
     yet. Its clouds show at alpha 0.35 to 0.85, as on main, and the family's strip bakes. Seen with
     `scripts/latesky.mjs` (`logs/latesky.log`): the tower strip baked at halves Medieval | Bronze with neither scene
     in, and the bank strip at Industrial | Gunpowder with the left scene missing.
   - Once the scene file arrives the clouds go to alpha 0, but the strip stays as long as a half is in the family. The
     tower strip stayed at Medieval | Medieval with every cloud at alpha 0, and went once both halves were Industrial.
   - The memory stays bounded. Either fix the report's wording, or let a strip go when its family's half is at
     `clouds: 0` and no cloud shows it.
2. **`topLevelAwait.test.ts` (D14 nit) takes 2.8 to 3.2 s alone.** It parses all of `src`, and it hit the 5 s default
   twice here under a parallel run (10.0 s and 16.8 s). Give it its own timeout (for example 30 s), so a slow CI runner
   cannot flake it.
3. **`src/audio/files.ts` line 24 is 189 characters.** It sits in a comment block wrapped at 120; the D12 nit edit
   left it unwrapped.
4. **The overlay's dev warning still ships in production** (+351 B in the eager `signatureFeel` chunk). The guard is
   written as a cast of `import.meta`, so the bundler keeps the body after `||1`. The recipes' warning was dropped
   whole. Optional.

### Housekeeping

- Worktrees `rev7/ppfx/head`, `rev7/ppfx/base` and `rev7/ppfx/prefix` and their builds were removed, and the preview
  servers (5561, 5562, 5563, 5564) and the dev server (5565) were stopped by PID.
- The mutation edits in head were restored before any gate ran on it, and `git status` was clean apart from the review
  config.
- The dev server rewrote the shared Vite dependency cache `wt-orch-check/node_modules/.vite/deps`, because node_modules
  is linked. It is an untracked cache that any dev server rebuilds; nothing tracked in `wt-orch-check` changed.

### Orchestrator (2026-12-27)
PASS. The whole polish-perf branch (D12 + fix, D13 + fix, R17 + fix, D14 and its nits) is merged on main-ipy06f. Nits for a later push if you are still active: fix the report claim or release a strip when its half is at clouds 0 (nit 1); a 30 s timeout on topLevelAwait.test.ts (nit 2); wrap files.ts line 24 (nit 3). Nit 4 optional. DONE POLISH-PERF otherwise.

## polish-perf review-2 nits (dccaf169) (REVIEW, orchestrator's local review, 2026-12-27): PASS

All four nits are done, and nothing in the change needs fixing. A strip whose halves' scene skies hide every cloud now
goes, and the batch is rebuilt when it does: no stale batch, no `addressModeU` error, and no frame differs from main
across the release. The new unit test fails without the change. The overlay's dev warning is gone from the production
chunk and still fires once in dev on misuse. The top-level-await scan has its 30 s limit, and the `files.ts` comment
is wrapped. Battles and Home look the same as main. Every gate passes. Three small nits below, none blocking.

Reviewed: `git diff 05ab6f73 dccaf169` (7 files), merged into `origin/main-ipy06f` 6f5bd1ed as 9d993736 (local only,
not pushed). The merge was clean. `docs/decisions.md` changes only the branch's own entry (one line becomes three), and
none of main's lines go. `package.json` and the lockfile match `wt-orch-check`, so `node_modules` is linked. Base: main
6f5bd1ed, which already holds 05ab6f73. That makes main the "before" for every check. Production builds, `vite
preview`, Chromium at /opt/pw-browsers/chromium. Scripts, logs and captures: /tmp/claude-0/s/448263306536/scratchpad/rev7/ppn2/
(`scripts/`, `logs/`, `shots/`, `look/`, `live/`, `mem/`, `frames/`).

### FIX items

None.

### 1. The strip release (0e6ca31f)

**The code.**
- `rebuildAmbient` works out, per half, whether its clouds show at all (`seenOn`): a theme's always do, and a scene
  sky's do unless it sets `clouds: 0`. A half whose scene is not loaded yet still counts. `releaseCloudStrips` then
  leaves a hidden half out of the families that hold a strip. The evolve's incoming age always counts.
- `seenOn` follows the same rule as the cloud's alpha (`own ? sky.clouds ?? 1 : 1`, with every base alpha at 0.35 or
  more), so a hidden half's clouds are exactly the ones set to `Texture.EMPTY`.
- A strip still never goes while a cloud shows one of its parts (the `shown` check), so the worst a future mismatch
  could do is an extra bake or a kept strip, never a missing cloud. A released strip bakes again on demand in
  `cloudLook`.
- The release is in `releaseCloudStrips`, so it sets `structureDidChange` on the backdrop's render group like any
  other release (the D13 fix). Pixi then rebuilds the group's instructions from the sprites as they are now instead of
  patching the cached batch.

**The round's latesky case, before and after** (`scripts/latesky2.mjs`, 844x390, plain G7 mirror, fast-forwards to
tick 5,600 and 10,900, every frame checked for a destroyed texture in the backdrop group's batches):

| moment | main 6f5bd1ed | merge 9d993736 |
|---|---|---|
| tick 5,600, Medieval \| Bronze, no scene in | tower strip baked, clouds show | the same |
| 8 s later, Medieval \| Medieval, scenes in, every cloud at alpha 0 | tower strip kept | tower strip released |
| tick 10,900, Industrial \| Gunpowder, left scene missing | tower and bank strips | bank strip only |
| 8 s later, Industrial \| Industrial, every cloud at alpha 0 | bank strip kept (tower goes) | bank strip released |

- On the merge, both releases found the group already marked (the ambient rebuild marks it too), and it was marked
  after them.
- Main baked twice and released once. The merge baked twice and released twice.
- Batches listing a destroyed texture: 0 of about 900 frames on main and 0 of about 760 on the merge. Page errors:
  0 in each.

**Baked again when a cloud shows** (the same run, then the sky skins put on and taken off):
- Both skins on: the bank strip bakes again, and the clouds show the bank shapes at alpha up to 0.85.
- Skins off: it goes again.
- Left skin only: it bakes again, and only the left clouds show it.
- Off again: it goes.
- Main keeps the strip through all four. No stale frame and no error in either build.

**The release as the group's only change** (`scripts/noamb.mjs`, 844x390, ambient life and scene props patched out,
the battle view frozen):
- Variant A, Industrial \| Industrial, both skins off: the group was unmarked before the release and marked after it.
  One frame later the batch is rebuilt without the strip.
- Variant B, Medieval \| Industrial, tower and bank in the same batch, left skin off: the tower strip goes. The next
  frame's batch lists only the bank strip.
- The same two variants with the mark undone at runtime are clean too: the clouds' switch to `Texture.EMPTY` makes
  Pixi rebuild the batch anyway. So this path does not depend on the mark, but it has it.
- No `addressModeU` error in any of the six runs.

**No flicker at a family change** (`scripts/flick.mjs`, 844x390, the battle frozen, the backdrop stepped by hand in
16 ms frames, moving layers hidden, the clouds lifted into view, the scene data held back and then let in):
- 41 frames per build: 3 with no scene, a 24-frame wipe from Bronze to Medieval, 6 after the scenes arrive (where the
  merge releases the tower strip), 4 with sky skins (it bakes again) and 4 with them off (it goes again).
- Merge against main: 41 of 41 frames are pixel-identical. Sheet: `shots/flick-sheet.png`.

**Frame time at the release** (`scripts/reltime.mjs`, inside the quiet lock, load 3.1 falling to 1.6). This was a live
battle at Industrial \| Industrial. Each cycle held the scene data back, then let it in the way a late scene file
does: the texture version changes, so the frame's update runs the rebuild, which is where the merge lets the strip go.
There were 8 cycles per run and 2 interleaved runs per build and size, so 32 releases on the merge.

| | main | merge |
|---|---|---|
| 1280x720: the rebuild in the release frame, median (max) | 0.5 / 0.5 ms (0.6 / 1.0) | 0.7 / 0.6 ms (0.8 / 0.8) |
| 1280x720: worst of the next 3 renders, median (max) | 0.7 / 0.9 ms (1.1 / 1.2) | 0.9 / 0.9 ms (1.0 / 1.0) |
| 1280x720: steady render, median | 0.6 / 0.7 ms | 0.7 / 0.7 ms |
| 844x390, CPU 4x: the rebuild, median (max) | 2.2 / 2.2 ms (4.6 / 7.1) | 2.2 / 2.9 ms (4.8 / 4.0) |
| 844x390, CPU 4x: worst of the next 3 renders, median (max) | 3.3 / 3.8 ms (4.4 / 5.3) | 3.3 / 4.0 ms (4.7 / 5.3) |
| 844x390, CPU 4x: steady render, median | 2.7 / 3.0 ms | 2.7 / 3.1 ms |

- Backdrop group instruction rebuilds after the release: medians 0 to 0.5 ms in both builds.
- All 32 releases found the group already marked.
- The release frame is at most 0.2 ms dearer at 1280x720 and the same within noise at 4x. The worst frame is not
  worse than main.
- The held-back step rebakes the strip on the merge each cycle: 0.9 to 1.0 ms against main's 0.4 ms at 1280x720, and
  3.3 to 3.5 ms against 1.4 to 1.8 ms at 4x. That is D13's accepted trade. In play it comes only when a released
  family's clouds show again (a sky skin, or a half that changes before its scene is in), not every frame.

**Memory through a war** (`scripts/mem.mjs`, the G7 mirror, `bake` from the dev hook, 1280x720):

| war | main | merge |
|---|---|---|
| plain, steps of 100 ticks | 37.75 MB all war, no strip | 37.75 MB all war, no strip |
| jumps of 5,200 ticks (the latesky case) | tower baked at 3,606, bank at 8,754, tower released at 10,596; both strips held at Industrial \| Industrial; 57.34 MB at the end | tower baked at 3,606 and released at 5,308; bank baked at 8,754 and released at 10,588; no strip at the end; 56.62 MB at the end |
| jumps of 2,600 ticks | no strip; 48.23 MB at the end | no strip; 46.14 MB at the end |

- The rest of the jump wars' growth (about 19 to 20 MB at 5,200, 8 to 11 MB at 2,600) is runtime bake pages from the
  jumps. It is the same kind in both builds and is not cloud strips, and those pages bake at slightly different moments,
  so the end totals differ by more than the strips.
- Memory stays bounded, and the merge holds less.
- The frozen-backdrop runs show the same thing: after `look.mjs`'s one-frame wipes, main keeps the lens strip with
  every cloud hidden (`bake` 38.23 MB) and the merge holds none (37.75 MB).

**The new test guards it.** `cloudStrips.test.ts` passes on the merge (6 of 6). With main's `backdropView.ts` put back,
the new case fails (`expected [ 'bank' ] to deeply equal []`) and the other 5 pass. The file was restored before any
gate ran.

### 2. The overlay's dev warning (23959abb)

- **Production.** In the merge's `signatureFeel` chunk the method compiles to `warnUnloaded3(){}`. On main it is
  `if(this.warned3||1)return;` followed by the whole body.
- The chunk drops from 31,411 B to 31,116 B. Neither its text nor `[signatures]` is in any JS chunk under
  `dist/assets`. The recipes' warning was already gone.
- **Dev.** On a dev server of the merge (with its own Vite cache, so `wt-orch-check/node_modules/.vite` was not
  touched), on `#cloudprobe`, which never loads drop 3: a `SignatureOverlay` given a primed unit warns once over three
  `update()` calls: `[signatures] drop-3 events reached an overlay made before drop 3's view was loaded (loadDrop3Feel):
  its tells draw nothing`. An overlay with no drop-3 event stays silent. `signatureFeelLazy.test.ts` passes.
- `!import.meta.env.DEV` is how `src` writes this everywhere else (`boot.ts`, `i18n`, `CapsuleScreen`), and it is
  typed through `vite/client`.

### 3. Nits 2 and 3

- **Nit 2.** `topLevelAwait.test.ts`'s scan of `src` now has a 30 s limit. Alone at load 22 it took 8.0 s, so the old
  5 s default would have failed it. It passed inside the full run at load 34.
- **Nit 3.** The 189-character line in `files.ts`'s header and the 121-character line in `compactSheet`'s doc are
  wrapped. No comment line in the header block is over 120 now.

### 4. The look against main

- **Frozen backdrop** (`scripts/look.mjs`): Stone, Industrial and Future, camera home and mid, moving layers hidden. It
  ran at 844x390 and 1280x720, plain and with sky skins and the clouds lifted into view. 24 of 24 frames are
  pixel-identical to main.
- **Live** (`scripts/live.mjs`): Home (returning profile) and the G7 mirror at Stone (tick 400), Medieval (5,600) and
  Industrial (10,900), at both sizes. Sheets: `shots/live-pairs-844.png` and `shots/live-pairs-1280.png`.
  - Same layout, art and HUD.
  - The differences are the camera's place and animation from wall-clock frames, and the generated player name.
  - No console errors. No drop-3 or founder chunk requested.

### 5. Gates on the merge

- `npm run typecheck`: exit 0. `npm run lint`: exit 0.
- `npx vitest run src/render src/visuals src/audio tests/integrity` (load 34): 169 files, 5,813 passed and 1 skipped.
  - 5 tests hit the 5 s limit: `damageBundles`, `determinism`, `layers`, `lint-rules` and `stakes`.
  - Those 5 files rerun with `--testTimeout=60000` pass, 34 of 34. None is a file the branch touches.
- Playwright in Chromium against the merge's preview:
  - `cloudStrips.spec.ts`: 1 of 1 passes.
  - `memory.spec.ts`: 4 of 4 pass (12.1 min), with 0 stand-ins. G7: `bake` 38 MB at the image peak, era sheets at
    most 8.2 MB. Round 3: `bake` 38 MB, era sheets 13.7 MB. Review 2: `bake` 38 MB. The onboarding stage passes.

### Nits

1. **Two lines in the report are inaccurate.**
   - The rewritten "Nit 2, no strip for hidden clouds" bullet in `docs/reports/cloud-polish-perf.md` has a
     169-character line, in a file otherwise wrapped at 120. This is the same kind of slip as nit 3.
   - "The warning's text is in no file under `dist/assets`" is true of the JS chunks only. The source map
     `signatureFeel-*.js.map` carries it in its `sourcesContent`, as every map carries its source. "In no chunk" would
     be exact.
2. **The two drop-3 dev warnings use two different guards.** `signatureRecipes.ts` still writes
   `(import.meta as { env?: { DEV?: boolean } }).env?.DEV !== true`. It is dropped from the build too, so nothing
   ships, but the overlay's is now the plain `import.meta.env.DEV` that the rest of `src` uses. Optional: align them.
3. **`seenOn` restates the cloud alpha rule.** It is not derived from the alpha `rebuildAmbient` sets just below it. As
   section 1 shows, a mismatch can only cost a bake or keep a strip, never hide a visible cloud. A short note at the
   alpha line, or deriving both from one helper, would keep them together. Optional.

### Housekeeping

- Worktrees `rev7/ppn2/mrg` and `rev7/ppn2/main` and their builds were removed. The preview servers (5571, 5572) and
  the dev server (5573) were stopped by PID.
- The mutation edit and the review's untracked config files were removed before the gates or at the end. `git status`
  in the merge was clean apart from them.
- Nothing was written in `wt-orch-check`. The dev server used its own Vite cache under `rev7/ppn2/vitecache` (removed).

### Orchestrator (2026-12-27)
PASS, merged on main-ipy06f. The three remaining nits are optional. DONE POLISH-PERF.
