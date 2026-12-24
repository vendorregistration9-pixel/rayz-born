import type { Metadata } from "next";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { removeCartItem } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { CouponBox } from "@/components/shop/coupon-box";
import { QtyStepper } from "@/components/shop/qty-stepper";
import { Totals } from "@/components/shop/totals";
import { Empty } from "@/components/ui";
import { getCart } from "@/lib/cart";
import { inr } from "@/lib/format";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const cart = await getCart();
  if (!cart.items.length) return <Empty title="Your cart is empty" text="Add something you like and it will wait for you here." href="/shop" action="Start shopping" />;
  const toFree = cart.freeAbove - (cart.subtotal - cart.discount);
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-8">Cart</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <ul className="divide-y divide-line border-y border-line">
          {cart.items.map((i) => (
            <li key={i.id} className="flex gap-4 py-5">
              <Link href={`/product/${i.slug}`} className="shrink-0"><img src={i.image} alt="" className="size-24 rounded-md border border-line bg-white object-contain p-1 sm:size-28" /></Link>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link href={`/product/${i.slug}`} className="text-lg leading-snug font-semibold hover:underline">{i.name}</Link>
                    {i.variantName && <p className="text-soft">{i.variantName}</p>}
                    <p className="text-sm text-soft">{inr(i.price)} each</p>
                  </div>
                  <p className="font-bold">{inr(i.line)}</p>
                </div>
                {i.problem && <p className="mt-2 font-semibold text-bad">{i.problem}</p>}
                <div className="mt-3 flex items-center justify-between">
                  <QtyStepper id={i.id} qty={i.qty} />
                  <ActionButton action={removeCartItem.bind(null, i.id)} label={`Remove ${i.name}`} className="icon-btn"><Trash2 size={19} /></ActionButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="self-start lg:sticky lg:top-36">
          <div className="space-y-6 rounded-md bg-mist p-5 md:p-7">
            <CouponBox coupon={cart.coupon} />
            <Totals {...cart} />
            {toFree > 0 && <p className="text-[0.95rem]">Add {inr(toFree)} more for free delivery.</p>}
            {cart.hasProblem ? <p className="font-semibold text-bad" role="alert">Fix the items marked in red to continue.</p> : <Link href="/checkout" className="btn btn-main w-full">Go to checkout</Link>}
            <Link href="/shop" className="link inline-block py-1">Continue shopping</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
