"use client";

import { Field, Select } from "@/components/form";
import { STATES } from "@/config/site";

export type AddressValues = { name: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string };

export function AddressFields({ a }: { a?: Partial<AddressValues> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field name="name" label="Full name" autoComplete="name" defaultValue={a?.name} />
      <Field name="phone" label="Mobile number" type="tel" autoComplete="tel" inputMode="tel" defaultValue={a?.phone} />
      <Field name="line1" label="House number and street" autoComplete="address-line1" defaultValue={a?.line1} className="sm:col-span-2" />
      <Field name="line2" label="Landmark (optional)" autoComplete="address-line2" defaultValue={a?.line2} className="sm:col-span-2" />
      <Field name="city" label="City" autoComplete="address-level2" defaultValue={a?.city} />
      <Field name="pincode" label="PIN code" autoComplete="postal-code" inputMode="numeric" maxLength={6} defaultValue={a?.pincode} />
      <Select name="state" label="State" autoComplete="address-level1" defaultValue={a?.state ?? ""}>
        <option value="" disabled>Choose a state</option>
        {STATES.map((s) => <option key={s}>{s}</option>)}
      </Select>
    </div>
  );
}
