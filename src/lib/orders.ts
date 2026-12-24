import { db } from "./db";

/** Cancel an order, put the stock back and free the coupon. Returns false if it can no longer be cancelled. */
export async function cancelOrderById(orderId: number, allowed: string[], note: string) {
  return db.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({ where: { id: orderId, status: { in: allowed } }, data: { status: "Cancelled" } });
    if (!count) return false;
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
    for (const i of order.items)
      if (i.variantId) await tx.variant.updateMany({ where: { id: i.variantId }, data: { stock: { increment: i.qty } } });
    if (order.couponCode) await tx.coupon.updateMany({ where: { code: order.couponCode, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
    await tx.order.update({ where: { id: orderId }, data: { paymentStatus: order.paymentStatus === "Paid" ? "Refund due" : "Not collected" } });
    await tx.orderEvent.create({ data: { orderId, status: "Cancelled", note } });
    return true;
  });
}
