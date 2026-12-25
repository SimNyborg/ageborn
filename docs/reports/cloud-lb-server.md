# Cloud builder LB-SERVER: report

The server half of item 41 (`docs/design-history/item41-leaderboard-for-release.md`): the Daily Challenge
leaderboard, verified by server re-simulation, on Cloudflare Workers Free. Branch `lb-server`, from `main-ipy06f`.
Nothing is deployed, no Cloudflare account was used, and no secret exists anywhere in the repo.

## Summary for the owner (Danish)

Serveren til ranglisten er bygget og testet lokalt. Den kører på Cloudflares gratis plan og tjekker hver Daily-kørsel
ved selv at spille den igen, så snyd med resultatet ikke virker. Alle 38 servertests og den lokale ende-til-ende-test
under `wrangler dev` er grønne, og spillet opfører sig præcis som før (det kalder ikke serveren endnu).

L0-målingerne holder på alt, jeg kan måle her: kørslerne genskabes 100 % ens i Chromium og Node, serveren med to
spilversioner fylder 653 KB komprimeret (grænsen er 1 MB), og den starter på cirka 0,27 sekunder (grænsen er 1 sekund).
Tre ting kan ikke afgøres herfra: WebKit og Firefox (testen kører i CI, når den er slået til), Cloudflares reelle
CPU-grænse, som deres egen dokumentation angiver forskelligt (30 sekunder eller 10 millisekunder), og testen af
sværhedsgraderne (ikke en del af denne opgave). En lille testserver ("proben") er klar til at afgøre CPU-grænsen på din
konto på få minutter. Indtil da er standardvalget at tjekke hver kørsel med det samme,
og reserveløsningen er bygget og kan slås til med én indstilling.

Målt kapacitet: cirka 5.000-7.000 spillere om dagen inden for 80 % af den gratis plan, cirka halvdelen af designets
skøn på 10.000. Det er rigeligt til udgivelsen, og jeg har peget på, hvor der kan spares, hvis det bliver nødvendigt.

Du skal ikke gøre noget nu. Når L5 kommer, skal du oprette en Cloudflare-konto og lægge to nøgler i GitHub (trinene
står i designet, trin 3-4). Intet kan koste penge: kontoen er på gratisplanen, og serveren stopper selv, før en grænse
nås.

## What was built, per phase

### L0: measure and probe (no account)

- `src/core/matchLoop.ts`: the per-tick loop (bots on delayed observations, stamping, sorting, the sim step, the emote
  relay) moved out of `BattleSession.tick`, so the browser and the server run the same code. Proven byte-identical:
  the old session (from git) and the new one gave the same command logs, hashes and outcomes on 12 real matches with
  emotes and Retreats; the goldens, determinism, replay and layer tests pass; `SIM_VERSION` is unchanged (10.0.0).
- `server/shared/boardRun.ts`: the board run's setup (the day's General, modifier and Today's army; the opponent's
  plan; a seed per run from the server's nonce) and `BoardCheck`, the verifier, steppable in slices.
  `server/shared/engine.ts`: one game version as the server uses it, named `<contentHash>.<SIM_VERSION>`.
- `server/test/l0/`: the parity harness (records runs in a browser engine and in Node, checks every recording in every
  engine) and the CPU measurement; `server/scripts/prev-engine.mjs` (the previous release's engine, built from a git
  ref) and `server/scripts/measure-bundle.mjs` (size and start-up); `server/probe/` (the CPU probe for the account).

### L1: the server

`server/board/` (Worker `ageborn-board`, config `server/board.wrangler.toml`):

| Module | What it does |
|---|---|
| `app.ts`, `worker.ts` | The routes. Simple CORS requests only (GET, and POST with `text/plain`), so no preflight doubles the quota; origin allow-list; per-isolate IP limit; 64 KB bodies; the secret only in POST bodies |
| `accounts.ts` (`AccountsDO`) | Accounts by SHA-256 of the device secret (the secret is never stored), call signs with unique numbers per pair, the one-run rule, run tokens' attempts, Leave, `me`, the join limiter (salted IP hashes, new salt daily), the day's budget and the guard, the hourly and daily alarm (retention sweep, moderation deletions, Leave retries) |
| `dayBoard.ts` (`DayBoardDO`) | One per date and difficulty: entries in chunk rows of 250, standings in memory (points, then arrival; ties share a place), top 100, around you by row id, a score's place, the replay kept while in the top 100, the season feed in batches a minute later, deletion 62 days after the date |
| `season.ts` (`SeasonDO`) | One per month: best run per date, total of the best 10 days, freeze two days after the last date closes, the top 100 archived for 12 months, the rest dropped a month after the freeze, "last season" |
| `verifier.ts` (`VerifierDO`, 8 by attempt id) | Branch 1: a whole check per request. Branch 2: queued checks in alarm slices; a failed random check hides the account everywhere |
| `judge.ts` | What a checked run becomes: listed, held (could not be checked) or practice, from the server's own outcome |
| `commands.ts` | The command whitelist (every command kind of the contract), side forced to 0, the opponent's commands ignored, ticks in order, plausibility (burst, flood, machine-regular input) |
| `crypto.ts`, `dates.ts`, `points.ts`, `ranking.ts`, `budget.ts`, `callSigns.ts`, `moderation.ts`, `rules.ts`, `store.ts` | Tokens (HMAC-SHA256), date windows, points, standings, the guard's arithmetic, word lists, moderation by commit, the rules' numbers, the storage interface |

Tests (`npm test` in `server/`, node:test over esbuild bundles): 38 tests. They drive the same cores and routes as the
Worker through an in-process directory that applies Durable Object RPC's structured clone, a clock the test moves and
alarms it fires. Covered: join idempotent, unique and never-blocked numbers, join limits, renames on the boards, one
counted run, one more start, practice after a counted run, forged, re-signed, foreign and ghost tokens, early (held),
late (refused or practice), opponent commands ignored, an edited command list held, a claimed win of a lost run listed
as the loss, implausible input held, origin, content type, size and malformed bodies, the IP limit, ties, top 100,
around you, score place, replays in and out of the top 100, waking from chunks after an eviction, season totals,
freeze, archive, drop and deletion, last season, day board deletion, Leave (no trace of the public id or its row ids
in any object afterwards, also with a board unreachable at the time), retention of idle accounts, the guard's three
steps and the next UTC day, readonly and off modes, usage reports every 200 requests, the sliced fallback (top
candidates checked first, the rest unchecked and sampled, a failed sample hides the account), a verifier evicted
mid-check, held rows off the season, deleted boards never coming back, the cost of a run, a chunked body over the
cap refused without being read in full, and the guard closing on estimated duration while the clock stands still.

End to end under `wrangler dev` (`npm run e2e:board`): local workerd with the real Durable Objects, SQLite storage and
RPC, a random attempt key per run passed with `--var`. 19 checks, all pass: status, join and join again, start, a real
run played in Node and checked in workerd (listed, place 1), the same end again, run status, the board with CORS and
no public id, `me`, practice after the counted run, a forged token, POSTs without or with a foreign Origin, an edited
list held without points or reason, the season, Leave, the row gone, `me` after Leave.

### L5 prepared, not active

`docs/proposals/ci/`: `server-job.yml` (a `server` job for `ci.yml`: typecheck, tests, `check:free`, the e2e, the
parity run in Chromium, WebKit and Firefox, the bundle measurement) and `deploy-server.yml` (deploy on pushes to
`main` that touch `server/**` or `src/**`, the previous release's engine, the token key on the first deploy only,
a smoke check of the version). Both start with a gate step and do nothing until `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` exist. `npm run check:free` (in `server/`) reads both wrangler configs and refuses anything
outside the free allow-list, secrets in vars, and the `DEV` var.

## L0 measurements

All in this container (Node 22.24, 4 CPUs, Chromium 159 headless). Raw results: `server/test/results/l0-*.json`
(git-ignored; rerun with `npm run l0 -- parity --runs 50`, `npm run l0 -- cpu --runs 100`, `npm run l0:bundle`).

**Parity, 50 recorded runs** (the autopilot plays the day's General on the player's side; Recruit, Veteran and
Warlord; emotes every 30 s; one in ten ends in a Retreat): recorded in Chromium and in Node, the recordings are
identical 50/50; Node checks the Chromium runs 50/50, Chromium checks its own runs 50/50 and the Node runs 50/50;
0 mismatches. Outcomes: the AI destroyed the base 20, the player 25, Retreat 5. Command kinds seen: buildTurret,
buyMount, emote, evolve, lastStand, power, replaceTurret, research, retreat, stance, train (not seen: fort,
sellTurret, cancelTrain, researchCancel). **WebKit and Firefox are not tested here** (only Chromium is installed and
installing browsers is not allowed in this environment); the harness takes `--engines chromium,webkit,firefox` and
the proposed CI job runs it.

**CPU per whole check in Node, 100 runs per tier** (all 300 verified):

| Tier | Mean | p50 | p95 | Max | µs per tick (mean) | Requests at 5 ms slices (mean / p95 / max) |
|---|---|---|---|---|---|---|
| II (Recruit) | 251 ms | 241 | 486 | 736 | 24.6 | 51 / 98 / 148 |
| V (Veteran) | 359 ms | 340 | 553 | 1,291 | 28.3 | 72 / 111 / 259 |
| VIII (Warlord) | 511 ms | 465 | 909 | 1,225 | 39.1 | 103 / 182 / 246 |

Setup about 1 ms. In workerd under `wrangler dev`, a whole end (check included, 12,330 ticks) took 0.8-1.0 s wall time.

**Command size:** 148 commands a run on average (max 290); JSON 6.6 KB mean (max 12.1 KB), 1.0 KB gzipped; the end
body 6.9-8.3 KB. The 64 KB body cap and the 2,000-command cap leave a wide margin.

**Bundle** (as `wrangler deploy --dry-run` builds it; the previous release is `origin/main` 35372c90, which lacks
`core/matchLoop`, so the current one is added to its tree):

| | Raw | Gzip |
|---|---|---|
| One version | 1.49 MB | 342 KB |
| Two versions | 2.87 MB | **653 KB** (criterion: at most 1 MB) |

**Start-up** (evaluating the Worker script, Node as a stand-in for workerd, median of 9 fresh processes): one version
130 ms, two versions 269 ms (max 322 ms), two minified 237 ms. The platform's start-up limit is 1 s (changelog
2025-10-10). Under `wrangler dev`, process start to the first answer was 3.0-3.4 s (wrangler's own build included) and
the first request that woke Accounts took 18-30 ms.

**The CPU limit, best local estimate.** Cloudflare's pages disagree: the Durable Objects limits page gives 30 s of CPU
per request, while the Durable Objects pricing page and FAQ read as 10 ms per invocation on Free (the Workers Free
limit). My best estimate is 30 s, because the limits page is the page that states limits, but that is a reading of
documents, not a measurement: workerd under `wrangler dev` does not enforce the production CPU limits, so nothing
local can settle it. Uncertainty: a factor of 3,000 between the two readings, and the answer decides the branch. `server/probe/` settles it on the account in a few calls (`?checks=1` rules
out 10 ms; `?checks=8` shows a mean Warlord check fits).

## The L0 go/no-go, applied as written

1. **Parity in Chromium, WebKit and Firefox:** Chromium and Node 100%. WebKit and Firefox not run. **Not yet met**
   (pending, not failed).
2. **A check fits the measured CPU limit in one request, or the sliced fallback needs at most 100 requests:** the
   limit is not measured (no account). If it is 30 s, a check fits (max 1.3 s). If it is 10 ms, the fallback at 5 ms
   slices needs 103 requests on average at Warlord, so it would fail there. **Not decidable locally.**
3. **Two versions at most 1 MB gzipped and within the start-up limit:** 653 KB and about 0.27 s. **Met** (start-up
   measured in Node, not on Cloudflare).
4. **At least 40 of the 56 pairings inside the difficulty bands:** not part of this task; not run.

**Verdict: no final Go yet, and no fail.** Every criterion measured here holds; (1) needs the CI run in WebKit and
Firefox, (2) needs the probe on the account, (4) needs the pairings sweep. The local numbers do not make the fallback
certain, so the default stays branch 1 (`VERIFY_MODE = "whole"`, every run checked as it ends), with branch 2 built,
tested and switchable by that one var.

## Decisions

- **Storage: the key-value API on SQLite-backed objects, with chunks**, not SQL tables. Each key is one row; a board
  keeps its entries in chunk rows of 250, so a wake reads a few rows instead of one per player. Rankings are sorted in
  memory.
- **Versions are `<contentHash>.<SIM_VERSION>`**, not the content hash alone: `origin/main` and this branch have the
  same content hash while `src/sim` differs, so the hash alone could not tell two engines apart. When the previous
  release names the same game, the Worker keeps one version. The client sends `version` (was `contentHash` in my
  draft).
- **Public rows carry a row id** (`sha256(publicId:board)`, 16 hex), never the public id; "around you" is asked for
  by row id, which the device computes from its own public id.
- **A held run says only "could not be checked"**: no points and no reason in the answer (the reason stays on the
  server).
- **`score=` returns only a place** (for the "You (not listed)" row).
- **Run tokens are HMAC-SHA256** over the attempt, the account, the date, the difficulty, the nonce, the start and the
  version, with the Worker secret `ATTEMPT_KEY`. Without the key runs are off (fail closed).
- **`BOARD_MODE` defaults to `off`** in the config (the design's L5 deploys it switched off until L6); anything but an
  exact `open` or `readonly` is off.
- **Only a result, a feed or a view creates a board.** A Leave, a rename or "me" never brings back a board its
  retention alarm deleted, and accounts drop deleted boards from their lists.
- **A Leave that races a check:** if the account is gone when the result comes back, the new row is removed at once.
- **node:test instead of vitest** in `server/`: installing vitest there failed with an npm arborist bug, and the root
  vitest must not change. Tests are bundled with esbuild (the `@/` paths) and run with `node --test`.
- **Prototypes until L2:** `boardRunSetup` (to become `meta/board.ts boardRunConfig`) and the call-sign word lists (to
  become `content/raw/callSigns.ts`) live in `server/` for now, marked as prototypes.
- **The package is renamed `ageborn-server`** (design 6.6); the root `package.json` and lockfile are untouched.
- **Save versions (feedback FIX, round 0):** LB-SERVER makes no save change; v18 stays unused by this branch.

## Feedback round 1 (REVIEW-3), both FIX items done

1. **Duration is now estimated from work done, not the clock.** Workers freeze `performance.now()` and `Date.now()`
   during execution, so the verifier's measured busy time would have read near zero and the guard's duration side
   could never close. Now a check counts 40 µs per simulated tick (L0's slowest tier mean, rounded up) plus 2 ms per
   request, and every request into an object (Accounts, boards, seasons, verifiers) counts at least 2 ms
   (`rules.ts busyMsFor`). `CheckOutput.ms` is the same estimate. A verifier also reports to Accounts as soon as 5 s
   of busy time are pending, not only every 200 requests. While at it: the GB-s arithmetic no longer rounds busy time
   up to whole GB-seconds (it is now exact in ms·MB, at 128 MB = 0.125 GB). New test: with the clock frozen, heavy
   checks close joins, then runs, then reads. **Duration figures are estimates**, to compare with Cloudflare's
   dashboard in the first week.
2. **POST bodies are read piece by piece and cut off at 64 KB** (`readCapped` in `app.ts`), so a chunked body with
   no Content-Length can no longer fill the isolate's memory; a body that is not UTF-8 is a `badRequest`. New test:
   a 200 KB chunked body with no Content-Length gets 413 after at most 66 KB has been read. Checked under
   `wrangler dev` too (413).

The note on lead commands (`FIELDS` is a `Record` over every command kind) is left for the orchestrator, as asked;
a Daily runs without `MatchConfig.lead`, so rejecting them on the board is my recommendation.

## Capacity, measured (`server/test/board/cost.test.ts`)

On a warm board of 300 players: a join costs 1 Durable Object request and 3 rows written; a counted run (start, end
with the check, the result, the season feed a minute later) 8 requests and 4 rows written (6 with a top-100 replay);
a steady-state view 1 request. With the design's player day (1.5 runs, 3 views) that is about 15 Durable Object
requests a player, so at 80% of the free 100,000: **about 5,300 players a day**, up to about 6,700 when many results
share the season feed's minute. This is about half the design's estimate of 10,000 (which assumed 7.5 requests a
player). Where it could be cut if ever needed: fold `recordEnd` into the day board's answer (one request and one row
less per run), or give the client a longer view cache. Durable Object requests remain the scarcest limit; rows
written allow about 13,000.

## The client contract

Base URL: the Worker's `workers.dev` address (public configuration in the game). All bodies are JSON. Writes are
`POST` with `Content-Type: text/plain` and a JSON body, from the allowed origin only (`https://simnyborg.github.io`);
reads are `GET`. No custom headers, no preflight. Every answer has `ok`; errors are `{ ok: false, error, budget? }`.
Most answers carry `budget`: `{ mode: 'open'|'readonly'|'off', joins, runs, reads, resetsAt }` (booleans; `resetsAt`
is the next 00:00 UTC in ms), so the client needs no separate status call.

| Route | Body or query | Answer |
|---|---|---|
| `GET /v1/status` | | `{ service, versions: [{ id, contentHash, simVersion }], openDates, verify: 'whole'|'sliced', runs, budget }` (cache 60 s) |
| `GET /v1/day/{date}/{recruit|veteran|warlord}` | `near=<row id>`, `score=<0..5000>` (both optional) | `{ view: { board, top: Row[] (≤100), around: Row[] (≤11) or null, scorePlace }, budget }` (cache 60 s, 30 s with `near`). Dates: the open ones and two days back |
| `GET /v1/season/{yyyy-mm}` | same | as above, plus `frozen` and `last: { board, top } or null`. The open months and the one before |
| `POST /v1/join` | `{ secret, a, b }` | `{ publicId, sign: { a, b, n }, joinedAt, existing }`. Idempotent per secret |
| `POST /v1/sign` | `{ secret, a, b }` | `{ sign }`. Once a UTC day (the first change on the day of joining is free) |
| `POST /v1/me` | `{ secret }` | `{ me: { publicId, sign, joinedAt, lastRunAt, runs: [{ date, difficulty, status, points? }], rows: [{ board, row }] } }` |
| `POST /v1/leave` | `{ secret }` | `{ deleted, complete? }`. Deletes everything; `complete: false` means a board is cleared within minutes |
| `POST /v1/run/start` | `{ secret, date, difficulty, version }` | `{ attempt, token, nonce, seed, startedAt, deadline, opponent, army, modifier }` |
| `POST /v1/run/end` | `{ attempt, token, commands: [[tick, Command], ...], claim: { hash, outcome } }` | `{ status, points?, result?, place }` |
| `POST /v1/run/status` | `{ attempt, token }` | `{ status, points?, result?, place }`; `status: 'started'` before an end |

- `secret`: 25 characters of `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, made and kept by the device. `a`, `b`: word ids
  (lower case, the lists in `server/board/callSigns.ts` until L2 moves them to content).
- `Row`: `{ place, rid, a, b, n, pts, r?, tick?, base?, foe?, days? }`. `rid` is `sha256(publicId + ':' + board)`
  cut to 16 hex digits, `board` being `date:difficulty` or `yyyy-mm`.
- The run: the client plays the match the server dealt (`seed`, the day's General `army` for the player, `opponent`,
  `modifier`), records its own side's commands with the tick they were applied at, and sends them with the sim's final
  hash and outcome. The server re-simulates; the claim's outcome is never used for points.
- `status`: `listed` (on the board, `place` set), `held` (could not be checked; no points), `practice` (did not count:
  the slot was already counted, or the end came after the run's game time plus 10 minutes), `checking` (sliced mode:
  ask `run/status` again), `unchecked` (sliced mode: listed before its check).
- `result`: `{ points, r: 'w'|'l'|'d', why, tick, base, foe }`.
- `deadline`: the last moment an end is accepted (the Final Bell at 1x plus 10 minutes). The end must also arrive no
  earlier than half the game time minus 5 s, or the run is held.

| Error | HTTP | When |
|---|---|---|
| `badRequest` | 400 | Malformed body, wrong content type, bad secret, bad `near`/`score`, bad claim |
| `badCommands`, `tooManyCommands` | 400 | A malformed command list, or more than 2,000 commands |
| `badWords` | 400 | A word id not in the lists, or a retired pair |
| `badOrigin` | 403 | A request from another origin, or a POST without Origin |
| `badToken` | 403 | A token that does not verify or does not match the attempt |
| `notJoined`, `notFound`, `unknownAttempt` | 404 | No account for the secret, unknown route or board, an attempt the server never made |
| `tooLarge` | 413 | A body over 64 KB |
| `taken`, `onceADay`, `practice`, `noStartsLeft`, `closedDate`, `late` | 409 | The pair's numbers are all taken; a second rename today; this slot already counted (or the account is hidden); two starts used; the date is not open; past the deadline |
| `oldVersion` | 426 | The game version is not one the server checks (the start answer lists the accepted `versions`) |
| `rateLimited` | 429 | Too many requests from one IP, or too many joins |
| `full`, `joinsFull`, `off` | 503 | The guard has closed runs or reads (`full`) or joins (`joinsFull`) until 00:00 UTC; the board is switched off, or runs are off without the key (`off`) |
| `serverError` | 500 | Anything unexpected |

## What is not done

- WebKit and Firefox parity, the CPU probe on the account, and the pairings sweep (L0 criteria 1, 2 and 4).
- L2 (`meta/board.ts`, the word lists in content, the save and the client service), L3 (screens), L4 (words and art),
  L5 activation (moving the proposals into `.github/workflows/`, the first deploy), L6 (review, hardening, the owner
  check). Not in this task.
- The production capacity and duration figures are estimates from local counts; the guard's figures should be
  compared with Cloudflare's dashboard in the first week.
- `HIDDEN` moderation needs a redeploy; there is no admin route (by design).

## Questions for the owner

1. The measured capacity is about 5,000-7,000 board players a day, half the design's estimate. Is that enough for the
   release (I think so), or should L2 fold one request out of every run (about 12% more players)?
2. When the Cloudflare account exists (owner steps 3-4), may I (or the L5 builder) deploy the probe once to settle the
   CPU limit, before the board's first deploy? It holds no data and is deleted right after.
