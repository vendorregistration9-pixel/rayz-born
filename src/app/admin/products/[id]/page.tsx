import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct, saveProduct } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { ImageInput } from "@/components/admin/image-input";
import { Title } from "@/components/admin/parts";
import { PriceFields } from "@/components/admin/price-fields";
import { VariantEditor } from "@/components/admin/variant-editor";
import { ActionForm, Check, Field, Select, Submit, TextArea } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseImages } from "@/lib/format";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === "new" ? null : await db.product.findUnique({ where: { id: Number(id) || 0 }, include: { variants: { orderBy: [{ sort: "asc" }, { id: "asc" }] } } });
  if (id !== "new" && !p) notFound();
  const cats = await db.category.findMany({ orderBy: { sort: "asc" } });
  return (
    <>
      <Title back="/admin/products" action={p?.active && <Link href={`/product/${p.slug}`} className="btn btn-sm btn-line">View in shop</Link>}>{p ? p.name : "Add product"}</Title>
      <ActionForm action={saveProduct.bind(null, p?.id ?? null)} className="max-w-3xl space-y-6">
        <div className="panel grid gap-4 sm:grid-cols-2">
          <Field name="name" label="Name" defaultValue={p?.name} maxLength={120} className="sm:col-span-2" />
          <TextArea name="description" label="Description" defaultValue={p?.description} className="sm:col-span-2" />
          <TextArea name="details" label="Details" hint="One point per line." defaultValue={p?.details} className="sm:col-span-2" />
          <Select name="categoryId" label="Category" defaultValue={p?.categoryId ?? ""}><option value="" disabled>Choose a category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        </div>
        <div className="panel"><ImageInput name="images" label="Images" max={8} value={p ? parseImages(p.images) : []} hint="The first image is the main one. JPG, PNG, WebP or GIF, up to 5 MB each." /></div>
        <div className="panel grid gap-4 sm:grid-cols-2"><PriceFields mrp={p?.mrp} discount={p?.discount} /></div>
        <div className="panel space-y-4">
          <h2 className="h3">Options and stock</h2>
          <p className="text-soft">Keep one option if the product has no sizes or colours.</p>
          <Field name="optionLabel" label="What do the options describe?" hint="For example Size, Colour or Pack." defaultValue={p?.optionLabel ?? "Option"} className="max-w-xs" />
          <VariantEditor value={p?.variants ?? []} />
        </div>
        <Check name="active" label="Show this product in the shop" defaultChecked={p?.active ?? true} />
        <div className="flex flex-wrap gap-3"><Submit busy="Saving">Save product</Submit>{p && <ActionButton action={deleteProduct.bind(null, p.id)} confirm={`Delete ${p.name}? Its reviews are deleted too. Past orders keep their details.`} confirmLabel="Delete product" className="btn btn-bad">Delete</ActionButton>}</div>
      </ActionForm>
    </>
  );
}
