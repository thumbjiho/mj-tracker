import type { TileStr } from '../domain/tiles'
import { PICKER_SUITS, tileToId } from '../domain/tiles'
import { TileImage } from './TileImage'

function countById(tiles: TileStr[], tile: TileStr): number {
  const id = tileToId(tile)
  return tiles.filter((t) => tileToId(t) === id).length
}

export function TilePicker({
  hand,
  reserved,
  onPick,
  disabled,
}: {
  hand: TileStr[]
  reserved?: TileStr[] // 도라 표시패 등 이미 물리적으로 차지된 타일
  onPick: (tile: TileStr) => void
  disabled?: boolean
}) {
  const extras = reserved ?? []

  function handlePick(tile: TileStr) {
    if (disabled) return
    const total = countById(hand, tile) + countById(extras, tile)
    if (total >= 4) return
    onPick(tile)
  }

  return (
    <div className="space-y-1.5">
      {PICKER_SUITS.map((s) => (
        <div key={s.label} className="flex justify-between">
          {s.tiles.map((tile) => {
            const handCount = countById(hand, tile)
            const totalCount = handCount + countById(extras, tile)
            const atMax = totalCount >= 4
            return (
              <div key={tile} className="relative w-[9%]">
                <TileImage
                  tile={tile}
                  size="fill"
                  disabled={disabled || atMax}
                  onClick={() => handlePick(tile)}
                />
                {handCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center pointer-events-none bg-emerald-500">
                    {handCount}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
