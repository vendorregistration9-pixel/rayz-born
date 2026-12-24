import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthBox } from "@/components/shop/auth-box";
import { RegisterForm } from "@/components/shop/auth-forms";
import { getUser } from "@/lib/auth";
import { safePath } from "@/lib/format";

export const metadata: Metadata = { title: "Create an account" };

export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getUser()) redirect(safePath(next));
  return (
    <AuthBox title="Create an account" text="Track orders, save addresses and keep a wishlist.">
      <RegisterForm next={next ? safePath(next) : ""} />
      <p className="mt-5 text-center">Already have an account? <Link href={`/login${next ? `?next=${encodeURIComponent(safePath(next))}` : ""}`} className="link">Log in</Link></p>
    </AuthBox>
  );
}
