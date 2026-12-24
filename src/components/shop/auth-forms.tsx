"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPassword, login, register, resetPassword } from "@/app/actions/account";
import { ActionForm, Field, Submit } from "@/components/form";

const full = "btn btn-main w-full";
const rule = "At least 8 characters with a letter and a number.";

export function LoginForm({ next }: { next: string }) {
  return (
    <ActionForm action={login} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field name="email" label="Email" type="email" autoComplete="email" />
      <Field name="password" label="Password" type="password" autoComplete="current-password" />
      <Submit busy="Logging in" className={full}>Log in</Submit>
    </ActionForm>
  );
}

export function RegisterForm({ next }: { next: string }) {
  return (
    <ActionForm action={register} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field name="name" label="Full name" autoComplete="name" />
      <Field name="email" label="Email" type="email" autoComplete="email" />
      <Field name="phone" label="Mobile number (optional)" type="tel" autoComplete="tel" />
      <Field name="password" label="Password" type="password" autoComplete="new-password" hint={rule} />
      <Field name="confirm" label="Type the password again" type="password" autoComplete="new-password" />
      <Submit busy="Creating account" className={full}>Create account</Submit>
    </ActionForm>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState<{ message?: string; link?: string } | null>(null);
  return (
    <>
      <ActionForm action={forgotPassword} onDone={(r) => setSent(r.ok ? { message: r.message, link: r.demoLink } : null)} className="space-y-4">
        <Field name="email" label="Email" type="email" autoComplete="email" />
        <Submit busy="Checking" className={full}>Get reset link</Submit>
      </ActionForm>
      {sent && (
        <div role="status" className="mt-6 rounded-md bg-mist p-4">
          <p>{sent.message}</p>
          {sent.link && <p className="mt-3">Demo only: this link would normally arrive by email. <Link href={sent.link} className="link">Reset my password</Link></p>}
        </div>
      )}
    </>
  );
}

export function ResetForm({ token }: { token: string }) {
  return (
    <ActionForm action={resetPassword.bind(null, token)} className="space-y-4">
      <Field name="password" label="New password" type="password" autoComplete="new-password" hint={rule} />
      <Field name="confirm" label="Type the new password again" type="password" autoComplete="new-password" />
      <Submit busy="Saving" className={full}>Change password</Submit>
    </ActionForm>
  );
}
