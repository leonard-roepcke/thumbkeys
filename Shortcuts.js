var MODIFIERS = [
  { layer: "meta", name: "Super", mask: 64 },
  { layer: "alt", name: "Alt", mask: 8 },
  { layer: "control", name: "Ctrl", mask: 4 },
  { layer: "shift", name: "Shift", mask: 1 }
]
var OUTPUT_MASKS = { S: 1, C: 4, A: 8, M: 64 }

var KEYS = {
  esc: [9, "ESCAPE"],
  1: [10, "1"],
  2: [11, "2"],
  3: [12, "3"],
  4: [13, "4"],
  5: [14, "5"],
  6: [15, "6"],
  7: [16, "7"],
  8: [17, "8"],
  9: [18, "9"],
  0: [19, "0"],
  minus: [20, "SSHARP"],
  equal: [21, "DEAD_ACUTE"],
  backspace: [22, "BACKSPACE"],
  tab: [23, "TAB"],
  q: [24, "Q"],
  w: [25, "W"],
  e: [26, "E"],
  r: [27, "R"],
  t: [28, "T"],
  y: [29, "Z"],
  u: [30, "U"],
  i: [31, "I"],
  o: [32, "O"],
  p: [33, "P"],
  leftbrace: [34, "UDIAERESIS"],
  rightbrace: [35, "PLUS"],
  enter: [36, "RETURN"],
  a: [38, "A"],
  s: [39, "S"],
  d: [40, "D"],
  f: [41, "F"],
  g: [42, "G"],
  h: [43, "H"],
  j: [44, "J"],
  k: [45, "K"],
  l: [46, "L"],
  semicolon: [47, "ODIAERESIS"],
  apostrophe: [48, "ADIAERESIS"],
  grave: [49, "DEAD_CIRCUMFLEX"],
  backslash: [51, "NUMBERSIGN"],
  z: [52, "Y"],
  x: [53, "X"],
  c: [54, "C"],
  v: [55, "V"],
  b: [56, "B"],
  n: [57, "N"],
  m: [58, "M"],
  comma: [59, "COMMA"],
  dot: [60, "PERIOD"],
  slash: [61, "MINUS"],
  space: [65, "SPACE"],
  "102nd": [94, "LESS"],
  up: [111, "UP"],
  left: [113, "LEFT"],
  right: [114, "RIGHT"],
  down: [116, "DOWN"],
  delete: [119, "DELETE"]
}

var EXTRA_KEYS = [
  ["tab", "Tab"],
  ["space", "Space"],
  ["enter", "Enter"],
  ["backspace", "Bksp"],
  ["delete", "Del"],
  ["esc", "Caps Lock"]
]

var SHORT_NAMES = [
  [/^Switch to workspace (\d+)$/, "Workspace $1"],
  [/^Move window to workspace (\d+)$/, "Move to $1"],
  [/^Move window silently to workspace (\d+)$/, "Send to $1"],
  [/^Focus on (\w+) window$/, "Focus $1"],
  [/^Swap window (?:to the )?(\w+)$/, "Swap $1"],
  [/^Dismiss, invoke, or focus last notification$/, "Last notification"]
]

function shorten(description) {
  return SHORT_NAMES.reduce(function (name, rule) {
    return name.replace(rule[0], rule[1])
  }, description)
}

function field(block, name) {
  var match = new RegExp("^\\s*" + name + ": (.*)$", "m").exec(block)
  return match ? match[1].trim() : ""
}

function parseBinds(text) {
  return text.split(/\n\s*\n/).reduce(function (binds, block) {
    var key = field(block, "key").split("+").pop().trim().toUpperCase()
    var description = field(block, "description")
    if (key === "" || description === "" || field(block, "submap") !== "") return binds
    var id = Number(field(block, "modmask")) + " " + key
    if (!binds[id]) binds[id] = shorten(description)
    return binds
  }, {})
}

function heldModifiers(layers) {
  return MODIFIERS.filter(function (modifier) {
    return layers.indexOf(modifier.layer) >= 0
  })
}

function active(layers) {
  return layers.indexOf("meta") >= 0
}

function title(layers) {
  return heldModifiers(layers)
    .map(function (modifier) {
      return modifier.name
    })
    .join(" + ")
}

function actionFor(binds, layers, output) {
  var parts = output.split("-")
  var key = KEYS[parts.pop()]
  var known = parts.every(function (part) {
    return OUTPUT_MASKS[part] !== undefined
  })
  if (!key || !known) return ""
  var held = heldModifiers(layers).map(function (modifier) {
    return modifier.mask
  })
  var added = parts.map(function (part) {
    return OUTPUT_MASKS[part]
  })
  var mask = held.concat(added).reduce(function (sum, bit) {
    return sum | bit
  }, 0)
  return binds[mask + " " + key[1]] || binds[mask + " CODE:" + key[0]] || ""
}

function gridRows(rows, outputs, homeMods, binds, layers) {
  return rows.map(function (row) {
    return row.map(function (cap) {
      var output = outputs && outputs[cap[0]]
      var action = actionFor(binds, layers, output ? output[0] : cap[0])
      var modifier = homeMods[cap[0]]
      var addsModifier = !outputs && modifier && layers.indexOf(modifier[0]) < 0
      var hint = addsModifier ? cap[1] + " · " + modifier[1] : cap[1]
      return { key: cap[0], label: action, hint: hint, active: action !== "" }
    })
  })
}

function extraCaps(blocked, binds, layers) {
  return EXTRA_KEYS.map(function (cap) {
    var action = actionFor(binds, layers, cap[0])
    var moved = blocked["blocked_" + cap[0]]
    return { key: cap[0], label: action, hint: moved ? moved.place : cap[1], active: action !== "" }
  })
}

if (typeof module !== "undefined") {
  module.exports = {
    parseBinds: parseBinds,
    active: active,
    title: title,
    gridRows: gridRows,
    extraCaps: extraCaps
  }
}
