import { inr } from "@/lib/format";

export function Totals({ subtotal, discount, shipping, total, coupon, couponCode }: { subtotal: number; discount: number; shipping: number; total: number; coupon?: { code: string } | null; couponCode?: string | null }) {
  const code = coupon?.code ?? couponCode;
  return (
    <div><dl className="space-y-2">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
      {discount > 0 && <div className="flex justify-between"><dt>Coupon {code}</dt><dd>-{inr(discount)}</dd></div>}
      <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping ? inr(shipping) : "Free"}</dd></div>
      <div className="flex justify-between border-t border-ink/25 pt-3 text-xl font-bold"><dt>Total</dt><dd>{inr(total)}</dd></div>
    </dl><p className="mt-2 text-sm text-soft">Prices include taxes.</p></div>
  );
}
