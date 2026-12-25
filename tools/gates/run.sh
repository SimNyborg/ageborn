#!/bin/bash
# The signature gate batches of a drop (DESIGN A18.17.14 G1-G10; tools/gates/README.md). It works in the repository
# root wherever it is started from. Each batch writes one report folder under the output directory, and a batch
# whose report exists is skipped (resumable) unless FORCE=1. The gate table is rebuilt at the end (`sim-cli gates`).
#
# Usage: tools/gates/run.sh [batch ...]   (no batch: every batch of the size, in order; `list`: print them)
#
# Environment (all optional):
#   GATES_SIZE=smoke|release|tiny  smoke (default): the CI sizes; release: the DESIGN's release sizes (README); tiny:
#                             a few matches a row, a plumbing check of every batch before a long run (no gate reads)
#   GATES_DROP=1              the signature drop; drop n is measured against drop n-1 (its live baselines play
#                             `--signatures n-1` while that drop is not live), and drop 2 adds the family scenarios
#                             (`kinds`, G2) and G5 on short.medieval
#   GATES_OUT=<dir>           the reports (default reports/sig<drop>, release reports/sig<drop>-release); the live
#                             baselines go to <dir>-live, where `gates --from <dir>` reads them
#   GATES_WORKERS=N           worker threads per batch (default: the tools' own)
#   GATES_TIMEOUT=minutes     the limit of one batch (default 40 at smoke, 240 at release)
#   GATES_EXCEPT=a,b          cards, proxies, formations and batch names left out (rows that wait for a decision)
#   GATES_ONLY=a,b            only these cards, proxies and formations; the default list is then only the batches
#                             over them (G1, the probes, G5 and its live reads, G6)
#   GATES_TAG=name            a suffix for this run's report folders (<batch>.<name>), so a later partial run
#                             neither skips nor replaces an earlier one; the gate table reads both
#   GATES_HEAVY="cmd args"    a prefix for every match batch (on the shared machine: "S/bin/heavy.sh SIGG")
#   GATES_QUIET="cmd args"    a prefix for the bench, called as `$GATES_QUIET <minutes> "<label>" cmd...` (on the
#                             shared machine: "S/bin/quiet.sh SIGG"); unset, the bench simply runs: it is a timing,
#                             so run it with nothing else running
#   FORCE=1                   re-run batches whose report exists
# Logs: <out>/logs/<batch>.log (the report folder holds <tool>.md and <tool>.json).
cd "$(dirname "$0")/../.." || exit 2
SIZE="${GATES_SIZE:-smoke}"
case "$SIZE" in smoke | release | tiny) ;; *) echo "GATES_SIZE must be smoke, release or tiny" >&2; exit 2 ;; esac
DROP="${GATES_DROP:-1}"
case "$SIZE" in
  release) OUT="${GATES_OUT:-reports/sig$DROP-release}" ;;
  tiny) OUT="${GATES_OUT:-reports/sig$DROP-tiny}" ;;
  *) OUT="${GATES_OUT:-reports/sig$DROP}" ;;
esac
LIVE_OUT="$OUT-live"
LOG="$OUT/logs"
TAG="${GATES_TAG:+.$GATES_TAG}"
if [ "$SIZE" = release ]; then
  MODE=(--mode full); TIMEOUT="${GATES_TIMEOUT:-240}"; FORMATS="short standard full"
else
  MODE=(); TIMEOUT="${GATES_TIMEOUT:-40}"; FORMATS="short standard"
fi
# The sizes of the batches beyond --mode: the camps' 400 a row at smoke size (1,000 at release, the tool's full
# size), the ablation's 100 an entry, the bench's 3 rounds of 3 runs; tiny cuts every tool to a few matches.
N_BAL=(); N_MIR=(); N_EXP=(); N_FORM=(); N_ROWS=(); N_KINDS=()
N_FORTS=(--card-matches 400); N_ABL=(--matches 100); N_BENCH=(--runs 3 --rounds 3)
[ "$SIZE" = release ] && N_FORTS=()
# drop 2 on (PLAN-2 8.1 item 7): the lane rows at 400 matches a row and age at release (the tool's 80 elsewhere)
N_LANE=()
[ "$SIZE" = release ] && [ "$DROP" -ge 2 ] && N_LANE=(--lane-matches 400)
if [ "$SIZE" = tiny ]; then
  N_BAL=(--matches 8); N_MIR=(--mirror 4); N_EXP=(--matches 4 --lane-matches 4); N_FORM=(--pairs 4 --breaker-seeds 1)
  N_ROWS=(--short-seeds 1 --level-seeds 1 --mirror 4 --wp-seeds 1); N_KINDS=(--seeds 1); N_FORTS=(--card-matches 4)
  N_ABL=(--matches 4); N_BENCH=(--runs 1 --rounds 1)
fi
WORKERS=()
[ -n "${GATES_WORKERS:-}" ] && WORKERS=(--workers "$GATES_WORKERS")
CLI=(npx tsx tools/sim-cli.ts)
SIG=(--signatures "$DROP")
# The reference content of the live baselines: the live game for drop 1, drop n-1 for a later drop (the live drop
# is 0 until drop 1 is switched on; then LIVE_DROP=1 makes drop 2's baselines the plain live content again).
REF=$((DROP - 1))
REF_SIG=()
[ "$REF" -gt "${LIVE_DROP:-0}" ] && REF_SIG=(--signatures "$REF")

# A list from the tree (tools/gates/lists.ts), comma-separated; empty on an error or an empty list.
lists() { npx tsx tools/gates/lists.ts "$@" "$DROP" 2>/dev/null | tail -1; }

# The items of a list (cards, proxies, formations; a probe is card:age[:today|:self]) after GATES_EXCEPT and GATES_ONLY.
pick() {
  local out="" x
  IFS=',' read -ra xs <<< "$(lists "$@")"
  for x in "${xs[@]}"; do
    case ",${GATES_EXCEPT:-}," in *",${x%%:*},"*) continue ;; esac
    if [ -n "${GATES_ONLY:-}" ]; then case ",$GATES_ONLY," in *",${x%%:*},"*) ;; *) continue ;; esac; fi
    out="${out:+$out,}$x"
  done
  echo "$out"
}

heavy() { if [ -n "${GATES_HEAVY:-}" ]; then $GATES_HEAVY "$@"; else "$@"; fi; }

# run <dir> <name> <what> cmd...: one deterministic batch into <dir>/<name><tag>, bounded by the timeout.
run() {
  local dir="$1" name="$2$TAG" what="$3" log; shift 3
  # a live baseline logs as live.<name>: its batch shares the drop batch's folder name
  log="$LOG/$name.log"; [ "$dir" = "$LIVE_OUT" ] && log="$LOG/live.$name.log"
  if [ -z "${FORCE:-}" ] && ls "$dir/$name"/*.json >/dev/null 2>&1; then echo "skip $dir/$name (report exists)"; return 0; fi
  echo "batch $dir/$name: $what ($(date -u +%T))"
  heavy timeout $((TIMEOUT * 60)) "$@" "${WORKERS[@]}" --out "$dir/$name" --no-gate > "$log" 2>&1
  echo "  exit $? at $(date -u +%T) ($(tail -1 "$log"))"
}

# The batches of the size, in order (GATES_ONLY: only those over its items; GATES_EXCEPT: not those it names).
batches() {
  local age p f k
  echo duels
  for age in $(lists changedages | tr ',' ' '); do
    if [ "$SIZE" = release ]; then
      for k in $(pick g1 "$age" | tr ',' ' '); do echo "g1.$age.$k"; done
    elif [ -n "$(pick changed "$age")" ]; then
      echo "g1.$age"
    fi
  done
  for p in $(pick probes | tr ',' ' '); do echo "g1p.${p%%:*}"; done
  if [ -n "$(pick g5)" ]; then for f in $FORMATS $G5_FORMATS; do echo "g5.$f"; done; fi
  if [ -n "$(pick liveread liveRules)" ]; then for f in $FORMATS $G5_FORMATS; do echo "g5.liverules.$f"; done; fi
  if [ -n "$(pick liveread live)" ]; then for f in $FORMATS; do echo "live.g5.$f"; done; fi
  for age in $(lists ages | tr ',' ' '); do
    if [ "$SIZE" = release ]; then
      for k in $(pick formed "$age" | tr ',' ' '); do echo "g6.$age.$k"; done
    elif [ -n "$(pick formed "$age")" ]; then
      echo "g6.$age"
    fi
  done
  [ "$DROP" -ge 2 ] && echo kinds
  for f in $FORMATS; do echo "g7.mirror.$f"; done
  for f in short standard; do echo "g7.exploits.$f.a g7.exploits.$f.b"; done
  echo g7.lane g7.forts.camp sigrows
  [ "$SIZE" != release ] && [ "$DROP" = 1 ] && echo ablation.cover_ball.short
  for f in $FORMATS; do echo "live.g7.mirror.$f"; done
  for f in short standard; do echo "live.g7.exploits.$f.a live.g7.exploits.$f.b"; done
  echo live.g7.lane live.g7.forts.camp bench
}

# Whether the default list keeps batch $1: not named in GATES_EXCEPT, and over GATES_ONLY's items when it is set.
keep() {
  case ",${GATES_EXCEPT:-}," in *",$1,"*) return 1 ;; esac
  [ -z "${GATES_ONLY:-}" ] && return 0
  case "$1" in g1.* | g1p.* | g5.* | live.g5.* | g6.* | kinds) return 0 ;; *) return 1 ;; esac
}

batch() {
  local b="$1" age card cards list f p n variant
  case "$b" in
    duels)
      run "$OUT" "$b" "the Legion's item 45 duels and each drop age's triangle" "${CLI[@]}" duels "${SIG[@]}" ;;
    kinds)
      # drop 2 on: each family's scenarios with the kind on and off (A18.17.17; G2)
      run "$OUT" "$b" "G2 family scenarios" "${CLI[@]}" kinds "${SIG[@]}" "${N_KINDS[@]}" ;;
    g1.*.*)
      # release: one batch per card (2,000 matches, ±3) with its live row
      age="${b#g1.}"; card="${age#*.}"; age="${age%%.*}"
      run "$OUT" "$b" "G1 row and its live row, $card, w1.$age" "${CLI[@]}" balance "${SIG[@]}" "${MODE[@]}" --cards "$card" --card-format "w1.$age" --no-mirror --no-scenarios --live-rows "${N_BAL[@]}" ;;
    g1.*)
      age="${b#g1.}"; cards="$(pick changed "$age")"
      [ -z "$cards" ] && { echo "batch $b: no cards; skipped"; return 0; }
      run "$OUT" "$b" "G1 rows and their live rows, w1.$age" "${CLI[@]}" balance "${SIG[@]}" "${MODE[@]}" --cards "$cards" --card-format "w1.$age" --no-mirror --no-scenarios --live-rows "${N_BAL[@]}" ;;
    g1p.*)
      # G1's probes (A18.17.14's G1 note): an unchanged card in a changed baseline card's slot, drop row against live
      # row; `today`: the drop changed the probe card too, so its drop row plays today's card (revert.<card>); `self`:
      # the baseline card itself, today's card in its own slot against the drop's baseline (no live row: a mirror)
      card="${b#g1p.}"; p="$(lists probes | tr ',' '\n' | grep "^$card:")"
      [ -z "$p" ] && { echo "batch $b: not a probe of drop $DROP; skipped"; return 0; }
      age="$(echo "$p" | cut -d: -f2)"; how=(--live-rows)
      case "$(echo "$p" | cut -d: -f3)" in today) how=(--live-rows --variant "revert.$card") ;; self) how=(--today-self) ;; esac
      run "$OUT" "$b" "G1 probe $p, w1.$age" "${CLI[@]}" balance "${SIG[@]}" "${MODE[@]}" --cards "$card" --card-format "w1.$age" --no-mirror --no-scenarios "${how[@]}" "${N_BAL[@]}" ;;
    g5.liverules.*)
      # the G5 rows read against the same cards on the live rules (the ablation's live entry)
      f="${b#g5.liverules.}"; list="$(pick liveread liveRules)"
      [ -z "$list" ] && { echo "batch $b: no proxy; skipped"; return 0; }
      run "$OUT" "$b" "G5 reference: $list on the live rules, $f" "${CLI[@]}" exploits "${SIG[@]}" "${MODE[@]}" --proxies "$list" --formats "$f" --no-a18 --no-power-rows --no-lane --variant live "${N_EXP[@]}" ;;
    g5.*)
      f="${b#g5.}"; list="$(pick g5)"
      [ -z "$list" ] && { echo "batch $b: no proxy; skipped"; return 0; }
      run "$OUT" "$b" "G5 proxies $list, $f" "${CLI[@]}" exploits "${SIG[@]}" "${MODE[@]}" --proxies "$list" --formats "$f" --no-a18 --no-power-rows --no-lane "${N_EXP[@]}" ;;
    live.g5.*)
      # the G5 rows read against the same proxy on the live content
      f="${b#live.g5.}"; list="$(pick liveread live)"
      [ -z "$list" ] && { echo "batch $b: no proxy; skipped"; return 0; }
      run "$LIVE_OUT" "g5.$f" "G5 live baseline: $list, $f" "${CLI[@]}" exploits "${REF_SIG[@]}" "${MODE[@]}" --proxies "$list" --formats "$f" --no-a18 --no-power-rows --no-lane "${N_EXP[@]}" ;;
    g6.*.*)
      # release: one batch per age and formation
      age="${b#g6.}"; f="${age#*.}"; age="${age%%.*}"
      run "$OUT" "$b" "G6 $f on and off, $age" "${CLI[@]}" formations "${SIG[@]}" "${MODE[@]}" --ages "$age" --formations "$f" "${N_FORM[@]}" ;;
    g6.*)
      age="${b#g6.}"; list="$(pick formed "$age")"
      [ -z "$list" ] && { echo "batch $b: no formation; skipped"; return 0; }
      run "$OUT" "$b" "G6 $list on and off, $age" "${CLI[@]}" formations "${SIG[@]}" "${MODE[@]}" --ages "$age" --formations "$list" "${N_FORM[@]}" ;;
    g7.mirror.* | live.g7.mirror.*)
      # the Balanced mirror and the A2.14 scenarios (a baseline card as --cards plays no card rows)
      f="${b##*.}"
      if [ "${b%%.*}" = live ]; then
        run "$LIVE_OUT" "${b#live.}" "G7 live baseline: mirror, $f" "${CLI[@]}" balance "${REF_SIG[@]}" "${MODE[@]}" --cards "$(lists anchor)" --formats "$f" "${N_MIR[@]}"
      else
        run "$OUT" "$b" "G7 mirror and A2.14 scenarios, $f" "${CLI[@]}" balance "${SIG[@]}" "${MODE[@]}" --cards "$(lists anchor)" --formats "$f" "${N_MIR[@]}"
      fi ;;
    g7.exploits.*.a | live.g7.exploits.*.a)
      f="${b%.a}"; f="${f##*.}"; list="$(pick b12)"
      [ -z "$list" ] && { echo "batch $b: no proxy; skipped"; return 0; }
      if [ "${b%%.*}" = live ]; then
        run "$LIVE_OUT" "${b#live.}" "G7 live baseline: B12 proxies, $f" "${CLI[@]}" exploits "${REF_SIG[@]}" "${MODE[@]}" --proxies "$list" --formats "$f" --no-lane --no-a18 --no-power-rows "${N_EXP[@]}"
      else
        run "$OUT" "$b" "G7 B12 proxies, $f" "${CLI[@]}" exploits "${SIG[@]}" "${MODE[@]}" --proxies "$list" --formats "$f" --no-lane --no-a18 --no-power-rows "${N_EXP[@]}"
      fi ;;
    g7.exploits.*.b | live.g7.exploits.*.b)
      f="${b%.b}"; f="${f##*.}"
      if [ "${b%%.*}" = live ]; then
        run "$LIVE_OUT" "${b#live.}" "G7 live baseline: A18 and power rows, $f" "${CLI[@]}" exploits "${REF_SIG[@]}" "${MODE[@]}" --proxies balanced --formats "$f" --no-lane "${N_EXP[@]}"
      else
        run "$OUT" "$b" "G7 A18 and power rows, $f" "${CLI[@]}" exploits "${SIG[@]}" "${MODE[@]}" --proxies balanced --formats "$f" --no-lane "${N_EXP[@]}"
      fi ;;
    g7.lane | live.g7.lane)
      # G7 and G8: the per-age lane rows (mono Heavy)
      if [ "${b%%.*}" = live ]; then
        run "$LIVE_OUT" g7.lane "G7 live baseline: per-age lane rows" "${CLI[@]}" exploits "${REF_SIG[@]}" "${MODE[@]}" --proxies mono_heavy --formats short --no-a18 --no-power-rows "${N_EXP[@]}" "${N_LANE[@]}"
      else
        run "$OUT" "$b" "G7 and G8 per-age lane rows" "${CLI[@]}" exploits "${SIG[@]}" "${MODE[@]}" --proxies mono_heavy --formats short --no-a18 --no-power-rows "${N_EXP[@]}" "${N_LANE[@]}"
      fi ;;
    g7.forts.camp | live.g7.forts.camp)
      # the camps against their walls in the drop's one-age windows (a levy copies 35% of the age's Infantry Common)
      if [ "${b%%.*}" = live ]; then
        run "$LIVE_OUT" g7.forts.camp "G7 live baseline: camps vs walls" "${CLI[@]}" forts "${REF_SIG[@]}" "${MODE[@]}" --rows card --kinds camp --card-ages "$(lists ages)" "${N_FORTS[@]}"
      else
        run "$OUT" "$b" "G7 camps vs walls, the drop's ages" "${CLI[@]}" forts "${SIG[@]}" "${MODE[@]}" --rows card --kinds camp --card-ages "$(lists ages)" "${N_FORTS[@]}"
      fi ;;
    sigrows)
      run "$OUT" "$b" "the new-player raid report and the Heavy share" "${CLI[@]}" sigrows "${SIG[@]}" "${MODE[@]}" "${N_ROWS[@]}" ;;
    ablation.*.*)
      # G5's ablation of a proxy's drop gain (a diagnosis)
      p="${b#ablation.}"; f="${p#*.}"; p="${p%%.*}"
      run "$OUT" "$b" "G5's ablation of $p's drop gain, $f" "${CLI[@]}" ablation "${SIG[@]}" --proxy "$p" --format "$f" "${N_ABL[@]}" ;;
    bench)
      # a timing: nothing else may run (GATES_QUIET on a shared machine)
      if [ -z "${FORCE:-}" ] && ls "$OUT/bench$TAG"/*.json >/dev/null 2>&1; then echo "skip bench$TAG (report exists)"; return 0; fi
      echo "batch bench$TAG: G9 worst-case Full War, ${N_BENCH[*]} ($(date -u +%T))"
      if [ -n "${GATES_QUIET:-}" ]; then
        $GATES_QUIET 30 "SIG gates: G9 bench" "${CLI[@]}" bench "${SIG[@]}" "${N_BENCH[@]}" --out "$OUT/bench$TAG" --no-gate > "$LOG/bench$TAG.log" 2>&1
      else
        "${CLI[@]}" bench "${SIG[@]}" "${N_BENCH[@]}" --out "$OUT/bench$TAG" --no-gate > "$LOG/bench$TAG.log" 2>&1
      fi
      echo "  exit $? at $(date -u +%T) ($(tail -1 "$LOG/bench$TAG.log"))" ;;
    *) echo "unknown batch $b"; return 2 ;;
  esac
}

G5_FORMATS="$(lists g5formats | tr ',' ' ')"
if [ "${1:-}" = list ]; then
  for b in $(batches); do keep "$b" && echo "$b"; done
  exit 0
fi
mkdir -p "$LOG"
if [ "$#" -gt 0 ]; then
  for b in "$@"; do batch "$b"; done
else
  for b in $(batches); do keep "$b" && batch "$b"; done
fi
echo "gate table:"
heavy "${CLI[@]}" gates "${SIG[@]}" --from "$OUT" --out "$OUT" --no-gate > "$LOG/gates.log" 2>&1
tail -25 "$LOG/gates.log"
