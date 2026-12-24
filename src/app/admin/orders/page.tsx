import Link from "next/link";
import { None, pageOf, pick, SearchBox, Tabs, Title, url, type Search } from "@/components/admin/parts";
import { Pager, StatusTag } from "@/components/ui";
import { ADMIN_ROWS_PER_PAGE, ORDER_STEPS } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, inr } from "@/lib/format";

export default async function Orders({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const all = [...ORDER_STEPS, "Cancelled"] as string[];
  const q = pick(sp.q), status = all.includes(pick(sp.status)) ? pick(sp.status) : "";
  const where = { ...(status ? { status } : {}), ...(q ? { OR: [{ number: { contains: q } }, { shipName: { contains: q } }, { shipPhone: { contains: q } }, { user: { email: { contains: q } } }] } : {}) };
  const total = await db.order.count({ where });
  const { page, pages } = pageOf(pick(sp.page), total, ADMIN_ROWS_PER_PAGE);
  const rows = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } }, items: { select: { qty: true } } }, skip: (page - 1) * ADMIN_ROWS_PER_PAGE, take: ADMIN_ROWS_PER_PAGE });
  return (
    <>
      <Title>Orders</Title>
      <SearchBox q={q} placeholder="Order number, name, phone or email">{status && <input type="hidden" name="status" value={status} />}</SearchBox>
      <Tabs items={["", ...all].map((s) => ({ label: s || "All", href: url("/admin/orders", { q, status: s }), on: s === status }))} />
      {rows.length ? (
        <table className="rtable">
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((o) => (
            <tr key={o.id}>
              <td data-label="Order"><Link href={`/admin/orders/${o.number}`} className="font-bold hover:underline">{o.number}</Link></td>
              <td data-label="Customer"><span>{o.user.name}</span></td>
              <td data-label="Date"><span className="whitespace-nowrap">{date(o.createdAt)}</span></td>
              <td data-label="Items"><span>{o.items.reduce((t, i) => t + i.qty, 0)}</span></td>
              <td data-label="Total"><span className="font-semibold">{inr(o.total)}</span></td>
              <td data-label="Payment"><span className="whitespace-nowrap">{o.paymentMethod === "COD" ? "COD" : "Online"} <StatusTag value={o.paymentStatus} /></span></td>
              <td data-label="Status"><StatusTag value={o.status} /></td>
              <td data-label=""><Link href={`/admin/orders/${o.number}`} className="btn btn-sm btn-line">Open</Link></td>
            </tr>))}</tbody>
        </table>
      ) : <None>No orders found.</None>}
      <Pager page={page} pages={pages} href={(p) => url("/admin/orders", { q, status, page: p > 1 ? String(p) : "" })} />
    </>
  );
}
