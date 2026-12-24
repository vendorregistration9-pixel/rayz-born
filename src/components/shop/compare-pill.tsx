"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale } from "lucide-react";

export function ComparePill({ count }: { count: number }) {
  const path = usePathname();
  if (!count || !(path === "/" || path === "/wishlist" || path.startsWith("/shop") || path.startsWith("/product"))) return null;
  return (
    <Link href="/compare" className={`btn btn-aqua fixed right-4 z-20 border border-ink ${path.startsWith("/product") ? "bottom-36" : "bottom-20"} lg:bottom-6`}>
      <Scale size={18} /> Compare ({count})
    </Link>
  );
}
