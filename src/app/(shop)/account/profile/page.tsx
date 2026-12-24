import type { Metadata } from "next";
import { updateProfile } from "@/app/actions/account";
import { ActionForm, Field, Submit } from "@/components/form";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit profile" };

export default async function Profile() {
  const user = await requireUser("/account/profile");
  return (
    <>
      <h1 className="h1 mb-7">Edit profile</h1>
      <ActionForm action={updateProfile} className="max-w-md space-y-4">
        <Field name="name" label="Full name" autoComplete="name" defaultValue={user.name} />
        <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={user.email} />
        <Field name="phone" label="Mobile number (optional)" type="tel" autoComplete="tel" defaultValue={user.phone} />
        <Submit busy="Saving">Save profile</Submit>
      </ActionForm>
    </>
  );
}
