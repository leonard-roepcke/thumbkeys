import { writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"
import Layout from "../Layout.js"

const DEVICES = { keyboard: "0001:0001", trackpointButtons: "0002:000a" }
const HOLD = "150, 200"

const section = (name, entries) => [`[${name}]`, ...entries.map(([key, action]) => (action ? `${key} = ${action}` : key)), ""].join("\n")

const mainEntries = () => [
  ["esc", "layer(help)"],
  ...Layout.THUMBS.map(({ key, binding }) => [key, binding]),
  ...Object.entries(Layout.HOME_MODS).map(([key, [modifier]]) => [key, `lettermod(${modifier}, ${key}, ${HOLD})`])
]

const layerSection = ([name, keys]) =>
  section(
    name,
    Object.entries(keys).map(([key, [action]]) => [key, action])
  )

export const normalConfig = () =>
  [
    section(
      "ids",
      Object.values(DEVICES).map((id) => [id])
    ),
    section("main", mainEntries()),
    section("help", []),
    ...Object.entries(Layout.LAYERS).map(layerSection)
  ].join("\n")

export const strictConfig = () => {
  const blocked = Object.entries(Layout.BLOCKED)
  const bindings = blocked.flatMap(([layer, { keys }]) => keys.map((key) => [key, `layer(${layer})`]))
  return [normalConfig(), section("main", bindings), ...blocked.map(([layer]) => section(layer, []))].join("\n")
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL("../system/thumbkeys.conf", import.meta.url), normalConfig())
  writeFileSync(new URL("../system/thumbkeys-strict.conf", import.meta.url), strictConfig())
}
