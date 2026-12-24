"use client";

import { Heart, Scale } from "lucide-react";
import { toggleCompare, toggleWishlist } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";

export function WishButton({ id, on, text, className }: { id: number; on: boolean; text?: boolean; className: string }) {
  const label = on ? "Remove from wishlist" : "Save to wishlist";
  return (
    <ActionButton action={() => toggleWishlist(id)} label={text ? undefined : label} pressed={on} className={className} link={on ? undefined : { href: "/wishlist", label: "View" }}>
      <Heart size={19} className={on ? "fill-current" : ""} /> {text && (on ? "Saved" : "Save")}
    </ActionButton>
  );
}

export function CompareButton({ id, on, text, className }: { id: number; on: boolean; text?: boolean; className: string }) {
  const label = on ? "Remove from compare" : "Add to compare";
  return (
    <ActionButton action={() => toggleCompare(id)} label={text ? undefined : label} pressed={on} className={className} link={on ? undefined : { href: "/compare", label: "Compare" }}>
      <Scale size={19} /> {text && (on ? "Comparing" : "Compare")}
    </ActionButton>
  );
}
