# Thumbkeys

A keyboard layout for ThinkPads with a German keyboard, built with [keyd](https://github.com/rvaiya/keyd), plus an [Omarchy](https://omarchy.org) bar widget and a live overlay.
Numbers, symbols, Enter, Backspace and arrows all sit on or next to the home row. The thumbs pick the layer, using Alt, AltGr and the three TrackPoint buttons under Space. Those keys only act as modifiers, so there is no tap-or-hold delay.

| Hold | Layer |
|---|---|
| Alt | Editing: arrows, Backspace, Delete, Enter |
| Left button | Numbers, `->` and `::` |
| Middle button | Shift. A tap applies it to the next key only |
| Right button or AltGr | Symbols |

![Symbols](docs/symbols.png)
![Numbers](docs/numbers.png)
![Editing](docs/editing.png)
![Shortcuts](docs/shortcuts.png)

A/Ö, S/L and D/K are Super, Alt and Ctrl when held.

## Overlay

- **Hold the top-left Esc:** see the layout, then hold a thumb key to see its layer live.
- **Hold Super while the overlay is shown:** every key shows its Hyprland shortcut. Add Alt, Ctrl, Shift or a thumb key to see those combinations.
- **Tap the top-left Esc:** keep the overlay on or switch it off.
- To type Esc, use Caps Lock with the XKB option `caps:escape`.

## Bar menu

- **New layout:** off gives you exactly what is printed on the keys. Right-clicking the icon does the same.
- **Block old keys:** the old keys type nothing and show their new place instead.
- **Always show overlay**

## Install on a new laptop

Needs Omarchy and a German keyboard layout.

```bash
git clone https://github.com/leonard-roepcke/thumbkeys ~/projects/thumbkeys
~/projects/thumbkeys/install.sh
```

Keep the folder: the widget is linked to it. On another laptop model, find the ids of the keyboard and the TrackPoint with `sudo keyd monitor`, change `DEVICES` in `scripts/generate.mjs` and run `npm run generate` first.

`./uninstall.sh` removes everything and restores the previous keyd config.

If the keyboard ever gets stuck, press Backspace + Esc + Enter together. That makes keyd quit.

## Change the layout

`Layout.js` is the only source for both the keyd config and the overlay.

```bash
npm install
npm run generate
npm run check
npm run test:keyd
./install.sh
```

## How it works

`keyd listen` needs access to keyd's socket, which would also allow running commands as root. So a small locked-down service, `thumbkeys-relay`, writes only the names of active layers to `/run/thumbkeys/events`, and the overlay reads that file.
