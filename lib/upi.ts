// UPI payment details (server-only). Configure in .env.local:
//   UPI_ID=yourname@okhdfcbank      (your UPI ID / VPA)
//   UPI_PAYEE_NAME=Your Shop Name
export interface UpiPayment {
  vpa: string;
  payeeName: string;
  amount: string; // "1234.00"
  note: string;
  link: string; // upi://pay?... – encoded in the QR code
}

export function getUpiConfig(): { vpa: string; payeeName: string } | null {
  const vpa = process.env.UPI_ID?.trim();
  if (!vpa) return null;
  return { vpa, payeeName: process.env.UPI_PAYEE_NAME?.trim() || "ZiShop" };
}

// Standard UPI deep link (NPCI "upi://pay" format) understood by every UPI
// app (GPay, PhonePe, Paytm, BHIM, bank apps). The amount is fixed so the
// customer cannot change it; the order ref goes in the note and txn ref.
export function buildUpiPayment(order: {
  ref: string;
  amountTotal: number;
}): UpiPayment | null {
  const config = getUpiConfig();
  if (!config) return null;
  const amount = order.amountTotal.toFixed(2);
  const note = `Order ${order.ref}`;
  const params = new URLSearchParams({
    pa: config.vpa,
    pn: config.payeeName,
    am: amount,
    cu: "INR",
    tn: note,
    tr: order.ref,
  });
  return {
    ...config,
    amount,
    note,
    link: `upi://pay?${params
      .toString()
      .replace(/\+/g, "%20")
      .replace(/%40/g, "@")}`,
  };
}
