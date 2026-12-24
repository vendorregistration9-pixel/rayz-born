"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import type { Result } from "@/lib/form";
import { useToast } from "./toast";

/** A button that runs a server action. Set `confirm` to ask first. */
export function ActionButton({ action, children, className = "btn btn-line", confirm, confirmLabel, label, pressed, link, onDone }: {
  action: () => Promise<Result>; children: React.ReactNode; className?: string;
  confirm?: string; confirmLabel?: string; label?: string; pressed?: boolean;
  link?: { href: string; label: string }; onDone?: () => void;
}) {
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const toast = useToast();

  const run = () =>
    start(async () => {
      try {
        const r = await action();
        if (!r) return;
        if (r.message) toast({ text: r.message, bad: !r.ok, link: r.ok ? link : undefined });
        if (r.redirect) router.push(r.redirect);
        if (r.ok) onDone?.();
      } catch (err) {
        if ((err as { digest?: string })?.digest?.startsWith("NEXT_")) throw err;
        toast({ text: "Something went wrong. Check your connection and try again.", bad: true });
      }
    });

  return (
    <>
      <button type="button" disabled={pending} aria-label={label} title={label} aria-pressed={pressed} className={className} onClick={() => (confirm ? dialog.current?.showModal() : run())}>
        {children}
      </button>
      {confirm && (
        <dialog ref={dialog} className="w-[min(26rem,calc(100vw-2rem))] rounded-md bg-white p-6 text-left font-normal text-ink">
          <p className="mb-5 text-lg whitespace-normal">{confirm}</p>
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-line" onClick={() => dialog.current?.close()}>Go back</button>
            <button type="button" className="btn btn-main" onClick={() => { dialog.current?.close(); run(); }}>{confirmLabel ?? "Yes, continue"}</button>
          </div>
        </dialog>
      )}
    </>
  );
}
