import type { Metadata } from "next";
import Link from "next/link";
import { deleteAddress } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Empty } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Addresses" };

export default async function Addresses() {
  const user = await requireUser("/account/addresses");
  const list = await db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { id: "asc" }] });
  if (!list.length) return <Empty title="No saved addresses" text="Save an address to check out faster." href="/account/addresses/new" action="Add address" />;
  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><h1 className="h1">Addresses</h1><Link href="/account/addresses/new" className="btn btn-main">Add address</Link></div>
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((a) => (
          <li key={a.id} className="panel flex flex-col">
            <p className="flex items-center gap-2 font-bold">{a.name} {a.isDefault && <span className="tag bg-aqua">Default</span>}</p>
            <p className="mt-1 mb-4">{a.line1}{a.line2 && <><br />{a.line2}</>}<br />{a.city}, {a.state} {a.pincode}<br />{a.phone}</p>
            <div className="mt-auto flex gap-2">
              <Link href={`/account/addresses/${a.id}`} className="btn btn-sm btn-line">Edit</Link>
              <ActionButton action={deleteAddress.bind(null, a.id)} confirm="Delete this address?" confirmLabel="Delete address" className="btn btn-sm text-bad hover:bg-mist">Delete</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
