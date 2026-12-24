import type { Metadata } from "next";
import { LogoStudio } from "@/components/shop/logo-studio";
import { Empty } from "@/components/ui";
import { getLogoBags } from "@/lib/products";

export const metadata: Metadata = { title: "See your logo on a bag" };

export default async function LogoPreview({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams;
  const bags = await getLogoBags();
  if (!bags.length) return <Empty title="No bags to preview right now" text="Send us a bulk enquiry and we will help you with logo printing." href="/bulk-enquiry" action="Send an enquiry" />;
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="h1 mb-3">See your logo on a bag</h1>
      <p className="mb-8 max-w-xl text-lg text-soft">Add your logo or type a name, and place it on a real Rayz Born bag.</p>
      <LogoStudio bags={bags} start={bags.find((b) => b.slug === product)?.slug ?? bags[0].slug} />
    </div>
  );
}
