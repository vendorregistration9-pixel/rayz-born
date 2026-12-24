import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { about } from "@/config/content";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <div className="relative bg-aqua">
        <div className="wrap grid items-center gap-8 pt-12 pb-24 md:grid-cols-2 md:pt-16 md:pb-32">
          <div><h1 className="display mb-5 text-5xl md:text-7xl">{about.title}</h1><p className="max-w-lg text-lg">{about.intro}</p></div>
          <Logo className="mx-auto h-auto max-w-full rounded-md p-4" />
        </div>
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden className="absolute inset-x-0 -bottom-px h-10 w-full text-white md:h-20"><path fill="currentColor" d="M0 0Q720 160 1440 0V90H0Z" /></svg>
      </div>
      <div className="wrap grid gap-10 pt-10 md:grid-cols-3">
        {about.sections.map((s) => <section key={s.heading}><h2 className="h3 mb-3 text-2xl">{s.heading}</h2>{s.body.map((b) => <p key={b} className="mb-3 text-soft">{b}</p>)}</section>)}
      </div>
      <div className="wrap mt-10 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-main">Shop all</Link><Link href="/bulk-enquiry" className="btn btn-line">Ask about bulk orders</Link></div>
    </>
  );
}
