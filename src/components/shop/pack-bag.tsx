"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

// Rough space each thing needs, in litres. Change the list or the sizes here.
const things: [name: string, litres: number][] = [
  ["Laptop with charger", 3], ["Notebook or file", 1], ["Lunch box", 1.5], ["Water bottle", 1.2], ["Folded shirt", 1.5], ["Jeans", 2.5], ["Jacket", 5], ["Pair of shoes", 7], ["Toiletry pouch", 2], ["Umbrella", 0.8],
];

/** Tap things to pack them and watch the bag fill up */
export function PackBag({ litres, laptop }: { litres: number; laptop: boolean }) {
  const [n, setN] = useState<Record<string, number>>({});
  const list = things.filter(([t, l]) => l <= litres * 0.6 && (laptop || !t.startsWith("Laptop")));
  const used = list.reduce((s, [t, l]) => s + l * (n[t] ?? 0), 0);
  const pct = Math.min(100, Math.round((used / litres) * 100));
  const count = Object.values(n).reduce((a, b) => a + b, 0);
  const say = count === 0 ? "Tap what you carry and see if it fits." : used > litres ? "Too much for this bag. Take something out, or pick a bigger one." : pct >= 85 ? "That is about full." : pct >= 50 ? "Fits well, with some room left." : "Plenty of room left.";
  const top = 172 - (pct / 100) * 128;
  return (
    <section className="mt-20 rounded-md bg-mist p-5 md:p-10">
      <div className="grid items-center gap-8 md:grid-cols-[17rem_1fr] md:gap-14">
        <div className="max-md:sticky max-md:top-16 max-md:z-10 max-md:-mx-5 max-md:flex max-md:items-center max-md:gap-4 max-md:bg-mist max-md:px-5 max-md:py-3 md:text-center">
          <svg viewBox="0 0 160 190" className="h-24 shrink-0 md:mx-auto md:h-52" role="img" aria-label={`Bag ${pct}% full`}>
            <defs><clipPath id="bagshape"><path d="M22 74C22 46 44 38 80 38S138 46 138 74V160C138 168 132 174 124 174H36C28 174 22 168 22 160Z" /></clipPath></defs>
            <path d="M56 40V26C56 8 104 8 104 26V40" fill="none" stroke="var(--brand-ink)" strokeWidth="8" strokeLinecap="round" />
            <g clipPath="url(#bagshape)">
              <rect width="160" height="190" fill="#fff" />
              <g className="transition-transform duration-500 ease-out" style={{ transform: `translateY(${top}px)` }}>
                <path d="M0 6Q20 -6 40 6T80 6T120 6T160 6V200H0Z" fill={used > litres ? "var(--color-bad)" : "var(--brand-aqua)"} />
              </g>
            </g>
            <path d="M22 74C22 46 44 38 80 38S138 46 138 74V160C138 168 132 174 124 174H36C28 174 22 168 22 160Z" fill="none" stroke="var(--brand-ink)" strokeWidth="7" />
            <path d="M48 112H112" stroke="var(--brand-ink)" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <div><p className="display text-3xl tabular-nums md:mt-3 md:text-4xl">{Math.round((used / litres) * 100)}% full</p>
          <p className="mt-1 min-h-12" role="status">{say}</p></div>
        </div>
        <div>
          <h2 className="h2 mb-2">Pack this bag</h2>
          <p className="mb-5 text-soft">It holds about {litres} litres. The item sizes are a rough guide.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {list.map(([t]) => {
              const c = n[t] ?? 0;
              return (
                <li key={t} className={`flex items-center justify-between rounded-[3px] pl-3 ${c ? "bg-aqua" : "bg-white"}`}>
                  <span className={c ? "font-semibold" : ""}>{t}</span>
                  <span className="flex items-center">
                    <button type="button" className="flex size-11 items-center justify-center disabled:opacity-25" disabled={!c} aria-label={`Take out: ${t}`} onClick={() => setN({ ...n, [t]: c - 1 })}><Minus size={17} /></button>
                    <span className="w-5 text-center font-semibold tabular-nums">{c}</span>
                    <button type="button" className="flex size-11 items-center justify-center disabled:opacity-25" disabled={c >= 9} aria-label={`Pack: ${t}`} onClick={() => setN({ ...n, [t]: c + 1 })}><Plus size={17} /></button>
                  </span>
                </li>
              );
            })}
          </ul>
          <button type="button" className="link mt-4 min-h-11 text-sm disabled:opacity-40" disabled={!count} onClick={() => setN({})}>Empty the bag</button>
        </div>
      </div>
    </section>
  );
}
