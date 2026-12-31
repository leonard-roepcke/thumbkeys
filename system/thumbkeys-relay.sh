#!/bin/bash
set -euo pipefail
events=${THUMBKEYS_EVENTS:-/run/thumbkeys/events}
kept=32
history=()

record() {
  history+=("${EPOCHREALTIME/[.,]/} $1")
  if ((${#history[@]} > kept)); then history=("${history[@]:1}"); fi
  printf '%s\n' "${history[@]}" > "$events"
}

record reset
while read -r change; do record "$change"; done < <(keyd listen)
