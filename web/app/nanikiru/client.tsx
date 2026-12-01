"use client";

import dynamic from "next/dynamic";

const NanikiruPage = dynamic(() => import("@/components/nanikiru/NanikiruPage").then((m) => m.NanikiruPage), { ssr: false });

export function NanikiruClient() {
  return <NanikiruPage />;
}
