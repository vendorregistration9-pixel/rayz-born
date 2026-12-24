"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

type Toast = { text: string; bad?: boolean; link?: { href: string; label: string } };
const Ctx = createContext<(t: Toast) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<(Toast & { id: number }) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const show = useCallback((t: Toast) => setToast({ ...t, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    // The popover sits above open dialogs
    try { box.current?.hidePopover(); } catch {}
    try { box.current?.showPopover(); } catch {}
    const t = setTimeout(() => setToast(null), toast.bad ? 6000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div ref={box} popover="manual" role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-auto bottom-20 m-0 w-full max-w-none border-0 bg-transparent px-4 lg:bottom-6">
        {toast && (
          <div key={toast.id} className={`toast-in on-ink pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-md py-2 pr-2 pl-4 text-white ${toast.bad ? "bg-bad" : "bg-ink"}`}>
            <p className="flex-1 py-1.5 text-[0.95rem]">{toast.text}</p>
            {toast.link && (
              <Link href={toast.link.href} onClick={() => setToast(null)} className="shrink-0 px-2 py-2 font-semibold text-aqua underline underline-offset-4">
                {toast.link.label}
              </Link>
            )}
            <button type="button" onClick={() => setToast(null)} aria-label="Close message" className="flex size-9 shrink-0 items-center justify-center rounded-[3px] hover:bg-white/15">
              <X size={18} />
            </button>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
