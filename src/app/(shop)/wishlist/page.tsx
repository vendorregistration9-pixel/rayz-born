import type { Metadata } from "next";
import { ProductGrid } from "@/components/shop/product-grid";
import { Empty } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cardInclude, toCard } from "@/lib/products";

export const metadata: Metadata = { title: "Wishlist" };

export default async function Wishlist() {
  const user = await requireUser("/wishlist");
  const rows = await db.wishlistItem.findMany({ where: { userId: user.id, product: { active: true } }, orderBy: { createdAt: "desc" }, include: { product: { include: cardInclude } } });
  if (!rows.length) return <Empty title="Your wishlist is empty" text="Press the heart on any product to save it here." href="/shop" action="Find something you like" />;
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-8">Wishlist</h1>
      <ProductGrid products={rows.map((r) => toCard(r.product))} />
    </div>
  );
}
