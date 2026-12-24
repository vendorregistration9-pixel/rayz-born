import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { saveAddress } from "@/app/actions/shop";
import { ActionForm, Check, Submit } from "@/components/form";
import { AddressFields } from "@/components/shop/address-fields";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Address" };

export default async function EditAddress({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/account/addresses/${encodeURIComponent(id)}`);
  const a = id === "new" ? null : await db.address.findFirst({ where: { id: Number(id) || 0, userId: user.id } });
  if (id !== "new" && !a) notFound();
  return (
    <>
      <h1 className="h1 mb-7">{a ? "Edit address" : "Add address"}</h1>
      <ActionForm action={saveAddress.bind(null, a?.id ?? null)} className="max-w-2xl space-y-4">
        <AddressFields a={a ?? { name: user.name, phone: user.phone }} />
        {!a?.isDefault && <Check name="isDefault" label="Use as my default address" />}
        <Submit busy="Saving">Save address</Submit>
      </ActionForm>
    </>
  );
}
