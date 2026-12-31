export interface Cap {
  key: string
  label: string
  hint: string
  active: boolean
}

export interface Thumb {
  key: string
  binding: string
  layer: string
  label: string
  role: string
}

export interface Blocked {
  keys: string[]
  name: string
  place: string
}

export const ROWS: [string, string][][]
export const HOME_MODS: Record<string, [string, string]>
export const THUMBS: Thumb[]
export const LAYERS: Record<"editing" | "numbers" | "symbols", Record<string, [string, string]>>
export const BLOCKED: Record<string, Blocked>
export function rowsFor(layer: string): Cap[][]
