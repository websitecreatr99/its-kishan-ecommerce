import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../../lib/db";
import { markGatewayPaid } from "../../../lib/payments";
import { getRazorpayConfig, isValidWebhookSignature, toPaise } from "../../../lib/razorpay";

// The signature covers the exact bytes Razorpay sent.
export const config = { api: { bodyParser: false } };

async function rawBody(req: NextApiRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

// POST /api/webhooks/razorpay – backup confirmation for payments whose browser
// closed before /razorpay/verify ran. Subscribe to the order.paid event.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();
  const cfg = getRazorpayConfig();
  if (!cfg?.webhookSecret) return res.status(503).send({ message: "Webhook_not_configured" });

  const body = await rawBody(req);
  const signature = req.headers["x-razorpay-signature"];
  if (!isValidWebhookSignature(cfg.webhookSecret, body, Array.isArray(signature) ? signature[0] : signature)) {
    return res.status(400).send({ message: "Invalid_signature" });
  }

  let event: any;
  try {
    event = JSON.parse(body.toString("utf8"));
  } catch {
    return res.status(400).send({ message: "Invalid_payload" });
  }
  // Acknowledge events we don't act on so Razorpay doesn't retry them.
  if (event?.event !== "order.paid" && event?.event !== "payment.captured") {
    return res.send({ ok: true, ignored: true });
  }

  // order.paid carries the Razorpay order with the notes we set on it.
  const payment = event.payload?.payment?.entity;
  const orderId =
    event.payload?.order?.entity?.notes?.orderId ?? payment?.notes?.orderId;
  const store = await getStore();
  const order = orderId ? await store.getOrder(String(orderId)) : null;
  if (
    !order ||
    payment?.status !== "captured" ||
    payment.order_id !== order.gatewayOrderId ||
    payment.amount !== toPaise(order.amountTotal) ||
    payment.currency !== "INR"
  ) {
    console.error("Razorpay webhook: payment doesn't match an order", payment?.id, orderId);
    return res.send({ ok: true, matched: false });
  }
  await markGatewayPaid(order, payment.id, {
    value: (payment.amount / 100).toFixed(2),
    currency: payment.currency,
  });
  res.send({ ok: true });
}
