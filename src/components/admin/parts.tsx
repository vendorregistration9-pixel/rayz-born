import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function Title({ children, back, action }: { children: React.ReactNode; back?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6">
      {back && <Link href={back} className="mb-1 inline-flex min-h-10 items-center gap-1 font-semibold text-soft hover:text-ink"><ChevronLeft size={18} /> Back</Link>}
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h2">{children}</h1>{action}</div>
    </div>
  );
}

export function Tabs({ items }: { items: { label: string; href: string; on: boolean }[] }) {
  return <ul className="mb-4 flex flex-wrap gap-2">{items.map((i) => <li key={i.label}><Link href={i.href} aria-current={i.on ? "true" : undefined} className={`btn btn-sm ${i.on ? "btn-main" : "border border-line hover:border-ink"}`}>{i.label}</Link></li>)}</ul>;
}

export function SearchBox({ q, placeholder, children }: { q: string; placeholder: string; children?: React.ReactNode }) {
  return (
    <form role="search" className="mb-4 flex max-w-lg gap-2">
      {children}
      <input name="q" type="search" defaultValue={q} aria-label={placeholder} placeholder={placeholder} className="input" />
      <button className="btn btn-line">Search</button>
    </form>
  );
}

export const None = ({ children }: { children: React.ReactNode }) => <p className="panel text-center text-soft">{children}</p>;

export type Search = Promise<Record<string, string | string[] | undefined>>;
export const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 80) ?? "";
export function pageOf(v: string, total: number, size: number) {
  const pages = Math.max(1, Math.ceil(total / size));
  return { pages, page: Math.min(Math.max(1, Math.floor(Number(v)) || 1), pages) };
}
export function url(path: string, params: Record<string, string>) {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return path + (p.size ? `?${p}` : "");
}
