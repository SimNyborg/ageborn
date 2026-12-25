#!/bin/bash
# Drop 2's raider hold-back measured beside the drop (F2 cloud round 2, PLAN-2 8.5; the lead's batch list of
# 2026-12-25): the Powder Monkey and the Dispatch Rider on today's rules under their Raider chip (the
# `holdback.powder_monkey+dispatch_rider` variant, tools/signatures/variants.ts), in every job but the drop-1 rows.
# Three batches: the two raiders' G1 rows with their drop-1 rows, and the raider rush in `short.medieval` (it spams the
# same two cards, `isRaiderCard`). The reports go outside the gate table's folders (the table reads no variant run);
# tools/gates/README.md ("Drop 2, F2 cloud round 2") reads them beside the table's own rows. Resumable: a batch whose
# report exists is skipped.
#
# Usage: tools/gates/holdback.sh tiny|release   (into reports/sig2-holdback-tiny or reports/sig2-holdback)
#   GATES_WORKERS=N   worker threads per batch (default 4)
cd "$(dirname "$0")/../.." || exit 2
V=holdback.powder_monkey+dispatch_rider
case "${1:-}" in
  tiny) OUT=reports/sig2-holdback-tiny; BAL=(--matches 8); EXP=(--matches 4) ;;
  release) OUT=reports/sig2-holdback; BAL=(--mode full); EXP=(--mode full) ;;
  *) echo "usage: $0 tiny|release" >&2; exit 2 ;;
esac
W=(--workers "${GATES_WORKERS:-4}")
mkdir -p "$OUT/logs"

one() {
  local name="$1" log; shift
  log="$OUT/logs/$name.log"
  if ls "$OUT/$name"/*.json > /dev/null 2>&1; then echo "skip $OUT/$name (report exists)"; return 0; fi
  echo "batch $OUT/$name ($(date -u +%T))"
  npx tsx tools/sim-cli.ts "$@" "${W[@]}" --out "$OUT/$name" --no-gate > "$log" 2>&1
  echo "  exit $? at $(date -u +%T) ($(tail -1 "$log"))"
}

one g1.gunpowder.powder_monkey balance --signatures 2 "${BAL[@]}" --cards powder_monkey --card-format w1.gunpowder --no-mirror --no-scenarios --live-rows --variant "$V"
one g1.industrial.dispatch_rider balance --signatures 2 "${BAL[@]}" --cards dispatch_rider --card-format w1.industrial --no-mirror --no-scenarios --live-rows --variant "$V"
one g5.short.medieval.raider_rush exploits --signatures 2 "${EXP[@]}" --proxies raider_rush --formats short.medieval --no-a18 --no-power-rows --no-lane --variant "$V"
