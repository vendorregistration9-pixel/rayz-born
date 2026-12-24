"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

type Values = { q: string; category: string; sale: string; stock: string; min: string; max: string; sort: string };
const ranges: [string, string, string][] = [["Under ₹500", "", "499"], ["₹500 to ₹999", "500", "999"], ["₹1,000 to ₹1,999", "1000", "1999"], ["₹2,000 and above", "2000", ""]];

export function Filters({ values: saved, categories }: { values: Values; categories: { name: string; href: string; on: boolean; n?: number }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useOptimistic(saved); // ticks show at once, before the page answers
  const go = (change: Partial<Values>) => {
    const next = { ...values, ...change };
    const p = new URLSearchParams(Object.entries(next).filter(([, v]) => v));
    startTransition(() => {
      setValues(next);
      router.push("/shop" + (p.size ? `?${p}` : ""), { scroll: false });
    });
  };
  return (
    <aside className="mb-4 lg:mb-0">
      <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)} className="btn btn-line w-full lg:hidden"><SlidersHorizontal size={18} /> {open ? "Hide filters" : "Filters"}</button>
      <div id="filters" className={`${open ? "" : "hidden"} space-y-8 pt-6 lg:block lg:pt-0`}>
        <nav aria-label="Filter by category">
          <h2 className="mb-2 font-bold">Category</h2>
          <ul>
            {categories.map((c) => (
              <li key={c.name}><Link href={c.href} aria-current={c.on ? "true" : undefined} className={`flex min-h-10 items-center justify-between border-l-[3px] pl-3 ${c.on ? "border-aqua font-semibold" : "border-transparent text-soft hover:text-ink"}`}>{c.name}{c.n !== undefined && <span className="text-sm">{c.n}</span>}</Link></li>
            ))}
          </ul>
        </nav>
        <fieldset>
          <legend className="mb-2 font-bold">Price</legend>
          {ranges.map(([label, lo, hi]) => (
            <label key={label} className="flex min-h-10 items-center gap-3">
              <input type="radio" name="range" checked={values.min === lo && values.max === hi} onChange={() => go({ min: lo, max: hi })} /> {label}
            </label>
          ))}
          <form key={`${saved.min}-${saved.max}`} className="mt-3 flex items-end gap-2" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const clean = (k: string) => String(fd.get(k) ?? "").replace(/\D/g, "").slice(0, 7);
            go({ min: clean("min"), max: clean("max") });
          }}>
            <label className="min-w-0 flex-1 text-sm">From ₹<input name="min" className="input mt-1" inputMode="numeric" maxLength={7} defaultValue={saved.min} /></label>
            <label className="min-w-0 flex-1 text-sm">To ₹<input name="max" className="input mt-1" inputMode="numeric" maxLength={7} defaultValue={saved.max} /></label>
            <button className="btn btn-main px-4">Go</button>
          </form>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-bold">Show only</legend>
          <label className="flex min-h-10 items-center gap-3"><input type="checkbox" checked={!!values.sale} onChange={(e) => go({ sale: e.target.checked ? "1" : "" })} /> On sale</label>
          <label className="flex min-h-10 items-center gap-3"><input type="checkbox" checked={!!values.stock} onChange={(e) => go({ stock: e.target.checked ? "1" : "" })} /> In stock</label>
        </fieldset>
      </div>
    </aside>
  );
}
