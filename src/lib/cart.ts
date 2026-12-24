import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { MAX_QTY } from "@/config/site";
import type { Coupon } from "@/generated/prisma/client";
import { cookieOptions, getUser } from "./auth";
import { db } from "./db";
import { inr, parseImages, salePrice } from "./format";
import { getSettings } from "./settings";

const COOKIE = "rb_cart";

async function findCartId() {
  const user = await getUser();
  if (user) return (await db.cart.findUnique({ where: { userId: user.id } }))?.id ?? null;
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  return (await db.cart.findFirst({ where: { id, userId: null } }))?.id ?? null;
}

/** Use only inside server actions, because it may set a cookie */
export async function getOrCreateCartId() {
  const found = await findCartId();
  if (found) return found;
  const user = await getUser();
  const id = randomUUID();
  await db.cart.create({ data: { id, userId: user?.id } });
  if (!user) (await cookies()).set(COOKIE, id, cookieOptions(60));
  return id;
}

/** After login, move anything from the guest cart into the customer's cart */
export async function mergeGuestCart(userId: number) {
  const jar = await cookies();
  const guestId = jar.get(COOKIE)?.value;
  if (!guestId) return;
  const guest = await db.cart.findFirst({ where: { id: guestId, userId: null }, include: { items: { include: { variant: true } } } });
  if (guest) {
    const mine = await db.cart.findUnique({ where: { userId }, include: { items: true } });
    if (!mine) await db.cart.update({ where: { id: guest.id }, data: { userId } });
    else {
      for (const it of guest.items) {
        const have = mine.items.find((m) => m.variantId === it.variantId)?.qty ?? 0;
        const qty = Math.min(have + it.qty, it.variant.stock, MAX_QTY);
        if (qty > 0)
          await db.cartItem.upsert({
            where: { cartId_variantId: { cartId: mine.id, variantId: it.variantId } },
            update: { qty },
            create: { cartId: mine.id, variantId: it.variantId, qty },
          });
      }
      if (!mine.couponCode && guest.couponCode) await db.cart.update({ where: { id: mine.id }, data: { couponCode: guest.couponCode } });
      await db.cart.delete({ where: { id: guest.id } });
    }
  }
  jar.delete(COOKIE);
}

export function checkCoupon(c: Coupon | null, subtotal: number): { discount: number; error?: string } {
  if (!c || !c.active) return { discount: 0, error: "This coupon is not valid." };
  if (c.expiresAt && c.expiresAt < new Date()) return { discount: 0, error: "This coupon has expired." };
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return { discount: 0, error: "This coupon has been fully used." };
  if (subtotal < c.minOrder) return { discount: 0, error: `Add items worth ${inr(c.minOrder - subtotal)} more to use ${c.code}.` };
  let d = c.type === "PERCENT" ? Math.round((subtotal * c.value) / 100) : c.value;
  if (c.maxDiscount !== null) d = Math.min(d, c.maxDiscount);
  return { discount: Math.min(d, subtotal) };
}

export const getCart = cache(async () => {
  const id = await findCartId();
  const cart = id
    ? await db.cart.findUnique({
        where: { id },
        include: { items: { orderBy: { id: "asc" }, include: { variant: { include: { product: { include: { _count: { select: { variants: true } } } } } } } } },
      })
    : null;
  const s = await getSettings();
  const items = (cart?.items ?? []).map((i) => {
    const { variant: v } = i;
    const p = v.product;
    const mrp = p.mrp + v.priceDelta;
    const price = salePrice(mrp, p.discount);
    const problem = !p.active
      ? "No longer available. Remove it to continue."
      : v.stock === 0
        ? "Out of stock. Remove it to continue."
        : i.qty > v.stock
          ? `Only ${v.stock} left. Lower the quantity to continue.`
          : null;
    return {
      id: i.id, qty: i.qty, variantId: v.id, productId: p.id, slug: p.slug, name: p.name,
      variantName: p._count.variants > 1 ? v.name : "", image: parseImages(p.images)[0] ?? "/images/placeholder.svg",
      mrp, price, stock: v.stock, line: price * i.qty, problem,
    };
  });
  const subtotal = items.reduce((t, i) => t + i.line, 0);
  const count = items.reduce((t, i) => t + i.qty, 0);
  let coupon: { code: string; discount: number; error?: string } | null = null;
  if (cart?.couponCode && items.length) {
    const c = await db.coupon.findUnique({ where: { code: cart.couponCode } });
    coupon = { code: cart.couponCode, ...checkCoupon(c, subtotal) };
  }
  const discount = coupon?.discount ?? 0;
  const freeAbove = Number(s.freeShippingAbove);
  const shipping = !items.length || subtotal - discount >= freeAbove ? 0 : Number(s.shippingFee);
  return {
    id, items, count, subtotal, coupon, discount, shipping, freeAbove,
    total: subtotal - discount + shipping,
    hasProblem: items.some((i) => i.problem),
  };
});

export type CartView = Awaited<ReturnType<typeof getCart>>;
