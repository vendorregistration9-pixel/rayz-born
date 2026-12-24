import Link from "next/link";
import { deleteProduct } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { None, pageOf, pick, SearchBox, Tabs, Title, url, type Search } from "@/components/admin/parts";
import { Pager } from "@/components/ui";
import { ADMIN_ROWS_PER_PAGE } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inr, parseImages } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export default async function Products({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = pick(sp.q), low = pick(sp.low) === "1" ? "1" : "";
  const lowAt = Number((await getSettings()).lowStockAt);
  const where = { ...(q ? { OR: [{ name: { contains: q } }, { category: { name: { contains: q } } }] } : {}), ...(low ? { variants: { some: { stock: { lte: lowAt } } } } : {}) };
  const total = await db.product.count({ where });
  const { page, pages } = pageOf(pick(sp.page), total, ADMIN_ROWS_PER_PAGE);
  const rows = await db.product.findMany({ where, include: { category: true, variants: true }, orderBy: { id: "desc" }, skip: (page - 1) * ADMIN_ROWS_PER_PAGE, take: ADMIN_ROWS_PER_PAGE });
  return (
    <>
      <Title action={<Link href="/admin/products/new" className="btn btn-main">Add product</Link>}>Products</Title>
      <SearchBox q={q} placeholder="Search by name or category">{low && <input type="hidden" name="low" value="1" />}</SearchBox>
      <Tabs items={[{ label: "All", href: url("/admin/products", { q }), on: !low }, { label: "Low stock", href: url("/admin/products", { q, low: "1" }), on: !!low }]} />
      {rows.length ? (
        <table className="rtable">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((p) => {
              const stock = p.variants.reduce((t, v) => t + v.stock, 0);
              const isLow = p.variants.some((v) => v.stock <= lowAt);
              return (
                <tr key={p.id}>
                  <td data-label=""><div className="flex items-center gap-3"><img src={parseImages(p.images)[0] ?? "/images/placeholder.svg"} alt="" className="size-12 shrink-0 rounded-[3px] object-cover" /><Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline">{p.name}</Link></div></td>
                  <td data-label="Category"><span>{p.category.name}</span></td>
                  <td data-label="Price"><span>{inr(p.price)}{p.discount > 0 && <span className="text-sm text-soft"> ({p.discount}% off)</span>}</span></td>
                  <td data-label="Stock"><span>{stock} {isLow && <span className="tag border border-bad text-bad">Low</span>}</span></td>
                  <td data-label="Status"><span className={`tag ${p.active ? "bg-aqua" : "border border-line"}`}>{p.active ? "On sale" : "Hidden"}</span></td>
                  <td data-label=""><div className="flex gap-2 lg:justify-end"><Link href={`/admin/products/${p.id}`} className="btn btn-sm btn-line">Edit</Link><ActionButton action={deleteProduct.bind(null, p.id)} confirm={`Delete ${p.name}? Its reviews are deleted too. Past orders keep their details.`} confirmLabel="Delete product" className="btn btn-sm text-bad hover:bg-mist">Delete</ActionButton></div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : <None>No products found.</None>}
      <Pager page={page} pages={pages} href={(p) => url("/admin/products", { q, low, page: p > 1 ? String(p) : "" })} />
    </>
  );
}
