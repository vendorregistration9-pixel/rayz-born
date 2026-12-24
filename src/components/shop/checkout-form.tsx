"use client";

import { useState } from "react";
import { placeOrder } from "@/app/actions/shop";
import { ActionForm, Check, FieldError, Submit, TextArea } from "@/components/form";
import { inr } from "@/lib/format";
import { AddressFields, type AddressValues } from "./address-fields";

const box = "flex cursor-pointer items-start gap-3 rounded-md border p-4 has-checked:border-ink has-checked:bg-mist border-line";

export function CheckoutForm({ addresses, user, total }: { addresses: (AddressValues & { id: number; isDefault: boolean })[]; user: { name: string; phone: string }; total: number }) {
  const [addr, setAddr] = useState(addresses[0] ? String(addresses[0].id) : "new");
  const [pay, setPay] = useState("COD");
  return (
    <ActionForm action={placeOrder} className="space-y-10">
      <input type="hidden" name="expectedTotal" value={total} />
      <section>
        <h2 className="h2 mb-5">Delivery address</h2>
        {addresses.length > 0 && (
          <div className="mb-4 grid gap-3">
            {addresses.map((a) => (
              <label key={a.id} className={box}>
                <input type="radio" name="addressId" value={a.id} checked={addr === String(a.id)} onChange={() => setAddr(String(a.id))} className="mt-1" />
                <span><span className="font-bold">{a.name}</span>, {a.phone}<br />{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} {a.pincode}</span>
              </label>
            ))}
            <label className={box}><input type="radio" name="addressId" value="new" checked={addr === "new"} onChange={() => setAddr("new")} className="mt-1" /> <span className="font-bold">Use a new address</span></label>
          </div>
        )}
        {addr === "new" && (<><AddressFields a={user} /><div className="mt-2"><Check name="saveAddress" label="Save this address for next time" defaultChecked /></div></>)}
      </section>
      <section>
        <h2 className="h2 mb-5">Order note</h2>
        <TextArea name="note" label="Anything we should know about this order? (optional)" rows={3} maxLength={500} />
      </section>
      <section>
        <h2 className="h2 mb-5">Payment</h2>
        <div className="grid gap-3">
          <label className={box}><input type="radio" name="payment" value="COD" checked={pay === "COD"} onChange={() => setPay("COD")} className="mt-1" /><span><span className="font-bold">Cash on Delivery</span><br /><span className="text-soft">Pay when the parcel reaches you.</span></span></label>
          <label className={box}><input type="radio" name="payment" value="ONLINE" checked={pay === "ONLINE"} onChange={() => setPay("ONLINE")} className="mt-1" /><span><span className="font-bold">Pay online (demo)</span><br /><span className="text-soft">Opens a practice payment page. No real money moves.</span></span></label>
        </div>
        <FieldError name="payment" />
      </section>
      <Submit busy="Placing order" className="btn btn-main w-full py-3.5 text-lg">{pay === "COD" ? `Place order for ${inr(total)}` : `Continue to pay ${inr(total)}`}</Submit>
    </ActionForm>
  );
}
