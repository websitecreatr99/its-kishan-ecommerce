import { apiHandler } from "../../../../../lib/apiHandler";
import { loadOrderFor } from "../../../../../lib/orderAccess";
import { markGatewayPaid } from "../../../../../lib/payments";
import { capturePaypalOrder, getPaypalConfig, paypalAmountFor } from "../../../../../lib/paypal";

const handler = apiHandler();

// POST /api/orders/:id/paypal/capture – after the buyer approves in PayPal.
// Captures server-side, checks the captured amount and marks the order paid.
handler.post(async (req, res) => {
  const order = await loadOrderFor(req, res);
  if (!order) return;
  const cfg = getPaypalConfig();
  if (!cfg || !order.gatewayOrderId) {
    return res.status(400).send({ message: "Payment_not_started" });
  }
  if (order.status === "paid") return res.send(order);

  const capture = await capturePaypalOrder(cfg, order.gatewayOrderId);
  if (!capture) return res.status(402).send({ message: "Payment_not_completed" });
  const expected = paypalAmountFor(cfg, order.amountTotal);
  if (
    capture.customId !== order._id ||
    capture.amount.currency !== expected.currency ||
    capture.amount.value !== expected.value
  ) {
    // Money was taken but doesn't match this order: leave it for an admin.
    console.error("PayPal capture mismatch", order._id, capture);
    return res.status(400).send({ message: "Payment_verification_failed" });
  }
  const paid = await markGatewayPaid(order, capture.captureId, capture.amount);
  if (!paid) return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  res.send(paid);
});

export default handler;
