// Client-safe payment rules shared by the checkout page and the API.

// UPI apps cap a single payment at ₹1,00,000; above that the order is paid by
// bank transfer (NEFT / RTGS / IMPS) instead.
export const UPI_MAX_AMOUNT = 100000;

export type PaymentMethod = "upi" | "bank_transfer";

export const paymentMethodFor = (amount: number): PaymentMethod =>
  amount > UPI_MAX_AMOUNT ? "bank_transfer" : "upi";

// Transaction reference the customer reports after paying:
//   UPI  – 12-digit UTR / UPI reference number
//   bank – NEFT (16), RTGS (22) or IMPS (12) reference: 12–22 letters/digits
export const normalizeReference = (ref: unknown) =>
  typeof ref === "string" ? ref.replace(/\s/g, "").toUpperCase() : "";

export const isValidReference = (method: PaymentMethod, ref: string) =>
  method === "upi" ? /^\d{12}$/.test(ref) : /^[A-Z0-9]{12,22}$/.test(ref);
