import type { NextApiRequest, NextApiResponse } from "next";
import nc from "next-connect";
import { findOrderByUtr, getOrder, updateOrder } from "../../../../lib/localDb";
import { requireUser } from "../../../../lib/apiAuth";
import {
  isValidReference,
  normalizeReference,
} from "../../../../utilities/paymentLimits";

const handler = nc<NextApiRequest, NextApiResponse>();

// POST /api/orders/:id/utr  { utr }
// The customer reports the payment reference after paying: the 12-digit UPI
// UTR, or the NEFT/RTGS/IMPS reference for bank transfers.
// The order then waits for an admin to confirm the money arrived.
handler.post((req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const order = getOrder(String(req.query.id));
  if (!order || order.userId !== user._id) {
    return res.status(404).send({ message: "Order_not_found" });
  }
  if (order.status !== "awaiting_payment") {
    return res.status(409).send({ message: "Order_is_not_awaiting_payment" });
  }
  const utr = normalizeReference(req.body?.utr);
  if (!isValidReference(order.paymentMethod || "upi", utr)) {
    return res.status(400).send({ message: "Invalid_UTR" });
  }
  const other = findOrderByUtr(utr);
  if (other && other._id !== order._id) {
    return res.status(409).send({ message: "UTR_already_used" });
  }
  const updated = updateOrder(order._id, {
    status: "payment_submitted",
    utr,
    adminNote: undefined,
  });
  res.send(updated);
});

export default handler;
