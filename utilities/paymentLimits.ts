// Client-safe payment rules shared by the checkout page and the API.
import type { PaymentMethod } from "../lib/db/types";

export type { PaymentMethod };

// UPI apps cap a single payment at ₹1,00,000; above that the manual option is
// bank transfer (NEFT / RTGS / IMPS) instead.
export const UPI_MAX_AMOUNT = 100000;

export type ManualMethod = "upi" | "bank_transfer";

// The manual (admin-verified) method for an amount.
export const paymentMethodFor = (amount: number): ManualMethod =>
  amount > UPI_MAX_AMOUNT ? "bank_transfer" : "upi";

export const isManualMethod = (m: unknown): m is ManualMethod =>
  m === "upi" || m === "bank_transfer";

export const isGatewayMethod = (m: unknown): m is "razorpay" | "paypal" =>
  m === "razorpay" || m === "paypal";

// Which methods the shop has configured (sent to the browser).
export interface PaymentOptions {
  razorpay: boolean;
  paypal: { currency: string; inrPerUnit: number } | null;
  upi: boolean;
  bank_transfer: boolean;
}

// Methods a customer may pick for this amount, in display order.
export const methodsFor = (opts: PaymentOptions, amount: number): PaymentMethod[] => {
  const list: PaymentMethod[] = [];
  if (opts.razorpay) list.push("razorpay");
  if (opts.paypal) list.push("paypal");
  const manual = paymentMethodFor(amount);
  if (opts[manual]) list.push(manual);
  return list;
};

// Approximate charge for PayPal, shown before paying (the server decides).
export const paypalEstimate = (opts: PaymentOptions, amount: number) =>
  opts.paypal
    ? (Math.ceil((amount / opts.paypal.inrPerUnit) * 100) / 100).toFixed(2)
    : null;

// Transaction reference the customer reports after paying:
//   UPI  – 12-digit UTR / UPI reference number
//   bank – NEFT (16), RTGS (22) or IMPS (12) reference: 12–22 letters/digits
export const normalizeReference = (ref: unknown) =>
  typeof ref === "string" ? ref.replace(/\s/g, "").toUpperCase() : "";

export const isValidReference = (method: ManualMethod, ref: string) =>
  method === "upi" ? /^\d{12}$/.test(ref) : /^[A-Z0-9]{12,22}$/.test(ref);
