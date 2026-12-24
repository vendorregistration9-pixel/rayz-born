import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelMyOrder } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { OrderItems, Timeline } from "@/components/order-parts";
import { Totals } from "@/components/shop/totals";
import { StatusTag } from "@/components/ui";
import { DELIVERY_DAYS } from "@/config/site";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, dateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ new?: string }> }) {
  const { number } = await params;
  const user = await requireUser(`/account/orders/${encodeURIComponent(number)}`);
  const o = await db.order.findFirst({ where: { number, userId: user.id }, include: { items: { include: { product: { select: { slug: true, active: true } } } }, events: { orderBy: { id: "asc" } } } });
  if (!o) notFound();
  const unpaid = o.paymentMethod === "ONLINE" && o.paymentStatus === "Pending" && o.status === "Placed";
  const open = o.status !== "Delivered" && o.status !== "Cancelled";
  const reviewable = o.status === "Delivered" ? o.items.filter((i) => i.product?.active) : [];
  return (
    <>
      {(await searchParams).new && open && !unpaid && <div role="status" className="mb-8 rounded-md bg-aqua p-5"><p className="display text-3xl">Thank you, your order is placed</p><p className="mt-1">You can follow it on this page.</p></div>}
      <div className="mb-7 flex flex-wrap items-center gap-4"><h1 className="h1">Order {o.number}</h1><StatusTag value={o.status} /></div>
      {unpaid && <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-md border border-ink p-5"><p className="font-semibold">Payment is still pending. We will pack your order once it is paid.</p><Link href={`/checkout/pay/${o.number}`} className="btn btn-main">Pay now</Link></div>}
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <section className="panel"><h2 className="h3 mb-5">Tracking</h2><Timeline status={o.status} events={o.events} />{open && <p className="mt-5 text-soft">Estimated delivery by {date(new Date(+o.createdAt + DELIVERY_DAYS * 864e5))}.</p>}</section>
          <section className="panel"><h2 className="h3 mb-4">Items</h2><OrderItems items={o.items} />
            {reviewable.length > 0 && <div className="mt-4 border-t border-line pt-4"><p className="mb-2 font-semibold">How was it? Leave a review:</p><ul className="flex flex-wrap gap-2">{reviewable.map((i) => <li key={i.id}><Link href={`/product/${i.product!.slug}#reviews`} className="btn btn-sm bg-mist hover:bg-aqua">{i.name}</Link></li>)}</ul></div>}
          </section>
        </div>
        <div className="space-y-6">
          <section className="rounded-md bg-mist p-5"><Totals {...o} /></section>
          <section><h2 className="mb-1 font-bold">Payment</h2><p>{o.paymentMethod === "COD" ? "Cash on Delivery" : "Online (demo)"} <StatusTag value={o.paymentStatus} /></p></section>
          <section><h2 className="mb-1 font-bold">Delivering to</h2><p>{o.shipName}<br />{o.shipLine1}{o.shipLine2 && `, ${o.shipLine2}`}<br />{o.shipCity}, {o.shipState} {o.shipPincode}<br />{o.shipPhone}</p></section>
          {o.note && <section><h2 className="mb-1 font-bold">Order note</h2><p className="break-words whitespace-pre-line">{o.note}</p></section>}
          <p className="text-sm text-soft">Placed on {dateTime(o.createdAt)}</p>
          {o.status === "Placed" && <ActionButton action={cancelMyOrder.bind(null, o.number)} confirm={`Cancel order ${o.number}? This cannot be undone.`} confirmLabel="Cancel order" className="btn btn-bad">Cancel order</ActionButton>}
          <p><Link href="/contact" className="link">Need help with this order?</Link></p>
        </div>
      </div>
    </>
  );
}
