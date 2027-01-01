import QtQuick
import Quickshell
import Quickshell.Hyprland
import Quickshell.Io
import qs.Commons
import qs.Commons as Commons
import qs.Ui
import "Shortcuts.js" as Shortcuts
import "State.js" as State

Panel {
  id: root
  moduleName: "core.thumbkeys"
  ipcTarget: "core.thumbkeys"

  implicitWidth: button.implicitWidth
  implicitHeight: button.implicitHeight

  readonly property Commons.Translations strings: Commons.Translations { directory: Qt.resolvedUrl("i18n") }
  readonly property string statePath: Quickshell.env("HOME") + "/.local/state/omarchy/core-thumbkeys.json"
  readonly property string eventsPath: Quickshell.env("THUMBKEYS_EVENTS") || "/run/thumbkeys/events"
  readonly property string shownMode: switchProc.running ? switchProc.target : mode
  readonly property bool shown: shownMode !== "off"
  readonly property var barScreen: button.QsWindow.window ? button.QsWindow.window.screen : null
  readonly property bool onFocusedScreen: !Hyprland.focusedMonitor || !barScreen || Hyprland.focusedMonitor.name === barScreen.name
  property string mode: "off"
  property bool failed: false
  property var wanted: State.parseWanted("")
  property bool restorePending: false
  property var view: State.emptyView()
  property bool eventsLoaded: false
  property string blocked: ""
  property var binds: ({})

  function refresh() {
    if (!statusProc.running && !switchProc.running) statusProc.running = true
  }

  function save(next) {
    wanted = next
    stateFile.setText(State.serializeWanted(next))
  }

  function apply(next) {
    if (switchProc.running) return
    failed = false
    switchProc.wanted = next
    switchProc.target = State.modeOf(next)
    switchProc.command = State.switchCommand(switchProc.target, mode)
    switchProc.running = true
  }

  function flip() {
    apply({ enabled: mode === "off", strict: wanted.strict, pinned: wanted.pinned })
  }

  function flipStrict() {
    apply({ enabled: true, strict: mode !== "strict", pinned: wanted.pinned })
  }

  function flipPinned() {
    save({ enabled: wanted.enabled, strict: wanted.strict, pinned: !wanted.pinned })
  }

  function applyStatus(output) {
    mode = State.parseMode(output)
    if (!restorePending) return
    restorePending = false
    if (mode !== State.modeOf(wanted)) apply(wanted)
  }

  function finishSwitch(exitCode) {
    failed = exitCode !== 0
    if (!failed) {
      mode = switchProc.target
      save({ enabled: switchProc.wanted.enabled, strict: switchProc.wanted.strict, pinned: wanted.pinned })
    }
    refresh()
  }

  function restore(text) {
    wanted = State.parseWanted(text)
    restorePending = wanted.enabled
    refresh()
  }

  function readEvents(text) {
    var previous = view
    view = State.applyEvents(previous, State.parseEvents(text))
    var live = eventsLoaded && onFocusedScreen
    eventsLoaded = true
    if (!live) return
    if ((view.taps - previous.taps) % 2 === 1) flipPinned()
    if (view.blockedCount === previous.blockedCount) return
    blocked = view.blocked
    blockedTimer.restart()
  }

  onOpenedChanged: if (opened) refresh()

  FileView {
    id: stateFile
    property bool restored: false
    path: root.statePath
    atomicWrites: true
    printErrors: false
    watchChanges: true
    onFileChanged: reload()
    onLoaded: {
      if (restored) root.wanted = State.parseWanted(text())
      else root.restore(text())
      restored = true
    }
    onLoadFailed: root.restore("")
  }

  FileView {
    path: root.eventsPath
    printErrors: false
    watchChanges: true
    onFileChanged: reload()
    onLoaded: root.readEvents(text())
  }

  Process {
    id: bindsProc
    command: ["hyprctl", "binds"]
    running: true
    stdout: StdioCollector {
      waitForEnd: true
      onStreamFinished: root.binds = Shortcuts.parseBinds(text)
    }
  }

  Connections {
    target: Hyprland
    function onRawEvent(event) {
      if (event.name === "configreloaded") bindsTimer.restart()
    }
  }

  Timer {
    id: bindsTimer
    interval: 300
    onTriggered: bindsProc.running = true
  }

  Process {
    id: statusProc
    command: State.statusCommand()
    stdout: StdioCollector {
      waitForEnd: true
      onStreamFinished: root.applyStatus(text)
    }
  }

  Process {
    id: switchProc
    property string target: "off"
    property var wanted: State.parseWanted("")
    onExited: function(exitCode) { root.finishSwitch(exitCode) }
  }

  Timer {
    interval: 30000
    repeat: true
    running: true
    onTriggered: root.refresh()
  }

  Timer {
    id: blockedTimer
    interval: 1800
    onTriggered: root.blocked = ""
  }

  Overlay {
    screen: root.barScreen
    strings: root.strings
    binds: root.binds
    strict: root.shownMode === "strict"
    layers: root.view.layers
    layoutShown: root.onFocusedScreen && State.overlayVisible(root.shownMode, root.wanted.pinned, root.view.layers)
    blocked: root.shownMode === "strict" ? root.blocked : ""
  }

  BarIconButton {
    id: button
    anchors.fill: parent
    bar: root.bar
    text: root.shown ? "󰌌" : "󰌐"
    opacity: root.shown ? 1 : 0.5
    tooltipText: root.strings.t(root.shownMode === "strict" ? "tooltipStrict" : root.shown ? "tooltipOn" : "tooltipOff")
    onPressed: function(pressedButton) {
      if (pressedButton === Qt.RightButton) root.flip()
      else root.toggle()
    }
  }

  KeyboardPanel {
    id: panel
    anchorItem: button
    owner: root
    bar: root.bar
    open: root.opened
    focusTarget: panel.loadedContent
    contentWidth: panel.fittedContentWidth(Style.space(320))
    contentHeight: panel.fittedContentHeight(panel.loadedContentHeight)

    content: PanelKeyCatcher {
      anchors.fill: parent
      implicitHeight: column.implicitHeight
      onCloseRequested: root.close()
      onTabRequested: function(direction) { root.switchPanel(direction) }
      onActivateRequested: root.flip()

      Column {
        id: column
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.top: parent.top
        spacing: Style.space(10)

        PanelSectionHeader {
          text: root.strings.t("title")
          foreground: root.bar.foreground
          fontFamily: root.bar.fontFamily
        }

        Switch {
          label: root.strings.t("layout")
          description: root.strings.t("layoutHint")
          checked: root.shown
          onClicked: root.flip()
        }

        Switch {
          label: root.strings.t("strict")
          description: root.strings.t("strictHint")
          checked: root.shownMode === "strict"
          onClicked: root.flipStrict()
        }

        Switch {
          label: root.strings.t("pinned")
          description: root.strings.t("pinnedHint")
          checked: root.wanted.pinned
          onClicked: root.flipPinned()
        }

        Text {
          width: column.width
          visible: root.failed
          textFormat: Text.PlainText
          text: root.strings.t("failed")
          color: root.bar.urgent
          font.family: root.bar.fontFamily
          font.pixelSize: Style.font.bodySmall
          wrapMode: Text.WordWrap
        }
      }
    }
  }

  component Switch: Toggle {
    width: parent ? parent.width : 0
    foreground: root.bar.foreground
    fontFamily: root.bar.fontFamily
  }
}
