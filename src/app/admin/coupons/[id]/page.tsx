import { notFound } from "next/navigation";
import { saveCoupon } from "@/app/actions/admin";
import { Title } from "@/components/admin/parts";
import { ActionForm, Check, Field, Select, Submit } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { toLocalInput } from "@/lib/form";

export default async function EditCoupon({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const c = id === "new" ? null : await db.coupon.findUnique({ where: { id: Number(id) || 0 } });
  if (id !== "new" && !c) notFound();
  return (
    <>
      <Title back="/admin/coupons">{c ? `Coupon ${c.code}` : "Add coupon"}</Title>
      <ActionForm action={saveCoupon.bind(null, c?.id ?? null)} className="panel max-w-2xl">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="code" label="Code" defaultValue={c?.code} maxLength={20} autoComplete="off" />
          <Select name="type" label="Type" defaultValue={c?.type ?? "PERCENT"}><option value="PERCENT">Percent off</option><option value="FLAT">Fixed amount off ₹</option></Select>
          <Field name="value" label="Discount (% or ₹)" inputMode="numeric" defaultValue={c?.value} />
          <Field name="minOrder" label="Minimum order ₹ (optional)" inputMode="numeric" defaultValue={c?.minOrder || ""} />
          <Field name="maxDiscount" label="Maximum discount ₹ (optional)" inputMode="numeric" defaultValue={c?.maxDiscount ?? ""} />
          <Field name="usageLimit" label="Total uses allowed (optional)" inputMode="numeric" defaultValue={c?.usageLimit ?? ""} />
          <Field name="expiresAt" label="Last day (optional)" type="date" defaultValue={toLocalInput(c?.expiresAt ?? null).slice(0, 10)} />
        </div>
        <div className="my-3"><Check name="active" label="Coupon is on" defaultChecked={c?.active ?? true} /></div>
        <Submit busy="Saving">Save coupon</Submit>
      </ActionForm>
    </>
  );
}
