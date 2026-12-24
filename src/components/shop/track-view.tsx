"use client";

import { useEffect } from "react";

/** Remembers the last few products opened on this device, for "Recently viewed" */
export function TrackView({ id }: { id: number }) {
  useEffect(() => {
    const old = /(?:^|; )rb_recent=([\d.]*)/.exec(document.cookie)?.[1] ?? "";
    const ids = [String(id), ...old.split(".").filter((x) => x && x !== String(id))].slice(0, 8);
    document.cookie = `rb_recent=${ids.join(".")}; path=/; max-age=2592000; samesite=lax`;
  }, [id]);
  return null;
}
