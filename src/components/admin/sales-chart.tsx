"use client";

import { useState } from "react";
import { inr } from "@/lib/format";

export function SalesChart({ days }: { days: { label: string; total: number }[] }) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(...days.map((d) => d.total), 1);
  const step = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 500000, 1000000].find((s) => top / s <= 4) ?? Math.ceil(top / 4);
  const max = Math.ceil(top / step) * step;
  const lines = Array.from({ length: max / step + 1 }, (_, i) => max - i * step);
  return (
    <div>
      <div className="relative h-52 pl-14">
        {lines.map((v) => <div key={v} className="absolute right-0 left-0 flex -translate-y-1/2 items-center" style={{ top: `${(1 - v / max) * 100}%` }}><span className="w-12 pr-1 text-right text-xs text-soft">{inr(v)}</span><span className="ml-2 h-px flex-1 bg-line" /></div>)}
        <ul className="relative flex h-full items-end gap-1 sm:gap-2" onMouseLeave={() => setAt(null)}>
          {days.map((d, i) => (
            <li key={d.label} className="relative flex h-full min-w-0 flex-1 items-end" onMouseEnter={() => setAt(i)} onClick={() => setAt(i)}>
              <div className={`w-full rounded-t-[3px] ${at === null || at === i ? "bg-ink" : "bg-ink/45"}`} style={{ height: `${(d.total / max) * 100}%` }}><span className="sr-only">{d.label}: {inr(d.total)}</span></div>
              {at === i && <span aria-hidden className={`pointer-events-none absolute -top-2 z-10 rounded-[3px] bg-aqua px-2 py-1 text-sm whitespace-nowrap ${i > 9 ? "right-0" : i < 4 ? "left-0" : "left-1/2 -translate-x-1/2"}`}><b>{inr(d.total)}</b> on {d.label}</span>}
            </li>
          ))}
        </ul>
      </div>
      <ul aria-hidden className="mt-3 flex gap-1 pl-14 text-center text-xs text-soft sm:gap-2">{days.map((d, i) => <li key={d.label} className="min-w-0 flex-1"><span className={(i % 2 ? "hidden md:inline" : "") + (i % 4 ? " max-sm:hidden" : " max-sm:whitespace-nowrap")}>{d.label}</span></li>)}</ul>
    </div>
  );
}
