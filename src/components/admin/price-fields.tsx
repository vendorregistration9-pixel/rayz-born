"use client";

import { useState } from "react";
import { Field } from "@/components/form";
import { inr, salePrice } from "@/lib/format";

export function PriceFields({ mrp, discount }: { mrp?: number; discount?: number }) {
  const [m, setM] = useState(String(mrp ?? ""));
  const [d, setD] = useState(String(discount ?? 0));
  const ok = Number(m) > 0 && Number(d) >= 0 && Number(d) <= 90;
  return (
    <>
      <Field name="mrp" label="Price before discount ₹" inputMode="numeric" value={m} onChange={(e) => setM(e.target.value)} />
      <Field name="discount" label="Discount %" inputMode="numeric" value={d} onChange={(e) => setD(e.target.value)} />
      <p className="font-semibold sm:col-span-2" aria-live="polite">Customers pay {ok ? inr(salePrice(Number(m), Number(d))) : "-"}</p>
    </>
  );
}
