// mj.umjo.me 첫 화면: 세 도구로 가는 길. 점봉판(/play)은 이 Next 앱, 계산기와 나니키루(/calc/)는 ../calculator 의 Vite 앱을 빌드해 public/calc 에 둔 것.
// 전역 스타일(globals.css)이 body 를 화면 높이에 고정하므로 이 화면도 한 화면 안에 들어가게 둔다.
const TOOLS = [
  { href: "/play", title: "리치 점봉판", desc: "4인 점수 기록 · 리치봉 · 본장 · 점수 그래프", emoji: "🀄" },
  { href: "/calc/", title: "대기패 계산기", desc: "손패를 넣으면 대기패와 역·점수를 계산", emoji: "🀙" },
  { href: "/calc/#nanikiru", title: "나니키루", desc: "무엇을 버릴까? 문제 풀이", emoji: "🀐" },
];

export default function Home() {
  return (
    <main style={{ height: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, padding: 24, overflowY: "auto" }}>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: "-0.01em" }}>마작</h1>
      <nav style={{ display: "flex", flexDirection: "column", gap: 10, width: "min(100%, 360px)" }}>
        {TOOLS.map((t) => (
          <a
            key={t.href}
            href={t.href}
            style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, background: "rgba(255,255,255,0.06)", color: "inherit", textDecoration: "none" }}
          >
            <span style={{ fontSize: 28, lineHeight: 1 }} aria-hidden="true">{t.emoji}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <strong style={{ fontWeight: 600 }}>{t.title}</strong>
              <small style={{ opacity: 0.65 }}>{t.desc}</small>
            </span>
          </a>
        ))}
      </nav>
    </main>
  );
}
