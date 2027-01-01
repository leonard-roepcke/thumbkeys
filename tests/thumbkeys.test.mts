import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import * as Layout from "../Layout.js"
import * as Shortcuts from "../Shortcuts.js"
import * as State from "../State.js"
import { normalConfig, strictConfig } from "../scripts/generate.mjs"

const read = (path: string): string => readFileSync(new URL("../" + path, import.meta.url), "utf8")
const MODES: State.Mode[] = ["off", "on", "strict"]
const play = (...changes: [number, string][]): State.View =>
  State.applyEvents(
    State.emptyView(),
    changes.map(([milliseconds, change]) => ({ time: milliseconds * 1000, change }))
  )

test("installed configs match the layout shown in the overlay", () => {
  assert.equal(read("system/thumbkeys.conf"), normalConfig())
  assert.equal(read("system/thumbkeys-strict.conf"), strictConfig())
})

test("keyd accepts no more than 32 layers", () => {
  const builtIn = ["control", "meta", "shift", "altgr", "alt"]
  const sections = [...strictConfig().matchAll(/^\[(.+)\]$/gm)].map((match) => match[1]).filter((name) => name !== "ids")
  assert.ok(new Set([...builtIn, ...sections]).size <= 32)
})

test("every programming symbol and digit has a place", () => {
  const labels = Object.values(Layout.LAYERS).flatMap((layer) => Object.values(layer).map(([, label]) => label))
  for (const symbol of "0123456789@'€$~`[]%+&*\"=_-(){}|^#/\\!<>?") assert.ok(labels.includes(symbol), symbol)
})

test("every layer key is drawn in the overlay", () => {
  const drawn = Layout.ROWS.flat().map(([key]) => key)
  for (const layer of Object.values(Layout.LAYERS)) for (const key of Object.keys(layer)) assert.ok(drawn.includes(key), key)
})

test("letters, umlauts, sharp s, tab and space are never blocked", () => {
  const blocked = Object.values(Layout.BLOCKED).flatMap((entry) => entry.keys)
  for (const key of ["minus", "semicolon", "apostrophe", "leftbrace", "space", "tab", "comma", "dot", "esc", "a"]) assert.ok(!blocked.includes(key), key)
})

test("saved state survives a round trip and bad state means off", () => {
  const wanted = { enabled: true, strict: false, pinned: true }
  assert.deepEqual(State.parseWanted(State.serializeWanted(wanted)), wanted)
  for (const text of ["", "null", "[]", "{", '{"enabled":"true"}']) assert.equal(State.modeOf(State.parseWanted(text)), "off")
})

test("mode follows the active unit", () => {
  assert.equal(State.parseMode("active\ninactive\n"), "on")
  assert.equal(State.parseMode("inactive\nactive\n"), "strict")
  assert.equal(State.parseMode("inactive\nfailed\n"), "off")
})

test("switching uses only verbs and units the polkit rule allows", () => {
  const rule = read("system/50-thumbkeys.rules")
  for (const mode of MODES) {
    for (const current of MODES) {
      const [program, ...words] = State.switchCommand(mode, current)
      assert.equal(program, "systemctl")
      assert.equal(words.length, 2)
      for (const word of words) assert.ok(rule.includes(`"${word}"`))
    }
  }
})

test("holding escape shows the overlay only while held", () => {
  assert.deepEqual(play([0.001, "+help"]).layers, ["help"])
  const released = play([1, "+help"], [900, "-help"])
  assert.deepEqual(released.layers, [])
  assert.equal(released.taps, 0)
})

test("a short press of escape counts as one tap", () => {
  assert.equal(play([1, "+help"], [120, "-help"]).taps, 1)
})

test("looking up a layer quickly is not a tap", () => {
  assert.equal(play([1, "+help"], [50, "+numbers"], [100, "-numbers"], [150, "-help"]).taps, 0)
})

test("events already seen are not applied twice", () => {
  const events = State.parseEvents("1000 +help\n90000 -help\n")
  const once = State.applyEvents(State.emptyView(), events)
  assert.deepEqual(State.applyEvents(once, events), once)
})

test("a restarted relay clears layers that were held", () => {
  assert.deepEqual(play([1, "+numbers"], [2, "reset"]).layers, [])
})

test("half written or unknown lines are ignored", () => {
  assert.deepEqual(State.parseEvents("1000 +help\n2000 -he"), [{ time: 1000, change: "+help" }])
  assert.deepEqual(State.parseEvents("5 /main\n<b>\n"), [])
})

test("the overlay follows the most recent layer", () => {
  assert.equal(State.shownLayer(["help"]), "base")
  assert.equal(State.shownLayer(["help", "shift"]), "shift")
  assert.equal(State.shownLayer(["help", "numbers", "shift"]), "numbers")
  assert.equal(State.shownLayer(["numbers", "editing"]), "editing")
})

test("the overlay never shows while the layout is off", () => {
  assert.equal(State.overlayVisible("off", true, ["help"]), false)
  assert.equal(State.overlayVisible("on", true, []), true)
  assert.equal(State.overlayVisible("strict", false, ["help"]), true)
})

test("a blocked key reports its new place", () => {
  const view = play([1, "+blocked_backspace"], [2, "-blocked_backspace"])
  assert.equal(view.blockedCount, 1)
  assert.equal(Layout.BLOCKED[view.blocked].place, "Alt + U")
})

const bind = (mask: number, key: string, description: string, submap = ""): string =>
  `bindd\n\tmodmask: ${mask}\n\tsubmap: ${submap}\n\tkey: ${key}\n\tkeycode: 0\n\tdescription: ${description}\n\n`
const BINDS = Shortcuts.parseBinds(
  bind(64, "SUPER + Z", "Switch to workspace 6") +
    bind(64, "SUPER + RETURN", "Terminal") +
    bind(65, "SUPER + SHIFT + RETURN", "Browser") +
    bind(72, "SUPER + ALT + W", "Close window") +
    bind(68, "SUPER + CTRL + code:10", "Bar panel 1") +
    bind(64, "W", "Other mode", "resize")
)
const labelOf = (key: string, ...layers: string[]): string | undefined => {
  const outputs = (Layout.LAYERS as Record<string, Record<string, [string, string]>>)[State.shownLayer(layers)]
  return Shortcuts.gridRows(Layout.ROWS, outputs, Layout.HOME_MODS, BINDS, layers)
    .flat()
    .find((cap) => cap.key === key)?.label
}

test("shortcuts show only while Super is held", () => {
  assert.equal(Shortcuts.active(["help", "alt"]), false)
  assert.equal(Shortcuts.active(["help", "meta"]), true)
  assert.equal(Shortcuts.title(["alt", "help", "meta"]), "Super + Alt")
})

test("keys show the action for exactly the held modifiers", () => {
  assert.equal(labelOf("w", "meta", "alt"), "Close window")
  assert.equal(labelOf("w", "meta"), "")
})

test("shortcuts follow the German key positions", () => {
  assert.equal(labelOf("y", "meta"), "Workspace 6")
  assert.equal(labelOf("z", "meta"), "")
})

test("shortcuts resolve through the thumb layers", () => {
  assert.equal(labelOf("semicolon", "meta", "editing"), "Terminal")
  assert.equal(labelOf("apostrophe", "meta", "editing"), "Browser")
  assert.equal(labelOf("a", "meta", "control", "numbers"), "Bar panel 1")
  assert.equal(labelOf("e", "meta", "symbols"), "")
})

test("keys outside the letters show their new place when blocked", () => {
  const enter = (blocked: Record<string, Layout.Blocked>) => Shortcuts.extraCaps(blocked, BINDS, ["meta"]).find((cap) => cap.key === "enter")
  assert.deepEqual(enter({}), { key: "enter", label: "Terminal", hint: "Enter", active: true })
  assert.equal(enter(Layout.BLOCKED)?.hint, "Alt + Ö")
})
