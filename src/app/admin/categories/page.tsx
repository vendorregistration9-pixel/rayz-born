import Link from "next/link";
import { deleteCategory } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { None, Title } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function Categories() {
  await requireAdmin();
  const rows = await db.category.findMany({ orderBy: [{ sort: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <Title action={<Link href="/admin/categories/new" className="btn btn-main">Add category</Link>}>Categories</Title>
      {rows.length ? (
        <table className="rtable">
          <thead><tr><th>Category</th><th>Description</th><th>Products</th><th>Position</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((c) => (
            <tr key={c.id}>
              <td data-label=""><div className="flex items-center gap-3"><img src={c.image || "/images/placeholder.svg"} alt="" className="size-12 shrink-0 rounded-full object-cover" /><Link href={`/admin/categories/${c.id}`} className="font-semibold hover:underline">{c.name}</Link></div></td>
              <td data-label="Description"><span>{c.description || "-"}</span></td>
              <td data-label="Products"><span>{c._count.products}</span></td>
              <td data-label="Position"><span>{c.sort}</span></td>
              <td data-label=""><div className="flex gap-2 lg:justify-end"><Link href={`/admin/categories/${c.id}`} className="btn btn-sm btn-line">Edit</Link><ActionButton action={deleteCategory.bind(null, c.id)} confirm={`Delete the category ${c.name}?`} confirmLabel="Delete category" className="btn btn-sm text-bad hover:bg-mist">Delete</ActionButton></div></td>
            </tr>))}</tbody>
        </table>
      ) : <None>No categories yet. Add one to start listing products.</None>}
    </>
  );
}
