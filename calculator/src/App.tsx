import { useEffect, useState } from 'react'
import { CalculatorPage } from './features/calculator/CalculatorPage'
import { NanikiruPage } from './features/nanikiru/NanikiruPage'

type Tab = 'calculator' | 'nanikiru'

const TABS: { key: Tab; label: string }[] = [
  { key: 'calculator', label: '계산기' },
  { key: 'nanikiru', label: '나니키루' },
]

function App() {
  // 주소 끝 #nanikiru 로 나니키루 탭을 바로 연다(mj.umjo.me 첫 화면의 링크)
  const [tab, setTabState] = useState<Tab>(() => (location.hash === '#nanikiru' ? 'nanikiru' : 'calculator'))
  const setTab = (next: Tab) => {
    setTabState(next)
    history.replaceState(null, '', next === 'nanikiru' ? '#nanikiru' : location.pathname)
  }
  useEffect(() => {
    const onHash = () => setTabState(location.hash === '#nanikiru' ? 'nanikiru' : 'calculator')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <div className="h-dvh overflow-hidden bg-stone-50 flex flex-col">
      <nav className="shrink-0 flex border-b border-stone-200 bg-white">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-stone-800 text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="flex-1 min-h-0">
        {tab === 'calculator' ? <CalculatorPage /> : <NanikiruPage />}
      </div>
    </div>
  )
}

export default App
