#!/bin/bash
# Drop 1's release-size run on one shared machine (tools/gates/README.md, "On this shared machine"): every batch of
# `GATES_SIZE=release tools/gates/run.sh list` with the Legion's rows left out, in the list's order (the bench last),
# niced, at 3 workers, each match batch through the machine's heavy-job gate and the bench through its quiet lock.
# Detached, so it outlives the session that starts it. Resumable: a batch cut off (a container restart) has no
# report and plays again, the finished ones are skipped, so `start` after a restart carries on where it stopped.
#
# Usage: GATES_HEAVY="<heavy-job gate>" GATES_QUIET="<quiet lock>" tools/gates/release-here.sh start|status|stop
#   start   launch the run detached (nothing happens if it is already running)
#   status  the finished batches against the list, and the batch running now
#   stop    stop the run (the batch running now is stopped too; `start` plays it again)
# Logs: reports/sig1-release/logs/ (one a batch) and reports/sig1-release/here.log (the driver).
cd "$(dirname "$0")/../.." || exit 2
export GATES_SIZE=release GATES_WORKERS="${GATES_WORKERS:-3}"
export GATES_EXCEPT="${GATES_EXCEPT:-legion,testudo,mono_legion,legion_screen,legion_push}"
OUT=reports/sig1-release
PID="$OUT/here.pid"
mkdir -p "$OUT"

# the driver's pid is its session id (setsid); a stale file after a restart names no such process
running() { [ -f "$PID" ] && grep -qs release-here "/proc/$(cat "$PID")/cmdline"; }

case "${1:-}" in
  start)
    if running; then echo "running already (pid $(cat "$PID"))"; exit 0; fi
    if [ -z "${GATES_HEAVY:-}" ] || [ -z "${GATES_QUIET:-}" ]; then
      echo "set GATES_HEAVY and GATES_QUIET to this machine's lock scripts (on a machine of its own, use run.sh)" >&2
      exit 2
    fi
    setsid nohup nice -n 10 "$0" run >> "$OUT/here.log" 2>&1 < /dev/null &
    sleep 2
    if running; then echo "started (pid $(cat "$PID")), log $OUT/here.log"; else echo "did not start: see $OUT/here.log" >&2; exit 1; fi
    ;;
  run)
    # the driver writes its own pid: setsid may fork, and the pid is the session's id (what `stop` stops)
    echo $$ > "$PID"
    echo "run start $(date -u +%FT%TZ) at $(git rev-parse --short HEAD)"
    mapfile -t batches < <(tools/gates/run.sh list)
    tools/gates/run.sh "${batches[@]}"
    echo "run end $(date -u +%FT%TZ)"
    rm -f "$PID"
    ;;
  status)
    mapfile -t batches < <(tools/gates/run.sh list)
    done=0
    for b in "${batches[@]}"; do
      case "$b" in live.*) d="$OUT-live/${b#live.}" ;; *) d="$OUT/$b" ;; esac
      ls "$d"/*.json > /dev/null 2>&1 && done=$((done + 1))
    done
    echo "$done of ${#batches[@]} batches have their report; $(running && echo "running (pid $(cat "$PID"))" || echo "not running")"
    grep -E '^batch ' "$OUT/here.log" 2>/dev/null | tail -1
    ;;
  stop)
    if running; then
      # the whole session: the driver, run.sh, the lock wrappers, timeout and the tool (timeout has its own group)
      pkill -TERM -s "$(cat "$PID")" 2>/dev/null
      rm -f "$PID"
      echo "stopped"
    else
      echo "not running"
    fi
    ;;
  *)
    echo "usage: tools/gates/release-here.sh start|status|stop" >&2
    exit 2
    ;;
esac
