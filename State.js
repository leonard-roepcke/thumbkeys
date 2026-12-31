var UNITS = { on: "keyd.service", strict: "thumbkeys-strict.service" }
var TAP_MICROSECONDS = 300000
var MAIN_LAYERS = ["editing", "numbers", "symbols"]

function parseWanted(text) {
  try {
    var saved = JSON.parse(text) || {}
    return { enabled: saved.enabled === true, strict: saved.strict === true, pinned: saved.pinned === true }
  } catch (error) {
    return { enabled: false, strict: false, pinned: false }
  }
}

function serializeWanted(wanted) {
  return JSON.stringify({ enabled: wanted.enabled, strict: wanted.strict, pinned: wanted.pinned }) + "\n"
}

function statusCommand() {
  return ["systemctl", "is-active", UNITS.on, UNITS.strict]
}

function parseMode(output) {
  var states = output.trim().split("\n")
  if (states[1] === "active") return "strict"
  return states[0] === "active" ? "on" : "off"
}

function modeOf(wanted) {
  if (!wanted.enabled) return "off"
  return wanted.strict ? "strict" : "on"
}

function switchCommand(mode, current) {
  if (mode === "off") return ["systemctl", "stop", UNITS[current] || UNITS.on]
  return ["systemctl", "start", UNITS[mode]]
}

function emptyView() {
  return { lastTime: 0, layers: [], helpSince: 0, helpUsed: false, taps: 0, blocked: "", blockedCount: 0 }
}

function parseEvents(text) {
  return text
    .split("\n")
    .slice(0, -1)
    .map(function (line) {
      var match = /^(\d+) (reset|[+-][A-Za-z0-9_+]+)$/.exec(line)
      return match ? { time: Number(match[1]), change: match[2] } : null
    })
    .filter(function (event) {
      return event !== null
    })
}

function copyView(view, changes) {
  var next = {}
  for (var key in view) next[key] = view[key]
  for (var changed in changes) next[changed] = changes[changed]
  return next
}

function pressLayer(view, name, time) {
  var layers = view.layers
    .filter(function (layer) {
      return layer !== name
    })
    .concat([name])
  if (name === "help") return copyView(view, { layers: layers, helpSince: time, helpUsed: false })
  if (name.indexOf("blocked_") === 0) return copyView(view, { layers: layers, helpUsed: true, blocked: name, blockedCount: view.blockedCount + 1 })
  return copyView(view, { layers: layers, helpUsed: true })
}

function releaseLayer(view, name, time) {
  var layers = view.layers.filter(function (layer) {
    return layer !== name
  })
  var tapped = name === "help" && view.helpSince > 0 && !view.helpUsed && time - view.helpSince < TAP_MICROSECONDS
  return copyView(view, { layers: layers, helpSince: name === "help" ? 0 : view.helpSince, taps: view.taps + (tapped ? 1 : 0) })
}

function applyEvent(view, event) {
  if (event.time <= view.lastTime) return view
  var current = copyView(view, { lastTime: event.time })
  if (event.change === "reset") return copyView(current, { layers: [], helpSince: 0, helpUsed: false })
  var name = event.change.slice(1)
  return event.change[0] === "+" ? pressLayer(current, name, event.time) : releaseLayer(current, name, event.time)
}

function applyEvents(view, events) {
  return events.reduce(applyEvent, view)
}

function shownLayer(layers) {
  var held = layers.filter(function (layer) {
    return MAIN_LAYERS.indexOf(layer) >= 0
  })
  if (held.length > 0) return held[held.length - 1]
  return layers.indexOf("shift") >= 0 ? "shift" : "base"
}

function overlayVisible(mode, pinned, layers) {
  return mode !== "off" && (pinned || layers.indexOf("help") >= 0)
}

if (typeof module !== "undefined") {
  module.exports = {
    UNITS: UNITS,
    parseWanted: parseWanted,
    serializeWanted: serializeWanted,
    statusCommand: statusCommand,
    parseMode: parseMode,
    modeOf: modeOf,
    switchCommand: switchCommand,
    emptyView: emptyView,
    parseEvents: parseEvents,
    applyEvents: applyEvents,
    shownLayer: shownLayer,
    overlayVisible: overlayVisible
  }
}
