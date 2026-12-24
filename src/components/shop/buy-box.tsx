"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Minus, Plus } from "lucide-react";
import { addToCart } from "@/app/actions/shop";
import { useToast } from "@/components/toast";
import { inr } from "@/lib/format";
import { Price } from "@/components/ui";
import { MAX_QTY } from "@/config/site";
import type { CardProduct } from "@/lib/products";

/** Option picker, stock message, quantity and cart buttons. Used on the product page and in quick view. */
export function BuyBox({ p, lowAt, onAdded, buyNow }: { p: CardProduct; lowAt: number; onAdded?: () => void; buyNow?: boolean }) {
  const [vid, setVid] = useState((p.variants.find((v) => v.stock > 0) ?? p.variants[0])?.id);
  const [qty, setQty] = useState(1);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const buttons = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  // On phones, show a small cart bar once the main button has scrolled away
  useEffect(() => {
    if (!buyNow || !buttons.current) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(buttons.current);
    return () => io.disconnect();
  }, [buyNow]);
  const v = p.variants.find((x) => x.id === vid) ?? p.variants[0];
  if (!v) return <p className="font-semibold">This product has no options for sale right now.</p>;
  const max = Math.min(v.stock, MAX_QTY);
  const q = Math.min(qty, Math.max(max, 1));

  const add = (go: boolean) =>
    start(async () => {
      try {
        const r = await addToCart(v.id, q);
        if (go && r.ok) return router.push("/cart");
        toast({ text: r.message ?? "", bad: !r.ok, link: r.ok ? { href: "/cart", label: "View cart" } : undefined });
        if (r.ok) onAdded?.();
      } catch {
        toast({ text: "Could not add to cart. Check your connection and try again.", bad: true });
      }
    });

  return (
    <div className="space-y-5">
      <Price price={v.price} mrp={v.mrp} big />
      {p.variants.length > 1 && (
        <fieldset>
          <legend className="label">{p.optionLabel}</legend>
          <div className="flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === v.id} onClick={() => { setVid(x.id); setQty(1); }}
                className={`min-h-11 rounded-[3px] border px-4 text-[0.95rem] font-medium ${x.id === v.id ? "border-ink bg-aqua" : "border-line hover:border-ink"} ${x.stock < 1 ? "text-soft line-through" : ""}`}>
                {x.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <p role="status" className={`font-semibold ${v.stock < 1 ? "text-bad" : v.stock <= lowAt ? "text-bad" : "text-good"}`}>
        {v.stock < 1 ? "Out of stock" : v.stock <= lowAt ? `Only ${v.stock} left` : "In stock"}
      </p>
      <div ref={buttons} className="flex flex-wrap gap-3">
        <div className="flex items-center rounded-[3px] border border-ink" role="group" aria-label="Quantity">
          <button type="button" className="flex size-11 items-center justify-center disabled:opacity-35" aria-label="Lower quantity" disabled={q <= 1} onClick={() => setQty(q - 1)}><Minus size={18} /></button>
          <span className="w-8 text-center font-semibold" aria-live="polite">{q}</span>
          <button type="button" className="flex size-11 items-center justify-center disabled:opacity-35" aria-label="Raise quantity" disabled={q >= max} onClick={() => setQty(q + 1)}><Plus size={18} /></button>
        </div>
        <button type="button" disabled={pending || v.stock < 1} onClick={() => add(false)} className="btn btn-main flex-1 whitespace-nowrap">{pending ? "Adding" : v.stock < 1 ? "Out of stock" : "Add to cart"}</button>
        {buyNow && v.stock > 0 && <button type="button" disabled={pending} onClick={() => add(true)} className="btn btn-line w-full">Buy now</button>}
      </div>
      {showBar && v.stock > 0 && (
        <div className="toast-in fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-4 border-t border-line bg-white px-4 py-2.5 lg:hidden">
          <p className="min-w-0 flex-1 leading-tight"><span className="block truncate text-sm">{p.name}</span><span className="font-bold">{inr(v.price)}</span></p>
          <button type="button" disabled={pending} onClick={() => add(false)} className="btn btn-main shrink-0">{pending ? "Adding" : "Add to cart"}</button>
        </div>
      )}
    </div>
  );
}
