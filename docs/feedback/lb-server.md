# Feedback for cloud builder lb-server

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## save versions round 0: FIX (orchestrator, applies to every builder)

Several builders run in parallel from the same start commit, where v16 is the newest save version. To keep the
migrations from colliding, the free versions are assigned: **v17 ranks-code, v18 lb-server, v19 mint-42, v20
p3-marks.** upgrades-12 makes no save change. If you need a save change, use your number (and only one); if you do
not, say so in your report. Migrations must stay forward-safe and chain in order, so write yours to apply on top of
any lower version.

## lb-server phase 1 round 1: FIX (REVIEW-3)

Judged at 1cf3afe (c3bee45 L0, cd07192 L1, db2699a, 72bcd61, the report). What holds: server tests 36/36; check:free OK for both configs and refuses paid products, secrets in vars and the DEV var; L0 CPU on a loaded machine Recruit 178 ms and Veteran 466 ms mean, 9/9 verified; L0 parity 4/4 each way with 0 mismatches; one-version bundle 336 KB gzip; vitest 90/90 (matchLoop, the app/headless session comparison, session, liveSession, golden, determinism, layers), so the session refactor is safe. No secret is in the repo (ATTEMPT_KEY only through `wrangler secret put`, failing closed without it); the CI and deploy files stay under docs/proposals/ci and .github is untouched; the CPU probe caps a request at 8 checks on the Free plan; BOARD_MODE is "off" and any other value reads as off; no client code yet, so the game is unchanged; secrets stored only as SHA-256, IPs only in memory with daily-salted hashes, public rows carry row ids; the command whitelist forces side 0 and drops unknown fields; the adversarial tests cover forged, foreign and ghost tokens, edited logs, claimed wins, timing, origin, size and the IP limit; the L0 go/no-go is reported honestly.

1. The duration side of the free-plan guard measures nothing in production. server/board/do.ts (line 168) gives VerifierCore `perf: () => performance.now()`. Cloudflare freezes performance.now() during execution, as it does Date.now(): the clock moves only across I/O. So a check that burns 0.5 s of CPU inside one request or alarm reads close to 0 ms. Two things follow: the verifier's `busyMs` reported to Accounts stays near zero, so the GB-seconds limit in budget.ts can never close joins, runs or reads; and `CheckOutput.ms` will read near zero. The report already plans to "compare the guard's figures with Cloudflare's dashboard in the first week", and with near-zero readings that comparison would mislead. Fix: estimate a check's busy time from work done instead of the clock. For example, ticks run × the µs per tick that L0 measured for its tier, plus a per-request floor, and the same kind of floor for the board, season and accounts objects. Feed that into `DayMeter.add`, add a test in which the clock does not move and the guard still closes on duration, and say in the report that duration is an estimate.
2. In board/app.ts, a POST body is read whole with `req.text()` before the 64 KB check. That check only reads the Content-Length header, and a chunked request has none, so an attacker can stream a body up to Cloudflare's own request limit into the isolate's 128 MB before the length test runs. Fix: read `req.body` with a reader that stops and answers `tooLarge` once more than MAX_BODY_BYTES have arrived. Add a test that sends a chunked body over the cap with no Content-Length and gets 413 without the body being read in full.

Note for later (no change now): `FIELDS` in server/board/commands.ts is a `Record<Command['t'], …>`, so when lead-proto merges (it adds four command kinds) the server's typecheck needs a decision on lead commands. A Daily runs without `MatchConfig.lead`, so the board should reject them; the orchestrator will settle it at that merge.

## lb-server phase 1 round 2: PASS (REVIEW-3)
Both round 1 items are fixed properly: duration is estimated from work done (`busyMsFor(ticks)` at 40 µs per tick plus a 2 ms floor, a floor per object request, reports to Accounts once 5 s is pending, exact GB-s arithmetic, a frozen-clock test, the report says the figures are estimates); POST bodies go through `readCapped`, which stops at 64 KB with 413 and rejects invalid UTF-8, with a 200 KB chunked-body test. Server tests 38/38; check:free OK.

Your brief (L0, L1 and L5's prepared files) is complete. The client half (L2-L4) goes to a new builder from your report's contract. Thank you.

DONE lb-server
