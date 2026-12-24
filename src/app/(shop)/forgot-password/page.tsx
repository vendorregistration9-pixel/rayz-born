import type { Metadata } from "next";
import Link from "next/link";
import { AuthBox } from "@/components/shop/auth-box";
import { ForgotForm } from "@/components/shop/auth-forms";

export const metadata: Metadata = { title: "Forgot password" };

export default function Forgot() {
  return (
    <AuthBox title="Forgot your password?" text="Enter your email to get a reset link.">
      <ForgotForm />
      <p className="mt-5 text-center"><Link href="/login" className="link">Back to log in</Link></p>
    </AuthBox>
  );
}
