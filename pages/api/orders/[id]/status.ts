import { getStore, OrderPatch, OrderStatus } from "../../../../lib/db";
import { apiHandler } from "../../../../lib/apiHandler";
import { requireAdmin } from "../../../../lib/apiAuth";

const handler = apiHandler();

// Each admin action: the statuses it may start from, and the change it makes.
const actions: Record<
  string,
  { from: OrderStatus[]; patch: (note: string) => OrderPatch; conflict: string }
> = {
  // money seen in the bank/UPI app
  mark_paid: {
    from: ["awaiting_payment", "payment_submitted"],
    patch: (note) => ({
      status: "paid",
      paidAt: new Date().toISOString(),
      adminNote: note || null,
    }),
    conflict: "Order_cannot_be_marked_paid",
  },
  // UTR not found / wrong amount: the customer can enter the reference again
  reject_payment: {
    from: ["payment_submitted"],
    patch: (note) => ({
      status: "awaiting_payment",
      utr: null,
      adminNote: note || "Payment not found, please check the UTR",
    }),
    conflict: "No_payment_to_reject",
  },
  // cancel an unpaid order
  cancel: {
    from: ["awaiting_payment", "payment_submitted"],
    patch: (note) => ({ status: "cancelled", adminNote: note || null }),
    conflict: "Order_cannot_be_cancelled",
  },
};

// POST /api/orders/:id/status  { action, note? }   (admins only)
handler.post(async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const action = actions[req.body?.action];
  if (!action) return res.status(400).send({ message: "Unknown_action" });

  const store = await getStore();
  const id = String(req.query.id);
  const note =
    typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 300) : "";

  const updated = await store.updateOrder(id, action.patch(note), action.from);
  if (updated) return res.send(updated);
  const exists = await store.getOrder(id);
  return exists
    ? res.status(409).send({ message: action.conflict })
    : res.status(404).send({ message: "Order_not_found" });
});

export default handler;
