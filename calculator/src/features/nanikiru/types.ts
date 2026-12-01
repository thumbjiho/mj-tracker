import type { TileStr } from '../../domain/tiles'

export type RoundWind = 'east' | 'south' | 'west' | 'north'

export interface Condition {
  round_wind: RoundWind | null
  kyoku: number | null
  seat: RoundWind | null
  junme: number | null
  note: string | null
  raw: string
}

export interface UsefulTile {
  tile: TileStr
  name: string
  count: number
  kan: boolean
}

export interface UsefulTileGroup {
  shanten: number
  tiles: UsefulTile[]
}

export interface UsefulTiles {
  min_shanten: number
  groups: UsefulTileGroup[]
  raw: string
}

export interface Problem {
  id: number
  condition: Condition
  dora_indicator: TileStr | null
  hand: TileStr[]
  tsumo: TileStr | null
  furo: TileStr[]
  answers: TileStr[]
  explanation: string[]
  useful_tiles: UsefulTiles
}

export interface ProblemsFile {
  meta: {
    source: string
    total: number
  }
  problems: Problem[]
}
