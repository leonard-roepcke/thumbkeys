import type { Blocked, Cap } from "./Layout.js"

export type Binds = Record<string, string>

export function parseBinds(text: string): Binds
export function active(layers: string[]): boolean
export function title(layers: string[]): string
export function gridRows(
  rows: [string, string][][],
  outputs: Record<string, [string, string]> | undefined,
  homeMods: Record<string, [string, string]>,
  binds: Binds,
  layers: string[]
): Cap[][]
export function extraCaps(blocked: Record<string, Blocked>, binds: Binds, layers: string[]): Cap[]
