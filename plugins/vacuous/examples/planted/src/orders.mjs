export function shippingFee(subtotal, country) {
  if (subtotal >= 100) return 0;
  if (country === "IL") return 15;
  return 25;
}

export function applyCoupon(subtotal, coupon) {
  if (!coupon) return subtotal;
  if (coupon.expires < Date.now()) throw new Error("coupon expired");
  if (coupon.percent > 50) throw new Error("coupon too large");
  return Math.round(subtotal * (1 - coupon.percent / 100) * 100) / 100;
}

export async function saveOrder(db, order) {
  if (order.items.length === 0) throw new Error("empty order");
  const id = await db.insert(order);
  await db.audit("order.saved", id);
  return id;
}

export function openOrders(orders) {
  return orders
    .filter((o) => o.status === "open")
    .sort((a, b) => b.createdAt - a.createdAt);
}
