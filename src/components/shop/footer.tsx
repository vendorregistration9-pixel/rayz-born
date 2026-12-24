import Link from "next/link";
import { Logo } from "@/components/logo";
import { getCategories, hasSale } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export async function Footer() {
  const [s, cats, sale] = await Promise.all([getSettings(), getCategories(), hasSale()]);
  const social = ([["Instagram", s.instagram], ["Facebook", s.facebook], ["WhatsApp", s.whatsapp]] as const).filter(([, u]) => u);
  const cols: [string, [string, string][]][] = [
    ["Shop", [...cats.map((c): [string, string] => [c.name, `/shop?category=${c.slug}`]), ...(sale ? [["On sale", "/shop?sale=1"] as [string, string]] : [])]],
    ["Help", [["Track your order", "/account/orders"], ["Returns and refunds", "/returns"], ["Contact", "/contact"], ["Bulk orders", "/bulk-enquiry"], ["Find my bag", "/find-a-bag"], ["See your logo on a bag", "/logo-preview"]]],
    ["Company", [["About", "/about"], ["Privacy policy", "/privacy"], ["Terms", "/terms"]]],
  ];
  return (
    <footer className="on-ink mt-20 bg-ink text-white">
      <div className="wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo className="mb-6 h-32 rounded-md p-2" />
          <address className="space-y-1 text-white/85 not-italic">
            <p>{s.address}</p>
            {s.hours && <p>{s.hours}</p>}
            <p><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-block py-1 hover:text-aqua">{s.phone}</a></p>
            {s.email && <p><a href={`mailto:${s.email}`} className="inline-block py-1 break-all hover:text-aqua">{s.email}</a></p>}
          </address>
          {social.length > 0 && <p className="mt-4 flex gap-5">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="py-1 font-semibold text-aqua hover:underline">{n}</a>)}</p>}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-3 font-bold text-aqua">{title}</h2>
              <ul>{links.map(([l, h]) => <li key={l}><Link href={h} className="inline-block py-1.5 text-white/85 hover:text-aqua">{l}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-white/15"><p className="wrap py-5 text-sm text-white/75">© {new Date().getFullYear()} {s.brandName}, established {s.established}. {s.tagline}.</p></div>
    </footer>
  );
}
