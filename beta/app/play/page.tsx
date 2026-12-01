import type { Metadata } from "next";
import { ClientOnlyGame } from "../client-only-game";

export const metadata: Metadata = {
  title: "리치 점봉판",
  description: "리치 마작 점수 계산기",
};

export default function Home() {
  return <ClientOnlyGame />;
}
