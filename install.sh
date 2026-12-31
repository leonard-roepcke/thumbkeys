#!/bin/bash
set -euo pipefail
repo="$(dirname "$(readlink -f "$0")")"
plugins=$HOME/.config/omarchy/plugins
shell_config=$HOME/.config/omarchy/shell.json
state=$HOME/.local/state/omarchy/core-thumbkeys.json

if [[ -t 0 ]]; then sudo "$repo/system/setup.sh"; else pkexec "$repo/system/setup.sh"; fi

mkdir -p "$plugins" "$(dirname "$state")"
ln -sfn "$repo" "$plugins/core.thumbkeys"
[[ -f $state ]] || echo '{"enabled":true,"strict":false,"pinned":false}' > "$state"

cp "$shell_config" "$shell_config.bak.$(date +%s)"
updated=$(jq '
  if any(.bar.layout[][]; .id == "core.thumbkeys") then .
  elif any(.bar.layout[][]; .id == "core.homerow") then (.bar.layout[][] | select(.id == "core.homerow") | .id) = "core.thumbkeys"
  else .bar.layout.right += [{ id: "core.thumbkeys" }] end' "$shell_config")
printf '%s\n' "$updated" > "$shell_config"
omarchy restart shell
