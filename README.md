# 마작 도구 (mj.umjo.me)

리치 마작 도구 세 가지를 한 곳에 모은 저장소입니다. 디자인은 아직 각자의 것 그대로입니다.

| 주소 | 도구 | 코드 |
| --- | --- | --- |
| https://mj.umjo.me/ | 첫 화면(세 도구로 가는 길) | `beta/app/page.tsx` |
| https://mj.umjo.me/play | 리치 점봉판: 4인 점수 기록, 리치봉·본장, 점수 그래프 | `beta/` (Next.js + React + Tailwind) |
| https://mj.umjo.me/calc/ | 대기패 계산기(WASM 엔진) | `calculator/` (Vite + React + TS) |
| https://mj.umjo.me/calc/#nanikiru | 나니키루(무엇을 버릴까 문제 601개) | `calculator/src/features/nanikiru/` |

## 합친 내력 (2026-12-01)

- `beta/` 는 원래 이 저장소(mj-tracker, play.machete.club)의 점봉판입니다. 주소만 `/` → `/play` 로 옮겼습니다.
- `calculator/` 는 [mahjong-app](https://github.com/thumbjiho/mahjong-app)(ma.machete.club)을 가져왔습니다. 2026-08 에 로컬에서 나니키루를 탭으로 합치던 커밋 안 된 작업까지 포함합니다. `base` 를 `/calc/` 로 바꾸고 패 그림·문제 데이터 경로를 `BASE_URL` 기준으로 고쳤습니다.
- 나니키루는 [mahjong-discard](https://github.com/thumbjiho/mahjong-discard)(mj.umjo.me)의 문제 데이터(`calculator/public/nanikiru-problems.json`, 원본과 같음)와 변환 스크립트(`calculator/tools/nanikiru/`)를 가져왔습니다.
- 옛 주소는 `beta/next.config.ts` 의 redirects 가 영구 이동시킵니다: play.machete.club, beta.play.machete.club → `/play`, ma.machete.club → `/calc/`.

## 실행·배포

```bash
cd beta && npm install && npm run dev          # 점봉판만 (계산기는 npm run build:calc 뒤 /calc/index.html)
cd beta && npm run preview                     # 계산기까지 빌드해 Cloudflare 런타임으로 미리 보기 (localhost:8787)
cd beta && npm run deploy                      # Cloudflare Workers(mj-tracker-beta) 배포
```

배포는 Cloudflare Workers + OpenNext 하나입니다. `beta/wrangler.jsonc` 의 routes 에 mj.umjo.me(대표), ma.machete.club, play.machete.club, beta.play.machete.club 이 붙습니다. 계산기는 `npm run build:calc` 가 `calculator/` 를 빌드해 `beta/public/calc` 로 복사합니다(git 에는 넣지 않음).

테스트: `cd beta && npm test`(Vitest) / `npm run test:scenarios`(통합 시나리오 114개).
