"use client";

import { Share2 } from "lucide-react";
import { useToast } from "@/components/toast";

/** Opens the phone's share menu (WhatsApp, Instagram and so on). On a computer it copies the link. */
export function ShareButton({ title }: { title: string }) {
  const toast = useToast();
  return (
    <button type="button" className="btn btn-sm hover:bg-mist" onClick={async () => {
      const url = location.origin + location.pathname;
      try {
        if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title, url });
        await navigator.clipboard.writeText(url);
        toast({ text: "Link copied." });
      } catch (e) {
        if ((e as Error).name !== "AbortError") toast({ text: "Could not share. Copy the address from the browser bar.", bad: true });
      }
    }}>
      <Share2 size={18} /> Share
    </button>
  );
}
