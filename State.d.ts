export type Mode = "off" | "on" | "strict"

export interface Wanted {
  enabled: boolean
  strict: boolean
  pinned: boolean
}

export interface LayerEvent {
  time: number
  change: string
}

export interface View {
  lastTime: number
  layers: string[]
  helpSince: number
  helpUsed: boolean
  taps: number
  blocked: string
  blockedCount: number
}

export const UNITS: Record<"on" | "strict", string>
export function parseWanted(text: string): Wanted
export function serializeWanted(wanted: Wanted): string
export function statusCommand(): string[]
export function parseMode(output: string): Mode
export function modeOf(wanted: Wanted): Mode
export function switchCommand(mode: Mode, current: Mode): string[]
export function emptyView(): View
export function parseEvents(text: string): LayerEvent[]
export function applyEvents(view: View, events: LayerEvent[]): View
export function shownLayer(layers: string[]): string
export function overlayVisible(mode: Mode, pinned: boolean, layers: string[]): boolean
