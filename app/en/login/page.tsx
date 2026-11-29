import type { Metadata } from "next";
import { LoginView } from "@/components/AuthPages";

export const instant = false;

export const metadata: Metadata = {
  title: "Log in | Consilegy Referral Partners",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; expired?: string }>;
}) {
  const { sent, expired } = await searchParams;
  return <div lang="en"><LoginView locale="en" sent={sent} expired={expired} /></div>;
}
