"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

type P = { categories: { name: string; slug: string }[]; admin: boolean; sale: boolean };

function Links({ categories, admin, sale }: P) {
  const path = usePathname();
  const q = useSearchParams();
  const cat = path === "/shop" ? q.get("category") : null;
  const plain = path === "/shop" && !cat && !q.get("sale");
  const items = [
    { href: "/shop", label: "Shop all", on: plain },
    ...categories.map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name, on: cat === c.slug })),
    ...(sale ? [{ href: "/shop?sale=1", label: "On sale", on: path === "/shop" && !cat && q.get("sale") === "1" }] : []),
    { href: "/bulk-enquiry", label: "Bulk orders", on: path === "/bulk-enquiry" },
    ...(admin ? [{ href: "/admin", label: "Admin panel", on: false }] : []),
  ];
  return (
    <nav aria-label="Categories" className="hidden lg:block">
      <ul className="wrap flex flex-wrap gap-x-7">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} aria-current={i.on ? "page" : undefined} className={`block border-b-[3px] pt-1 pb-3 text-[0.95rem] font-medium ${i.on ? "border-aqua" : "border-transparent hover:border-line"}`}>{i.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
export const NavLinks = (p: P) => <Suspense fallback={<div className="hidden h-10 lg:block" />}><Links {...p} /></Suspense>;
