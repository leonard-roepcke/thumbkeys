#!/bin/bash
set -euo pipefail
systemctl stop thumbkeys-strict.service keyd.service 2>/dev/null || true
systemctl disable --now thumbkeys-relay.service || true
rm -f /etc/keyd/thumbkeys.conf /etc/keyd-thumbkeys-strict/thumbkeys.conf
rm -f /etc/systemd/system/thumbkeys-strict.service /etc/systemd/system/thumbkeys-relay.service
rm -f /usr/local/lib/thumbkeys/thumbkeys-relay.sh /etc/polkit-1/rules.d/50-thumbkeys.rules
rm -f /etc/sysusers.d/thumbkeys.conf /etc/tmpfiles.d/thumbkeys.conf
systemctl daemon-reload
if [[ -f /etc/keyd/homerow.conf.before-thumbkeys ]]; then
  mv /etc/keyd/homerow.conf.before-thumbkeys /etc/keyd/homerow.conf
  systemctl start keyd.service
fi
