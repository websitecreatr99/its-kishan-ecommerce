import { getStore, DuplicateError } from "../../../../lib/db";
import { apiHandler } from "../../../../lib/apiHandler";
import { requireUser } from "../../../../lib/apiAuth";
import {
  isManualMethod,
  isValidReference,
  normalizeReference,
} from "../../../../utilities/paymentLimits";

const handler = apiHandler();

// POST /api/orders/:id/utr  { utr }
// The customer reports the payment reference after paying: the 12-digit UPI
// UTR, or the NEFT/RTGS/IMPS reference for bank transfers. The order then
// waits for an admin to confirm the money arrived.
handler.post(async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const store = await getStore();
  const order = await store.getOrder(String(req.query.id));
  if (!order || order.userId !== user._id) {
    return res.status(404).send({ message: "Order_not_found" });
  }
  const method = order.paymentMethod || "upi"; // old orders: upi
  if (!isManualMethod(method)) {
    return res.status(409).send({ message: "Order_is_paid_online" });
  }
  const utr = normalizeReference(req.body?.utr);
  if (!isValidReference(method, utr)) {
    return res.status(400).send({ message: "Invalid_UTR" });
  }
  try {
    const updated = await store.updateOrder(
      order._id,
      { status: "payment_submitted", utr, adminNote: null },
      ["awaiting_payment"]
    );
    if (!updated) {
      return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
    }
    res.send(updated);
  } catch (err) {
    if (err instanceof DuplicateError) {
      return res.status(409).send({ message: "UTR_already_used" });
    }
    throw err;
  }
});

export default handler;
