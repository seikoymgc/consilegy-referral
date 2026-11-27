import { VerifyView } from "@/components/AuthPages";

export const instant = false;

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <div lang="en"><VerifyView locale="en" token={token} /></div>;
}
