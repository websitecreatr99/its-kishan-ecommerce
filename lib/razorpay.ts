// Server-only Razorpay client (https://razorpay.com/docs/api/). Plain REST
// over fetch, no SDK. Amounts are in paise.
import crypto from "crypto";
import type { Order } from "./db";

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret?: string;
  apiBase: string;
}

export function getRazorpayConfig(): RazorpayConfig | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return {
    keyId,
    keySecret,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || undefined,
    apiBase: process.env.RAZORPAY_API_BASE?.trim() || "https://api.razorpay.com",
  };
}

export class GatewayError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "GatewayError";
  }
}

async function call<T>(
  cfg: RazorpayConfig,
  method: "GET" | "POST",
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(cfg.apiBase + path, {
    method,
    headers: {
      authorization:
        "Basic " + Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64"),
      "content-type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new GatewayError(
      `Razorpay ${method} ${path} failed: ${data?.error?.description || res.status}`,
      res.status
    );
  }
  return data as T;
}

export const toPaise = (rupees: number) => Math.round(rupees * 100);

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export const createRazorpayOrder = (cfg: RazorpayConfig, order: Order) =>
  call<RazorpayOrder>(cfg, "POST", "/v1/orders", {
    amount: toPaise(order.amountTotal),
    currency: "INR",
    receipt: order.ref,
    notes: { orderId: order._id, ref: order.ref },
  });

export interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
}

export const fetchPayment = (cfg: RazorpayConfig, paymentId: string) =>
  call<RazorpayPayment>(cfg, "GET", `/v1/payments/${encodeURIComponent(paymentId)}`);

export const capturePayment = (cfg: RazorpayConfig, p: RazorpayPayment) =>
  call<RazorpayPayment>(cfg, "POST", `/v1/payments/${encodeURIComponent(p.id)}/capture`, {
    amount: p.amount,
    currency: p.currency,
  });

const hmac = (secret: string, data: string | Buffer) =>
  crypto.createHmac("sha256", secret).update(data).digest("hex");

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// Checkout handler signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export const isValidCheckoutSignature = (
  cfg: RazorpayConfig,
  razorpayOrderId: string,
  paymentId: string,
  signature: string
) =>
  typeof signature === "string" &&
  safeEqual(hmac(cfg.keySecret, `${razorpayOrderId}|${paymentId}`), signature);

// Webhook signature: HMAC_SHA256(raw request body, webhook secret)
export const isValidWebhookSignature = (
  secret: string,
  rawBody: Buffer,
  signature: string | undefined
) => typeof signature === "string" && safeEqual(hmac(secret, rawBody), signature);
