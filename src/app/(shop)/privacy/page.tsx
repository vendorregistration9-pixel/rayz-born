import type { Metadata } from "next";
import { TextPage } from "@/components/shop/text-page";
import { privacy } from "@/config/content";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return <TextPage page={privacy} />;
}
