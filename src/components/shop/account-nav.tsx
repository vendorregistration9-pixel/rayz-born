"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { logout } from "@/app/actions/account";
import { ActionButton } from "@/components/action-button";

export function AccountNav() {
  const path = usePathname();
  const links = [["/account", "Overview"], ["/account/orders", "Orders"], ["/wishlist", "Wishlist"], ["/account/addresses", "Addresses"], ["/account/reviews", "My reviews"], ["/account/profile", "Edit profile"], ["/account/password", "Change password"]];
  return (
    <>
      {path !== "/account" && <Link href={path.split("/").length > 3 ? path.split("/").slice(0, 3).join("/") : "/account"} className="mb-4 inline-flex min-h-11 items-center gap-1 font-semibold lg:hidden"><ChevronLeft size={20} /> Back</Link>}
      <nav aria-label="Account" className="hidden lg:block">
        <ul>
          {links.map(([h, l]) => {
            const on = h === "/account" ? path === h : path.startsWith(h);
            return <li key={h}><Link href={h} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center border-l-[3px] pl-4 ${on ? "border-aqua font-bold" : "border-line text-soft hover:text-ink"}`}>{l}</Link></li>;
          })}
        </ul>
        <ActionButton action={logout} className="btn btn-sm btn-line mt-5">Log out</ActionButton>
      </nav>
    </>
  );
}
