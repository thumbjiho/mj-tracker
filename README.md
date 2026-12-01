# 마작 도구 (mj.umjo.me)

리치 마작 도구 세 가지를 하나의 Next.js 앱으로 모은 저장소입니다. 디자인은 점봉판을 기준으로 맞췄습니다.

| 주소 | 도구 | 코드 |
| --- | --- | --- |
| https://mj.umjo.me/ | 첫 화면(세 도구로 가는 길) | `web/app/page.tsx` |
| https://mj.umjo.me/play | 리치 점봉판: 4인 점수 기록, 리치봉·본장, 점수 그래프 | `web/components/`(board, setup, win-wizard …), `web/lib/mahjong/`, `web/state/` |
| https://mj.umjo.me/calc | 대기패 계산기(riichi-rs WASM 엔진) | `web/components/calc/`, `web/lib/calc/` |
| https://mj.umjo.me/nanikiru | 나니키루(무엇을 버릴까 문제 601개) | `web/components/nanikiru/`, `web/public/nanikiru-problems.json` |

## 구조

- `web/` 하나의 Next.js 16 앱(React 19, Tailwind 4). Cloudflare Workers(OpenNext)로 배포합니다.
- 색·글꼴은 점봉판의 `web/app/globals.css` `:root`(`--ground`, `--panel`, `--ink`, `--amber` …)가 원본입니다. 같은 파일의 `@theme` 이 이것을 Tailwind 이름(`bg-panel`, `text-ink`, `bg-amber`, `font-num`, `font-cjk` …)으로 열어 두고, 계산기·나니키루는 이 이름만 씁니다. 패 그림(`web/public/tiles/`)의 앞면은 실제 패처럼 흰색입니다.
- 점봉판의 옛 CSS 는 클래스 이름을 문자열로 그대로 쓰는 이식판이라(`components/legacy-classes.ts`) 레이어 밖에 있습니다. 버튼 초기화만 `@layer base` 로 옮겨 Tailwind 클래스가 이길 수 있게 했습니다.
- 계산기 엔진: `riichi-rs-bundlers` 의 접착 코드만 import 하고, `.wasm` 은 `npm install` 때(postinstall) `web/public/riichi_rs_bg.wasm` 로 복사해 브라우저에서 직접 불러옵니다(`web/lib/calc/riichi.ts`).
- 옛 주소는 `web/next.config.ts` 의 redirects 가 영구 이동시킵니다: play.machete.club, beta.play.machete.club → `/play`, ma.machete.club → `/calc`.

## 실행·배포

```bash
cd web && npm install && npm run dev     # localhost:3000
cd web && npm run preview                # Cloudflare 런타임으로 미리 보기 (localhost:8787)
cd web && npm run deploy                 # Cloudflare Workers(mj-tracker-beta) 배포
```

테스트: `cd web && npm test`(Vitest) / `npm run test:scenarios`(통합 시나리오 114개). 나니키루 문제 데이터를 다시 만드는 스크립트는 `web/tools/nanikiru/`.

## 내력

- 2026-12-01: 점봉판(mj-tracker, play.machete.club), 대기패 계산기([mahjong-app](https://github.com/thumbjiho/mahjong-app), ma.machete.club), 나니키루([mahjong-discard](https://github.com/thumbjiho/mahjong-discard), mj.umjo.me)를 mj.umjo.me 로 모았다. 계산기는 2026-08 로컬에서 나니키루를 탭으로 합치던 작업을 기준으로 했다. 같은 날 Vite 앱이던 계산기·나니키루를 Next 앱의 페이지로 옮기고 점봉판 디자인에 맞췄다.
- 점봉판의 순수 HTML 알파 버전은 `44cc819` 이전 커밋에 있다.
