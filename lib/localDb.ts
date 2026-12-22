// Server-only local "database" that replaces the remote Sanity dataset.
// Products live in data/products.json (committed); users are stored in
// data/users.json (created on first sign-up, git-ignored).
// Queries are written in GROQ and evaluated in memory with groq-js, so the
// existing page queries keep working unchanged.
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { parse, evaluate } from "groq-js";

const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");

type Doc = Record<string, any> & { _id: string; _type: string };

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function loadProducts(): Doc[] {
  return readJson<any[]>(PRODUCTS_FILE, []).map((p) => ({
    ...p,
    _type: "product",
  }));
}

function loadUsers(): Doc[] {
  return readJson<any[]>(USERS_FILE, []).map((u) => ({ ...u, _type: "user" }));
}

export async function query<T = any>(
  groq: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const dataset = [...loadProducts(), ...loadUsers()];
  const tree = parse(groq, { params });
  const value = await evaluate(tree, { dataset, params });
  return (await value.get()) as T;
}

export interface NewUser {
  name: string;
  email: string;
  password: string; // already hashed
  isAdmin: boolean;
}

export function createUser(user: NewUser): string {
  const users = readJson<any[]>(USERS_FILE, []);
  const _id = crypto.randomUUID();
  users.push({ _id, ...user, _createdAt: new Date().toISOString() });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  return _id;
}

// ---- orders --------------------------------------------------------------
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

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
  ref: string; // short human-friendly reference, also used as the UPI note
  userId: string;
  email: string;
  items: OrderItem[];
  amountTotal: number; // rupees
  currency: "INR";
  shipping: ShippingAddress;
  paymentMethod: "upi" | "bank_transfer"; // chosen by amount (see utilities/paymentLimits.ts)
  status: OrderStatus;
  utr?: string; // UPI UTR or bank transfer (NEFT/RTGS/IMPS) reference
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
}

function readOrders(): Order[] {
  return readJson<Order[]>(ORDERS_FILE, []);
}

function writeOrders(orders: Order[]) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

function newOrderRef(existing: Order[]): string {
  const taken = new Set(existing.map((o) => o.ref));
  let ref: string;
  do {
    ref = "ZS" + crypto.randomBytes(4).toString("hex").toUpperCase();
  } while (taken.has(ref));
  return ref;
}

export function createOrder(
  order: Omit<Order, "_id" | "ref" | "status" | "createdAt" | "updatedAt">
): Order {
  const orders = readOrders();
  const now = new Date().toISOString();
  const created: Order = {
    _id: crypto.randomUUID(),
    ref: newOrderRef(orders),
    status: "awaiting_payment",
    createdAt: now,
    updatedAt: now,
    ...order,
  };
  orders.push(created);
  writeOrders(orders);
  return created;
}

export function getOrder(id: string): Order | null {
  return readOrders().find((o) => o._id === id) || null;
}

export function listOrders(filter?: { userId?: string }): Order[] {
  return readOrders()
    .filter((o) => !filter?.userId || o.userId === filter.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function findOrderByUtr(utr: string): Order | null {
  return readOrders().find((o) => o.utr === utr) || null;
}

export function updateOrder(
  id: string,
  patch: Partial<Pick<Order, "status" | "utr" | "adminNote" | "paidAt">>
): Order | null {
  const orders = readOrders();
  const index = orders.findIndex((o) => o._id === id);
  if (index === -1) return null;
  orders[index] = {
    ...orders[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeOrders(orders);
  return orders[index];
}
