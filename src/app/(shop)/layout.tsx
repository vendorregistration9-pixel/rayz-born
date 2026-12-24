import { BottomNav } from "@/components/shop/bottom-nav";
import { ComparePill } from "@/components/shop/compare-pill";
import { Footer } from "@/components/shop/footer";
import { Header } from "@/components/shop/header";
import { getCart } from "@/lib/cart";
import { getCompareIds } from "@/lib/products";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [cart, compare] = await Promise.all([getCart(), getCompareIds()]);
  return (
    <>
      <a href="#main" className="btn btn-main sr-only z-50 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Header />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
      <ComparePill count={compare.length} />
      <BottomNav cartCount={cart.count} />
    </>
  );
}
