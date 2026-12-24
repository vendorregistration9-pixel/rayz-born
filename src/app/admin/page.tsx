import Link from "next/link";
import { SalesChart } from "@/components/admin/sales-chart";
import { Title } from "@/components/admin/parts";
import { StatusTag } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, inr } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const DAY = 864e5, IST = 5.5 * 36e5;

export default async function Dashboard() {
  await requireAdmin();
  const s = await getSettings();
  const today = Math.floor((Date.now() + IST) / DAY); // day number in Indian time
  // A sale counts when the order is not cancelled, and online orders are paid
  const sale = { status: { not: "Cancelled" }, OR: [{ paymentMethod: "COD" }, { paymentStatus: "Paid" }] };
  const [sum, orders, open, users, low, recent, latest] = await Promise.all([
    db.order.aggregate({ where: sale, _sum: { total: true } }), db.order.count(), db.order.count({ where: { status: { in: ["Placed", "Packed", "Shipped"] } } }), db.user.count({ where: { role: "USER" } }),
    db.variant.findMany({ where: { stock: { lte: Number(s.lowStockAt) }, product: { active: true } }, orderBy: { stock: "asc" }, include: { product: { select: { id: true, name: true, _count: { select: { variants: true } } } } } }),
    db.order.findMany({ where: { ...sale, createdAt: { gte: new Date((today - 13) * DAY - IST) } }, select: { total: true, createdAt: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: { select: { name: true } } } }),
  ]);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = today - 13 + i;
    return { label: new Date(d * DAY).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }), total: recent.filter((o) => Math.floor((+o.createdAt + IST) / DAY) === d).reduce((t, o) => t + o.total, 0) };
  });
  const stats = [["Total sales", inr(sum._sum.total ?? 0), "/admin/orders"], ["Orders", `${orders}`, "/admin/orders", `${open} to complete`], ["Customers", `${users}`, "/admin/users"], ["Low stock", `${low.length}`, "/admin/products?low=1", `${s.lowStockAt} or fewer left`]];
  return (
    <>
      <Title>Dashboard</Title>
      <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map(([l, v, h, n]) => <li key={l}><Link href={h} className="block h-full rounded-md bg-mist p-4 hover:bg-aqua md:p-5"><span className="text-soft">{l}</span><span className="display mt-1 block text-3xl md:text-4xl">{v}</span>{n && <span className="mt-1 block text-sm text-soft">{n}</span>}</Link></li>)}
      </ul>
      <section className="panel mt-6"><h2 className="h3 mb-1">Sales in the last 14 days</h2><p className="mb-5 text-sm text-soft">{inr(days.reduce((t, d) => t + d.total, 0))} in total. Cancelled and unpaid online orders are not counted.</p><SalesChart days={days} /></section>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="panel min-w-0">
          <div className="mb-3 flex items-center justify-between"><h2 className="h3">Latest orders</h2><Link href="/admin/orders" className="link">See all</Link></div>
          <ul className="divide-y divide-line">{latest.map((o) => <li key={o.id}><Link href={`/admin/orders/${o.number}`} className="flex items-center justify-between gap-3 py-3 hover:bg-mist"><span className="min-w-0"><span className="block font-semibold">{o.number}</span><span className="block truncate text-sm text-soft">{o.user.name}, {date(o.createdAt)}</span></span><span className="flex shrink-0 items-center gap-3"><span className="font-semibold">{inr(o.total)}</span><StatusTag value={o.status} /></span></Link></li>)}</ul>
          {!latest.length && <p className="text-soft">No orders yet.</p>}
        </section>
        <section className="panel min-w-0">
          <h2 className="h3 mb-3">Low stock</h2>
          {low.length ? <ul className="divide-y divide-line">{low.slice(0, 8).map((v) => <li key={v.id}><Link href={`/admin/products/${v.product.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-mist"><span className="min-w-0">{v.product.name}{v.product._count.variants > 1 && <span className="text-soft">, {v.name}</span>}</span><span className={`tag ${v.stock ? "bg-mist" : "border border-bad text-bad"}`}>{v.stock ? `${v.stock} left` : "Out of stock"}</span></Link></li>)}</ul> : <p className="text-soft">Everything is well stocked.</p>}
        </section>
      </div>
    </>
  );
}
