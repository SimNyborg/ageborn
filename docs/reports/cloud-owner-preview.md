READY FOR REVIEW 42008868 (round 3 nits; on main-ipy06f dc77e85c; the commit after it only updates this line)

# Cloud OWNER-PREVIEW: the owner preview at /ageborn/preview/

Branch `owner-preview`, from `main-ipy06f` at f95ca19b. Design choices: `docs/decisions.md`, "Owner preview".

## Til ejeren (kort, på dansk)

Når denne ændring er flettet ind i `main` (og ind i `main-ipy06f`, som previewet bygges fra), ligger der et preview af
den næste udgave af spillet her:

**https://simnyborg.github.io/ageborn/preview/**

Det er det samme spil som det rigtige, men med de nye ting, der endnu ikke er sluppet løs. Der står "Preview" på et
lille papirmærke i venstre side af skærmen, så du altid kan se, hvilket spil du er i.

Previewet har sin **egen gemte fremgang**. Første gang du åbner det, tager det en kopi af din rigtige fremgang, så du
starter med dine egne kort. Alt, hvad du gør i previewet (kampe, kister, indstillinger), bliver i previewet. Det rigtige
spil på https://simnyborg.github.io/ageborn/ bliver aldrig rørt. Vil du starte forfra fra din rigtige fremgang, er der en
knap til det på linksiden ("Copy my live save again", tryk to gange).

Linksiden åbner du med **https://simnyborg.github.io/ageborn/preview/?dev=1**. Hvert link har en linje om, hvad det viser:

| Link | Hvad du ser |
|---|---|
| Signatures, drop 1 | Sten-, bronze- og middelaldertropperne med deres signaturer, modtræk og formationer |
| Signatures, drops 1 and 2 | Det samme plus krudt- og industrialderen |
| Signatures, drops 1 to 3 | Det samme plus den moderne alder |
| Future and Cosmic as one age | Punkt 15: fremtid og kosmos lagt sammen til én alder |
| Drops 1 to 3 on the merged Future | Signaturerne oven på den sammenlagte fremtid |
| The Samurai Age | Punkt 15: den nye samurai-alder, på den sammenlagte fremtid med drop 1 og 2 |
| Signature effects | Hver signatur og formation, én scene ad gangen |
| The Mint | Guldbygningen, i War Plan og i kamp |
| Upgrade paths | War Council III og tårnenes opgraderingsveje (på drop 1) |
| Drops 1 to 3 with the Mint and upgrade paths | Alt det ovenfor, der kan køre sammen |
| Ranks | Rangernes rammer, mærker og ratingtegn side om side |
| Menu screens with ranks | Alle menuskærme, som de ser ud, når rangerne kommer |
| Lead a troop | Før én trop i korte ryk og slå til med dens Strike |
| Show the stakes | Last Stand- og portbåndene, Siege-varslet og hvorfor en kamp blev tabt |
| New sound takes | Den nye prøveserie af lydeffekter i et rigtigt spil |
| Founder screens | Menuskærmene med grundlæggervinduet åbent |
| The preview | Næste udgave, som spillerne får den, uden nye kontakter tændt |
| The live game | Dit rigtige spil |

**Det skal du gøre:** ingenting, før ændringen er flettet ind. Derefter: åbn linket på telefonen. Previewet opdateres
automatisk, hver gang `main` får en ny udgave. Vil du have det allernyeste fra `main-ipy06f` med det samme:

1. Åbn https://github.com/SimNyborg/ageborn/actions/workflows/pages.yml (log ind på GitHub, hvis du bliver bedt om det).
2. Tryk på knappen "Run workflow" til højre.
3. Lad feltet "Use workflow from" stå på `main`. Vælg ikke `main-ipy06f` eller en anden gren.
4. Tryk på den grønne knap "Run workflow".

En kørsel, du starter sådan, bygger altid det rigtige spil fra `main` og previewet fra `main-ipy06f`, så den nye udgave
kan ikke komme ud til spillerne ved en fejl. Efter nogle minutter er begge opdateret. Går udgivelsen med previewet galt,
udgiver den det rigtige spil alene; kørslen står så med et rødt kryds, og previewet mangler, til en kørsel lykkes.

## Review follow-ups, round 3 (feedback on eaea7a11: PASS, three nits)

- **Nit 1, the guard and the live build.** The suggested `await import()` behind `ownerPreview` did not help: Vite's
  default config loader bundles the config with rolldown, which follows a literal `import()` as well, so a syntax error
  planted in `tools/preview/installFirst.ts` still failed the live build (tried). `vite.config.ts` now loads the guard
  with a computed specifier (`new URL(..., import.meta.url)`), which the bundler leaves alone; Node loads the file
  natively, and only when the preview builds. With the broken file planted, the live build passes; the
  "configLoader: 'native'" warning is gone; the live build is byte for byte main-ipy06f dc77e85c's (0 of 3,742 files
  differ, maps aside); and the preview build still fails when the chunk group is removed ("ownerPreviewStorage.ts is
  in the entry chunk").
- **Nit 2, verifier step 10.** Reads are logged only until the install has put its view in place of `localStorage`,
  so the `indexedDB` getter, which stays for the whole page, can no longer report a later read as an early one.
- **Nit 3.** `boot.ts` now says "dev and owner preview builds only" for `previewOptions`; the long `listView` line and
  the preview build options in `vite.config.ts` are wrapped.

## Review follow-ups, round 2 (feedback on f9e9ec5f)

The one FIX item and nits 1 and 2 are done (`docs/decisions.md`, "Owner preview, run order"):

- **FIX 1, the install runs first, and the build proves it.** The merge with 17ebc0e6 had made the bundler fold the
  storage install into the entry chunk's body, after 53 chunks of game code. The preview build now gives it a chunk of
  its own (`ownerPreviewStorage-*.js`: the install and its string table, no imports), which the entry imports straight
  after the rolldown runtime. A preview-only plugin (`tools/preview/installFirst.ts`, 8 unit tests) fails the preview
  build if that ever stops holding; without the group it fails today with "ownerPreviewStorage.ts is in the entry
  chunk". The verifier's new step 10 logs which script reads the storage globals before the install, on four preview
  URLs: only the install chunk does. The reviewer's mutation (one load-time `setItem` in `src/i18n/index.ts`), tried
  both ways and not committed: with the fix the write lands as `ageborn.preview/ageborn.reviewprobe` and only the
  install chunk reads first; without it the i18n chunk reads first and the live key `ageborn.reviewprobe` is written.
- **Nit 1.** `namespaceIndexedDb` compares the factory's methods with its new wrappers, so a factory whose setters
  ignore writes now refuses (new unit test: it returns false, the install throws, nothing is opened or written).
- **Nit 2.** The `sigSwitch.ts` comments say "dev and owner preview builds" and "the live build"; the same wording in
  `mintSwitch.ts` and `pathsSwitch.ts`; `mintPreview.ts` line 7 is wrapped.
- **Merged with `main-ipy06f` at 9298a254.** Four conflicts: `docs/decisions.md` (both sides kept, nothing removed
  against main-ipy06f), and `services.ts`, `sigSwitch.ts` and `src/dev/screens/page.tsx`, where main-ipy06f added the
  Samurai Age switch (`shogun=1`). I kept its code and gave the new switch the owner preview gate like the others, plus
  a link of its own ("The Samurai Age"), so the link page has 18 links. The verifier checks that the live build
  ignores it and that the preview loads its code and keeps its save under `ageborn.preview/ageborn.sig2-shogun/`.
- **Checks.** The live build is byte for byte main-ipy06f 9298a254's (0 of 3,842 files differ, source maps aside;
  113 JS chunks, the same entry `index-BQpCsHLQ.js`). The verifier passes 96 of 96 checks. Sizes: live 346 MB plus
  preview 322 MB, 668 MB of the 950 MB budget. Typecheck, lint and the full suite: see "Checks before this push".

## Review follow-ups (feedback on 7633e683)

Both FIX items and the five nits the orchestrator picked are done (`docs/decisions.md`, "Owner preview, review
follow-ups"):

- **FIX 1, fail closed.** If the page has a storage the preview cannot replace, the install throws before it writes
  anything, the page shows "This browser would not give the preview its own save, so the preview did not start. Your
  live game is untouched." in place of the splash's hourglass, and the throw stops the entry graph, so no other module
  runs. Unit tests: pinned `localStorage`, pinned `sessionStorage`, frozen `IDBFactory`, the notice in and outside the
  splash. In a real browser (the verifier's new step 9, `localStorage` pinned with `configurable: false`): the notice
  shows, `#app` stays empty, no tag, no controller, zero raw Storage writes, and every key is byte for byte unchanged.
  The reviewer's own case (two opens with a pinned storage, which wrote 21 unprefixed keys before) now writes none.
- **FIX 2, hangs.** `timeout-minutes` on the three preview steps: 5, 15 and 5.
- **Nits taken:** a site budget over live plus preview (`SITE_BUDGET_MB: 950`, replacing `PREVIEW_MAX_MB`); the preview
  enters `dist/` by one same-file-system `mv`, so a failed or timed-out step never leaves a partial `dist/preview`
  (tried on dummy trees: fits, already there, over budget); the founder keepsake is in the seed; the three loaders'
  stale headers; the link page's intro ("Each link opens the game, or a dev page, with unreleased features switched
  on."). The decisions log also corrects its "sprite cache" wording (nit 2): the Cache API store stays shared.
- **Merged with `main-ipy06f` at 17ebc0e6** (one append-only conflict in `docs/decisions.md`, both sections kept; no new
  dev switches in the merged code). After the merge: the live build is byte for byte the new head's (0 of 3,724 files
  differ, 112 JS chunks), typecheck and lint clean, 583 test files passed and 1 skipped (11,468 tests passed, 3
  skipped), the verifier's 76 checks pass. Sizes: live 344 MB plus preview 321 MB, 665 MB of the 1 GB limit.
- **Not taken:** nit 5 (show the preview's storage use, or smaller rings). The orchestrator left it out.

## What was built, per phase

### 1. A preview build mode

- `npx vite build --mode preview` builds into `dist-preview/` with base `/ageborn/preview/`, no source maps, and a
  `<meta name="robots" content="noindex, nofollow">` (a small plugin in `vite.config.ts`). No `package.json` or
  lockfile change and no `.env.preview`: the flag is a `define`, see below.
- `vite.config.ts` defines `__AGEBORN_OWNER_PREVIEW__` (true only in that mode; `vitest.config.ts` defines it false).
  `src/app/devSwitches.ts` exports `OWNER_PREVIEW` and `DEV_SWITCHES` (`import.meta.env.DEV || OWNER_PREVIEW`), the
  helper every switch uses:
  - `sigSwitch.ts` (`sig=`, `merge=`), `mintSwitch.ts` (`mint=`), `pathsSwitch.ts` (`paths=`): their `dev` default
    is `DEV_SWITCHES`.
  - `services.ts` (the preview loaders), `main.tsx` (the paths dev hooks), `src/dev/screens/page.tsx` (`&merge=1`),
    `src/dev/sigfx/page.tsx` and `scenes.ts` (the signature effects page) write the test as
    `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__`, because a dynamic import hangs off it (see decisions).
  - Left on `import.meta.env.DEV` on purpose: console warnings (`main.tsx` warn, i18n duplicates, capsule issues),
    `validateContentInDev` (a dev check, not a switch) and the board's `boardUrl` override (a dev server setting; the
    preview has no board server to point at).
  - Already on for every build, so they work in the preview unchanged: `lead=`, `stakes=`, `sound=eleven`,
    `autopilot=`, `game=`, `quick=`, the service overrides, and the dev pages' own flags (`ranks=`, `founder=`).

### 2. Its own storage

- `src/app/ownerPreviewStorage.ts`, the first import of `main.tsx` and, in the preview build, a chunk of its own that
  runs before every other module (round 2 above): there it replaces
  `window.localStorage` and `window.sessionStorage` with views that keep every key behind `ageborn.preview/`, and
  renames IndexedDB databases the same way (the game opens none today). A grep found every storage user (the save's
  slots, replays, event log and backups, the HUD's and Home's flags, the capsule show records, the stakes captions,
  the board cache, the sprite strip cache, the open-match record and the dev previews' own prefixes); all of them go
  through `localStorage`, so the one view covers them, and any key a later package adds.
- The first open copies the live save slots and small flags (`ageborn.hud.*`, `ageborn.home.*`,
  `ageborn.capsuleShow`, `ageborn.stakes.*`), once (a marker key), reading the live keys and writing only preview keys.
  "Copy my live save again" on the link page replaces the preview's keys with a new copy (two taps).
- Tests (`src/app/test/ownerPreview.test.ts`, 17 tests; `ownerPreviewStrings.test.ts`): the view writes, lists and
  clears only its own keys; the seed copies exactly the slots and flags and never writes a live key (every write is
  recorded); a second open keeps the preview's progress; a full storage writes nothing; the real save store, run
  through an installed page, writes only `ageborn.preview/` keys and reads its save back; IndexedDB names are
  prefixed; a page whose storage throws is left alone; **a live save store still writes `ageborn.save.A`/`B`
  unprefixed**; the flag is off in tests; every switch link turns its switch on.

### 3. It looks like a preview

- The tag (`src/app/ownerPreviewTag.ts` and `.css`): "Preview" on a paper bookmark at the left edge, halfway down, in
  the display face with an ink rim (the New marker's look), read bottom to top. It slides in once
  (`--ui-dur-medium`, `--ui-ease-enter`; a fade with Reduce motion), takes no taps and carries a full sentence for
  screen readers. I first put it in the top-right corner; the screenshots showed it over Settings on Home and Pause in
  battle, so it moved to the one edge no screen uses for a control.
- `?dev=1` in the preview opens the link page (`src/app/ownerPreviewLinks.tsx` and `.css`) above the usual dev page
  list: three groups (Signatures and ages, Features, The preview and your save), 18 links and the reseed button, each
  a row of at least 56 px with a name and one line, in the game's faces and surfaces. Strings in
  `src/i18n/preview.en.json` (the live tables skip that file; the copy and key tests read it).
- Screenshots: `docs/reports/cloud-owner-preview/preview-home-844x390.jpg`, `preview-battle-844x390.jpg`,
  `preview-links-844x390.jpg`, `preview-links-1280x720.jpg`.

### 4. The Pages workflow

`.github/workflows/pages.yml`: the live steps are as they were (checkout of the pushed ref, `npm ci`, `npm run build`,
`dist`), and so are the triggers (push to `main` and `claude/**`, `workflow_dispatch`), the concurrency group and the
30-minute deploy timeout. After the live build, three steps with `continue-on-error: true` check out `main-ipy06f` into
`preview-src/`, run `npm ci` and `npx vite build --mode preview` there (skipped with a warning if that head has no
preview mode yet), and move `dist-preview` to `dist/preview/` unless live plus preview is over the 950 MB site budget. Each preview step
has a timeout (5, 15 and 5 minutes). A manual run refreshes the
preview from `main-ipy06f`'s current head. actionlint 1.7.7 (release binary from github.com) reports nothing.

### 5. Local verification

Both builds served as Pages serves them (`dist` at `/ageborn/`, `dist-preview` at `/ageborn/preview/`, one origin) and
checked with Playwright by `tools/preview/verifyOwnerPreview.mjs` (committed, so the reviewer can run it; how-to at its
top). All 96 checks pass (70 at first, 76 with the pinned-storage case, 96 with the Samurai Age switch and the run-order
probe):

- the live build: no tag, no robots meta; with `?dev=1&sig=1|3`, `mint=1`, `sig=1&paths=1`, `merge=1` (and
  `game=1`) it loads none of the preview chunks and writes no switch keys; its `?dev=1` page has no preview links;
- the preview: tag shown and reads "Preview", noindex meta, no page errors; first open seeds from the live save;
  `?dev=1` shows the 18 links; `sig=1`, `sig=2`, `sig=3`, `mint=1`, `sig=1&paths=1`, `merge=1`, `shogun=1` and
  `sig=3&mint=1&paths=1` each load their preview code and keep their save under `ageborn.preview/ageborn.sig1/`,
  `.../ageborn.mint/`, `.../ageborn.sig1/ageborn.paths/`, `.../ageborn.m15/` and so on; `lead`, `stakes`, `#ranks`,
  `ranks=1#screens` and `#sigfx` open without errors, and `#sigfx` runs the real page, not the dev-server notice;
- after every preview page, and after a setting changed and saved in the preview, the live keys are byte for byte
  what the live game left; IndexedDB holds no database;
- run order: before the install replaces them, only the install chunk reads `localStorage`, `sessionStorage` and
  `indexedDB` (plain, `sig=1`, `shogun=1` and `?dev=1`).

## Measurements

| | Before | After |
|---|---|---|
| `npm run build`: files (no maps) | 3,688 | 3,688, byte for byte identical (`diff -r -x '*.map'`) |
| Live eager JS (entry plus modulepreloads) | 54 files, 5,416,511 bytes | the same files and bytes |
| Live JS chunks | 103 | 103 (no preview chunk) |
| `dist/` (with maps) | 335.7 MB, 3,813 files | the same |
| `dist-preview/` | | 312.6 MB, 3,779 files (no maps) |
| Pages site with the preview | 335.7 MB | about 648 MB, 7,592 files (limit 1 GB) |

Only the live source maps differ (they list the new, empty modules).



## Checks before this push

- Round 3 (after a fast-forward to main-ipy06f dc77e85c and the three nits): `npm run typecheck` and `npm run lint`
  clean; full suite 599 files passed and 1 skipped, 11,595 tests passed and 3 skipped; the preview build passes its
  run-order guard and fails without the chunk group; the verifier passes all 96 checks; the live build is byte for
  byte main-ipy06f's (0 of 3,742 files differ, maps aside), also with a broken guard file planted.
- Round 2 (after the merge with 9298a254 and the run-order fix): `npm run typecheck` and `npm run lint` clean; full
  suite 593 files passed and 1 skipped, 11,567 tests passed and 3 skipped; the preview build passes its run-order
  guard; the verifier passes 96 of 96; the live build is byte for byte main-ipy06f's (0 of 3,842 files differ, maps
  aside). The workflow is unchanged since round 1.

Earlier rounds:

- `npm run typecheck`, `npm run lint`: clean.
- `npx vitest run src/app tests/integrity src/i18n src/dev`: green (after fixing two integrity findings in my own CSS:
  a focus ring outside keyboard navigation and a raw `cubic-bezier`).
- Full suite (`npx vitest run`): 578 files passed, 1 skipped; 11,433 tests passed, 3 skipped (after the review
  follow-ups: 11,440 passed, 3 skipped; the live build is still byte for byte the baseline's, 0 of 3,714 files differ). `npm run build`: green, and its
  output is the baseline's byte for byte (above).

## Not done, risks and questions

- **The preview appears only after this branch reaches `main`** (the workflow runs from `main`) **and `main-ipy06f`**
  (the preview is built from there and the build step checks that the head has the preview mode). Until both, the
  live deploy runs as before and the preview steps skip with a warning.
- **Deploy time.** The site goes from about 3,800 to about 7,600 files. The workflow note records 222 MB/3,200-file
  deploys that took over 10 minutes to sync; the 30-minute timeout stays. If a deploy times out, set
  `SITE_BUDGET_MB` to 0 in the workflow to leave the preview out until Pages is quicker. For the reviewer: worth
  watching the first deploy's time.
- **Storage quota.** The preview shares the origin's localStorage quota (about 5 MB in most browsers) with the live game
  and every other Pages project of the account. The seed copies only the save slots and flags (tens of KB), but the
  preview's own replays ring adds the same again as the live one. The save system already handles a full storage.
- The `boardUrl` override stays dev-only (the preview has no board server).
- Question for the reviewer: `?dev=1&sig=3&mint=1&paths=1` keeps its save under `.../ageborn.sig3/ageborn.paths/`
  (the paths preview's save loader takes over from the Mint's), as in a dev build; that is the existing switch code's
  behaviour, not something this change touches.
