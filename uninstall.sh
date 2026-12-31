#!/bin/bash
set -euo pipefail
repo="$(dirname "$(readlink -f "$0")")"
plugins=$HOME/.config/omarchy/plugins
shell_config=$HOME/.config/omarchy/shell.json

if [[ -d $plugins/core.homerow ]]; then
  filter='(.bar.layout[][] | select(.id == "core.thumbkeys") | .id) = "core.homerow"'
else
  filter='.bar.layout[] |= map(select(.id != "core.thumbkeys"))'
fi
updated=$(jq "$filter" "$shell_config")
printf '%s\n' "$updated" > "$shell_config"
rm -f "$plugins/core.thumbkeys" "$HOME/.local/state/omarchy/core-thumbkeys.json"
if [[ -t 0 ]]; then sudo "$repo/system/uninstall.sh"; else pkexec "$repo/system/uninstall.sh"; fi
omarchy restart shell
