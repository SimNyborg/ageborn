#!/bin/sh
# SIM-PERF: the before/after bench, one process at a time on an idle machine (run from the repository root).
for spec in "d0 standard" "d2 standard" "d3 full" "shogun standard"; do
  set -- $spec
  npx tsx tools/simPerf/identity.ts --bench --build "$1" --format "$2" --tier 7 --n 4
done
