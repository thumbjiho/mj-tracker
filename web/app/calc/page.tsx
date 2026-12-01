import type { Metadata } from "next";
import { ToolShell } from "@/components/ToolShell";
import { CalcClient } from "./client";

export const metadata: Metadata = {
  title: "대기패 계산기",
  description: "손패를 넣으면 대기패와 역·점수를 계산",
};

export default function Page() {
  return (
    <ToolShell tab="calc">
      <CalcClient />
    </ToolShell>
  );
}
