import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { CouponBox } from "@/components/shop/coupon-box";
import { Totals } from "@/components/shop/totals";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";

export const metadata: Metadata = { title: "Checkout" };

export default async function Checkout() {
  const user = await requireUser("/checkout");
  const cart = await getCart();
  if (!cart.items.length || cart.hasProblem) redirect("/cart");
  const addresses = await db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { id: "asc" }] });
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-8">Checkout</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <CheckoutForm addresses={addresses} user={{ name: user.name, phone: user.phone }} total={cart.total} />
        <aside className="order-first self-start lg:sticky lg:top-36 lg:order-none">
          <div className="space-y-6 rounded-md bg-mist p-5 md:p-7">
            <h2 className="h3">Order summary</h2>
            <ul className="space-y-3">
              {cart.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <img src={i.image} alt="" className="size-14 rounded-[3px] border border-line bg-white object-contain p-1" />
                  <div className="min-w-0 flex-1 leading-snug"><p className="font-semibold">{i.name}</p><p className="text-sm text-soft">{i.variantName && `${i.variantName}, `}Qty {i.qty}</p></div>
                  <p className="font-semibold">{inr(i.line)}</p>
                </li>
              ))}
            </ul>
            <CouponBox coupon={cart.coupon} />
            <Totals {...cart} />
          </div>
        </aside>
      </div>
    </div>
  );
}
