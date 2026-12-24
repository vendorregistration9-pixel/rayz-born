import { notFound } from "next/navigation";
import { saveBanner } from "@/app/actions/admin";
import { ImageInput } from "@/components/admin/image-input";
import { Title } from "@/components/admin/parts";
import { ActionForm, Check, Field, Select, Submit } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditBanner({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const b = id === "new" ? null : await db.banner.findUnique({ where: { id: Number(id) || 0 } });
  if (id !== "new" && !b) notFound();
  const count = await db.banner.count();
  return (
    <>
      <Title back="/admin/homepage">{b ? "Edit banner" : "Add banner"}</Title>
      <ActionForm action={saveBanner.bind(null, b?.id ?? null)} className="panel max-w-2xl space-y-4">
        <Field name="title" label="Heading" defaultValue={b?.title} maxLength={80} />
        <Field name="subtitle" label="Text (optional)" defaultValue={b?.subtitle} maxLength={200} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="buttonText" label="Button text" defaultValue={b?.buttonText ?? "Shop now"} />
          <Field name="link" label="Button link" hint="A page on this site, like /shop?sale=1" defaultValue={b?.link ?? "/shop"} />
          <Select name="theme" label="Background" defaultValue={b?.theme ?? "aqua"}><option value="aqua">Aqua</option><option value="light">Light aqua</option><option value="navy">Navy</option></Select>
          <Field name="sort" label="Position" hint="Lower numbers show first." inputMode="numeric" defaultValue={b?.sort ?? count} />
        </div>
        <ImageInput name="image" label="Image" value={b?.image ? [b.image] : []} hint="A cut-out PNG or WebP with a clear background looks best. Up to 5 MB." />
        <Check name="active" label="Show this banner" defaultChecked={b?.active ?? true} />
        <Submit busy="Saving">Save banner</Submit>
      </ActionForm>
    </>
  );
}
