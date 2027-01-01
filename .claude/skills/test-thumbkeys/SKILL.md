---
name: test-thumbkeys
description: Test Thumbkeys after any change to the layout, the bar widget, the overlay or the system files.
---

1. `npm run generate && npm run check && npm run test:keyd` must pass. New simulations start with a `1000ms` pause.
2. After changes in `system/` or `Layout.js`, run `./install.sh`. After QML or JS changes, `omarchy restart shell` is enough.
3. Check the look in a headless Sway, never on the live desktop: own `HOME` and `XDG_RUNTIME_DIR`, `WLR_BACKENDS=headless`, a fake `systemctl` first in `PATH`, and `THUMBKEYS_EVENTS` pointing to a test file. Put a fake `hyprctl` beside it that prints saved `hyprctl binds` output for the shortcut view. Append lines like `<microseconds> +help` to that file and take screenshots with `grim`.
4. Live: `systemctl is-active keyd.service thumbkeys-relay.service`, then hold Alt and check that `/run/thumbkeys/events` gets `+editing`.
5. By hand: hold the left button and press A for 1, hold the middle button and press H for H, tap it and press H for h, hold Esc and then Alt for the overlay.
