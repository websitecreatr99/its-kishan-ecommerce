import type { NextApiRequest, NextApiResponse } from "next";
import { paymentOptions } from "../../../lib/payments";

// GET /api/payments/options – which payment methods the shop accepts.
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.send(paymentOptions());
}
