import type { Metadata } from "next";
import { EnquiryForm } from "@/components/shop/enquiry-form";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Bulk orders" };

export default async function Bulk({ searchParams }: { searchParams: Promise<{ product?: string; logo?: string }> }) {
  const user = await getUser();
  const { product, logo } = await searchParams;
  const p = typeof product === "string" ? await db.product.findFirst({ where: { slug: product, active: true }, select: { name: true } }) : null;
  return (
    <div className="wrap grid gap-10 pt-8 md:grid-cols-[1fr_1.3fr] md:pt-14 lg:gap-20">
      <div>
        <h1 className="h1 mb-4">Bulk and business orders</h1>
        <p className="mb-6 text-lg">Laptop bags for a new team, school bags for a whole class, or bags with your logo for an event. Tell us what you need and we will reply with options and prices.</p>
        <h2 className="h3 mb-3">Helpful things to include</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-soft marker:text-aqua"><li>Which bags you like</li><li>The date you need them by</li><li>Your budget per piece</li><li>Any logo, name or message to add</li></ul>
      </div>
      <EnquiryForm type="BULK" user={user} message={p ? `I would like a bulk price for: ${p.name}${logo ? ", with our logo printed on it" : ""}.\n` : undefined} />
    </div>
  );
}
