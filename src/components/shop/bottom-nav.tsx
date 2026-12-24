"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";

export function BottomNav({ cartCount }: { cartCount: number }) {
  const path = usePathname();
  const items = [
    { href: "/", label: "Home", Icon: Home, on: path === "/" },
    { href: "/categories", label: "Categories", Icon: LayoutGrid, on: path === "/categories" },
    { href: "/search", label: "Search", Icon: Search, on: path === "/search" },
    { href: "/cart", label: "Cart", Icon: ShoppingBag, on: path === "/cart", n: cartCount },
    { href: "/account", label: "Account", Icon: User, on: path.startsWith("/account") || path === "/login" },
  ];
  return (
    <>
      <div className="h-[calc(4rem+env(safe-area-inset-bottom))] bg-ink lg:hidden" />
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {items.map(({ href, label, Icon, on, n }) => (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs ${on ? "font-bold" : "text-soft"}`}>
            <span className={`relative flex h-7 w-12 items-center justify-center rounded-full ${on ? "bg-aqua text-ink" : ""}`}>
              <Icon size={21} />
              {!!n && <span className="absolute -top-1 right-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-ink px-1 text-[0.7rem] font-bold text-white">{n}</span>}
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
