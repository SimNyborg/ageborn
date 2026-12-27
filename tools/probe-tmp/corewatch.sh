#!/usr/bin/env bash
# TEMPORARY (probe/album-crash): sorts WebKit core dumps as they land. A core whose process was already in its exit
# handlers (WebKit's known teardown race: the GL driver unloads while a Skia worker still runs) is noted and deleted;
# any other (a crash in the middle of a test) is kept in /tmp/cores-mid with its backtrace, at most three.
WPE=$(find ~/.cache/ms-playwright -name WPEWebProcess -type f | head -1)
mkdir -p /tmp/cores-mid
while true; do
  for c in /tmp/cores/core.*; do
    [ -f "$c" ] || continue
    s1=$(stat -c %s "$c"); sleep 3; s2=$(stat -c %s "$c" 2>/dev/null || echo gone)
    [ "$s1" = "$s2" ] || continue
    out=$(timeout 240 gdb -batch -nx -ex "bt 40" -ex "thread apply all bt 30" "$WPE" "$c" 2>&1 | grep -v "^warning: \|New LWP\|^\[Thread\|^Using host")
    if echo "$out" | grep -q "__run_exit_handlers\|_dl_fini"; then
      echo "$(date +%T) $(basename "$c"): at exit, $(echo "$out" | grep -m1 'terminated with signal')" >> /tmp/cores-mid/exit-cores.txt
      rm -f "$c"
    else
      # a crash mid-test: the full backtraces, with Ubuntu's debug symbols for the system libraries (Mesa, epoxy, glibc)
      DEBUGINFOD_URLS=https://debuginfod.ubuntu.com timeout 900 gdb -batch -nx -ex "set debuginfod enabled on" -ex "p \$_siginfo.si_signo" -ex "bt 60" -ex "info sharedlibrary" -ex "thread apply all bt 40" "$WPE" "$c" 2>&1 | grep -v "^warning: \|New LWP\|^\[Thread\|^Using host\|Downloading" > "/tmp/cores-mid/$(basename "$c").bt"
      echo "$(date +%T) $(basename "$c"): MID-RUN" >> /tmp/cores-mid/exit-cores.txt
      rm -f "$c"
    fi
  done
  sleep 2
done
