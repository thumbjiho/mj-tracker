import { useEffect, useMemo, useState } from 'react'
import type { TileStr } from '../../domain/tiles'
import { tileName } from '../../domain/tiles'
import { TileImage } from '../../components/TileImage'
import type { Condition, Problem, ProblemsFile } from './types'

const WIND_KO: Record<string, string> = { east: '동', south: '남', west: '서', north: '북' }

function formatCondition(c: Condition): string {
  const parts: string[] = []
  if (c.round_wind && c.kyoku) parts.push(`${WIND_KO[c.round_wind]}${c.kyoku}국`)
  if (c.seat) parts.push(`${WIND_KO[c.seat]}가`)
  if (c.junme) parts.push(`${c.junme}순`)
  if (c.note) parts.push(c.note)
  return parts.length ? parts.join(' · ') : c.raw || ''
}

function chunkFuro(furo: TileStr[]): TileStr[][] {
  const sets: TileStr[][] = []
  let i = 0
  while (i < furo.length) {
    const remaining = furo.length - i
    const take =
      remaining >= 4 && furo[i] === furo[i + 1] && furo[i + 1] === furo[i + 2] && furo[i + 2] === furo[i + 3]
        ? 4
        : 3
    sets.push(furo.slice(i, i + take))
    i += take
  }
  return sets
}

type Selected = { key: string; tile: TileStr }

export function NanikiruPage() {
  const [problems, setProblems] = useState<Problem[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selected, setSelected] = useState<Selected | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [gotoValue, setGotoValue] = useState('')

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}nanikiru-problems.json`)
      .then((r) => r.json())
      .then((data: ProblemsFile) => setProblems(data.problems))
      .catch((err) => setLoadError(err instanceof Error ? err.message : String(err)))
  }, [])

  const problem = problems?.[currentIdx] ?? null

  useEffect(() => {
    if (problem) setGotoValue(String(problem.id))
  }, [problem])

  function resetProblemState() {
    setSelected(null)
    setRevealed(false)
  }

  function navigate(delta: number) {
    if (!problems) return
    setCurrentIdx((prev) => (prev + delta + problems.length) % problems.length)
    resetProblemState()
  }

  function randomProblem() {
    if (!problems || problems.length < 2) return
    let next = currentIdx
    while (next === currentIdx) next = Math.floor(Math.random() * problems.length)
    setCurrentIdx(next)
    resetProblemState()
  }

  function gotoProblem() {
    if (!problems) return
    const v = parseInt(gotoValue, 10)
    if (!v) return
    const idx = problems.findIndex((p) => p.id === v)
    if (idx >= 0) {
      setCurrentIdx(idx)
      resetProblemState()
    }
  }

  function onTileClick(key: string, tile: TileStr) {
    if (revealed) return
    setSelected((prev) => (prev && prev.key === key ? null : { key, tile }))
  }

  function submit() {
    if (!selected || revealed) return
    setRevealed(true)
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'ArrowLeft') navigate(-1)
      else if (e.key === 'ArrowRight') navigate(1)
      else if (e.key === 'r' || e.key === 'R') randomProblem()
      else if (e.key === 'Enter' && selected && !revealed) submit()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problems, currentIdx, selected, revealed])

  const answers = useMemo(() => new Set(problem?.answers ?? []), [problem])
  const isCorrect = selected ? answers.has(selected.tile) : false

  if (loadError) {
    return (
      <div className="h-full bg-stone-50 flex items-center justify-center p-4">
        <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 max-w-md">
          <p className="text-rose-700 font-semibold">문제 로드 실패</p>
          <p className="text-rose-600 text-sm mt-1">{loadError}</p>
        </div>
      </div>
    )
  }

  if (!problems || !problem) {
    return (
      <div className="h-full bg-stone-50 flex items-center justify-center">
        <p className="text-stone-500 text-sm">문제 불러오는 중...</p>
      </div>
    )
  }

  function tileStateClass(key: string, tile: TileStr): string {
    if (!revealed) {
      return selected?.key === key ? 'ring-2 ring-offset-1 ring-sky-400 rounded-md' : ''
    }
    const isSelected = selected?.key === key
    const tileIsAnswer = answers.has(tile)
    if (isSelected && tileIsAnswer) return 'ring-2 ring-offset-1 ring-emerald-500 rounded-md'
    if (isSelected && !tileIsAnswer) return 'ring-2 ring-offset-1 ring-rose-500 rounded-md'
    if (!isSelected && tileIsAnswer) return 'ring-2 ring-offset-1 ring-amber-400 rounded-md'
    return ''
  }

  return (
    <div className="h-full overflow-hidden bg-stone-50 text-stone-800 flex flex-col">
      <div className="shrink-0 px-3 pt-3 pb-2">
        <div className="max-w-lg mx-auto space-y-2.5">
          <header className="flex items-center justify-between">
            <h1 className="text-lg font-bold">🀄 나니키루</h1>
            <span className="text-xs text-stone-500">
              {currentIdx + 1} / {problems.length}
            </span>
          </header>

          <section className="bg-white rounded-lg border border-stone-200 p-2.5 flex items-center justify-between gap-3">
            <span className="text-xs text-stone-500">{formatCondition(problem.condition) || ' '}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs text-stone-400">도라표시</span>
              {problem.dora_indicator && <TileImage tile={problem.dora_indicator} size="sm" />}
            </div>
          </section>

          {problem.furo.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {chunkFuro(problem.furo).map((set, i) => (
                <div key={i} className="flex gap-0.5 bg-white rounded-md border border-stone-200 p-1">
                  {set.map((t, j) => (
                    <TileImage key={j} tile={t} size="sm" />
                  ))}
                </div>
              ))}
            </div>
          )}

          <section className="bg-white rounded-lg border border-stone-200 p-2 flex items-center gap-3">
            <div className="flex flex-wrap gap-1">
              {problem.hand.map((tile, i) => {
                const key = `hand-${i}`
                return (
                  <div key={i} className={tileStateClass(key, tile)}>
                    <TileImage tile={tile} size="md" onClick={() => onTileClick(key, tile)} />
                  </div>
                )
              })}
            </div>
            {problem.tsumo && (
              <>
                <div className="w-2 shrink-0" />
                <div className={tileStateClass('tsumo', problem.tsumo)}>
                  <TileImage
                    tile={problem.tsumo}
                    size="md"
                    onClick={() => onTileClick('tsumo', problem.tsumo as TileStr)}
                  />
                </div>
              </>
            )}
          </section>

          <div>
            {!revealed &&
              (selected ? (
                <button
                  type="button"
                  onClick={submit}
                  className="w-full bg-stone-800 text-white text-sm font-medium rounded-lg py-2.5 active:scale-[0.99]"
                >
                  제출 — {tileName(selected.tile)}
                </button>
              ) : (
                <p className="text-center text-xs text-stone-400 py-2">버릴 패를 선택하세요</p>
              ))}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide px-3">
        <div className="max-w-lg mx-auto pb-6 space-y-3">
          {revealed && selected && (
            <section
              className={`rounded-lg border p-3 space-y-2 ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={`font-bold px-2 py-0.5 rounded ${
                    isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                  }`}
                >
                  {isCorrect ? '정답' : '오답'}
                </span>
                <span className="text-stone-600">
                  정답: <strong>{problem.answers.map((a) => tileName(a)).join(' / ')}</strong> · 선택:{' '}
                  {tileName(selected.tile)}
                </span>
              </div>
              {problem.explanation.length > 0 && (
                <div className="text-sm text-stone-700 space-y-1">
                  {problem.explanation.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              )}
              {problem.useful_tiles?.groups?.length > 0 && (
                <div className="text-xs text-stone-500 space-y-0.5 pt-1 border-t border-stone-200/60">
                  {problem.useful_tiles.groups.map((g, i) => (
                    <div key={i}>
                      <strong>{g.shanten}샨텐</strong> [
                      {g.tiles.map((t) => `${t.name}: ${t.count}${t.kan ? ' (깡)' : ''}`).join(', ')}]
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 bg-white border border-stone-200 rounded-lg py-2 text-sm text-stone-600"
            >
              ← 이전
            </button>
            <button
              type="button"
              onClick={randomProblem}
              className="flex-1 bg-white border border-stone-200 rounded-lg py-2 text-sm text-stone-600"
            >
              랜덤
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              className="flex-1 bg-white border border-stone-200 rounded-lg py-2 text-sm text-stone-600"
            >
              다음 →
            </button>
          </div>
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <span>#</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={problems.length}
              value={gotoValue}
              onChange={(e) => setGotoValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') gotoProblem()
              }}
              className="w-20 bg-white border border-stone-200 rounded-md px-2 py-1"
            />
            <button
              type="button"
              onClick={gotoProblem}
              className="bg-white border border-stone-200 rounded-md px-3 py-1 text-stone-600"
            >
              이동
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
