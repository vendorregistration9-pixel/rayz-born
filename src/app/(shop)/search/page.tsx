import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { ProductGrid } from "@/components/shop/product-grid";
import { db } from "@/lib/db";
import { cardInclude, getCategories, toCard } from "@/lib/products";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  const [cats, rows] = await Promise.all([getCategories(), db.product.findMany({ where: { active: true }, include: cardInclude, orderBy: { createdAt: "desc" }, take: 4 })]);
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-6">Search</h1>
      <form action="/shop" role="search" className="flex max-w-2xl gap-2">
        <input name="q" type="search" required autoFocus aria-label="Search products" placeholder="Try laptop, school or duffle" className="input" />
        <button className="btn btn-main" aria-label="Search"><Search size={20} /></button>
      </form>
      <ul className="mt-6 flex flex-wrap gap-2">{cats.map((c) => <li key={c.id}><Link href={`/shop?category=${c.slug}`} className="btn btn-sm bg-mist hover:bg-aqua">{c.name}</Link></li>)}</ul>
      <h2 className="h2 mt-12 mb-6">New arrivals</h2>
      <ProductGrid products={rows.map(toCard)} />
    </div>
  );
}
