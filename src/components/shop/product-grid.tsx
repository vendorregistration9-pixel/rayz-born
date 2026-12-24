import { getCompareIds, getWishlistIds, type CardProduct } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "./product-card";

/** `row`: a swipeable row on phones that becomes a grid on larger screens */
export async function ProductGrid({ products, row, cols = "lg:grid-cols-4" }: { products: CardProduct[]; row?: boolean; cols?: string }) {
  const [wish, compare, s] = await Promise.all([getWishlistIds(), getCompareIds(), getSettings()]);
  return (
    <ul className={row ? `swipe -mx-4 scroll-px-4 gap-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:gap-x-6 lg:gap-y-10 lg:overflow-visible lg:px-0 ${cols}` : `grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-6 lg:gap-y-10 ${cols}`}>
      {products.map((p) => (
        <li key={p.id} className={row ? "w-[62%] shrink-0 snap-start min-[480px]:w-[42%] md:w-[29%] lg:w-auto" : "min-w-0"}>
          <ProductCard p={p} wished={wish.includes(p.id)} compared={compare.includes(p.id)} lowAt={Number(s.lowStockAt)} />
        </li>
      ))}
    </ul>
  );
}
