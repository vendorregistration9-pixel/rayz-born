"use client";

import { applyCoupon, removeCoupon } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { ActionForm, Submit, useFormState } from "@/components/form";

function Input() {
  const { errors, clear } = useFormState();
  return (
    <input name="code" aria-label="Coupon code" placeholder="Coupon code" autoComplete="off" onInput={() => clear("code")} aria-invalid={!!errors.code} className="input min-w-0 flex-1 uppercase placeholder:normal-case" />
  );
}

export function CouponBox({ coupon }: { coupon: { code: string; error?: string } | null }) {
  if (coupon)
    return (
      <div>
        <div className="flex items-center justify-between gap-3 rounded-[3px] bg-white px-3 py-1.5">
          <p><span className="font-bold">{coupon.code}</span> {coupon.error ? "not used" : "applied"}</p>
          <ActionButton action={removeCoupon} className="px-2 py-2 text-sm font-semibold underline">Remove</ActionButton>
        </div>
        {coupon.error && <p className="error">{coupon.error}</p>}
      </div>
    );
  return <ActionForm action={applyCoupon}><div className="flex gap-2"><Input /><Submit className="btn btn-line" busy="Checking">Apply</Submit></div></ActionForm>;
}
