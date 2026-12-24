"use client";

import { useState } from "react";
import { FieldError } from "@/components/form";

export function ColorField({ name, label, value }: { name: string; label: string; value: string }) {
  const [v, setV] = useState(value);
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="flex gap-2">
        <input type="color" aria-label={`${label}, picker`} value={/^#[0-9a-f]{6}$/i.test(v) ? v : "#000000"} onChange={(e) => setV(e.target.value)} className="h-11 w-14 cursor-pointer rounded-[3px] border border-line bg-white p-1" />
        <input id={name} name={name} className="input" value={v} onChange={(e) => setV(e.target.value)} maxLength={7} />
      </div>
      <FieldError name={name} />
    </div>
  );
}
