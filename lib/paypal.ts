// Server-only PayPal client (Orders v2 REST API) for international payments.
// PayPal doesn't settle INR for Indian merchants, so orders are charged in a
// foreign currency (USD by default) converted at PAYPAL_INR_PER_UNIT.
import type { ChargedAmount, Order } from "./db";
import { GatewayError } from "./razorpay";

export interface PaypalConfig {
  clientId: string;
  clientSecret: string;
  apiBase: string;
  currency: string;
  inrPerUnit: number;
}

export function getPaypalConfig(): PaypalConfig | null {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  const live = process.env.PAYPAL_ENV?.trim() === "live";
  const inrPerUnit = Number(process.env.PAYPAL_INR_PER_UNIT || 88);
  return {
    clientId,
    clientSecret,
    apiBase:
      process.env.PAYPAL_API_BASE?.trim() ||
      (live ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com"),
    currency: (process.env.PAYPAL_CURRENCY?.trim() || "USD").toUpperCase(),
    inrPerUnit: inrPerUnit > 0 ? inrPerUnit : 88,
  };
}

// ₹ total → amount in the PayPal currency, rounded up to the cent.
export const paypalAmountFor = (cfg: PaypalConfig, rupees: number): ChargedAmount => ({
  value: (Math.ceil((rupees / cfg.inrPerUnit) * 100) / 100).toFixed(2),
  currency: cfg.currency,
});

let tokenCache: { token: string; expires: number; key: string } | null = null;

async function accessToken(cfg: PaypalConfig): Promise<string> {
  const key = cfg.apiBase + cfg.clientId;
  if (tokenCache && tokenCache.key === key && tokenCache.expires > Date.now()) {
    return tokenCache.token;
  }
  const res = await fetch(cfg.apiBase + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      authorization:
        "Basic " + Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64"),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new GatewayError(`PayPal auth failed: ${data?.error_description || res.status}`, res.status);
  }
  tokenCache = {
    token: data.access_token,
    key,
    expires: Date.now() + Math.max(0, (Number(data.expires_in) || 0) - 60) * 1000,
  };
  return data.access_token;
}

async function call<T>(
  cfg: PaypalConfig,
  method: "GET" | "POST",
  path: string,
  body?: unknown,
  requestId?: string
): Promise<{ status: number; data: T }> {
  const res = await fetch(cfg.apiBase + path, {
    method,
    headers: {
      authorization: `Bearer ${await accessToken(cfg)}`,
      "content-type": "application/json",
      ...(requestId ? { "PayPal-Request-Id": requestId } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data: any = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

export interface PaypalOrder {
  id: string;
  status: string; // CREATED, APPROVED, COMPLETED, ...
  purchase_units?: {
    custom_id?: string;
    payments?: { captures?: { id: string; status: string; amount: { value: string; currency_code: string } }[] };
  }[];
}

export async function createPaypalOrder(cfg: PaypalConfig, order: Order) {
  const amount = paypalAmountFor(cfg, order.amountTotal);
  const { status, data } = await call<PaypalOrder & { message?: string }>(
    cfg,
    "POST",
    "/v2/checkout/orders",
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: order._id,
          custom_id: order._id,
          invoice_id: order.ref,
          description: `Order ${order.ref}`,
          amount: { currency_code: amount.currency, value: amount.value },
        },
      ],
    },
    `create-${order._id}-${amount.currency}-${amount.value}`
  );
  if (status >= 300 || !data.id) {
    throw new GatewayError(`PayPal create order failed: ${data?.message || status}`, status);
  }
  return { id: data.id, amount };
}

// Captures an approved order. Returns the completed capture, or null if the
// buyer hasn't approved / the payment didn't complete.
export async function capturePaypalOrder(cfg: PaypalConfig, paypalOrderId: string) {
  const path = `/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}`;
  let { status, data } = await call<PaypalOrder & { details?: { issue: string }[] }>(
    cfg,
    "POST",
    `${path}/capture`,
    {},
    `capture-${paypalOrderId}`
  );
  // Already captured (e.g. a retried request): read the order instead.
  if (status === 422 && data.details?.some((d) => d.issue === "ORDER_ALREADY_CAPTURED")) {
    ({ status, data } = await call<PaypalOrder>(cfg, "GET", path));
  }
  if (status >= 300) {
    if (status === 422) return null; // not approved, instrument declined, ...
    throw new GatewayError(`PayPal capture failed: ${status}`, status);
  }
  const unit = data.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  if (data.status !== "COMPLETED" || capture?.status !== "COMPLETED") return null;
  return {
    customId: unit?.custom_id,
    captureId: capture.id,
    amount: { value: capture.amount.value, currency: capture.amount.currency_code },
  };
}
