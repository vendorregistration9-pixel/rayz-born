import { Check, X } from "lucide-react";
import { ORDER_STEPS } from "@/config/site";
import type { OrderEvent, OrderItem } from "@/generated/prisma/client";
import { dateTime, inr } from "@/lib/format";

export function Timeline({ status, events }: { status: string; events: OrderEvent[] }) {
  const cancelled = status === "Cancelled";
  const steps: string[] = cancelled ? events.map((e) => e.status) : [...ORDER_STEPS];
  return (
    <ol aria-label="Order tracking">
      {steps.map((s, i) => {
        const e = events.find((x) => x.status === s);
        const bad = s === "Cancelled";
        return (
          <li key={s} className="relative flex gap-4 pb-6 last:pb-0" aria-current={s === status ? "step" : undefined}>
            {i < steps.length - 1 && <span aria-hidden className={`absolute top-8 left-[0.9375rem] h-[calc(100%-2rem)] w-0.5 ${events.some((x) => x.status === steps[i + 1]) ? "bg-ink" : "bg-line"}`} />}
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${bad ? "bg-bad text-white" : e ? "bg-aqua" : "border-2 border-line"}`}>{bad ? <X size={18} /> : e && <Check size={18} strokeWidth={3} />}</span>
            <span className="pt-0.5"><span className={`block ${e ? "font-bold" : "text-soft"}`}>{s}</span>{e && <span className="text-sm text-soft">{dateTime(e.createdAt)}{e.note && `. ${e.note}`}</span>}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.id} className="flex items-center gap-4 py-3 first:pt-0">
          <img src={i.image || "/images/placeholder.svg"} alt="" className="size-16 rounded-[3px] border border-line bg-white object-contain p-1" />
          <div className="min-w-0 flex-1"><p className="font-semibold">{i.name}</p><p className="text-sm text-soft">{i.variantName && `${i.variantName}, `}{i.qty} x {inr(i.price)}</p></div>
          <p className="font-semibold">{inr(i.price * i.qty)}</p>
        </li>
      ))}
    </ul>
  );
}
