// Data types for users and orders. Pure types: safe to import anywhere.

export interface UserRecord {
  _id: string;
  name: string;
  email: string; // stored lower-case
  password: string; // bcrypt hash
  isAdmin: boolean;
  createdAt: string;
}

export type NewUser = Omit<UserRecord, "_id" | "createdAt">;

export type OrderStatus =
  | "awaiting_payment" // order placed, customer has not paid yet
  | "payment_submitted" // customer entered the UPI / bank transfer reference (UTR)
  | "paid" // admin confirmed the money arrived
  | "cancelled"; // admin cancelled (e.g. payment never arrived)

export interface OrderItem {
  slug: string;
  name: string;
  quantity: number;
  unitPrice: number; // rupees, after discount
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  _id: string;
  ref: string; // short human-friendly reference, also used as the payment note
  userId: string;
  email: string;
  items: OrderItem[];
  amountTotal: number; // rupees
  currency: "INR";
  paymentMethod: "upi" | "bank_transfer"; // chosen by amount (utilities/paymentLimits.ts)
  shipping: ShippingAddress;
  status: OrderStatus;
  utr?: string; // UPI UTR or bank transfer (NEFT/RTGS/IMPS) reference
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
}

export type NewOrder = Omit<
  Order,
  "_id" | "ref" | "status" | "createdAt" | "updatedAt" | "utr" | "adminNote" | "paidAt"
>;

// Fields an update may change; null removes the field.
export interface OrderPatch {
  status?: OrderStatus;
  utr?: string | null;
  adminNote?: string | null;
  paidAt?: string | null;
}

export interface Store {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  /** Throws DuplicateError("email") if the email is taken. */
  createUser(user: NewUser): Promise<UserRecord>;
  createOrder(order: NewOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrders(filter?: { userId?: string }): Promise<Order[]>; // newest first
  /**
   * Applies the patch only if the order's current status is one of
   * `fromStatuses` (atomic in MongoDB). Returns null if the order doesn't
   * exist or is in another status. Throws DuplicateError("utr") if the UTR
   * is already used by another order.
   */
  updateOrder(
    id: string,
    patch: OrderPatch,
    fromStatuses: OrderStatus[]
  ): Promise<Order | null>;
}

export class DuplicateError extends Error {
  constructor(public field: "email" | "utr" | "ref") {
    super(`Duplicate ${field}`);
    this.name = "DuplicateError";
  }
}

// A deployment is missing required settings (e.g. MONGODB_URI on Vercel).
export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}
