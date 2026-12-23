import { getStore } from "../../../../../lib/db";
import { apiHandler } from "../../../../../lib/apiHandler";
import { loadOrderFor } from "../../../../../lib/orderAccess";
import { createRazorpayOrder, getRazorpayConfig, toPaise } from "../../../../../lib/razorpay";

const handler = apiHandler();

// POST /api/orders/:id/razorpay – start (or resume) a Razorpay payment.
// Returns what Razorpay Checkout needs to open.
handler.post(async (req, res) => {
  const order = await loadOrderFor(req, res);
  if (!order) return;
  const cfg = getRazorpayConfig();
  if (!cfg) return res.status(400).send({ message: "Payment_method_unavailable" });
  if (order.paymentMethod !== "razorpay" || order.status !== "awaiting_payment") {
    return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  }

  let razorpayOrderId = order.gatewayOrderId;
  if (!razorpayOrderId) {
    const created = await createRazorpayOrder(cfg, order);
    razorpayOrderId = created.id;
    const saved = await (await getStore()).updateOrder(
      order._id,
      { gatewayOrderId: razorpayOrderId },
      ["awaiting_payment"]
    );
    if (!saved) return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  }

  res.send({
    keyId: cfg.keyId,
    razorpayOrderId,
    amount: toPaise(order.amountTotal),
    currency: "INR",
    ref: order.ref,
    prefill: {
      name: order.shipping.fullName,
      email: order.email,
      contact: order.shipping.phone,
    },
  });
});

export default handler;
