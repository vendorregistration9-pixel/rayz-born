import type { Metadata } from "next";
import { TextPage } from "@/components/shop/text-page";
import { returns } from "@/config/content";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function Page() {
  return <TextPage page={returns} />;
}
