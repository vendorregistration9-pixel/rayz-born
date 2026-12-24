"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { FolderTree, Home, LayoutDashboard, LogOut, Mail, Menu, Package, Palette, ShoppingCart, Store, Ticket, Users, X } from "lucide-react";
import { logout } from "@/app/actions/account";
import { ActionButton } from "@/components/action-button";
import { Logo } from "@/components/logo";

const links = [
  ["/admin", "Dashboard", LayoutDashboard], ["/admin/orders", "Orders", ShoppingCart], ["/admin/products", "Products", Package], ["/admin/categories", "Categories", FolderTree],
  ["/admin/coupons", "Coupons", Ticket], ["/admin/homepage", "Homepage", Home], ["/admin/enquiries", "Enquiries", Mail], ["/admin/users", "Users", Users], ["/admin/settings", "Settings", Palette],
] as const;

export function AdminShell({ children, badges }: { children: React.ReactNode; badges: Record<string, number> }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col">
      <ul className="space-y-1">
        {links.map(([href, label, Icon]) => {
          const on = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={close} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-[3px] px-3 ${on ? "bg-aqua font-semibold text-ink" : "text-white/85 hover:bg-white/10"}`}>
                <Icon size={19} /> <span className="flex-1">{label}</span>
                {badges[href] > 0 && <span className={`rounded-full px-2 text-sm font-bold ${on ? "bg-ink text-white" : "bg-aqua text-ink"}`}>{badges[href]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto space-y-1 border-t border-white/20 pt-3">
        <Link href="/" className="flex min-h-11 items-center gap-3 px-3 text-white/85 hover:text-white"><Store size={19} /> View shop</Link>
        <ActionButton action={logout} className="flex min-h-11 w-full items-center gap-3 px-3 text-white/85 hover:text-white"><LogOut size={19} /> Log out</ActionButton>
      </div>
    </nav>
  );
  return (
    <div className="lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="on-ink sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-ink p-4 text-white lg:flex">
        <Link href="/admin" className="mb-6 flex items-center gap-3 px-3 pt-2"><Logo className="h-14 rounded-[3px]" /><span className="font-bold">Admin</span></Link>
        {nav}
      </aside>
      <header className="on-ink sticky top-0 z-30 flex h-16 items-center gap-3 bg-ink px-4 text-white lg:hidden">
        <button type="button" aria-label="Open menu" className="flex size-11 items-center justify-center" onClick={() => menu.current?.showModal()}><Menu size={24} /></button>
        <Link href="/admin" className="flex items-center gap-3"><Logo className="h-11 rounded-[3px]" /><span className="font-bold">Admin</span></Link>
      </header>
      <dialog ref={menu} aria-label="Admin menu" onClick={(e) => e.target === menu.current && close()} className="slide-in on-ink m-0 h-dvh max-h-none w-[min(19rem,86vw)] max-w-none bg-ink text-white">
        <div className="flex min-h-full flex-col p-4">
          <div className="mb-4 flex items-center justify-between"><span className="flex items-center gap-3 px-3"><Logo className="h-11 rounded-[3px]" /><span className="font-bold">Admin</span></span><button type="button" aria-label="Close menu" className="flex size-11 items-center justify-center" onClick={close}><X size={24} /></button></div>
          {nav}
        </div>
      </dialog>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
