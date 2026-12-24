import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [orders, enquiries] = await Promise.all([db.order.count({ where: { status: "Placed" } }), db.enquiry.count({ where: { resolved: false } })]);
  return <AdminShell badges={{ "/admin/orders": orders, "/admin/enquiries": enquiries }}>{children}</AdminShell>;
}
