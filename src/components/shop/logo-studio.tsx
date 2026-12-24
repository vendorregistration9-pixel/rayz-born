"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";

type Bag = { slug: string; name: string; image: string };
type Ink = "original" | "white" | "black";
const inks: [Ink, string][] = [["original", "Full colour"], ["white", "White print"], ["black", "Black print"]];

/** Makes the plain white area around a logo see-through */
async function clearWhite(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k));
  c.height = Math.max(1, Math.round(bmp.height * k));
  const x = c.getContext("2d")!;
  x.drawImage(bmp, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const low = Math.min(d.data[i], d.data[i + 1], d.data[i + 2]);
    if (low > 215) d.data[i + 3] = Math.min(d.data[i + 3], Math.round(((255 - low) / 40) * 255));
  }
  x.putImageData(d, 0, 0);
  return c.toDataURL("image/png");
}

/** Try a logo on a bag. The logo stays in the visitor's browser and is never uploaded. */
export function LogoStudio({ bags, start }: { bags: Bag[]; start: string }) {
  const [slug, setSlug] = useState(start);
  const [art, setArt] = useState<{ raw: string; clear: string } | null>(null);
  const [text, setText] = useState("Your logo");
  const [clear, setClear] = useState(true);
  const [ink, setInk] = useState<Ink>("original");
  const [size, setSize] = useState(30);
  const [turn, setTurn] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 58 });
  const [error, setError] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const bag = bags.find((b) => b.slug === slug) ?? bags[0];

  const point = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const move = (x: number, y: number) => setPos({ x: Math.min(92, Math.max(8, x)), y: Math.min(94, Math.max(6, y)) });

  async function pick(f?: File) {
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 8e6) return setError("Use a PNG, JPG or WebP logo under 8 MB.");
    try {
      const next = { raw: URL.createObjectURL(f), clear: await clearWhite(f) };
      setArt((old) => { if (old) URL.revokeObjectURL(old.raw); return next; });
      setError("");
    } catch {
      setError("This image could not be opened. Try another file.");
    }
  }
  const filter = ink === "white" ? "brightness(0) invert(1)" : ink === "black" ? "brightness(0)" : undefined;

  return (
    <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] lg:gap-14">
      <div className="md:sticky md:top-36 md:self-start">
        <div ref={stage} className="plate relative aspect-square w-full touch-pan-y overflow-hidden rounded-md border border-line select-none">
          <img src={bag.image} alt={bag.name} draggable={false} className="pointer-events-none size-full object-contain p-2" />
          <button
            type="button"
            aria-label="Your logo. Drag it, or use the arrow keys to move it."
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${size}%`, transform: `translate(-50%, -50%) rotate(${turn}deg)` }}
            className="absolute flex cursor-grab touch-none before:absolute before:-inset-4 items-center justify-center rounded-[3px] outline-1 outline-offset-4 outline-dashed outline-aqua active:cursor-grabbing"
            onPointerDown={(e) => { const p = point(e); grab.current = { dx: pos.x - p.x, dy: pos.y - p.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (!grab.current) return; const p = point(e); move(p.x + grab.current.dx, p.y + grab.current.dy); }}
            onPointerUp={() => (grab.current = null)}
            onPointerCancel={() => (grab.current = null)}
            onKeyDown={(e) => {
              const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
              if (d) { e.preventDefault(); move(pos.x + d[0], pos.y + d[1]); }
            }}
          >
            {art ? <img src={clear || ink !== "original" ? art.clear : art.raw} alt="" draggable={false} className="w-full" style={{ filter }} /> : (
              <svg viewBox="0 0 200 50" className="w-full" aria-hidden><text x="100" y="36" textAnchor="middle" textLength={text.length > 11 ? 194 : undefined} lengthAdjust="spacingAndGlyphs" fontSize="34" fontWeight="750" fill={ink === "white" ? "#ffffff" : ink === "black" ? "#000000" : "#9FDCD8"}>{text || " "}</text></svg>
            )}
          </button>
        </div>
        <p className="mt-3 text-sm text-soft">Drag the logo to place it. This is a quick preview. We confirm the exact size, position and print method with you before making anything.</p>
      </div>

      <div className="space-y-7">
        <div>
          <h2 className="h3 mb-3">1. Pick a bag</h2>
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {bags.map((b) => (
              <li key={b.slug}><button type="button" aria-label={b.name} title={b.name} aria-pressed={b.slug === bag.slug} onClick={() => setSlug(b.slug)} className={`plate w-full overflow-hidden rounded-[3px] border-2 ${b.slug === bag.slug ? "border-ink" : "border-line hover:border-aqua"}`}><img src={b.image} alt="" loading="lazy" className="aspect-square w-full object-contain p-1" /></button></li>
            ))}
          </ul>
          <p className="mt-2 font-semibold">{bag.name}</p>
        </div>
        <div>
          <h2 className="h3 mb-3">2. Add your logo or name</h2>
          <label className="btn btn-line w-full cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-ink"><ImagePlus size={19} /> {art ? "Use another logo" : "Choose a logo from this device"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <p className="hint">Your file stays on this device. It is not uploaded.</p>
          {art ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-6">
              <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={clear} disabled={ink !== "original"} onChange={(e) => setClear(e.target.checked)} /> Hide white background</label>
              <button type="button" className="link min-h-11 text-sm" onClick={() => { URL.revokeObjectURL(art.raw); setArt(null); }}>Remove logo</button>
            </div>
          ) : (
            <label className="mt-3 block"><span className="label">Or type a name</span><input className="input" value={text} maxLength={22} onChange={(e) => setText(e.target.value)} /></label>
          )}
        </div>
        <div>
          <h2 className="h3 mb-3">3. Adjust it</h2>
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Print colour">
            {inks.map(([k, l]) => <button key={k} type="button" aria-pressed={ink === k} onClick={() => setInk(k)} className={`btn btn-sm border ${ink === k ? "border-ink bg-aqua" : "border-line hover:border-ink"}`}>{l}</button>)}
          </div>
          <label className="block"><span className="label">Size</span><input type="range" min={10} max={60} value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-8 w-full accent-ink" /></label>
          <label className="mt-2 block"><span className="label">Tilt</span><input type="range" min={-30} max={30} value={turn} onChange={(e) => setTurn(Number(e.target.value))} className="h-8 w-full accent-ink" /></label>
        </div>
        <div className="rounded-md bg-mist p-4">
          <p className="mb-3">Like how it looks? Ask for a price. We will reply and ask you for the logo file.</p>
          <Link href={`/bulk-enquiry?product=${bag.slug}&logo=1`} className="btn btn-main w-full">Get a quote with my logo</Link>
        </div>
      </div>
    </div>
  );
}
