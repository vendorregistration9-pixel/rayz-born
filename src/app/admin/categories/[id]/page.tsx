import { notFound } from "next/navigation";
import { saveCategory } from "@/app/actions/admin";
import { ImageInput } from "@/components/admin/image-input";
import { Title } from "@/components/admin/parts";
import { ActionForm, Field, Submit, TextArea } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditCategory({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const c = id === "new" ? null : await db.category.findUnique({ where: { id: Number(id) || 0 } });
  if (id !== "new" && !c) notFound();
  const count = await db.category.count();
  return (
    <>
      <Title back="/admin/categories">{c ? c.name : "Add category"}</Title>
      <ActionForm action={saveCategory.bind(null, c?.id ?? null)} className="panel max-w-xl space-y-4">
        <Field name="name" label="Name" defaultValue={c?.name} maxLength={60} />
        <TextArea name="description" label="Description (optional)" rows={2} defaultValue={c?.description} />
        <Field name="sort" label="Position" hint="Lower numbers show first." inputMode="numeric" defaultValue={c?.sort ?? count} className="max-w-32" />
        <ImageInput name="image" label="Image" value={c?.image ? [c.image] : []} />
        <Submit busy="Saving">Save category</Submit>
      </ActionForm>
    </>
  );
}
