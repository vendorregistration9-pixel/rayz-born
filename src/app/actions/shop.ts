"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MAX_COMPARE, MAX_QTY, STATES } from "@/config/site";
import { cookieOptions, getUser, requireUser } from "@/lib/auth";
import { checkCoupon, getCart, getOrCreateCartId } from "@/lib/cart";
import { db } from "@/lib/db";
import { done, fail, Form, type Result } from "@/lib/form";
import { cancelOrderById } from "@/lib/orders";
import { getCompareIds, refreshRating } from "@/lib/products";

const refresh = () => revalidatePath("/", "layout");
const isId = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n > 0;

// ---------------- Cart ----------------

export async function addToCart(variantId: number, qty: number): Promise<Result> {
  if (!isId(variantId) || !isId(qty)) return fail("Choose an option and quantity.");
  const v = await db.variant.findUnique({ where: { id: variantId }, include: { product: true } });
  if (!v || !v.product.active) return fail("This product is no longer available.");
  if (v.stock < 1) return fail("This option is out of stock.");
  const cartId = await getOrCreateCartId();
  const where = { cartId_variantId: { cartId, variantId } };
  const have = (await db.cartItem.findUnique({ where }))?.qty ?? 0;
  const next = Math.min(have + qty, v.stock, MAX_QTY);
  if (next === have) return fail(have >= MAX_QTY ? `You can buy up to ${MAX_QTY} of one item.` : `You already have all ${v.stock} left in your cart.`);
  await db.cartItem.upsert({ where, update: { qty: next }, create: { cartId, variantId, qty: next } });
  refresh();
  return done(next < have + qty ? `Added. Only ${next} can go in one cart.` : `${v.product.name} added to cart.`);
}

export async function setCartQty(itemId: number, qty: number): Promise<Result> {
  if (!isId(itemId) || !isId(qty)) return fail("Choose a valid quantity.");
  const cart = await getCart();
  const item = cart.items.find((i) => i.id === itemId);
  if (!item) return fail("This item is no longer in your cart.");
  const q = Math.min(qty, MAX_QTY, Math.max(item.stock, 1));
  await db.cartItem.update({ where: { id: itemId }, data: { qty: q } });
  refresh();
  return q < qty ? fail(q === MAX_QTY ? `You can buy up to ${MAX_QTY} of one item.` : `Only ${item.stock} left in stock.`) : done();
}

export async function removeCartItem(itemId: number): Promise<Result> {
  const cart = await getCart();
  if (!isId(itemId) || !cart.id) return fail("This item is no longer in your cart.");
  await db.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  refresh();
  return done("Removed from cart.");
}

export async function applyCoupon(fd: FormData): Promise<Result> {
  const code = new Form(fd).raw("code").toUpperCase();
  if (!code) return fail("Enter a coupon code.", { code: "Enter a coupon code." });
  const cart = await getCart();
  if (!cart.id || !cart.items.length) return fail("Your cart is empty.");
  const c = await db.coupon.findUnique({ where: { code } });
  const { error } = checkCoupon(c, cart.subtotal);
  if (error) return fail(error, { code: error });
  await db.cart.update({ where: { id: cart.id }, data: { couponCode: code } });
  refresh();
  return done(`${code} applied.`);
}

export async function removeCoupon(): Promise<Result> {
  const cart = await getCart();
  if (cart.id) await db.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
  refresh();
  return done("Coupon removed.");
}

// ---------------- Wishlist and compare ----------------

export async function toggleWishlist(productId: number): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in to save products to your wishlist.", redirect: "/login?next=/wishlist" };
  if (!isId(productId) || !(await db.product.findUnique({ where: { id: productId } }))) return fail("This product is no longer available.");
  const key = { userId: user.id, productId };
  const { count } = await db.wishlistItem.deleteMany({ where: key });
  if (!count) await db.wishlistItem.create({ data: key });
  refresh();
  return done(count ? "Removed from wishlist." : "Saved to wishlist.");
}

export async function toggleCompare(productId: number): Promise<Result> {
  if (!isId(productId)) return fail("This product is no longer available.");
  const ids = await getCompareIds();
  const has = ids.includes(productId);
  if (!has && ids.length >= MAX_COMPARE) return fail(`You can compare up to ${MAX_COMPARE} products. Remove one first.`);
  const next = has ? ids.filter((i) => i !== productId) : [...ids, productId];
  (await cookies()).set("rb_compare", next.join("."), cookieOptions(30));
  refresh();
  return done(has ? "Removed from compare." : "Added to compare.");
}

export async function clearCompare(): Promise<Result> {
  (await cookies()).delete("rb_compare");
  refresh();
  return done("Compare list cleared.");
}

// ---------------- Enquiries ----------------

export async function sendEnquiry(type: "CONTACT" | "BULK", fd: FormData): Promise<Result> {
  const bulk = type === "BULK";
  const f = new Form(fd);
  if (f.raw("website")) return done("Thank you. We have received your message."); // hidden field, only bots fill it
  const data = {
    type: bulk ? "BULK" : "CONTACT",
    name: f.text("name", "your name", { max: 100 }),
    email: f.email(),
    phone: f.phone("phone", !bulk),
    company: bulk ? f.text("company", "your company or event", { max: 150 }) : "",
    quantity: bulk ? f.int("quantity", "a quantity", { min: 10, max: 100000 }) : null,
    message: f.text("message", "a message", { min: 10, max: 2000 }),
  };
  if (f.bad) return f.fail();
  await db.enquiry.create({ data });
  return done(bulk ? "Enquiry sent. We will reply with options and prices." : "Message sent. We will reply by email.");
}

// ---------------- Checkout ----------------

class CheckoutError extends Error {}

export async function placeOrder(fd: FormData): Promise<Result> {
  const user = await requireUser("/checkout");
  const f = new Form(fd);
  const cart = await getCart();
  if (!cart.id || !cart.items.length) return fail("Your cart is empty.");
  if (cart.hasProblem) return { ...fail("Some items need your attention."), redirect: "/cart" };
  if (cart.coupon?.error) return fail(`${cart.coupon.error} Remove the coupon to continue.`);

  const method = f.oneOf("payment", ["COD", "ONLINE"] as const, "a payment method");
  const note = f.text("note", "a note", { max: 500, optional: true });
  const choice = f.raw("addressId");
  let address: { name: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string };
  if (choice && choice !== "new") {
    const saved = await db.address.findFirst({ where: { id: Number(choice) || 0, userId: user.id } });
    if (!saved) return fail("Choose a delivery address.");
    address = saved;
  } else {
    address = readAddress(f);
    if (f.bad) return f.fail();
    const count = await db.address.count({ where: { userId: user.id } });
    if (f.bool("saveAddress")) await db.address.create({ data: { ...address, userId: user.id, isDefault: count === 0 } });
  }
  if (f.bad) return f.fail();
  if (f.raw("expectedTotal") !== String(cart.total)) {
    refresh();
    return fail("A price or stock level changed while you were here. Check the new total and place the order again.");
  }

  let to: string;
  try {
    const order = await db.$transaction(async (tx) => {
      const { count } = await tx.cartItem.deleteMany({ where: { cartId: cart.id!, id: { in: cart.items.map((i) => i.id) } } });
      if (count !== cart.items.length) throw new CheckoutError("Your cart changed in another window. Check it and try again.");
      for (const i of cart.items) {
        const r = await tx.variant.updateMany({ where: { id: i.variantId, stock: { gte: i.qty } }, data: { stock: { decrement: i.qty } } });
        if (!r.count) throw new CheckoutError(`${i.name} just sold out or has less stock. Check your cart.`);
      }
      if (cart.coupon) {
        const c = await tx.coupon.findUnique({ where: { code: cart.coupon.code } });
        const again = checkCoupon(c, cart.subtotal);
        if (again.error || again.discount !== cart.discount) throw new CheckoutError(again.error ?? "The coupon changed. Check your total.");
        await tx.coupon.update({ where: { id: c!.id }, data: { usedCount: { increment: 1 } } });
      }
      const created = await tx.order.create({
        data: {
          number: `tmp-${cart.id}-${Date.now()}`, userId: user.id, paymentMethod: method,
          subtotal: cart.subtotal, discount: cart.discount, shipping: cart.shipping, total: cart.total, couponCode: cart.coupon?.code, note,
          shipName: address.name, shipPhone: address.phone, shipLine1: address.line1, shipLine2: address.line2,
          shipCity: address.city, shipState: address.state, shipPincode: address.pincode,
          items: { create: cart.items.map((i) => ({ productId: i.productId, variantId: i.variantId, name: i.name, variantName: i.variantName, image: i.image, price: i.price, qty: i.qty })) },
          events: { create: { status: "Placed" } },
        },
      });
      await tx.cart.update({ where: { id: cart.id! }, data: { couponCode: null } });
      return tx.order.update({ where: { id: created.id }, data: { number: `RB${10000 + created.id}` } });
    });
    to = method === "ONLINE" ? `/checkout/pay/${order.number}` : `/account/orders/${order.number}?new=1`;
  } catch (e) {
    if (e instanceof CheckoutError) {
      refresh();
      return { ...fail(e.message), redirect: "/cart" };
    }
    throw e;
  }
  refresh();
  redirect(to);
}

function readAddress(f: Form) {
  return {
    name: f.text("name", "the full name", { max: 100 }),
    phone: f.phone(),
    line1: f.text("line1", "the house number and street", { max: 200 }),
    line2: f.text("line2", "a landmark", { max: 200, optional: true }),
    city: f.text("city", "the city", { max: 80 }),
    state: f.oneOf("state", STATES, "a state"),
    pincode: (() => {
      const p = f.raw("pincode");
      if (!/^[1-9]\d{5}$/.test(p)) f.errors.pincode = "Enter a 6-digit PIN code.";
      return p;
    })(),
  };
}

/** Demo payment. Replace this with a real gateway (for example Razorpay) later. */
export async function demoPayment(number: string, success: boolean): Promise<Result> {
  const user = await requireUser(`/checkout/pay/${number}`);
  const order = await db.order.findFirst({ where: { number: String(number), userId: user.id } });
  if (!order || order.paymentMethod !== "ONLINE") return fail("Order not found.");
  if (order.paymentStatus === "Paid") return done("This order is already paid.", `/account/orders/${order.number}`);
  if (order.status !== "Placed") return fail("This order can no longer be paid.");
  if (!success) return fail("Payment failed. No money was taken. You can try again.");
  await db.order.updateMany({ where: { id: order.id, status: "Placed", paymentStatus: "Pending" }, data: { paymentStatus: "Paid" } });
  refresh();
  redirect(`/account/orders/${order.number}?new=1`);
}

export async function cancelMyOrder(number: string): Promise<Result> {
  const user = await requireUser("/account/orders");
  const order = await db.order.findFirst({ where: { number: String(number), userId: user.id } });
  if (!order || !(await cancelOrderById(order.id, ["Placed"], "Cancelled by customer"))) return fail("This order can no longer be cancelled.");
  refresh();
  return done("Order cancelled.");
}

// ---------------- Saved addresses ----------------

export async function saveAddress(id: number | null, fd: FormData): Promise<Result> {
  const user = await requireUser("/account/addresses");
  const f = new Form(fd);
  const data = readAddress(f);
  if (f.bad) return f.fail();
  const count = await db.address.count({ where: { userId: user.id } });
  if (!id && count >= 10) return fail("You can save up to 10 addresses.");
  const isDefault = f.bool("isDefault") || count === 0;
  if (isDefault) await db.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
  if (id) await db.address.updateMany({ where: { id, userId: user.id }, data: isDefault ? { ...data, isDefault } : data });
  else await db.address.create({ data: { ...data, userId: user.id, isDefault } });
  refresh();
  return done("Address saved.", "/account/addresses");
}

export async function deleteAddress(id: number): Promise<Result> {
  const user = await requireUser("/account/addresses");
  const a = await db.address.findFirst({ where: { id, userId: user.id } });
  if (!a) return fail("Address not found.");
  await db.address.delete({ where: { id } });
  if (a.isDefault) {
    const next = await db.address.findFirst({ where: { userId: user.id } });
    if (next) await db.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  refresh();
  return done("Address deleted.");
}

// ---------------- Reviews ----------------

export async function saveReview(productId: number, fd: FormData): Promise<Result> {
  const user = await requireUser();
  const f = new Form(fd);
  const data = {
    rating: f.int("rating", "a rating", { min: 1, max: 5 }),
    title: f.text("title", "a short title", { max: 100 }),
    body: f.text("body", "your review", { min: 10, max: 1500 }),
  };
  if (f.errors.rating) f.errors.rating = "Choose a star rating.";
  if (f.bad) return f.fail();
  if (!(await db.product.findUnique({ where: { id: productId } }))) return fail("This product is no longer available.");
  const key = { productId, userId: user.id };
  await db.review.upsert({ where: { productId_userId: key }, update: data, create: { ...data, ...key } });
  await refreshRating(productId);
  refresh();
  return done("Review saved. Thank you.");
}

export async function deleteReview(id: number): Promise<Result> {
  const user = await requireUser("/account/reviews");
  const r = await db.review.findFirst({ where: user.role === "ADMIN" ? { id } : { id, userId: user.id } });
  if (!r) return fail("Review not found.");
  await db.review.delete({ where: { id } });
  await refreshRating(r.productId);
  refresh();
  return done("Review deleted.");
}
