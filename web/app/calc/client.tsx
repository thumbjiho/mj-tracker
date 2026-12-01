"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// 엔진(WASM)과 화면이 브라우저에서만 돌므로 서버 렌더링 없이 불러온다
const CalculatorPage = dynamic(() => import("@/components/calc/CalculatorPage").then((m) => m.CalculatorPage), { ssr: false });

export function CalcClient() {
  const router = useRouter();
  // 예전 주소 /calc/#nanikiru 로 들어오면 나니키루로
  useEffect(() => {
    if (location.hash === "#nanikiru") router.replace("/nanikiru");
  }, [router]);
  return <CalculatorPage />;
}
