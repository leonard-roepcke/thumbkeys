#!/bin/bash
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."
version=v2.6.0
source_dir=.cache/keyd-$version
simulator=$source_dir/bin/test-io

if [[ ! -x $simulator ]]; then
  rm -rf "$source_dir"
  git -c advice.detachedHead=false clone -q --depth 1 --branch "$version" https://github.com/rvaiya/keyd "$source_dir"
  make -C "$source_dir" test-io > /dev/null
fi

run() {
  local config=$1 case output
  for case in "$2"/*.t; do
    output=$("$simulator" "$config" "$case" 2>&1) || true
    echo "$output"
    grep -q PASSED <<< "$output" || failed=1
  done
}

failed=0
run system/thumbkeys.conf tests/keyd
run system/thumbkeys-strict.conf tests/keyd-strict
exit "$failed"
