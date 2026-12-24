"use client";

import { useId, useState } from "react";
import { ChevronLeft, ImagePlus, X } from "lucide-react";

/** Uploads images straight away and keeps the list in a hidden field */
export function ImageInput({ name, label, value, max = 1, hint }: { name: string; label: string; value: string[]; max?: number; hint?: string }) {
  const [list, setList] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const id = useId();

  async function add(files: FileList) {
    setBusy(true);
    setError("");
    let next = max === 1 ? [] : list;
    for (const f of Array.from(files).slice(0, Math.max(max - next.length, 0))) {
      const fd = new FormData();
      fd.set("file", f);
      try {
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        next = [...next, j.url];
        setList(next);
      } catch (e) {
        setError((e as Error).message || "Upload failed. Try again.");
      }
    }
    setBusy(false);
  }

  return (
    <div>
      <p className="label">{label}</p>
      <input type="hidden" name={name} value={JSON.stringify(list)} />
      <ul className="flex flex-wrap gap-3">
        {list.map((src, i) => (
          <li key={src} className="relative">
            <img src={src} alt={`Image ${i + 1}`} className="size-28 rounded-md border border-line bg-mist object-cover" />
            <button type="button" onClick={() => setList(list.filter((x) => x !== src))} aria-label={`Remove image ${i + 1}`} className="absolute top-1 right-1 flex size-10 items-center justify-center rounded-full bg-white shadow"><X size={16} /></button>
            {i > 0 && <button type="button" onClick={() => setList([...list.slice(0, i - 1), src, list[i - 1], ...list.slice(i + 1)])} aria-label={`Move image ${i + 1} earlier`} className="absolute top-1 left-1 flex size-10 items-center justify-center rounded-full bg-white shadow"><ChevronLeft size={16} /></button>}
          </li>
        ))}
        {(list.length < max || max === 1) && (
          <li>
            <label htmlFor={id} className="flex size-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-ink text-center text-sm font-semibold hover:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-ink">
              <ImagePlus size={22} /> {busy ? "Uploading" : max === 1 && list.length ? "Replace" : "Add image"}
              <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple={max > 1} disabled={busy} className="sr-only" onChange={(e) => { if (e.target.files?.length) add(e.target.files); e.target.value = ""; }} />
            </label>
          </li>
        )}
      </ul>
      {error ? <p className="error" role="alert">{error}</p> : <p className="hint">{hint ?? "JPG, PNG, WebP or GIF, up to 5 MB."}</p>}
    </div>
  );
}
