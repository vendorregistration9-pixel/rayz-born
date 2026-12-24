import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, hasSale } from "@/lib/products";

export const metadata: Metadata = { title: "Categories" };

export default async function Categories() {
  const [cats, sale] = await Promise.all([getCategories(), hasSale()]);
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-8">Categories</h1>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <li key={c.id}>
            <Link href={`/shop?category=${c.slug}`} className="flex items-center gap-4 rounded-md border border-line p-3 hover:border-ink">
              <img src={c.image || "/images/placeholder.svg"} alt="" className="size-24 rounded-full border border-line bg-white object-contain p-3" />
              <span className="min-w-0"><span className="h3 block">{c.name}</span><span className="mt-1 block text-[0.95rem] text-soft">{c.description}</span><span className="mt-1 block text-sm">{c._count.products} products</span></span>
            </Link>
          </li>
        ))}
      </ul>
      {sale && <Link href="/shop?sale=1" className="btn btn-main mt-8">See everything on sale</Link>}
    </div>
  );
}
