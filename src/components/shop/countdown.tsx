"use client";

import { useEffect, useState } from "react";

export function Countdown({ endsAt }: { endsAt: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, +new Date(endsAt) - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  if (left === 0) return <p className="text-lg font-semibold text-aqua">This offer has ended.</p>;
  const s = Math.floor((left ?? 0) / 1000);
  const parts: [string, number][] = [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Minutes", Math.floor(s / 60) % 60], ["Seconds", s % 60]];
  return (
    <div role="timer" aria-label="Time left on this offer" className="flex gap-2 sm:gap-3">
      {parts.map(([l, n]) => (
        <div key={l} className="w-[4.25rem] rounded-[3px] bg-white py-2.5 text-center text-ink sm:w-20">
          <div className="display text-3xl tabular-nums sm:text-4xl">{left === null ? "--" : String(n).padStart(2, "0")}</div>
          <div className="mt-1 text-xs text-soft">{l}</div>
        </div>
      ))}
    </div>
  );
}
