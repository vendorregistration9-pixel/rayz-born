"use client";

import { useState } from "react";
import { demoPayment } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";

export function DemoPay({ number }: { number: string }) {
  const [m, setM] = useState("UPI");
  return (
    <div className="panel">
      <fieldset className="mb-6">
        <legend className="label">Pay with</legend>
        {["UPI", "Card", "Net banking"].map((x) => <label key={x} className="flex min-h-11 items-center gap-3"><input type="radio" name="m" checked={m === x} onChange={() => setM(x)} /> {x}</label>)}
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <ActionButton action={() => demoPayment(number, true)} className="btn btn-main">Pay with demo {m}</ActionButton>
        <ActionButton action={() => demoPayment(number, false)} className="btn btn-line">Test a failed payment</ActionButton>
      </div>
    </div>
  );
}
