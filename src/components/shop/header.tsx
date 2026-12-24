import Link from "next/link";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { getCategories, getWishlistIds, hasSale } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

const Badge = ({ n }: { n: number }) =>
  n > 0 ? <span className="absolute top-0.5 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-aqua px-1 text-xs font-bold text-ink">{n}</span> : null;

export async function Header() {
  const [s, user, cart, wish, cats, sale] = await Promise.all([getSettings(), getUser(), getCart(), getWishlistIds(), getCategories(), hasSale()]);
  const categories = cats.map((c) => ({ name: c.name, slug: c.slug }));
  return (
    <>
      {s.announcement && <p className="bg-ink px-4 py-2 text-center text-sm text-white">{s.announcement}</p>}
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="wrap flex h-16 items-center gap-2 lg:h-20 lg:gap-8">
          <MobileMenu sale={sale} categories={categories} user={user && { name: user.name, admin: user.role === "ADMIN" }} />
          <Link href="/" className="flex items-center gap-3" aria-label={`${s.brandName} home`}>
            <Logo className="h-14 lg:h-[4.5rem]" />
          </Link>
          <form action="/shop" role="search" className="relative ml-auto hidden w-full max-w-md lg:block">
            <Search size={19} className="pointer-events-none absolute top-3 left-3 text-soft" />
            <input name="q" type="search" aria-label="Search products" placeholder="Search products" className="input pl-10" />
          </form>
          <div className="ml-auto flex items-center lg:ml-0 lg:gap-1">
            <Link href="/search" className="icon-btn lg:hidden" aria-label="Search"><Search size={22} /></Link>
            <Link href="/wishlist" className="icon-btn relative" aria-label={`Wishlist, ${wish.length} items`}><Heart size={22} /><Badge n={wish.length} /></Link>
            <Link href="/cart" className="icon-btn relative" aria-label={`Cart, ${cart.count} items`}><ShoppingBag size={22} /><Badge n={cart.count} /></Link>
            <Link href={user ? "/account" : "/login"} className="btn btn-sm ml-1 hidden hover:bg-mist lg:inline-flex">
              <User size={20} /> <span className="max-w-32 truncate">{user ? user.name.split(" ")[0] : "Log in"}</span>
            </Link>
          </div>
        </div>
        <NavLinks sale={sale} categories={categories} admin={user?.role === "ADMIN"} />
      </header>
    </>
  );
}
