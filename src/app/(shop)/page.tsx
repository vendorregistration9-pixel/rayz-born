import Link from "next/link";
import { Countdown } from "@/components/shop/countdown";
import { HeroSlider } from "@/components/shop/hero-slider";
import { ProductGrid } from "@/components/shop/product-grid";
import type { HomeSection } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cardInclude, getCategories, getLogoBags, getRecent, toCard } from "@/lib/products";

function Head({ s }: { s: HomeSection }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 className="h2">{s.title}</h2>
        {s.subtitle && <p className="mt-2 text-lg text-soft">{s.subtitle}</p>}
      </div>
      {s.buttonText && s.link && <Link href={s.link} className="link py-1">{s.buttonText}</Link>}
    </div>
  );
}

async function Section({ s }: { s: HomeSection }) {
  switch (s.key) {
    case "categories": {
      const cats = await getCategories();
      if (!cats.length) return null;
      return (
        <section className="wrap">
          <Head s={s} />
          <ul className="swipe -mx-4 scroll-px-4 gap-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-6 lg:px-0">
            {cats.map((c) => (
              <li key={c.id} className="w-[38%] shrink-0 snap-start md:w-[24%] lg:w-auto">
                <Link href={`/shop?category=${c.slug}`} className="group block text-center">
                  <img src={c.image || "/images/placeholder.svg"} alt="" width={400} height={400} loading="lazy" className="aspect-square w-full rounded-full border-line plate object-contain lg:border p-[14%] ring-ink ring-offset-4 group-hover:ring-2" />
                  <span className="mt-4 block text-lg leading-tight font-semibold">{c.name}</span>
                  <span className="text-sm text-soft">{c._count.products} products</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "tools": {
      const bags = await getLogoBags();
      return (
        <section className="wrap grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          {bags[0] && (
            <Link href="/logo-preview" className="group on-ink grid items-center gap-4 overflow-hidden rounded-md bg-ink p-6 text-white sm:grid-cols-[1fr_15rem] md:p-10">
              <span>
                <span className="display block text-4xl md:text-5xl">{s.title}</span>
                <span className="mt-3 block max-w-sm text-lg text-white/85">{s.subtitle}</span>
                <span className="btn btn-aqua mt-6">Try it now</span>
              </span>
              <span className="plate relative mx-auto block aspect-square w-52 rounded-full sm:w-60">
                <img src={bags[0].image} alt="" loading="lazy" className="absolute inset-[15%] size-[70%] object-contain" />
                <span aria-hidden className="absolute top-[58%] left-1/2 -translate-x-1/2 -rotate-3 rounded-[3px] bg-aqua px-3 py-1 font-bold whitespace-nowrap text-ink outline-1 outline-offset-4 outline-dashed outline-ink group-hover:rotate-0">Your logo</span>
              </span>
            </Link>
          )}
          <Link href="/find-a-bag" className="flex flex-col justify-between gap-8 rounded-md bg-aqua p-6 md:p-10">
            <span><span className="display block text-4xl">Not sure which bag?</span><span className="mt-3 block text-lg">Answer a few quick questions and see what suits you.</span></span>
            <span className="btn btn-main self-start">Find my bag</span>
          </Link>
        </section>
      );
    }
    case "new":
    case "sale": {
      const sale = s.key === "sale";
      const rows = await db.product.findMany({
        where: { active: true, ...(sale ? { discount: { gt: 0 } } : {}) }, include: cardInclude,
        orderBy: sale ? [{ discount: "desc" }, { id: "asc" }] : [{ createdAt: "desc" }, { id: "desc" }], take: 8,
      });
      if (!rows.length) return null;
      return <section className="wrap"><Head s={s} /><ProductGrid products={rows.map(toCard)} row /></section>;
    }
    case "offer":
      if (s.endsAt && s.endsAt < new Date()) return null; // hides itself when the time is up
      return (
        <section className="on-ink bg-ink text-white">
          <div className="wrap grid items-center gap-8 py-12 md:grid-cols-2 md:py-16">
            <div>
              <h2 className="display mb-3 text-[2.5rem] md:text-6xl">{s.title}</h2>
              <p className="mb-6 max-w-md text-lg text-white/85">{s.subtitle}</p>
              {s.endsAt && <Countdown endsAt={s.endsAt.toISOString()} />}
              {s.buttonText && s.link && <Link href={s.link} className="btn btn-aqua mt-7 px-7">{s.buttonText}</Link>}
            </div>
            {s.image && <img src={s.image} alt="" width={1000} height={800} loading="lazy" className={`max-h-96 w-full object-contain max-md:order-first max-md:max-h-56 ${s.image.endsWith(".svg") ? "" : "rounded-md bg-white p-6"}`} />}
          </div>
        </section>
      );
    case "story":
      return (
        <section className="wrap grid items-center gap-8 md:grid-cols-2 lg:gap-16">
          {s.image && <img src={s.image} alt="" width={1000} height={800} loading="lazy" className="max-h-[30rem] w-full rounded-md border-line plate object-contain lg:border p-6" />}
          <div>
            <h2 className="h2 mb-4">{s.title}</h2>
            <p className="mb-6 max-w-xl text-lg">{s.subtitle}</p>
            {s.buttonText && s.link && <Link href={s.link} className="btn btn-line">{s.buttonText}</Link>}
          </div>
        </section>
      );
    default:
      return null;
  }
}

export default async function Home() {
  const [banners, sections, recent] = await Promise.all([
    db.banner.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] }),
    db.homeSection.findMany({ where: { enabled: true }, orderBy: { sort: "asc" } }),
    getRecent(),
  ]);
  return (
    <>
      <HeroSlider slides={banners} />
      <div className="space-y-16 pt-8 md:space-y-24 md:pt-10">{sections.map((s) => <Section key={s.key} s={s} />)}
        {recent.length > 0 && <section className="wrap"><h2 className="h2 mb-7">Recently viewed</h2><ProductGrid products={recent} row /></section>}
      </div>
    </>
  );
}
