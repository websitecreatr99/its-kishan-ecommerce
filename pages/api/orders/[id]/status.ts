import type { NextApiRequest, NextApiResponse } from "next";
import nc from "next-connect";
import { getOrder, updateOrder } from "../../../../lib/localDb";
import { requireAdmin } from "../../../../lib/apiAuth";

const handler = nc<NextApiRequest, NextApiResponse>();

// POST /api/orders/:id/status  { action, note? }   (admins only)
//   mark_paid      – money seen in the bank/UPI app → paid
//   reject_payment – UTR not found / wrong amount → back to awaiting_payment
//   cancel         – cancel an unpaid order
handler.post((req, res) => {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const order = getOrder(String(req.query.id));
  if (!order) return res.status(404).send({ message: "Order_not_found" });

  const note =
    typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 300) : "";

  switch (req.body?.action) {
    case "mark_paid":
      if (order.status !== "awaiting_payment" && order.status !== "payment_submitted") {
        return res.status(409).send({ message: "Order_cannot_be_marked_paid" });
      }
      return res.send(
        updateOrder(order._id, {
          status: "paid",
          paidAt: new Date().toISOString(),
          adminNote: note || undefined,
        })
      );
    case "reject_payment":
      if (order.status !== "payment_submitted") {
        return res.status(409).send({ message: "No_payment_to_reject" });
      }
      return res.send(
        updateOrder(order._id, {
          status: "awaiting_payment",
          utr: undefined,
          adminNote: note || "Payment not found, please check the UTR",
        })
      );
    case "cancel":
      if (order.status === "paid" || order.status === "cancelled") {
        return res.status(409).send({ message: "Order_cannot_be_cancelled" });
      }
      return res.send(
        updateOrder(order._id, { status: "cancelled", adminNote: note || undefined })
      );
    default:
      return res.status(400).send({ message: "Unknown_action" });
  }
});

export default handler;
