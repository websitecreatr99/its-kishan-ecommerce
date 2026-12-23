// Server-only: which payment methods are configured, and marking orders paid
// by a gateway.
import { getStore, Order, ChargedAmount } from "./db";
import { getRazorpayConfig } from "./razorpay";
import { getPaypalConfig } from "./paypal";
import { getUpiConfig } from "./upi";
import { getBankConfig } from "./bank";
import { PaymentOptions } from "../utilities/paymentLimits";

export function paymentOptions(): PaymentOptions {
  const paypal = getPaypalConfig();
  return {
    razorpay: !!getRazorpayConfig(),
    paypal: paypal ? { currency: paypal.currency, inrPerUnit: paypal.inrPerUnit } : null,
    upi: !!getUpiConfig(),
    bank_transfer: !!getBankConfig(),
  };
}

// Idempotent: a second confirmation of the same payment returns the paid order.
// Returns null if the order is in a state that can't become paid (cancelled).
export async function markGatewayPaid(
  order: Order,
  gatewayPaymentId: string,
  chargedAmount: ChargedAmount
): Promise<Order | null> {
  const store = await getStore();
  const updated = await store.updateOrder(
    order._id,
    {
      status: "paid",
      paidAt: new Date().toISOString(),
      gatewayPaymentId,
      chargedAmount,
      adminNote: null,
    },
    ["awaiting_payment", "payment_submitted"]
  );
  if (updated) return updated;
  const current = await store.getOrder(order._id);
  return current?.status === "paid" && current.gatewayPaymentId === gatewayPaymentId
    ? current
    : null;
}
