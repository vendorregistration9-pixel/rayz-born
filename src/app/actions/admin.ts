"use server";

import { revalidatePath } from "next/cache";
import { defaultSettings, ORDER_STEPS, PHOTO_SERVER, type Settings } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { done, fail, Form, type Result } from "@/lib/form";
import { safeLink, salePrice, slugify } from "@/lib/format";
import { cancelOrderById } from "@/lib/orders";

const refresh = () => revalidatePath("/", "layout");

/** Accept only images from this site or the brand photo server */
const okImage = (s: string) => !s.includes("..") && (/^\/(images|uploads)\/[\w./-]+$/.test(s) || (s.startsWith(PHOTO_SERVER) && /^[\w./-]+$/.test(s.slice(PHOTO_SERVER.length))));
function readImages(f: Form, key: string): string[] {
  try {
    const v: unknown = JSON.parse(f.raw(key) || "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && okImage(x)).slice(0, 8) : [];
  } catch {
    return [];
  }
}

async function freeSlug(name: string, id: number, taken: (slug: string) => Promise<{ id: number } | null>) {
  const base = slugify(name);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const row = await taken(slug);
    if (!row || row.id === id) return slug;
  }
}

// ---------------- Products ----------------

export async function saveProduct(id: number | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const f = new Form(fd);
  const name = f.text("name", "a product name", { max: 120 });
  const description = f.text("description", "a description", { max: 3000 });
  const details = f.text("details", "details", { max: 2000, optional: true });
  const optionLabel = f.text("optionLabel", "an option label", { max: 30, optional: true }) || "Option";
  const categoryId = Number(f.raw("categoryId"));
  if (!(await db.category.findUnique({ where: { id: categoryId || 0 } }))) f.errors.categoryId = "Choose a category.";
  const mrp = f.int("mrp", "the price", { min: 1, max: 1000000 });
  const discount = f.int("discount", "the discount", { min: 0, max: 90 });
  const images = readImages(f, "images");

  type V = { id: number | null; name: string; priceDelta: number; stock: number };
  let variants: V[] = [];
  try {
    const raw = JSON.parse(f.raw("variants")) as Record<string, unknown>[];
    variants = raw.map((v) => ({
      id: Number(v.id) || null, name: String(v.name ?? "").trim().slice(0, 60),
      priceDelta: v.priceDelta === "" ? 0 : Number(v.priceDelta), stock: v.stock === "" ? NaN : Number(v.stock),
    }));
  } catch {
    f.errors.variants = "Add at least one option.";
  }
  if (!f.errors.variants) {
    const names = variants.map((v) => v.name.toLowerCase());
    if (!variants.length || variants.length > 20) f.errors.variants = "Add between 1 and 20 options.";
    else if (names.some((n) => !n)) f.errors.variants = "Give every option a name.";
    else if (new Set(names).size !== names.length) f.errors.variants = "Two options have the same name.";
    else if (variants.some((v) => !Number.isInteger(v.stock) || v.stock < 0 || v.stock > 100000)) f.errors.variants = "Stock must be a whole number, 0 or more.";
    else if (variants.some((v) => !Number.isInteger(v.priceDelta) || mrp + v.priceDelta < 1)) f.errors.variants = "Extra price must be a whole number and the total must stay above zero.";
  }
  if (f.bad) return f.fail();

  const slug = await freeSlug(name, id ?? 0, (s) => db.product.findUnique({ where: { slug: s }, select: { id: true } }));
  const data = { name, slug, description, details, optionLabel, categoryId, mrp, discount, price: salePrice(mrp, discount), images: JSON.stringify(images), active: f.bool("active") };
  const row = (v: V, sort: number) => ({ name: v.name, priceDelta: v.priceDelta, stock: v.stock, sort });
  if (id) {
    if (!(await db.product.findUnique({ where: { id } }))) return fail("This product was deleted.");
    await db.$transaction(async (tx) => {
      await tx.product.update({ where: { id }, data });
      const keep = variants.flatMap((v) => (v.id ? [v.id] : []));
      await tx.variant.deleteMany({ where: { productId: id, id: { notIn: keep } } });
      for (const [i, v] of variants.entries()) {
        if (v.id) await tx.variant.updateMany({ where: { id: v.id, productId: id }, data: row(v, i) });
        else await tx.variant.create({ data: { ...row(v, i), productId: id } });
      }
    });
  } else await db.product.create({ data: { ...data, variants: { create: variants.map(row) } } });
  refresh();
  return done("Product saved.", "/admin/products");
}

export async function deleteProduct(id: number): Promise<Result> {
  await requireAdmin();
  await db.product.deleteMany({ where: { id } });
  refresh();
  return done("Product deleted.", "/admin/products");
}

// ---------------- Categories ----------------

export async function saveCategory(id: number | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const f = new Form(fd);
  const name = f.text("name", "a category name", { max: 60 });
  const description = f.text("description", "a description", { max: 300, optional: true });
  const sort = f.int("sort", "the position", { max: 999 });
  if (f.bad) return f.fail();
  const slug = await freeSlug(name, id ?? 0, (s) => db.category.findUnique({ where: { slug: s }, select: { id: true } }));
  const data = { name, description, sort, slug, image: readImages(f, "image")[0] ?? "" };
  if (id) await db.category.updateMany({ where: { id }, data });
  else await db.category.create({ data });
  refresh();
  return done("Category saved.", "/admin/categories");
}

export async function deleteCategory(id: number): Promise<Result> {
  await requireAdmin();
  const n = await db.product.count({ where: { categoryId: id } });
  if (n) return fail(`This category has ${n} product${n > 1 ? "s" : ""}. Move or delete them first.`);
  await db.category.deleteMany({ where: { id } });
  refresh();
  return done("Category deleted.", "/admin/categories");
}

// ---------------- Orders ----------------

export async function advanceOrder(id: number, to: string): Promise<Result> {
  await requireAdmin();
  const order = await db.order.findUnique({ where: { id } });
  if (!order) return fail("Order not found.");
  if (to === "Cancelled") {
    if (!(await cancelOrderById(id, ["Placed", "Packed", "Shipped"], "Cancelled by the shop"))) return fail("This order can no longer be cancelled.");
    refresh();
    return done("Order cancelled. Stock is back.");
  }
  const next = ORDER_STEPS[ORDER_STEPS.indexOf(order.status as (typeof ORDER_STEPS)[number]) + 1];
  if (order.status === "Cancelled" || !next || next !== to) return fail("The order status changed. Refresh and try again.");
  if (order.paymentMethod === "ONLINE" && order.paymentStatus !== "Paid") return fail("This online order is not paid yet, so it cannot be packed.");
  const { count } = await db.order.updateMany({
    where: { id, status: order.status },
    data: { status: next, ...(next === "Delivered" && order.paymentMethod === "COD" ? { paymentStatus: "Paid" } : {}) },
  });
  if (!count) return fail("The order status changed. Refresh and try again.");
  await db.orderEvent.create({ data: { orderId: id, status: next } });
  refresh();
  return done(`Order marked as ${next.toLowerCase()}.`);
}

export async function markRefunded(id: number): Promise<Result> {
  await requireAdmin();
  await db.order.updateMany({ where: { id, paymentStatus: "Refund due" }, data: { paymentStatus: "Refunded" } });
  refresh();
  return done("Marked as refunded.");
}

// ---------------- Users ----------------

export async function setBlocked(id: number, blocked: boolean): Promise<Result> {
  await requireAdmin();
  const u = await db.user.findUnique({ where: { id } });
  if (!u) return fail("User not found.");
  if (u.role === "ADMIN") return fail("Admin accounts cannot be blocked here.");
  await db.user.update({ where: { id }, data: { blocked } });
  if (blocked) await db.session.deleteMany({ where: { userId: id } });
  refresh();
  return done(blocked ? `${u.name} is blocked and logged out.` : `${u.name} is unblocked.`);
}

// ---------------- Banners and homepage ----------------

export async function saveBanner(id: number | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const f = new Form(fd);
  const data = {
    title: f.text("title", "a heading", { max: 80 }),
    subtitle: f.text("subtitle", "a line of text", { max: 200, optional: true }),
    buttonText: f.text("buttonText", "the button text", { max: 40 }),
    link: safeLink(f.text("link", "a link", { max: 300 })),
    theme: f.oneOf("theme", ["aqua", "light", "navy"] as const, "a background"),
    sort: f.int("sort", "the position", { max: 999 }),
    image: readImages(f, "image")[0] ?? "",
    active: f.bool("active"),
  };
  if (f.bad) return f.fail();
  if (id) await db.banner.updateMany({ where: { id }, data });
  else await db.banner.create({ data });
  refresh();
  return done("Banner saved.", "/admin/homepage");
}

export async function deleteBanner(id: number): Promise<Result> {
  await requireAdmin();
  await db.banner.deleteMany({ where: { id } });
  refresh();
  return done("Banner deleted.", "/admin/homepage");
}

export async function saveSection(key: string, fd: FormData): Promise<Result> {
  await requireAdmin();
  const f = new Form(fd);
  const link = f.text("link", "a link", { max: 300, optional: true });
  const data = {
    title: f.text("title", "a heading", { max: 100 }),
    subtitle: f.text("subtitle", "text", { max: 600, optional: true }),
    buttonText: f.text("buttonText", "button text", { max: 40, optional: true }),
    link: link && safeLink(link),
    sort: f.int("sort", "the position", { max: 999 }),
    enabled: f.bool("enabled"),
    ...(fd.has("image") ? { image: readImages(f, "image")[0] ?? "" } : {}),
    ...(fd.has("endsAt") ? { endsAt: f.date("endsAt") } : {}),
  };
  if (f.bad) return f.fail();
  await db.homeSection.updateMany({ where: { key }, data });
  refresh();
  return done("Section saved.", "/admin/homepage");
}

// ---------------- Coupons ----------------

export async function saveCoupon(id: number | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const f = new Form(fd);
  const code = f.raw("code").toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(code)) f.errors.code = "Use 3 to 20 letters and numbers, no spaces.";
  const type = f.oneOf("type", ["PERCENT", "FLAT"] as const, "a type");
  const data = {
    code, type,
    value: f.int("value", "the discount", { min: 1, max: type === "PERCENT" ? 90 : 100000 }),
    minOrder: f.optionalInt("minOrder", "the minimum order") ?? 0,
    maxDiscount: f.optionalInt("maxDiscount", "the maximum discount", { min: 1 }),
    usageLimit: f.optionalInt("usageLimit", "the usage limit", { min: 1 }),
    expiresAt: f.date("expiresAt"),
    active: f.bool("active"),
  };
  if (f.bad) return f.fail();
  const same = await db.coupon.findUnique({ where: { code } });
  if (same && same.id !== id) return fail("Check the highlighted fields.", { code: "This code already exists." });
  if (id) await db.coupon.updateMany({ where: { id }, data });
  else await db.coupon.create({ data });
  refresh();
  return done("Coupon saved.", "/admin/coupons");
}

export async function setCouponActive(id: number, active: boolean): Promise<Result> {
  await requireAdmin();
  await db.coupon.updateMany({ where: { id }, data: { active } });
  refresh();
  return done(active ? "Coupon is on." : "Coupon is off.");
}

// ---------------- Enquiries ----------------

export async function setResolved(id: number, resolved: boolean): Promise<Result> {
  await requireAdmin();
  await db.enquiry.updateMany({ where: { id }, data: { resolved } });
  refresh();
  return done(resolved ? "Marked as resolved." : "Moved back to open.");
}

// ---------------- Settings ----------------

export async function saveSettings(fd: FormData): Promise<Result> {
  await requireAdmin();
  const f = new Form(fd);
  const out = {} as Settings;
  for (const key of Object.keys(defaultSettings) as (keyof Settings)[]) out[key] = f.text(key, "a value", { max: 300, optional: true });
  for (const k of ["brandName", "tagline", "established"] as const) if (!out[k]) f.errors[k] = "This cannot be empty.";
  for (const k of ["colorPrimary", "colorAccent"] as const) if (!/^#[0-9a-fA-F]{6}$/.test(out[k])) f.errors[k] = "Use a colour like #2A3142.";
  for (const k of ["shippingFee", "freeShippingAbove", "lowStockAt"] as const) f.int(k, "a value", { max: 1000000 });
  for (const k of ["instagram", "facebook", "whatsapp"] as const) if (out[k] && !/^https:\/\/\S+$/.test(out[k])) f.errors[k] = "Use a full link starting with https://";
  if (f.bad) return f.fail();
  await db.$transaction(Object.entries(out).map(([key, value]) => db.setting.upsert({ where: { key }, update: { value }, create: { key, value } })));
  refresh();
  return done("Settings saved.");
}
