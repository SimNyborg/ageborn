# Leaderboard CI and deploy (item 41, phase L5): proposals, not active

These files are inactive on purpose: GitHub only runs workflows under `.github/workflows/`. They were prepared by the
LB-SERVER builder and are moved there in L5, after review. Even once moved, both do nothing until the repository has
the two Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (owner steps 3 and 4 of the design): every
job starts with a gate step that checks the secrets and skips the rest when either is missing.

| File | Goes to | What it does |
|---|---|---|
| `server-job.yml` | a new job `server` in `.github/workflows/ci.yml` | On a push or pull request that touches `server/**` or `src/**`: the server's typecheck, its tests, `check:free`, the end-to-end run under `wrangler dev`, the L0 parity run in Chromium, WebKit and Firefox, and the bundle measurement |
| `deploy-server.yml` | a new workflow `.github/workflows/deploy-server.yml` | On a push to `main` that touches `server/**` or `src/**`: `check:free`, the previous release's engine, `wrangler deploy -c board.wrangler.toml`, the token key on the first deploy only, and a smoke call to `/v1/status` that checks the version |

## Secrets, only through the platforms

- `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` live in GitHub's Actions secrets. The token needs only
  "Workers Scripts: Edit" on the owner's account (the "Edit Cloudflare Workers" template minus everything else).
- `ATTEMPT_KEY` (the key that signs run tokens) is made by the deploy job the first time, by piping
  `openssl rand -hex 32` into `wrangler secret put`. It never appears in a log, the repo or a chat, and nobody needs
  to know it. To replace it (it voids the run tokens of runs in progress, nothing else): run the same pipe by hand.
- Pull requests from forks get no secrets, so they never deploy; the deploy workflow runs on `main` only.

## Free only

`check:free` runs before every deploy and fails on anything outside the allow-list (no R2, Queues, AI, KV, D1,
routes, custom domains, CPU-limit settings or `new_classes`). Nothing runs on a schedule. The account stays on
Workers Free, where going over a limit makes requests fail until 00:00 UTC; it can never bill.
