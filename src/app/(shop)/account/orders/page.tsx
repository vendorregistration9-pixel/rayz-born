import type { Metadata } from "next";
import Link from "next/link";
import { Empty, StatusTag } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, inr } from "@/lib/format";

export const metadata: Metadata = { title: "My orders" };

export default async function Orders() {
  const user = await requireUser("/account/orders");
  const list = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { items: true } });
  if (!list.length) return <Empty title="No orders yet" text="Your orders and their delivery status will show here." href="/shop" action="Start shopping" />;
  return (
    <>
      <h1 className="h1 mb-7">Orders</h1>
      <ul className="space-y-4">
        {list.map((o) => (
          <li key={o.id}>
            <Link href={`/account/orders/${o.number}`} className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-md border border-line p-4 hover:border-ink">
              <span className="flex -space-x-3">{o.items.slice(0, 3).map((i) => <img key={i.id} src={i.image || "/images/placeholder.svg"} alt="" className="size-14 rounded-full border-2 border-white border border-line bg-white object-contain p-1" />)}</span>
              <span className="min-w-0 flex-1 basis-40"><span className="block font-bold">{o.number}</span><span className="text-sm text-soft">{date(o.createdAt)}, {o.items.reduce((t, i) => t + i.qty, 0)} items</span></span>
              <span className="font-bold">{inr(o.total)}</span>
              <StatusTag value={o.status} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
