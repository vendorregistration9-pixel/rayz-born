import { setBlocked } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { None, pageOf, pick, SearchBox, Title, url, type Search } from "@/components/admin/parts";
import { Pager } from "@/components/ui";
import { ADMIN_ROWS_PER_PAGE } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { date } from "@/lib/format";

export default async function Users({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = pick(sp.q);
  const where = q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] } : {};
  const { page, pages } = pageOf(pick(sp.page), await db.user.count({ where }), ADMIN_ROWS_PER_PAGE);
  const rows = await db.user.findMany({ where, orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } } }, skip: (page - 1) * ADMIN_ROWS_PER_PAGE, take: ADMIN_ROWS_PER_PAGE });
  return (
    <>
      <Title>Users</Title>
      <SearchBox q={q} placeholder="Search by name, email or phone" />
      {rows.length ? (
        <table className="rtable">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((u) => (
            <tr key={u.id}>
              <td data-label="Name"><span className="font-semibold">{u.name}</span></td>
              <td data-label="Email"><span>{u.email}</span></td>
              <td data-label="Phone"><span>{u.phone || "-"}</span></td>
              <td data-label="Joined"><span className="whitespace-nowrap">{date(u.createdAt)}</span></td>
              <td data-label="Orders"><span>{u._count.orders}</span></td>
              <td data-label="Status"><span className={`tag ${u.blocked ? "border border-bad text-bad" : u.role === "ADMIN" ? "bg-ink text-white" : "bg-aqua"}`}>{u.blocked ? "Blocked" : u.role === "ADMIN" ? "Admin" : "Active"}</span></td>
              <td data-label="">{u.role !== "ADMIN" && (u.blocked ? <ActionButton action={setBlocked.bind(null, u.id, false)} className="btn btn-sm btn-line">Unblock</ActionButton> : <ActionButton action={setBlocked.bind(null, u.id, true)} confirm={`Block ${u.name}? They are logged out and cannot log in again.`} confirmLabel="Block user" className="btn btn-sm btn-bad">Block</ActionButton>)}</td>
            </tr>))}</tbody>
        </table>
      ) : <None>No users found.</None>}
      <Pager page={page} pages={pages} href={(p) => url("/admin/users", { q, page: p > 1 ? String(p) : "" })} />
    </>
  );
}
