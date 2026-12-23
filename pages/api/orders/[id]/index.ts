import { getStore } from "../../../../lib/db";
import { apiHandler } from "../../../../lib/apiHandler";
import { requireUser } from "../../../../lib/apiAuth";
import { buildUpiPayment } from "../../../../lib/upi";
import { buildBankTransfer } from "../../../../lib/bank";

const handler = apiHandler();

// GET /api/orders/:id – order details (+ UPI or bank details while unpaid).
// Visible to the customer who placed it and to admins.
handler.get(async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const order = await (await getStore()).getOrder(String(req.query.id));
  if (!order || (order.userId !== user._id && !user.isAdmin)) {
    return res.status(404).send({ message: "Order_not_found" });
  }
  const unpaid =
    order.status === "awaiting_payment" || order.status === "payment_submitted";
  const isBank = order.paymentMethod === "bank_transfer"; // old orders: upi
  res.send({
    order,
    upi: unpaid && !isBank ? buildUpiPayment(order) : null,
    bank: unpaid && isBank ? buildBankTransfer(order) : null,
  });
});

export default handler;
