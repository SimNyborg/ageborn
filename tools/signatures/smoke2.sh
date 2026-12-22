#!/usr/bin/env bash
# GATES-2's smoke table for signature drop 2 (docs/signatures/PLAN-2.md 6.7, milestone G2): every batch at smoke
# size, one report folder each under reports/sig2/, then the gate table (reports/sig2/gates.md).
#
#   tools/signatures/smoke2.sh [batch ...]     # no batch: all of them, in the order below
#
# DROP=1 OUT=<dir> EXTRA="--patch <fixture>" dry-runs the table before drop 2 exists (tools/test/drop2Fixture.ts).
# Resumable: a batch whose report exists is skipped unless FORCE=1. Logs go to reports/sig2/logs/<batch>.log.
# EXTRA="--patch file.json" passes extra flags to every command but bench (a data experiment; reports name the patch).
# Before X2 (drop 2's own counter matrix) these rows find broken things, not numbers (PLAN-2 6.7).
#
# Batches:
#   kinds                  the family scenarios (G2: Focus, Backstep, Tunnel, Overrun, the Firing Line, the Square,
#                          Spotting, Burn), each kind on and off
#   g1.<age>               G1's card rows with their reference ("live") rows: the drop's changed cards outside the
#                          baseline and the age's baseline probes (sim-cli probes), in the age's one-age window
#   g5.<format>            the drop-2 proxies (tunnel_rush, line_ball, focus_wall; formation_ball rides along as the
#                          line ball's control) against tier VII
#   g6                     formations on and off in Gunpowder and Industrial, and their breakers
#   duels                  fresh equal-gold duels (G8's Heavy vs Infantry and the A2.14 triangle per age)
#   g7.<format>            the whole exploit set on the drop's content (B12, A18.12, A2.9.12 and the lane rows): long
#   bench                  G9's headless Full War bench (a timing: run it alone)
#   gates                  the gate table from every report above
set -euo pipefail
cd "$(dirname "$0")/../.."

DROP=${DROP:-2}
OUT=${OUT:-reports/sig${DROP}}
LOGS=$OUT/logs
mkdir -p "$LOGS"
EXTRA=${EXTRA:-}
CLI=(npx tsx tools/sim-cli.ts)

ALL=(kinds g1.gunpowder g1.industrial g1.stone g1.bronze g1.medieval g5.short.medieval g5.standard g6 duels bench g7.short.medieval g7.standard gates)
BATCHES=("$@")
[ ${#BATCHES[@]} -eq 0 ] && BATCHES=("${ALL[@]}")

run() {
  local batch=$1
  shift
  local dir=$OUT/$batch
  if [ "$batch" != gates ] && [ -z "${FORCE:-}" ] && ls "$dir"/*.json >/dev/null 2>&1; then
    echo "skip $batch (report exists; FORCE=1 to re-run)"
    return 0
  fi
  echo "== $batch: $* ($(date -u +%H:%M:%S) UTC)"
  # shellcheck disable=SC2086
  if "${CLI[@]}" "$@" --signatures $DROP $EXTRA --out "$dir" --no-gate >"$LOGS/$batch.log" 2>&1; then
    tail -n 3 "$LOGS/$batch.log"
  else
    echo "!! $batch failed (exit $?): see $LOGS/$batch.log"
    tail -n 20 "$LOGS/$batch.log"
  fi
}

for b in "${BATCHES[@]}"; do
  case "$b" in
    kinds) run kinds kinds ;;
    g1.*)
      age=${b#g1.}
      # shellcheck disable=SC2086
      cards=$("${CLI[@]}" probes --signatures $DROP $EXTRA --cards-for "$age")
      if [ -z "$cards" ]; then
        echo "skip $b (no changed card outside the baseline and no probe in $age)"
      else
        run "$b" balance --card-format "w1.$age" --cards "$cards" --no-mirror --no-scenarios --live-rows
      fi
      ;;
    g5.*) run "$b" exploits --proxies tunnel_rush,line_ball,focus_wall --formats "${b#g5.}" --no-a18 --no-power-rows --no-lane ;;
    g6) run g6 formations --ages gunpowder,industrial ;;
    duels) run duels duels ;;
    g7.*) run "$b" exploits --formats "${b#g7.}" ;;
    bench) EXTRA='' run bench bench ;; # bench measures the shipped content's speed: no patch
    gates) run gates gates --from "$OUT" ;;
    *) echo "unknown batch $b" >&2; exit 2 ;;
  esac
done
