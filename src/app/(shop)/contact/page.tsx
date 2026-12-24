import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/shop/enquiry-form";
import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function Contact() {
  const [user, s] = await Promise.all([getUser(), getSettings()]);
  return (
    <div className="wrap grid gap-10 pt-8 md:grid-cols-[1fr_1.3fr] md:pt-14 lg:gap-20">
      <div>
        <h1 className="h1 mb-4">Contact us</h1>
        <p className="mb-6 text-lg">Questions about an order, a custom piece or anything else. Write to us and we will reply by email.</p>
        <dl className="space-y-4">
          {([["Email", <a key="e" className="link break-all" href={`mailto:${s.email}`}>{s.email}</a>], ["Phone", <a key="p" className="link" href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a>], ["Hours", s.hours], ["Address", s.address]] as const).filter(([k]) => (k === "Email" ? s.email : k === "Phone" ? s.phone : k === "Hours" ? s.hours : s.address)).map(([k, v]) => <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="text-lg">{v}</dd></div>)}
        </dl>
        <p className="mt-8">Ordering for a team or an event? <Link href="/bulk-enquiry" className="link">Send a bulk enquiry</Link></p>
      </div>
      <EnquiryForm type="CONTACT" user={user} />
    </div>
  );
}
