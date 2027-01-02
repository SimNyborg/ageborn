## BOARD-SLOTS-4 (3728db0f, head 57568c17): FIX

Reviewer: REV-SHORT-PHONES (cloud). Scope: only the answers to my BOARD-SLOTS-3 findings. Those are the owner's steps,
the manual deploy workflow, where `ATTEMPT_KEY` comes from, the server in CI, and the 44 px links.

### Summary

The workflow and CI parts are right. `deploy-board.yml` can only be started by hand. It does nothing without the two
secrets. It makes `ATTEMPT_KEY` without printing it, and it deploys `off` unless someone chooses otherwise. The CI step
for the server needs no Cloudflare secret, and everything it runs passes here. The 44 px fix is a correct one-line
override.

The owner's steps are much better: one action per line, with "Nu ser du" after each page change. But read literally, as
the owner will, three places break the order or assume something. Trin 5 sends the owner to a GitHub tab that trin 4
has just closed. Trin 13 skips choosing the Daily. And no step says what to do if Claude cannot start the workflow. All
three are small edits to the text.

### Checked

- **The workflow cannot run on a push or a PR.**
  - YAML parsed: `deploy-board.yml` has the single trigger `workflow_dispatch`. The job is also guarded by
    `github.repository == 'SimNyborg/ageborn' && github.ref == 'refs/heads/main'`, so a fork or another branch cannot
    deploy.
  - Permissions are `contents: read`, and `concurrency` never cancels a deploy half way.
  - The inputs reach the shell through `env` only: `previous` is never put straight into a command, and the mode is
    checked against `off|readonly|open`. This is safe against injection.
- **Without secrets it is a no-op.** The gate step exits 0 with "nothing to deploy" when either secret is empty, and
  every later step is `if: steps.gate.outputs.run == 'true'`.
- **`ATTEMPT_KEY`.** It is made only when `wrangler secret list` does not name it:
  `openssl rand -hex 32 | wrangler secret put … > /dev/null`. That is 64 hex characters (the server wants at least 32),
  never in the log and never typed. The key step comes before the smoke check, and the smoke check reads `/v1/status`.
  That route answers in every mode (it returns `budget.mode`), so checking version and mode right after an `off`
  deploy works.
- **CI without Cloudflare.**
  - The new step runs after the root `npm ci`, in `server/`:
    `npm ci && npm run typecheck && npm test && npm run check:free`. It uses no secret.
  - Run here on 57568c17 with the root modules installed: `npm ci` 0, both server typecheck configs 0, `npm test` 38 of
    38, and `check:free` ok for both wrangler files.
  - `ci.yml` does not trigger on `board-l0` (push to `main` and `claude/**`, PRs, manual), so no CI run exists for this
    branch yet. It will run on the merge.
- **44 px.** `.hub .hub-plate .hub-board { --ui-btn-s-hit: 44px; }` is more specific than the two short-phone rules that
  set it to 36 and 32 px. Only the hit area grows, as the builder's `slots4-openNew-home-568.jpg` shows. I checked the
  CSS and the builder's picture, not a fresh measurement.
- **Game labels used in the steps** all exist in `ui.en.json`:
  - Save: "Copy save code", "Copy", "Import save" (the button and the modal's confirm), "Save imported";
  - the board: "Leaderboard", "Join the leaderboard", "Next", "Join", "Done", "Leave the leaderboard", "Leave".
- **Secrets.** The token goes only into GitHub's secret field. The account id is treated as non-secret, which is
  correct. The mail address is in the chat, which is fine. Nothing asks for a secret anywhere else.

### Findings

1. **FIX, trin 5: the tabs do not add up.**
   - Trin 4.11 says "Gå tilbage til fanebladet med Cloudflare og luk det", so only the GitHub tab is left.
   - Trin 5.1 then says "Gå til https://dash.cloudflare.com" in the tab that is open, which is GitHub's.
   - Trin 5.5 says "Gå til fanebladet med GitHub", and that tab is now gone.
   - Fix: make 5.1 "Åbn et nyt faneblad og gå til https://dash.cloudflare.com." Or keep the Cloudflare tab open in 4.11
     and close it at the end of trin 5.
2. **FIX, trin 13: choosing the Daily is missing a tap.**
   - "Vælg 'Daily'" assumes the owner knows that Battle's mode button (it reads "Ranked · Online" or similar) opens the
     list of modes.
   - Fix: "Klik på knappen med spiltypen over Battle-knappen", then "Klik på 'Daily'". Then add a line that the switch
     "Counts for the leaderboard" must be on before "Battle".
3. **MINOR, who starts the deploy.** Trin 6, 9 and "Den nemme måde" say that Claude deploys. The workflow needs a
   person with write access to press "Run workflow", or a session allowed to call the dispatch API, and a cloud session
   may not have that. Add one short fallback the owner can follow:
   - Actions,
   - "Deploy the leaderboard",
   - "Run workflow",
   - choose the mode,
   - "Run workflow",
   - then check as in trin 8.
4. **NITS.**
   - Trin 3.6, "vælg din egen konto i listen", is two actions (open the list, pick the account).
   - In "Hvis nøglen er sluppet ud", "Roll" makes a new value right away, so step 7 ("Lav en ny nøgle") is then not
     needed. Say which to pick ("Delete", then a new key as in trin 3; or "Roll", then copy the new value).
   - Trin 10 on a new phone: if the game there has not finished its first battle, the gear may not be on screen yet.
     Say to play that first battle before step 10.
   - `wrangler secret list`'s output format is assumed to be JSON (`grep -q '"ATTEMPT_KEY"'`). If wrangler 4.143 prints a
     table, every deploy would make a new key, and runs started just before a deploy would fail their end. This is
     worth one check on the first real deploy (the log says "exists" or "created").

### Not checked

- **The button names at Cloudflare and GitHub.** `developers.cloudflare.com`, `dash.cloudflare.com` and `docs.github.com`
  are blocked in this container. The document says they were looked up on 2 January 2027; I could not confirm that.
  This includes "Your subdomain" and "Change", "Account Details" and "Account ID", "Variables and Secrets" and "Deploy",
  and the Delete/Roll menu.
- An actual workflow run, CI on GitHub, WebKit, and a fresh measurement of the 44 px links.

My worktree is removed. Nothing was committed on `board-l0`.
