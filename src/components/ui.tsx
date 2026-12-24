import Link from "next/link";
import { Star } from "lucide-react";
import { inr } from "@/lib/format";

export function Stars({ value, count, size = 16 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} strokeWidth={1.5} className={n <= Math.round(value) ? "fill-ink text-ink" : "text-soft/60"} />
        ))}
      </span>
      {count !== undefined && <span className="text-sm text-soft">({count})</span>}
    </span>
  );
}

export function Price({ price, mrp, big }: { price: number; mrp: number; big?: boolean }) {
  const off = Math.round((1 - price / mrp) * 100);
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={big ? "text-3xl font-bold" : "text-lg font-bold"}>{inr(price)}</span>
      {mrp > price && (
        <>
          <s className={`text-soft ${big ? "text-lg" : "text-[0.9rem]"}`}><span className="sr-only">Was </span>{inr(mrp)}</s>
          {big && <span className="tag bg-aqua">{off}% off</span>}
        </>
      )}
    </span>
  );
}

export function Empty({ title, text, href, action, image }: { title: string; text: string; href?: string; action?: string; image?: string }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      {image && <img src={image} alt="" className="mb-6 size-36 rounded-full" />}
      <h2 className="h3 mb-2">{title}</h2>
      <p className="mb-6 max-w-sm text-soft">{text}</p>
      {href && <Link href={href} className="btn btn-main">{action}</Link>}
    </div>
  );
}

const tones: Record<string, string> = {
  Placed: "bg-mist", Packed: "bg-aqua", Shipped: "bg-aqua", Delivered: "bg-ink text-white", Cancelled: "border border-bad text-bad",
  Paid: "bg-aqua", Pending: "border border-line", "Refund due": "border border-bad text-bad", Refunded: "bg-mist", "Not collected": "border border-line",
};
export const StatusTag = ({ value }: { value: string }) => <span className={`tag ${tones[value] ?? "bg-mist"}`}>{value}</span>;

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages < 2) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && <Link href={href(page - 1)} className="btn btn-sm btn-line">Previous</Link>}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span aria-hidden>…</span>}
          <Link href={href(n)} aria-current={n === page ? "page" : undefined} className={`btn btn-sm min-w-10 ${n === page ? "btn-main" : "hover:bg-mist"}`}>{n}</Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className="btn btn-sm btn-line">Next</Link>}
    </nav>
  );
}
