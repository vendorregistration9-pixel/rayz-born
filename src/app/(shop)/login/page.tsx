import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthBox } from "@/components/shop/auth-box";
import { LoginForm } from "@/components/shop/auth-forms";
import { getUser } from "@/lib/auth";
import { safePath } from "@/lib/format";

export const metadata: Metadata = { title: "Log in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; denied?: string }> }) {
  const { next, denied } = await searchParams;
  const user = await getUser();
  if (user && !denied) redirect(user.role === "ADMIN" && !next ? "/admin" : safePath(next));
  const to = next ? safePath(next) : "";
  return (
    <AuthBox title="Log in">
      {denied && <p role="alert" className="mb-5 rounded-md bg-mist p-4">The admin panel is only for admin accounts. Log in with an admin account to open it.</p>}
      <LoginForm next={to} />
      <p className="mt-4 text-center"><Link href="/forgot-password" className="link inline-block py-2">Forgot your password?</Link></p>
      <p className="mt-2 text-center">New here? <Link href={`/register${to ? `?next=${encodeURIComponent(to)}` : ""}`} className="link">Create an account</Link></p>
    </AuthBox>
  );
}
