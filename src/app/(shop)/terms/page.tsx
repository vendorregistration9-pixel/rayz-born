import type { Metadata } from "next";
import { TextPage } from "@/components/shop/text-page";
import { terms } from "@/config/content";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Page() {
  return <TextPage page={terms} />;
}
