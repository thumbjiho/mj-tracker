import Link from "next/link";

// 계산기·나니키루 공통 틀: 맨 위 한 줄(← 마작 · 계산기/나니키루 전환)과 그 아래 도구.
// 모양은 점봉판의 세그먼트(고른 칸 = 미색 바탕, 나머지 = 흐린 글자)를 따른다.
const TABS = [
  { href: "/calc", key: "calc", label: "계산기" },
  { href: "/nanikiru", key: "nanikiru", label: "나니키루" },
] as const;

export function ToolShell({ tab, children }: { tab: (typeof TABS)[number]["key"]; children: React.ReactNode }) {
  return (
    <div className="h-dvh overflow-hidden bg-ground text-ink flex flex-col">
      <nav className="shrink-0 flex items-center gap-3 px-3 pt-[max(env(safe-area-inset-top),10px)] pb-2">
        <Link href="/" className="text-sm text-muted hover:text-ink transition-colors" aria-label="마작 첫 화면">
          ← 마작
        </Link>
        <div className="ml-auto flex rounded-full bg-panel border border-line p-0.5" role="tablist">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              role="tab"
              aria-selected={tab === t.key}
              className={`px-3.5 py-1 rounded-full text-sm font-medium transition-colors ${
                tab === t.key ? "bg-ink text-ground" : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
      <div className="flex-1 min-h-0">{children}</div>
    </div>
  );
}
