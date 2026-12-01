import type { NextConfig } from "next";

// 마작 도구를 mj.umjo.me 한 곳에 모은다.
//   /       첫 화면(세 도구로 가는 길)
//   /play   리치 점봉판(이 앱)
//   /calc/  대기패 계산기 + 나니키루(../calculator 를 빌드해 public/calc 에 넣는다: npm run build:calc)
// 옛 주소는 새 주소로 영구 이동: play.machete.club → /play, ma.machete.club → /calc/
const OLD_HOSTS: [string, string][] = [
  ["play.machete.club", "/play"],
  ["beta.play.machete.club", "/play"],
  ["ma.machete.club", "/calc/"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return OLD_HOSTS.map(([host, to]) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: `https://mj.umjo.me${to}`,
      permanent: true,
    }));
  },
  async rewrites() {
    return [
      { source: "/calc", destination: "/calc/index.html" },
      { source: "/calc/", destination: "/calc/index.html" },
    ];
  },
};

export default nextConfig;
