import type { Metadata } from "next";
import Link from "next/link";
import { clearCompare, toggleCompare } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Empty, Price, Stars } from "@/components/ui";
import { db } from "@/lib/db";
import { cardInclude, getCompareIds, toCard } from "@/lib/products";

export const metadata: Metadata = { title: "Compare products" };

export default async function Compare() {
  const ids = await getCompareIds();
  const rows = await db.product.findMany({ where: { id: { in: ids }, active: true }, include: cardInclude });
  const list = ids.flatMap((id) => rows.filter((r) => r.id === id)).map((r) => ({ ...toCard(r), details: r.details.split("\n").filter(Boolean) }));
  if (!list.length) return <Empty title="Nothing to compare yet" text="Press the scales icon on any product to add it here. You can compare up to 4 at a time." href="/shop" action="Browse products" />;

  const facts: [string, (p: (typeof list)[number]) => React.ReactNode][] = [
    ["Price", (p) => <Price price={p.price} mrp={p.mrp} />],
    ["Rating", (p) => (p.reviews ? <Stars value={p.rating} count={p.reviews} size={14} /> : "No reviews yet")],
    ["Stock", (p) => (p.stock ? "In stock" : "Out of stock")],
    ["Category", (p) => p.category],
    ["Options", (p) => (p.variants.length > 1 ? `${p.optionLabel}: ${p.variants.map((v) => v.name).join(", ")}` : "One option")],
    ["Details", (p) => <ul className="list-disc space-y-1 pl-4">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>],
  ];
  return (
    <div className="wrap pt-8 md:pt-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="h1">Compare</h1>
        <ActionButton action={clearCompare} className="btn btn-sm btn-line">Clear list</ActionButton>
      </div>
      {/* Cards on phones, side by side columns from tablet up */}
      <ul className={`grid gap-6 ${["", "md:grid-cols-2", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-4"][list.length]}`}>
        {list.map((p) => (
          <li key={p.id} className="flex flex-col rounded-md border border-line p-4 md:row-span-9 md:grid md:grid-rows-subgrid">
            <Link href={`/product/${p.slug}`}><img src={p.images[0]} alt="" className="aspect-square w-full rounded-[3px] border border-line bg-white object-contain p-1 max-md:max-h-56" /></Link>
            <h2 className="h3 mt-3 md:mt-0"><Link href={`/product/${p.slug}`} className="hover:underline">{p.name}</Link></h2>
            {facts.map(([label, get]) => <div key={label} className="border-t border-line py-2.5 max-md:mt-2 md:pt-3 md:pb-0"><p className="text-sm text-soft">{label}</p><div>{get(p)}</div></div>)}
            <div className="mt-3 grid gap-2 md:mt-0">
              <Link href={`/product/${p.slug}`} className="btn btn-sm btn-main">View product</Link>
              <ActionButton action={toggleCompare.bind(null, p.id)} className="btn btn-sm hover:bg-mist">Remove</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
