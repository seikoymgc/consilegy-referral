import type { Metadata } from "next";
import { Landing } from "@/components/Landing";
import { landingCopy } from "@/components/landing-copy";

export const instant = false;

const c = landingCopy("en");
export const metadata: Metadata = {
  title: c.metaTitle,
  description: c.metaDescription,
  alternates: { canonical: "/en/", languages: { ja: "/", en: "/en/" } },
};

export default function HomeEn({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; withdrawn?: string }>;
}) {
  return (
    <div lang="en">
      <Landing locale="en" searchParams={searchParams} />
    </div>
  );
}
