import { apiHandler } from "../../../../lib/apiHandler";
import { loadOrderFor } from "../../../../lib/orderAccess";
import { buildUpiPayment } from "../../../../lib/upi";
import { buildBankTransfer } from "../../../../lib/bank";
import { getPaypalConfig } from "../../../../lib/paypal";
import { paymentOptions } from "../../../../lib/payments";
import { methodsFor, paypalEstimate } from "../../../../utilities/paymentLimits";

const handler = apiHandler();

// GET /api/orders/:id – order details, plus what the page needs to take the
// payment while unpaid. Visible to the customer who placed it and to admins.
handler.get(async (req, res) => {
  const order = await loadOrderFor(req, res, { allowAdmin: true });
  if (!order) return;
  const unpaid =
    order.status === "awaiting_payment" || order.status === "payment_submitted";
  const opts = paymentOptions();
  const paypal = getPaypalConfig();
  res.send({
    order,
    upi: unpaid && order.paymentMethod === "upi" ? buildUpiPayment(order) : null,
    bank:
      unpaid && order.paymentMethod === "bank_transfer" ? buildBankTransfer(order) : null,
    methods: order.status === "awaiting_payment" ? methodsFor(opts, order.amountTotal) : [],
    paypal:
      unpaid && paypal
        ? {
            clientId: paypal.clientId,
            currency: paypal.currency,
            estimate: paypalEstimate(opts, order.amountTotal),
          }
        : null,
  });
});

export default handler;
