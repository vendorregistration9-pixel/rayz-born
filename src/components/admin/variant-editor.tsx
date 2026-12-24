"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { FieldError } from "@/components/form";

type V = { key: number; id: number | null; name: string; priceDelta: string; stock: string };
let n = 0;

export function VariantEditor({ value }: { value: { id: number; name: string; priceDelta: number; stock: number }[] }) {
  const [rows, setRows] = useState<V[]>(value.length ? value.map((v) => ({ key: v.id, id: v.id, name: v.name, priceDelta: String(v.priceDelta), stock: String(v.stock) })) : [{ key: -1, id: null, name: "Standard", priceDelta: "0", stock: "" }]);
  const set = (key: number, change: Partial<V>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...change } : r)));
  return (
    <div>
      <input type="hidden" name="variants" value={JSON.stringify(rows.map(({ id, name, priceDelta, stock }) => ({ id, name, priceDelta, stock })))} />
      <ul className="space-y-3">
        {rows.map((r, i) => (
          <li key={r.key} className="grid grid-cols-2 items-end gap-3 rounded-md bg-mist p-3 sm:grid-cols-[1fr_8rem_7rem_auto]">
            <label className="text-sm font-semibold max-sm:col-span-2">Name<input className="input mt-1 font-normal" value={r.name} onChange={(e) => set(r.key, { name: e.target.value })} /></label>
            <label className="text-sm font-semibold">Extra price ₹<input className="input mt-1 font-normal" type="number" step="1" value={r.priceDelta} onChange={(e) => set(r.key, { priceDelta: e.target.value })} /></label>
            <label className="text-sm font-semibold">Stock<input className="input mt-1 font-normal" type="number" min="0" step="1" value={r.stock} onChange={(e) => set(r.key, { stock: e.target.value })} /></label>
            <button type="button" className="icon-btn hover:bg-white disabled:opacity-30" disabled={rows.length === 1} aria-label={`Remove option ${i + 1}`} onClick={() => setRows(rows.filter((x) => x.key !== r.key))}><Trash2 size={18} /></button>
          </li>
        ))}
      </ul>
      <FieldError name="variants" />
      <button type="button" className="btn btn-sm btn-line mt-3" onClick={() => setRows([...rows, { key: --n - 1, id: null, name: "", priceDelta: "0", stock: "0" }])}><Plus size={17} /> Add option</button>
    </div>
  );
}
