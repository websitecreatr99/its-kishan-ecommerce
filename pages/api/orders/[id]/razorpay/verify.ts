import { apiHandler } from "../../../../../lib/apiHandler";
import { loadOrderFor } from "../../../../../lib/orderAccess";
import { markGatewayPaid } from "../../../../../lib/payments";
import {
  capturePayment,
  fetchPayment,
  getRazorpayConfig,
  isValidCheckoutSignature,
  toPaise,
} from "../../../../../lib/razorpay";

const handler = apiHandler();

// POST /api/orders/:id/razorpay/verify
//   { razorpay_payment_id, razorpay_signature }  (from Razorpay Checkout)
// Checks the signature against the Razorpay order stored on our order, checks
// the amount with Razorpay, captures if needed and marks the order paid.
handler.post(async (req, res) => {
  const order = await loadOrderFor(req, res);
  if (!order) return;
  const cfg = getRazorpayConfig();
  if (!cfg || !order.gatewayOrderId) {
    return res.status(400).send({ message: "Payment_not_started" });
  }
  if (order.status === "paid") return res.send(order);

  const paymentId = String(req.body?.razorpay_payment_id || "");
  const signature = String(req.body?.razorpay_signature || "");
  if (!paymentId || !isValidCheckoutSignature(cfg, order.gatewayOrderId, paymentId, signature)) {
    return res.status(400).send({ message: "Payment_verification_failed" });
  }

  let payment = await fetchPayment(cfg, paymentId);
  if (
    payment.order_id !== order.gatewayOrderId ||
    payment.amount !== toPaise(order.amountTotal) ||
    payment.currency !== "INR"
  ) {
    return res.status(400).send({ message: "Payment_verification_failed" });
  }
  if (payment.status === "authorized") payment = await capturePayment(cfg, payment);
  if (payment.status !== "captured") {
    return res.status(402).send({ message: "Payment_not_completed" });
  }

  const paid = await markGatewayPaid(order, payment.id, {
    value: (payment.amount / 100).toFixed(2),
    currency: payment.currency,
  });
  if (!paid) return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  res.send(paid);
});

export default handler;
