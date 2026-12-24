import type { Metadata } from "next";
import { AuthBox } from "@/components/shop/auth-box";
import { ResetForm } from "@/components/shop/auth-forms";
import { Empty } from "@/components/ui";

export const metadata: Metadata = { title: "Reset password", referrer: "no-referrer" };

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return <Empty title="This link is not complete" text="Ask for a new reset link and open it again." href="/forgot-password" action="Get a new link" />;
  return <AuthBox title="Choose a new password"><ResetForm token={token} /></AuthBox>;
}
