import { getStore } from "../../../../lib/db";
import { apiHandler } from "../../../../lib/apiHandler";
import { loadOrderFor } from "../../../../lib/orderAccess";
import { paymentOptions } from "../../../../lib/payments";
import { methodsFor } from "../../../../utilities/paymentLimits";

const handler = apiHandler();

// POST /api/orders/:id/method  { method } – pay an unpaid order another way.
handler.post(async (req, res) => {
  const order = await loadOrderFor(req, res);
  if (!order) return;
  const method = req.body?.method;
  if (!methodsFor(paymentOptions(), order.amountTotal).includes(method)) {
    return res.status(400).send({ message: "Payment_method_unavailable" });
  }
  const updated = await (await getStore()).updateOrder(
    order._id,
    { paymentMethod: method, gatewayOrderId: null },
    ["awaiting_payment"]
  );
  if (!updated) {
    return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  }
  res.send(updated);
});

export default handler;
