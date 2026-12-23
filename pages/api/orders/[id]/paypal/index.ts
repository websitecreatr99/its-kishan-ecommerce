import { getStore } from "../../../../../lib/db";
import { apiHandler } from "../../../../../lib/apiHandler";
import { loadOrderFor } from "../../../../../lib/orderAccess";
import { createPaypalOrder, getPaypalConfig } from "../../../../../lib/paypal";

const handler = apiHandler();

// POST /api/orders/:id/paypal – create the PayPal order the buttons approve.
handler.post(async (req, res) => {
  const order = await loadOrderFor(req, res);
  if (!order) return;
  const cfg = getPaypalConfig();
  if (!cfg) return res.status(400).send({ message: "Payment_method_unavailable" });
  if (order.paymentMethod !== "paypal" || order.status !== "awaiting_payment") {
    return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  }
  const created = await createPaypalOrder(cfg, order);
  const saved = await (await getStore()).updateOrder(
    order._id,
    { gatewayOrderId: created.id },
    ["awaiting_payment"]
  );
  if (!saved) return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  res.send({ id: created.id, amount: created.amount });
});

export default handler;
