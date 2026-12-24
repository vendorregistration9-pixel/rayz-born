"use client";

import { startTransition, useOptimistic } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [shown, setShown] = useOptimistic(value);
  return (
    <label className="flex items-center gap-3 text-sm font-semibold">
      <span className="whitespace-nowrap">Sort by</span>
      <select className="input w-auto" value={shown} onChange={(e) => {
        const p = new URLSearchParams(params);
        p.set("sort", e.target.value);
        p.delete("page");
        startTransition(() => {
          setShown(e.target.value);
          router.push(`/shop?${p}`, { scroll: false });
        });
      }}>
        <option value="newest">Newest</option>
        <option value="price-low">Price: low to high</option>
        <option value="price-high">Price: high to low</option>
        <option value="discount">Biggest discount</option>
        <option value="rating">Highest rated</option>
      </select>
    </label>
  );
}
