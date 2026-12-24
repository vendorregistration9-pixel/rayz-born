import Link from "next/link";
import { setCouponActive } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { None, Title } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, inr } from "@/lib/format";

export default async function Coupons() {
  await requireAdmin();
  const rows = await db.coupon.findMany({ orderBy: { id: "desc" } });
  return (
    <>
      <Title action={<Link href="/admin/coupons/new" className="btn btn-main">Add coupon</Link>}>Coupons</Title>
      {rows.length ? (
        <table className="rtable">
          <thead><tr><th>Code</th><th>Discount</th><th>Minimum order</th><th>Used</th><th>Expires</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((c) => {
            const over = c.expiresAt && c.expiresAt < new Date();
            return (
              <tr key={c.id}>
                <td data-label="Code"><span className="font-bold">{c.code}</span></td>
                <td data-label="Discount"><span>{c.type === "PERCENT" ? `${c.value}%` : inr(c.value)}{c.maxDiscount !== null && `, up to ${inr(c.maxDiscount)}`}</span></td>
                <td data-label="Minimum order"><span>{c.minOrder ? inr(c.minOrder) : "None"}</span></td>
                <td data-label="Used"><span>{c.usedCount}{c.usageLimit !== null && ` of ${c.usageLimit}`}</span></td>
                <td data-label="Expires"><span>{c.expiresAt ? date(c.expiresAt) : "Never"}</span></td>
                <td data-label="Status"><span className={`tag ${c.active && !over ? "bg-aqua" : "border border-line"}`}>{over ? "Expired" : c.active ? "On" : "Off"}</span></td>
                <td data-label=""><div className="flex gap-2 lg:justify-end"><Link href={`/admin/coupons/${c.id}`} className="btn btn-sm btn-line">Edit</Link><ActionButton action={setCouponActive.bind(null, c.id, !c.active)} className="btn btn-sm hover:bg-mist">{c.active ? "Disable" : "Enable"}</ActionButton></div></td>
              </tr>
            );
          })}</tbody>
        </table>
      ) : <None>No coupons yet.</None>}
    </>
  );
}
