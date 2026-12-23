import { client } from "../../../lib/client";
import { getStore, ShippingAddress } from "../../../lib/db";
import { apiHandler } from "../../../lib/apiHandler";
import { requireUser } from "../../../lib/apiAuth";
import { getUpiConfig } from "../../../lib/upi";
import { getBankConfig } from "../../../lib/bank";
import { paymentMethodFor } from "../../../utilities/paymentLimits";
import { calculateDiscountPercentage } from "../../../utilities/calculateDiscountPercentage";

const MAX_QUANTITY = 99;
const MAX_LINE_ITEMS = 50;

const str = (v: unknown, min: number, max: number) =>
  typeof v === "string" && v.trim().length >= min && v.trim().length <= max
    ? v.trim()
    : null;

function parseShipping(body: any): ShippingAddress | string {
  const fullName = str(body?.fullName, 2, 80);
  if (!fullName) return "Invalid_full_name";
  const phone = typeof body?.phone === "string"
    ? body.phone.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")
    : "";
  if (!/^[6-9]\d{9}$/.test(phone)) return "Invalid_phone";
  const address = str(body?.address, 5, 300);
  if (!address) return "Invalid_address";
  const city = str(body?.city, 2, 60);
  if (!city) return "Invalid_city";
  const state = str(body?.state, 2, 60);
  if (!state) return "Invalid_state";
  const pincode = typeof body?.pincode === "string" ? body.pincode.trim() : "";
  if (!/^[1-9]\d{5}$/.test(pincode)) return "Invalid_pincode";
  return { fullName, phone, address, city, state, pincode };
}

const handler = apiHandler();

// GET /api/orders – the logged-in user's orders (admins: ?all=1 for every order)
handler.get(async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const all = req.query.all === "1" && user.isAdmin;
  const store = await getStore();
  res.send(await store.listOrders(all ? undefined : { userId: user._id }));
});

// POST /api/orders  { items: [{ slug, quantity }], shipping: {...} }
// Creates an order awaiting payment (UPI, or bank transfer above ₹1 lakh). Prices come from the catalog on the
// server; the browser only sends slugs and quantities.
handler.post(async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;

  const rawItems: any[] = Array.isArray(req.body?.items) ? req.body.items : [];
  const items = rawItems.filter(
    (i) =>
      typeof i?.slug === "string" &&
      Number.isInteger(i.quantity) &&
      i.quantity > 0 &&
      i.quantity <= MAX_QUANTITY
  );
  if (!items.length || items.length !== rawItems.length) {
    return res.status(400).send({ message: "Invalid_cart_items" });
  }
  if (items.length > MAX_LINE_ITEMS) {
    return res.status(400).send({ message: "Too_many_items" });
  }

  const shipping = parseShipping(req.body?.shipping);
  if (typeof shipping === "string") {
    return res.status(400).send({ message: shipping });
  }

  const products: any[] = await client.fetch(
    `*[_type == "product" && slug.current in $slugs]`,
    { slugs: items.map((i) => i.slug) }
  );
  const bySlug = new Map(products.map((p) => [p.slug.current, p]));

  const orderItems = [];
  for (const item of items) {
    const product = bySlug.get(item.slug);
    if (!product) {
      return res.status(400).send({ message: `Product_not_found: ${item.slug}` });
    }
    const unitPrice = product.discount
      ? calculateDiscountPercentage(product.price, product.discount)
      : product.price;
    orderItems.push({
      slug: item.slug,
      name: product.name,
      quantity: item.quantity,
      unitPrice,
    });
  }
  const amountTotal = orderItems.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  );

  // UPI up to ₹1 lakh, bank transfer above (UPI apps cap single payments).
  const paymentMethod = paymentMethodFor(amountTotal);
  if (paymentMethod === "upi" && !getUpiConfig()) {
    return res.status(500).send({
      message:
        "UPI is not configured: set UPI_ID in .env.local and restart the server.",
    });
  }
  if (paymentMethod === "bank_transfer" && !getBankConfig()) {
    return res.status(500).send({
      message:
        "Bank transfer is not configured: set BANK_ACCOUNT_NAME, BANK_ACCOUNT_NUMBER and BANK_IFSC in .env.local and restart the server.",
    });
  }

  const store = await getStore();
  const order = await store.createOrder({
    userId: user._id,
    email: user.email,
    items: orderItems,
    amountTotal,
    currency: "INR",
    paymentMethod,
    shipping,
  });
  res.status(201).send(order);
});

export default handler;
