import { notFound } from "next/navigation";
import { saveSection } from "@/app/actions/admin";
import { ImageInput } from "@/components/admin/image-input";
import { Title } from "@/components/admin/parts";
import { ActionForm, Check, Field, Submit, TextArea } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { toLocalInput } from "@/lib/form";

export default async function EditSection({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const s = await db.homeSection.findUnique({ where: { key: (await params).key } });
  if (!s) notFound();
  const image = s.key === "offer" || s.key === "story";
  return (
    <>
      <Title back="/admin/homepage">Edit section</Title>
      <ActionForm action={saveSection.bind(null, s.key)} className="panel max-w-2xl space-y-4">
        <Field name="title" label="Heading" defaultValue={s.title} maxLength={100} />
        <TextArea name="subtitle" label="Text (optional)" rows={3} defaultValue={s.subtitle} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="buttonText" label="Button text (optional)" defaultValue={s.buttonText} />
          <Field name="link" label="Button link (optional)" defaultValue={s.link} />
          {s.key === "offer" && <Field name="endsAt" label="Offer ends (Indian time)" type="datetime-local" hint="The banner hides itself after this time." defaultValue={toLocalInput(s.endsAt)} />}
          <Field name="sort" label="Position" hint="Lower numbers show first." inputMode="numeric" defaultValue={s.sort} />
        </div>
        {image && <ImageInput name="image" label="Image" value={s.image ? [s.image] : []} />}
        <Check name="enabled" label="Show this section" defaultChecked={s.enabled} />
        <Submit busy="Saving">Save section</Submit>
      </ActionForm>
    </>
  );
}
