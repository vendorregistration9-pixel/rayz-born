"use client";

import Link from "next/link";
import { useRef } from "react";
import { Menu, X } from "lucide-react";
import { logout } from "@/app/actions/account";
import { ActionButton } from "@/components/action-button";
import { Logo } from "@/components/logo";

export function MobileMenu({ categories, user, sale }: { sale: boolean; categories: { name: string; slug: string }[]; user: { name: string; admin: boolean } | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  const row = (href: string, label: string) => (
    <li key={href}><Link href={href} onClick={close} className="flex min-h-12 items-center border-b border-line text-lg font-medium">{label}</Link></li>
  );
  return (
    <div className="lg:hidden">
      <button type="button" className="icon-btn -ml-2" aria-label="Open menu" onClick={() => ref.current?.showModal()}><Menu size={24} /></button>
      <dialog ref={ref} aria-label="Menu" onClick={(e) => e.target === ref.current && close()} className="slide-in m-0 h-dvh max-h-none w-[min(21rem,86vw)] max-w-none bg-white">
        <div className="flex min-h-full flex-col px-5 pb-8">
          <div className="flex h-16 items-center justify-between">
            <span className="flex items-center gap-3"><Logo className="h-14" /></span>
            <button type="button" className="icon-btn -mr-2" aria-label="Close menu" onClick={close}><X size={24} /></button>
          </div>
          <ul>
            {row("/shop", "Shop all")}
            {categories.map((c) => row(`/shop?category=${c.slug}`, c.name))}
            {sale && row("/shop?sale=1", "On sale")}
            {row("/find-a-bag", "Find my bag")}
            {row("/logo-preview", "See your logo on a bag")}
            {row("/bulk-enquiry", "Bulk orders")}
          </ul>
          <ul className="mt-6 space-y-1 text-soft">
            {[["/account", "My account"], ["/account/orders", "My orders"], ["/wishlist", "Wishlist"], ["/compare", "Compare"], ["/about", "About"], ["/contact", "Contact"]].map(([h, l]) => (
              <li key={h}><Link href={h} onClick={close} className="flex min-h-11 items-center">{l}</Link></li>
            ))}
            {user?.admin && <li><Link href="/admin" onClick={close} className="flex min-h-11 items-center font-semibold text-ink">Admin panel</Link></li>}
          </ul>
          <div className="mt-auto pt-6">
            {user ? <ActionButton action={logout} onDone={close} className="btn btn-line w-full">Log out</ActionButton> : <Link href="/login" onClick={close} className="btn btn-main w-full">Log in or register</Link>}
          </div>
        </div>
      </dialog>
    </div>
  );
}
