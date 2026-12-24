import { notFound } from "next/navigation";
import { advanceOrder, markRefunded } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { Title } from "@/components/admin/parts";
import { OrderItems, Timeline } from "@/components/order-parts";
import { Totals } from "@/components/shop/totals";
import { StatusTag } from "@/components/ui";
import { ORDER_STEPS } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";

export default async function Order({ params }: { params: Promise<{ number: string }> }) {
  await requireAdmin();
  const o = await db.order.findUnique({ where: { number: (await params).number }, include: { items: true, user: true, events: { orderBy: { id: "asc" } } } });
  if (!o) notFound();
  const next = o.status === "Cancelled" ? undefined : ORDER_STEPS[ORDER_STEPS.indexOf(o.status as (typeof ORDER_STEPS)[number]) + 1];
  const unpaid = o.paymentMethod === "ONLINE" && o.paymentStatus === "Pending";
  return (
    <>
      <Title back="/admin/orders" action={<StatusTag value={o.status} />}>Order {o.number}</Title>
      {(next || o.paymentStatus === "Refund due") && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-md bg-mist p-4">
          {unpaid && next && <p className="basis-full font-semibold">Waiting for the online payment. You can pack this order once it is paid.</p>}
          {next && !unpaid && <ActionButton action={advanceOrder.bind(null, o.id, next)} className="btn btn-main">Mark as {next.toLowerCase()}</ActionButton>}
          {next && <ActionButton action={advanceOrder.bind(null, o.id, "Cancelled")} confirm={`Cancel order ${o.number}? The stock goes back on sale.`} confirmLabel="Cancel order" className="btn btn-bad">Cancel order</ActionButton>}
          {o.paymentStatus === "Refund due" && <><p className="font-semibold">The customer paid online, so a refund is due.</p><ActionButton action={markRefunded.bind(null, o.id)} className="btn btn-main">Mark as refunded</ActionButton></>}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="panel"><h2 className="h3 mb-4">Items</h2><OrderItems items={o.items} /><div className="mt-4 border-t border-line pt-4"><Totals {...o} /></div></section>
          {o.note && <section className="panel"><h2 className="h3 mb-2">Order note</h2><p className="break-words whitespace-pre-line">{o.note}</p></section>}
        </div>
        <div className="space-y-6">
          <section className="panel"><h2 className="h3 mb-4">Tracking</h2><Timeline status={o.status} events={o.events} /></section>
          <section className="panel space-y-3">
            <div><h2 className="font-bold">Customer</h2><p className="break-words">{o.user.name}<br />{o.user.email}</p></div>
            <div><h2 className="font-bold">Deliver to</h2><p>{o.shipName}, {o.shipPhone}<br />{o.shipLine1}{o.shipLine2 && `, ${o.shipLine2}`}<br />{o.shipCity}, {o.shipState} {o.shipPincode}</p></div>
            <div><h2 className="font-bold">Payment</h2><p>{o.paymentMethod === "COD" ? "Cash on Delivery" : "Online (demo)"} <StatusTag value={o.paymentStatus} /></p></div>
            <p className="text-sm text-soft">Placed on {dateTime(o.createdAt)}</p>
          </section>
        </div>
      </div>
    </>
  );
}
