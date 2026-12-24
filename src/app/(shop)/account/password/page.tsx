import type { Metadata } from "next";
import { ChangePassword } from "@/components/shop/change-password";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Change password" };

export default async function Password() {
  await requireUser("/account/password");
  return (<><h1 className="h1 mb-7">Change password</h1><ChangePassword /></>);
}
