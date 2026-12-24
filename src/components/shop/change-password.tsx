"use client";

import { changePassword } from "@/app/actions/account";
import { ActionForm, Field, Submit } from "@/components/form";

export function ChangePassword() {
  return (
    <ActionForm action={changePassword} resetOnDone className="max-w-md space-y-4">
      <Field name="current" label="Current password" type="password" autoComplete="current-password" />
      <Field name="password" label="New password" type="password" autoComplete="new-password" hint="At least 8 characters with a letter and a number." />
      <Field name="confirm" label="Type the new password again" type="password" autoComplete="new-password" />
      <Submit busy="Saving">Change password</Submit>
    </ActionForm>
  );
}
