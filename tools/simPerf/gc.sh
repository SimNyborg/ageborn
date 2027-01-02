#!/bin/sh
# SIM-PERF: garbage collections over one bench cell (node --trace-gc): scavenges (young generation) and mark-compacts.
out=$(node --trace-gc --import tsx tools/simPerf/identity.ts --bench --build "${1:-d2}" --format "${2:-standard}" --tier 7 --n 4)
echo "$out" | grep "ticks; per" | sed 's/; hashes.*//'
echo "scavenges: $(echo "$out" | grep -c Scavenge), mark-compacts: $(echo "$out" | grep -c Mark-Compact)"
echo "$out" | grep Scavenge | sed -E 's/.*, ([0-9.]+) \/ [0-9.]+ ms.*/\1/' | awk '{s+=$1} END {printf "scavenge ms: %.0f\n", s}'
