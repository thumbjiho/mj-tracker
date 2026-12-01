import type { Metadata } from "next";
import { ToolShell } from "@/components/ToolShell";
import { NanikiruClient } from "./client";

export const metadata: Metadata = {
  title: "나니키루",
  description: "무엇을 버릴까? 리치 마작 문제 풀이",
};

export default function Page() {
  return (
    <ToolShell tab="nanikiru">
      <NanikiruClient />
    </ToolShell>
  );
}
