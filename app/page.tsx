import type { Metadata } from "next";
import { Landing } from "@/components/Landing";

export const instant = false;

export const metadata: Metadata = {
  alternates: { canonical: "/", languages: { ja: "/", en: "/en/" } },
};

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; withdrawn?: string }>;
}) {
  return <Landing locale="ja" searchParams={searchParams} />;
}
