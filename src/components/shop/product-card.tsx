"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Eye, X } from "lucide-react";
import { addToCart } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Price, Stars } from "@/components/ui";
import type { CardProduct } from "@/lib/products";
import { BuyBox } from "./buy-box";
import { CompareButton, WishButton } from "./product-actions";

export function ProductCard({ p, wished, compared, lowAt }: { p: CardProduct; wished: boolean; compared: boolean; lowAt: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [shot, setShot] = useState(0);
  const href = `/product/${p.slug}`;
  const show = () => { setShot(0); setOpen(true); requestAnimationFrame(() => dialog.current?.showModal()); };
  const round = "flex size-10 items-center justify-center rounded-full bg-white hover:bg-aqua";

  return (
    <article className="group flex h-full flex-col">
      <div className="relative mb-3">
        <Link href={href} tabIndex={-1} aria-hidden className="block overflow-hidden plate rounded-md border-line lg:border">
          <img src={p.images[0]} alt="" width={400} height={400} loading="lazy" className={`aspect-square w-full object-contain p-1 lg:p-3 ${p.stock < 1 ? "opacity-45" : ""}`} />
        </Link>
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
          {p.stock < 1 ? <span className="tag bg-white">Out of stock</span> : p.discount > 0 ? <span className="tag bg-ink text-white">{p.discount}% off</span> : p.isNew && <span className="tag bg-aqua">New</span>}
        </div>
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <WishButton id={p.id} on={wished} className={round} />
          <button type="button" onClick={show} aria-label={`Quick view: ${p.name}`} title="Quick view" className={round}><Eye size={19} /></button>
          <CompareButton id={p.id} on={compared} className={`${round} ${compared ? "bg-aqua" : ""} max-sm:hidden`} />
        </div>
      </div>
      <h3 className="leading-snug font-semibold"><Link href={href} className="hover:underline hover:decoration-aqua hover:decoration-[3px] hover:underline-offset-4">{p.name}</Link></h3>
      {p.reviews > 0 && <div className="mt-1"><Stars value={p.rating} count={p.reviews} size={14} /></div>}
      <div className="mt-1 mb-3"><Price price={p.price} mrp={p.mrp} /></div>
      <div className="mt-auto">
        {p.variants.length === 1 && p.stock > 0 ? (
          <ActionButton action={() => addToCart(p.variants[0].id, 1)} link={{ href: "/cart", label: "View cart" }} className="btn btn-sm btn-line w-full max-lg:border-transparent max-lg:bg-mist">Add to cart</ActionButton>
        ) : p.stock > 0 ? (
          <button type="button" onClick={show} className="btn btn-sm btn-line w-full max-lg:border-transparent max-lg:bg-mist">Choose options</button>
        ) : (
          <Link href={href} className="btn btn-sm w-full border border-line hover:bg-mist max-lg:border-transparent">View details</Link>
        )}
      </div>

      {open && (
        <dialog ref={dialog} aria-label={`Quick view: ${p.name}`} onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && dialog.current?.close()} className="max-h-[92dvh] w-[min(56rem,calc(100vw-1.5rem))] overflow-y-auto rounded-md bg-white">
          <div className="grid gap-6 p-4 md:grid-cols-2 md:p-6">
            <div>
              <img src={p.images[shot]} alt={p.name} className="aspect-square w-full rounded-md border-line plate object-contain lg:border p-4 max-md:mx-auto max-md:max-w-64" />
              {p.images.length > 1 && (
                <div className="mt-3 flex gap-2 max-md:justify-center">
                  {p.images.slice(0, 5).map((src, i) => (
                    <button key={src} type="button" aria-label={`Show image ${i + 1}`} aria-pressed={i === shot} onClick={() => setShot(i)} className={`size-14 overflow-hidden rounded-[3px] border-2 ${i === shot ? "border-ink" : "border-transparent"}`}><img src={src} alt="" className="size-full plate object-contain" /></button>
                  ))}
                </div>
              )}
            </div>
            <div className="relative">
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close quick view" className="icon-btn absolute -top-2 -right-2"><X size={22} /></button>
              <h2 className="h3 mb-2 pr-10 text-2xl">{p.name}</h2>
              {p.reviews > 0 && <Stars value={p.rating} count={p.reviews} />}
              <p className="mt-3 mb-5 text-soft">{p.description}</p>
              <BuyBox p={p} lowAt={lowAt} onAdded={() => dialog.current?.close()} />
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <CompareButton id={p.id} on={compared} text className="btn btn-sm hover:bg-mist" />
                <Link href={href} onClick={() => dialog.current?.close()} className="link py-2">See full details</Link>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </article>
  );
}
