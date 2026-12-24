"use client";

import { Minus, Plus } from "lucide-react";
import { setCartQty } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";

export function QtyStepper({ id, qty }: { id: number; qty: number }) {
  const b = "flex size-11 items-center justify-center disabled:opacity-40";
  return (
    <div className="flex items-center rounded-[3px] border border-ink bg-white" role="group" aria-label="Quantity">
      {qty > 1 ? <ActionButton action={() => setCartQty(id, qty - 1)} label="Lower quantity" className={b}><Minus size={17} /></ActionButton> : <button type="button" disabled aria-label="Lower quantity" className={b}><Minus size={17} /></button>}
      <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
      <ActionButton action={() => setCartQty(id, qty + 1)} label="Raise quantity" className={b}><Plus size={17} /></ActionButton>
    </div>
  );
}
