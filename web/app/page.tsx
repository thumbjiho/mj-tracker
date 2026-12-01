import Link from "next/link";

// mj.umjo.me 첫 화면: 세 도구로 가는 길. 색·글꼴은 점봉판(globals.css 의 :root)을 따른다.
// 전역 스타일이 body 를 화면 높이에 고정하므로 이 화면도 한 화면 안에 들어가게 둔다.
const TOOLS = [
  { href: "/play", title: "리치 점봉판", desc: "4인 점수 기록 · 리치봉 · 본장 · 점수 그래프", tile: "7z" },
  { href: "/calc", title: "대기패 계산기", desc: "손패를 넣으면 대기패와 역·점수를 계산", tile: "5p" },
  { href: "/nanikiru", title: "나니키루", desc: "무엇을 버릴까? 문제 601개", tile: "6z" },
];

export default function Home() {
  return (
    <main className="h-dvh overflow-y-auto bg-ground text-ink flex flex-col items-center justify-center gap-7 p-6">
      <h1 className="m-0 font-cjk text-3xl tracking-wide">麻雀</h1>
      <nav className="flex flex-col gap-2.5 w-full max-w-[360px]">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="flex items-center gap-4 rounded-2xl border border-line bg-panel px-4 py-3.5 no-underline transition-colors hover:border-amber"
          >
            <img src={`/tiles/${t.tile}.svg`} alt="" className="h-11 w-auto rounded-md bg-white shadow-sm" />
            <span className="flex flex-col gap-0.5">
              <strong className="font-semibold">{t.title}</strong>
              <small className="text-muted text-[13px]">{t.desc}</small>
            </span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
