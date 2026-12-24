"use client";

import { useRef, useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  return (
    <div className="min-w-0 md:sticky md:top-36 md:self-start">
      <div ref={track} tabIndex={0} aria-label={`${name} images`} role="group" className="swipe scroll-smooth rounded-md border-line lg:border" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {images.map((src, i) => <img key={src} src={src} alt={`${name}, image ${i + 1} of ${images.length}`} width={800} height={800} className="aspect-square w-full shrink-0 snap-start plate object-contain p-1 lg:p-4" />)}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Show image ${i + 1}`} aria-current={i === at} onClick={() => track.current?.scrollTo({ left: i * track.current.clientWidth })} className={`size-16 overflow-hidden rounded-[3px] border-2 md:size-20 ${i === at ? "border-ink" : "border-transparent hover:border-aqua"}`}>
              <img src={src} alt="" className="size-full plate object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
