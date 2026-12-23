// Server-only: load an order the logged-in user owns (admins: any order).
import type { NextApiRequest, NextApiResponse } from "next";
import { getStore, Order } from "./db";
import { requireUser } from "./apiAuth";

export async function loadOrderFor(
  req: NextApiRequest,
  res: NextApiResponse,
  { allowAdmin = false } = {}
): Promise<Order | null> {
  const user = await requireUser(req, res);
  if (!user) return null;
  const order = await (await getStore()).getOrder(String(req.query.id));
  if (!order || (order.userId !== user._id && !(allowAdmin && user.isAdmin))) {
    res.status(404).send({ message: "Order_not_found" });
    return null;
  }
  return order;
}
