"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export type Slide = { id: number; title: string; subtitle: string; buttonText: string; link: string; image: string; theme: string };
const themes: Record<string, { bg: string; btn: string }> = {
  aqua: { bg: "bg-aqua", btn: "btn-main" },
  light: { bg: "bg-mist", btn: "btn-main" },
  navy: { bg: "bg-ink text-white on-ink", btn: "btn-aqua" },
};

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hover = useRef(false);

  const go = useCallback((i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: el.clientWidth * ((i + slides.length) % slides.length) });
  }, [slides.length]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing || slides.length < 2) return;
    const t = setInterval(() => { if (!hover.current && !document.hidden) go(at + 1); }, 6000);
    return () => clearInterval(t);
  }, [playing, at, go, slides.length]);

  if (!slides.length) return null;
  const dark = slides[at]?.theme === "navy";
  const ctl = `flex size-11 items-center justify-center rounded-full ${dark ? "text-white hover:bg-white/15" : "hover:bg-white/60"}`;

  return (
    <section aria-roledescription="carousel" aria-label="Featured" className={`relative ${dark ? "on-ink" : ""}`} onMouseEnter={() => (hover.current = true)} onMouseLeave={() => (hover.current = false)} onFocus={() => (hover.current = true)} onBlur={() => (hover.current = false)}>
      <div ref={track} className="swipe scroll-smooth" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((s, i) => {
          const t = themes[s.theme] ?? themes.aqua;
          const H = i === 0 ? "h1" : "h2";
          return (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} inert={i !== at} className={`w-full shrink-0 snap-start ${t.bg}`}>
              <div className="wrap grid items-center gap-2 pt-8 pb-28 md:grid-cols-[1fr_1.1fr] md:gap-8 md:pt-10 md:pb-32 lg:min-h-[36rem]">
                <div className="max-md:order-2">
                  <H className="display mb-4 text-[2.75rem] sm:text-6xl lg:text-[5.25rem] lg:leading-[0.96]">{s.title}</H>
                  {s.subtitle && <p className="mb-7 max-w-md text-lg">{s.subtitle}</p>}
                  <Link href={s.link} className={`btn ${t.btn} px-7`}>{s.buttonText}</Link>
                </div>
                {s.image && (
                  <div className="mx-auto flex aspect-square w-60 items-center justify-center overflow-hidden rounded-full bg-white md:w-full md:max-w-[29rem]">
                    <img src={s.image} alt="" width={800} height={800} className="size-[72%] object-contain" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {/* The curve comes from the arc of "Born to Create" in the logo */}
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-px h-10 w-full text-white md:h-20"><path fill="currentColor" d="M0 0Q720 160 1440 0V90H0Z" /></svg>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-12 flex items-center justify-center gap-1 md:bottom-20">
          <button type="button" className={ctl} aria-label="Previous slide" onClick={() => go(at - 1)}><ChevronLeft size={22} /></button>
          {slides.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === at} onClick={() => go(i)} className="flex h-11 w-7 items-center justify-center">
              <span className={`h-2 rounded-full transition-all ${i === at ? "w-6" : "w-2 opacity-45"} ${dark ? "bg-white" : "bg-ink"}`} />
            </button>
          ))}
          <button type="button" className={ctl} aria-label="Next slide" onClick={() => go(at + 1)}><ChevronRight size={22} /></button>
          <button type="button" className={ctl} aria-label={playing ? "Pause slides" : "Play slides"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
        </div>
      )}
    </section>
  );
}
