import type { Metadata } from "next";
import Link from "next/link";
import { Filters } from "@/components/shop/filters";
import { ProductGrid } from "@/components/shop/product-grid";
import { SortSelect } from "@/components/shop/sort-select";
import { Empty, Pager } from "@/components/ui";
import { PRODUCTS_PER_PAGE } from "@/config/site";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cardInclude, getCategories, toCard } from "@/lib/products";

type Q = Record<string, string | string[] | undefined>;
const one = (v: Q[string]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
const num = (v: string) => (/^\d{1,8}$/.test(v) ? Number(v) : undefined);

const sorts: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  "price-low": [{ price: "asc" }, { id: "asc" }],
  "price-high": [{ price: "desc" }, { id: "asc" }],
  discount: [{ discount: "desc" }, { id: "asc" }],
  rating: [{ ratingAvg: "desc" }, { ratingCount: "desc" }, { id: "asc" }],
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<Q> }): Promise<Metadata> {
  const cat = await db.category.findUnique({ where: { slug: one((await searchParams).category) } });
  return { title: cat?.name ?? "Shop" };
}

export default async function Shop({ searchParams }: { searchParams: Promise<Q> }) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 80), category = one(sp.category), sale = one(sp.sale) === "1", stock = one(sp.stock) === "1";
  let min = num(one(sp.min)), max = num(one(sp.max));
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  const sort = one(sp.sort) in sorts ? one(sp.sort) : "newest";

  const words = q.split(/\s+/).filter(Boolean).slice(0, 6);
  const where: Prisma.ProductWhereInput = {
    active: true,
    ...(category ? { category: { slug: category } } : {}),
    ...(sale ? { discount: { gt: 0 } } : {}),
    ...(stock ? { variants: { some: { stock: { gt: 0 } } } } : {}),
    ...(min !== undefined || max !== undefined ? { price: { gte: min, lte: max } } : {}),
    AND: words.map((w) => ({ OR: [{ name: { contains: w } }, { description: { contains: w } }, { category: { name: { contains: w } } }] })),
  };
  const [cats, total] = await Promise.all([getCategories(), db.product.count({ where })]);
  const pages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
  const page = Math.min(Math.max(1, num(one(sp.page)) ?? 1), pages);
  const rows = await db.product.findMany({ where, include: cardInclude, orderBy: sorts[sort], skip: (page - 1) * PRODUCTS_PER_PAGE, take: PRODUCTS_PER_PAGE });

  const base = { q, category, sale: sale ? "1" : "", stock: stock ? "1" : "", min: min?.toString() ?? "", max: max?.toString() ?? "", sort: sort === "newest" ? "" : sort };
  const link = (change: Record<string, string>) => {
    const p = new URLSearchParams(Object.entries({ ...base, ...change }).filter(([, v]) => v));
    return "/shop" + (p.size ? `?${p}` : "");
  };
  const cat = cats.find((c) => c.slug === category);
  const chips = [
    q && { label: `"${q}"`, href: link({ q: "" }) },
    cat && { label: cat.name, href: link({ category: "" }) },
    sale && { label: "On sale", href: link({ sale: "" }) },
    stock && { label: "In stock", href: link({ stock: "" }) },
    (min !== undefined || max !== undefined) && { label: max === undefined ? `Above ₹${min}` : `₹${min ?? 0} to ₹${max}`, href: link({ min: "", max: "" }) },
  ].filter((c) => !!c);

  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1">{q ? `Results for "${q}"` : cat ? cat.name : sale ? "On sale" : "Shop all"}</h1>
      {cat?.description && !q && <p className="mt-3 max-w-xl text-lg text-soft">{cat.description}</p>}
      <div className="mt-8 gap-10 lg:grid lg:grid-cols-[15rem_1fr]">
        <Filters values={base} categories={[{ name: "All categories", href: link({ category: "" }), on: !category }, ...cats.map((c) => ({ name: c.name, href: link({ category: c.slug }), on: c.slug === category, n: c._count.products }))]} />
        <div className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-soft max-lg:hidden" role="status">{total} product{total === 1 ? "" : "s"}</p>
            <span className="lg:hidden" />
            <SortSelect value={sort} />
          </div>
          {chips.length > 0 && (
            <ul className="mb-6 flex flex-wrap gap-2">
              {chips.map((c) => <li key={c.label}><Link href={c.href} aria-label={`Remove filter ${c.label}`} className="btn btn-sm bg-mist hover:bg-aqua">{c.label} <span aria-hidden>×</span></Link></li>)}
              {chips.length > 1 && <li><Link href="/shop" className="link inline-flex min-h-10 items-center px-2 text-sm">Clear all</Link></li>}
            </ul>
          )}
          {rows.length ? <ProductGrid products={rows.map(toCard)} cols="lg:grid-cols-3" /> : (
            <Empty title="No products match" text="Try a different word, or remove a filter to see more." href="/shop" action="Show all products" />
          )}
          <Pager page={page} pages={pages} href={(p) => link({ page: p > 1 ? String(p) : "" })} />
        </div>
      </div>
    </div>
  );
}
