import { saveSettings } from "@/app/actions/admin";
import { ColorField } from "@/components/admin/color-field";
import { Title } from "@/components/admin/parts";
import { ActionForm, Field, Submit, TextArea } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage() {
  await requireAdmin();
  const s = await getSettings();
  const group = "panel grid gap-4 sm:grid-cols-2";
  return (
    <>
      <Title>Settings</Title>
      <ActionForm action={saveSettings} className="max-w-3xl space-y-6">
        <section className={group}>
          <h2 className="h3 sm:col-span-2">Brand</h2>
          <Field name="brandName" label="Brand name" defaultValue={s.brandName} />
          <Field name="tagline" label="Tagline" defaultValue={s.tagline} />
          <Field name="established" label="Established" defaultValue={s.established} />
          <div className="hidden sm:block" />
          <ColorField name="colorPrimary" label="Main colour (text and buttons)" value={s.colorPrimary} />
          <ColorField name="colorAccent" label="Accent colour" value={s.colorAccent} />
          <Field name="announcement" label="Top bar message" hint="Leave empty to hide the bar." defaultValue={s.announcement} className="sm:col-span-2" />
          <TextArea name="metaDescription" label="Description for search engines" rows={2} defaultValue={s.metaDescription} className="sm:col-span-2" />
        </section>
        <section className={group}>
          <h2 className="h3 sm:col-span-2">Contact details</h2>
          <Field name="email" label="Email (leave empty to hide)" defaultValue={s.email} />
          <Field name="phone" label="Phone" defaultValue={s.phone} />
          <Field name="address" label="Address" defaultValue={s.address} className="sm:col-span-2" />
          <Field name="hours" label="Opening hours (leave empty to hide)" defaultValue={s.hours} className="sm:col-span-2" />
          <Field name="instagram" label="Instagram link" placeholder="https://" defaultValue={s.instagram} />
          <Field name="facebook" label="Facebook link" placeholder="https://" defaultValue={s.facebook} />
          <Field name="whatsapp" label="WhatsApp link" placeholder="https://wa.me/" defaultValue={s.whatsapp} />
        </section>
        <section className={group}>
          <h2 className="h3 sm:col-span-2">Delivery and stock</h2>
          <Field name="shippingFee" label="Delivery fee ₹" inputMode="numeric" defaultValue={s.shippingFee} />
          <Field name="freeShippingAbove" label="Free delivery above ₹" inputMode="numeric" defaultValue={s.freeShippingAbove} />
          <Field name="lowStockAt" label="Low stock warning at" inputMode="numeric" defaultValue={s.lowStockAt} />
        </section>
        <Submit busy="Saving">Save settings</Submit>
      </ActionForm>
    </>
  );
}
