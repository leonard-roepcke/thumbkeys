var ROWS = [
  [
    ["q", "Q"],
    ["w", "W"],
    ["e", "E"],
    ["r", "R"],
    ["t", "T"],
    ["y", "Z"],
    ["u", "U"],
    ["i", "I"],
    ["o", "O"],
    ["p", "P"],
    ["leftbrace", "Ü"]
  ],
  [
    ["a", "A"],
    ["s", "S"],
    ["d", "D"],
    ["f", "F"],
    ["g", "G"],
    ["h", "H"],
    ["j", "J"],
    ["k", "K"],
    ["l", "L"],
    ["semicolon", "Ö"],
    ["apostrophe", "Ä"]
  ],
  [
    ["z", "Y"],
    ["x", "X"],
    ["c", "C"],
    ["v", "V"],
    ["b", "B"],
    ["n", "N"],
    ["m", "M"],
    ["comma", ","],
    ["dot", "."],
    ["slash", "-"]
  ]
]

var HOME_MODS = {
  a: ["meta", "Super"],
  s: ["alt", "Alt"],
  d: ["control", "Ctrl"],
  k: ["control", "Ctrl"],
  l: ["alt", "Alt"],
  semicolon: ["meta", "Super"]
}

var THUMBS = [
  { key: "leftalt", binding: "layer(editing)", layer: "editing", label: "Alt", role: "Edit" },
  { key: "leftmouse", binding: "layer(numbers)", layer: "numbers", label: "Left", role: "123" },
  { key: "middlemouse", binding: "oneshot(shift)", layer: "shift", label: "Middle", role: "Shift" },
  { key: "rightmouse", binding: "layer(symbols)", layer: "symbols", label: "Right", role: "{ } #" },
  { key: "rightalt", binding: "layer(symbols)", layer: "symbols", label: "AltGr", role: "{ } #" }
]

var LAYERS = {
  editing: {
    h: ["left", "←"],
    j: ["down", "↓"],
    k: ["up", "↑"],
    l: ["right", "→"],
    u: ["backspace", "Bksp"],
    i: ["C-backspace", "Bksp word"],
    o: ["delete", "Del"],
    p: ["C-delete", "Del word"],
    semicolon: ["enter", "Enter"],
    apostrophe: ["S-enter", "Shift Enter"]
  },
  numbers: {
    a: ["1", "1"],
    s: ["2", "2"],
    d: ["3", "3"],
    f: ["4", "4"],
    g: ["5", "5"],
    h: ["6", "6"],
    j: ["7", "7"],
    k: ["8", "8"],
    l: ["9", "9"],
    semicolon: ["0", "0"],
    r: ["macro(slash S-102nd)", "->"],
    t: ["macro(S-dot S-dot)", "::"],
    u: ["backspace", "Bksp"],
    i: ["C-backspace", "Bksp word"],
    o: ["delete", "Del"],
    p: ["C-delete", "Del word"],
    m: ["enter", "Enter"],
    comma: ["comma", ","],
    dot: ["dot", "."],
    slash: ["slash", "-"]
  },
  symbols: {
    q: ["G-q", "@"],
    w: ["S-backslash", "'"],
    e: ["G-e", "€"],
    r: ["S-4", "$"],
    t: ["G-rightbrace", "~"],
    y: ["macro(S-equal space)", "`"],
    u: ["G-8", "["],
    i: ["G-9", "]"],
    o: ["S-5", "%"],
    p: ["rightbrace", "+"],
    a: ["S-6", "&"],
    s: ["S-rightbrace", "*"],
    d: ["S-2", '"'],
    f: ["S-0", "="],
    g: ["S-slash", "_"],
    h: ["slash", "-"],
    j: ["S-8", "("],
    k: ["S-9", ")"],
    l: ["G-7", "{"],
    semicolon: ["G-0", "}"],
    z: ["G-102nd", "|"],
    x: ["macro(grave space)", "^"],
    c: ["backslash", "#"],
    v: ["S-7", "/"],
    b: ["G-minus", "\\"],
    n: ["S-1", "!"],
    m: ["102nd", "<"],
    comma: ["S-102nd", ">"],
    dot: ["S-minus", "?"]
  }
}

var BLOCKED = {
  blocked_backspace: { keys: ["backspace"], name: "Backspace", place: "Alt + U" },
  blocked_delete: { keys: ["delete"], name: "Delete", place: "Alt + O" },
  blocked_enter: { keys: ["enter"], name: "Enter", place: "Alt + Ö" },
  blocked_arrows: { keys: ["left", "down", "up", "right"], name: "← ↓ ↑ →", place: "Alt + H J K L" },
  blocked_shift: { keys: ["leftshift", "rightshift"], name: "Shift", place: "Middle" },
  blocked_1: { keys: ["1"], name: "1  !", place: "Left + A,  Right + N" },
  blocked_2: { keys: ["2"], name: '2  "', place: "Left + S,  Right + D" },
  blocked_3: { keys: ["3"], name: "3  §", place: "Left + D,  Middle + Left + D" },
  blocked_4: { keys: ["4"], name: "4  $", place: "Left + F,  Right + R" },
  blocked_5: { keys: ["5"], name: "5  %", place: "Left + G,  Right + O" },
  blocked_6: { keys: ["6"], name: "6  &", place: "Left + H,  Right + A" },
  blocked_7: { keys: ["7"], name: "7  /  {", place: "Left + J,  Right + V,  Right + L" },
  blocked_8: { keys: ["8"], name: "8  (  [", place: "Left + K,  Right + J,  Right + U" },
  blocked_9: { keys: ["9"], name: "9  )  ]", place: "Left + L,  Right + K,  Right + I" },
  blocked_0: { keys: ["0"], name: "0  =  }", place: "Left + Ö,  Right + F,  Right + Ö" },
  blocked_caret: { keys: ["grave"], name: "^", place: "Right + X" },
  blocked_plus: { keys: ["rightbrace"], name: "+  *  ~", place: "Right + P,  Right + S,  Right + T" },
  blocked_hash: { keys: ["backslash"], name: "#  '", place: "Right + C,  Right + W" },
  blocked_angle: { keys: ["102nd"], name: "<  >  |", place: "Right + M,  Right + ,  Right + Y" },
  blocked_minus: { keys: ["slash"], name: "-  _", place: "Right + H,  Right + G" }
}

function capFor(key, label, layer) {
  var output = LAYERS[layer] && LAYERS[layer][key]
  if (output) return { key: key, label: output[1], hint: label, active: true }
  if (LAYERS[layer]) return { key: key, label: label, hint: "", active: false }
  if (layer === "shift") return { key: key, label: { comma: ";", dot: ":", slash: "_" }[key] || label, hint: "", active: true }
  return { key: key, label: label, hint: HOME_MODS[key] ? HOME_MODS[key][1] : "", active: true }
}

function rowsFor(layer) {
  return ROWS.map(function (row) {
    return row.map(function (cap) {
      return capFor(cap[0], cap[1], layer)
    })
  })
}

if (typeof module !== "undefined") {
  module.exports = {
    ROWS: ROWS,
    HOME_MODS: HOME_MODS,
    THUMBS: THUMBS,
    LAYERS: LAYERS,
    BLOCKED: BLOCKED,
    rowsFor: rowsFor
  }
}
