import type { Metadata } from "next";
import Link from "next/link";
import { Heart, KeyRound, MapPin, Package, Star, UserPen } from "lucide-react";
import { logout } from "@/app/actions/account";
import { ActionButton } from "@/components/action-button";
import { StatusTag } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, inr } from "@/lib/format";

export const metadata: Metadata = { title: "My account" };

export default async function Account() {
  const user = await requireUser("/account");
  const where = { userId: user.id };
  const [orders, wish, addresses, reviews, last] = await Promise.all([db.order.count({ where }), db.wishlistItem.count({ where }), db.address.count({ where }), db.review.count({ where }), db.order.findFirst({ where, orderBy: { createdAt: "desc" } })]);
  const tiles = [
    { href: "/account/orders", label: "Orders", note: `${orders} so far`, Icon: Package },
    { href: "/wishlist", label: "Wishlist", note: `${wish} saved`, Icon: Heart },
    { href: "/account/addresses", label: "Addresses", note: `${addresses} saved`, Icon: MapPin },
    { href: "/account/reviews", label: "My reviews", note: `${reviews} written`, Icon: Star },
    { href: "/account/profile", label: "Edit profile", note: "Name, email, phone", Icon: UserPen },
    { href: "/account/password", label: "Change password", note: "Keep your account safe", Icon: KeyRound },
  ];
  return (
    <>
      <h1 className="h1 mb-1">Hello, {user.name.split(" ")[0]}</h1>
      <p className="mb-8 text-soft">{user.email}</p>
      {last && (
        <Link href={`/account/orders/${last.number}`} className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md bg-mist p-5 hover:bg-aqua">
          <span><span className="block text-sm text-soft">Latest order</span><span className="font-bold">{last.number}</span>, {date(last.createdAt)}, {inr(last.total)}</span>
          <StatusTag value={last.status} />
        </Link>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map(({ href, label, note, Icon }) => (
          <li key={href}><Link href={href} className="flex items-center gap-4 rounded-md border border-line p-4 hover:border-ink"><Icon size={24} /><span><span className="block font-bold">{label}</span><span className="text-sm text-soft">{note}</span></span></Link></li>
        ))}
      </ul>
      {user.role === "ADMIN" && <Link href="/admin" className="btn btn-main mt-6 mr-3">Open admin panel</Link>}
      <ActionButton action={logout} className="btn btn-line mt-6 lg:hidden">Log out</ActionButton>
    </>
  );
}
