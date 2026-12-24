import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DemoPay } from "@/components/shop/demo-pay";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";

export const metadata: Metadata = { title: "Demo payment" };

export default async function Pay({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const user = await requireUser(`/checkout/pay/${number}`);
  const o = await db.order.findFirst({ where: { number, userId: user.id, paymentMethod: "ONLINE" } });
  if (!o) notFound();
  if (o.paymentStatus !== "Pending" || o.status !== "Placed") redirect(`/account/orders/${number}`);
  return (
    <div className="wrap max-w-xl pt-10 md:pt-16">
      <h1 className="h1 mb-3">Pay {inr(o.total)}</h1>
      <p className="mb-6 text-lg">Order {o.number}. This is a demo payment page. Do not enter real card or UPI details. No money will be taken.</p>
      <DemoPay number={number} />
      <p className="mt-6 text-soft">Your items are held for you. You can also <Link href={`/account/orders/${number}`} className="link text-ink">pay later from your order page</Link>.</p>
    </div>
  );
}
