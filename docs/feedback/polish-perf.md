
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
