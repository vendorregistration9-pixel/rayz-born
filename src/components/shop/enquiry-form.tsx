"use client";

import { useState } from "react";
import { sendEnquiry } from "@/app/actions/shop";
import { ActionForm, Field, Submit, TextArea } from "@/components/form";

export function EnquiryForm({ type, user, message }: { message?: string; type: "CONTACT" | "BULK"; user: { name: string; email: string; phone: string } | null }) {
  const [sent, setSent] = useState("");
  const bulk = type === "BULK";
  if (sent)
    return (
      <div className="panel" role="status">
        <h2 className="h3 mb-2">Thank you</h2>
        <p className="mb-5">{sent}</p>
        <button type="button" className="btn btn-line" onClick={() => setSent("")}>Send another</button>
      </div>
    );
  return (
    <ActionForm action={sendEnquiry.bind(null, type)} onDone={(r) => r.ok && setSent(r.message ?? "Sent.")} className="panel">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label="Your name" autoComplete="name" defaultValue={user?.name} />
        <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={user?.email} />
        <Field name="phone" label={bulk ? "Mobile number" : "Mobile number (optional)"} type="tel" autoComplete="tel" defaultValue={user?.phone} />
        {bulk && <Field name="company" label="Company or event" autoComplete="organization" />}
        {bulk && <Field name="quantity" label="Quantity (10 or more)" inputMode="numeric" />}
        <TextArea name="message" label={bulk ? "What do you need, and by when?" : "Message"} rows={5} maxLength={2000} defaultValue={message} className="sm:col-span-2" />
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <Submit busy="Sending" className="btn btn-main mt-5">{bulk ? "Send enquiry" : "Send message"}</Submit>
    </ActionForm>
  );
}
