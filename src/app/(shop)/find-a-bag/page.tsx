import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/shop/product-grid";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cardInclude, toCard } from "@/lib/products";

export const metadata: Metadata = { title: "Find my bag" };

// Question 1 and the category each answer looks in. Add or change answers here.
const uses: Record<string, { label: string; category: string; laptop?: boolean }> = {
  work: { label: "Work", category: "laptop-bags" },
  college: { label: "College", category: "backpacks", laptop: true },
  school: { label: "School", category: "school-bags" },
  travel: { label: "A trip", category: "travel-and-trolley-bags", laptop: true },
  essentials: { label: "Phone, wallet, keys", category: "sling-and-waist-bags" },
  food: { label: "Lunch or shopping", category: "tote-and-lunch-bags" },
};
const budgets: [string, string][] = [["400", "Up to ₹400"], ["700", "Up to ₹700"], ["1500", "Up to ₹1,500"], ["any", "Any price"]];

export default async function FindABag({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const forWhat = get("for") in uses ? get("for") : "";
  const use = uses[forWhat];
  const laptop = ["yes", "no"].includes(get("laptop")) ? get("laptop") : "";
  const max = budgets.some(([v]) => v === get("max")) ? get("max") : "";
  const link = (p: Record<string, string>) => `/find-a-bag?${new URLSearchParams(Object.entries({ for: forWhat, laptop, max, ...p }).filter(([, v]) => v))}`;

  const step = !use ? 1 : use.laptop && !laptop ? 2 : !max ? 3 : 4;
  const total = use && !use.laptop ? 2 : 3;
  const shown = step === 3 && use && !use.laptop ? 2 : step;
  const ask = step === 1
    ? { q: "What is the bag for?", options: Object.entries(uses).map(([k, u]) => ({ label: u.label, href: `/find-a-bag?for=${k}` })) }
    : step === 2
      ? { q: "Will you carry a laptop?", options: [{ label: "Yes", href: link({ laptop: "yes" }) }, { label: "No", href: link({ laptop: "no" }) }] }
      : { q: "What is your budget?", options: budgets.map(([v, label]) => ({ label, href: link({ max: v }) })) };
  const back = step === 2 ? "/find-a-bag" : use?.laptop ? `/find-a-bag?for=${forWhat}` : "/find-a-bag";

  if (step < 4)
    return (
      <div className="wrap max-w-3xl pt-10 text-center md:pt-16">
        <div className="mx-auto mb-8 flex w-40 gap-2" role="img" aria-label={`Question ${shown} of ${total}`}>{Array.from({ length: total }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < shown ? "bg-ink" : "bg-line"}`} />)}</div>
        <h1 className="display text-5xl md:text-7xl">{ask.q}</h1>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-4">{ask.options.map((o) => <li key={o.label}><Link href={o.href} className="flex min-h-24 items-center justify-center rounded-md bg-mist p-4 text-xl font-bold hover:bg-aqua md:min-h-28 md:text-2xl">{o.label}</Link></li>)}</ul>
        {step > 1 && <p className="mt-6"><Link href={back} className="link inline-block py-2">Go back</Link></p>}
      </div>
    );

  const isLaptop: Prisma.ProductWhereInput = { OR: [{ name: { contains: "laptop" } }, { details: { contains: "laptop" } }] };
  const base: Prisma.ProductWhereInput = { active: true, category: { slug: use!.category }, variants: { some: { stock: { gt: 0 } } } };
  const query = (where: Prisma.ProductWhereInput) => db.product.findMany({ where, include: cardInclude, orderBy: [{ ratingAvg: "desc" }, { price: "asc" }], take: 8 });
  const cap: Prisma.ProductWhereInput = max === "any" ? {} : { price: { lte: Number(max) } };
  let rows = await query({ ...base, ...cap, ...(laptop === "yes" ? { AND: isLaptop } : {}) });
  let note = "";
  if (!rows.length) {
    rows = await query({ ...base, ...(laptop === "yes" ? { AND: isLaptop } : {}) });
    note = "Nothing matched that budget, so here are the closest bags at other prices.";
  }
  if (!rows.length) {
    rows = await query({ active: true });
    note = "Nothing matched exactly, so here are some bags you may like.";
  }
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-3">{note ? "Close matches" : "These should suit you"}</h1>
      <p className="mb-8 max-w-xl text-lg text-soft">{note || `${use!.label}${laptop === "yes" ? ", with a laptop" : ""}, ${budgets.find(([v]) => v === max)![1].toLowerCase()}.`} <Link href="/find-a-bag" className="link text-ink">Start again</Link></p>
      <ProductGrid products={rows.map(toCard)} />
    </div>
  );
}
