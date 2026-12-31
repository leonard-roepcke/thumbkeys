#!/bin/bash
set -euo pipefail
source_dir="$(dirname "$(readlink -f "$0")")"
user=$(id -un "${PKEXEC_UID:-${SUDO_UID:?run this with sudo or pkexec}}")

pacman -S --needed --noconfirm keyd
keyd check "$source_dir/thumbkeys.conf" "$source_dir/thumbkeys-strict.conf"

systemctl stop core-homerow-strict.service thumbkeys-strict.service keyd.service 2>/dev/null || true
if [[ -f /etc/keyd/homerow.conf ]]; then
  mv /etc/keyd/homerow.conf /etc/keyd/homerow.conf.before-thumbkeys
fi

install -Dm644 "$source_dir/thumbkeys.conf" /etc/keyd/thumbkeys.conf
install -Dm644 "$source_dir/thumbkeys-strict.conf" /etc/keyd-thumbkeys-strict/thumbkeys.conf
install -Dm755 "$source_dir/thumbkeys-relay.sh" /usr/local/lib/thumbkeys/thumbkeys-relay.sh
install -m644 "$source_dir/thumbkeys-strict.service" "$source_dir/thumbkeys-relay.service" /etc/systemd/system/
install -Dm644 "$source_dir/sysusers.conf" /etc/sysusers.d/thumbkeys.conf
install -Dm644 "$source_dir/tmpfiles.conf" /etc/tmpfiles.d/thumbkeys.conf
sed "s/@USER@/$user/" "$source_dir/50-thumbkeys.rules" > /etc/polkit-1/rules.d/50-thumbkeys.rules
chmod 644 /etc/polkit-1/rules.d/50-thumbkeys.rules

systemd-sysusers /etc/sysusers.d/thumbkeys.conf
systemd-tmpfiles --create /etc/tmpfiles.d/thumbkeys.conf
systemctl daemon-reload
systemctl enable thumbkeys-relay.service
systemctl start keyd.service
