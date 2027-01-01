import QtQuick
import Quickshell
import Quickshell.Wayland
import qs.Commons
import qs.Commons as Commons
import qs.Ui
import "Layout.js" as Layout
import "Shortcuts.js" as Shortcuts
import "State.js" as State

PanelWindow {
  id: overlay

  property var layers: []
  property bool layoutShown: false
  property string blocked: ""
  property var strings
  property var binds: ({})
  property bool strict: false

  readonly property string layer: State.shownLayer(layers)
  readonly property var hint: Layout.BLOCKED[blocked] || null
  readonly property bool shortcutsShown: Shortcuts.active(layers)
  readonly property var rows: shortcutsShown
    ? Shortcuts.gridRows(Layout.ROWS, Layout.LAYERS[layer], Layout.HOME_MODS, binds, layers)
    : Layout.rowsFor(layer)
  readonly property int keySize: Style.space(40)
  readonly property int keyWidth: shortcutsShown ? Style.space(84) : keySize
  readonly property int keyHeight: shortcutsShown ? Style.space(50) : keySize
  readonly property int gap: Style.space(4)

  visible: layoutShown || hint !== null
  color: "transparent"
  anchors { top: true; left: true }
  margins { top: Style.gapsOut; left: Style.gapsOut }
  implicitWidth: Math.max(1, stack.implicitWidth)
  implicitHeight: Math.max(1, stack.implicitHeight)
  exclusiveZone: 0
  mask: Region {}
  WlrLayershell.layer: WlrLayer.Overlay
  WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
  WlrLayershell.namespace: "thumbkeys-overlay"

  Column {
    id: stack
    spacing: overlay.gap

    Card {
      visible: overlay.layoutShown
      content: Column {
        spacing: overlay.gap

        Label {
          text: overlay.shortcutsShown ? Shortcuts.title(overlay.layers) : overlay.strings.t("layer." + overlay.layer)
          font.bold: true
          font.pixelSize: Style.font.subtitle
        }

        Repeater {
          model: overlay.rows

          delegate: Row {
            id: keyRow
            required property var modelData
            required property int index
            leftPadding: Math.round(overlay.keyWidth * [0, 0.25, 0.75][index])
            spacing: overlay.gap

            Repeater {
              model: keyRow.modelData
              delegate: KeyCap {
                required property var modelData
                label: modelData.label
                hint: modelData.hint
                dimmed: !modelData.active
              }
            }
          }
        }

        Row {
          visible: overlay.shortcutsShown
          anchors.horizontalCenter: parent.horizontalCenter
          topPadding: overlay.gap
          spacing: overlay.gap

          Repeater {
            model: overlay.shortcutsShown ? Shortcuts.extraCaps(overlay.strict ? Layout.BLOCKED : {}, overlay.binds, overlay.layers) : []
            delegate: KeyCap {
              required property var modelData
              width: Math.round(overlay.keyWidth * 1.4)
              label: modelData.label
              hint: modelData.hint
              dimmed: !modelData.active
            }
          }
        }

        Row {
          anchors.horizontalCenter: parent.horizontalCenter
          topPadding: overlay.gap
          spacing: overlay.gap

          Repeater {
            model: Layout.THUMBS
            delegate: KeyCap {
              required property var modelData
              width: Math.round(overlay.keySize * 1.7)
              height: overlay.keySize
              label: modelData.role
              hint: modelData.label
              highlighted: overlay.layers.indexOf(modelData.layer) >= 0
            }
          }
        }
      }
    }

    Card {
      visible: overlay.hint !== null
      content: Row {
        spacing: Style.space(10)

        Label {
          text: overlay.hint ? overlay.hint.name : ""
          font.pixelSize: Style.font.subtitle
          opacity: 0.6
        }

        Label {
          text: overlay.hint ? "→  " + overlay.hint.place : ""
          font.pixelSize: Style.font.subtitle
          font.bold: true
        }
      }
    }
  }

  component Label: Text {
    textFormat: Text.PlainText
    color: Commons.Color.popups.text
    font.family: Style.font.family
    font.pixelSize: Style.font.bodySmall
  }

  component Card: BorderSurface {
    id: card
    default property alias content: holder.data
    readonly property int inset: Style.space(12)
    implicitWidth: holder.childrenRect.width + 2 * inset
    implicitHeight: holder.childrenRect.height + 2 * inset
    color: Util.alpha(Commons.Color.background, 0.95)
    borderSpec: Border.surfaceSpec("popups", "border", Commons.Color.popups.border, Math.max(1, Style.space(2)))
    radius: Style.cornerRadius

    Item {
      id: holder
      x: card.inset
      y: card.inset
      width: childrenRect.width
      height: childrenRect.height
    }
  }

  component KeyCap: Rectangle {
    id: cap
    property string label: ""
    property string hint: ""
    property bool dimmed: false
    property bool highlighted: false
    width: overlay.keyWidth
    height: overlay.keyHeight
    radius: Math.min(Style.cornerRadius, Style.space(6))
    color: Util.alpha(highlighted ? Commons.Color.accent : Commons.Color.popups.text, highlighted ? 0.35 : 0.08)
    opacity: dimmed ? 0.3 : 1

    Label {
      anchors.horizontalCenter: parent.horizontalCenter
      anchors.top: parent.top
      anchors.topMargin: Style.space(2)
      width: parent.width - Style.space(4)
      height: Math.round(parent.height * (cap.hint === "" ? 0.9 : 0.6))
      horizontalAlignment: Text.AlignHCenter
      verticalAlignment: Text.AlignVCenter
      text: cap.label
      font.bold: true
      font.pixelSize: overlay.shortcutsShown || cap.label.length > 5 ? Style.font.caption : Style.font.subtitle
      fontSizeMode: Text.Fit
      minimumPixelSize: 7
      wrapMode: Text.WordWrap
    }

    Label {
      anchors.horizontalCenter: parent.horizontalCenter
      anchors.bottom: parent.bottom
      anchors.bottomMargin: Style.space(3)
      text: cap.hint
      opacity: 0.6
      font.pixelSize: Math.max(8, Style.font.caption - 2)
    }
  }
}
