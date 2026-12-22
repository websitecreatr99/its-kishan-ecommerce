// Local development storage: JSON files in data/ (git-ignored). Each
// operation reads, changes and writes the file synchronously, so requests in
// one Node process can't interleave. Not for serverless hosts (see index.ts).
import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  DuplicateError,
  NewOrder,
  NewUser,
  Order,
  OrderPatch,
  OrderStatus,
  Store,
  UserRecord,
} from "./types";
import { newOrderRef } from "./orderRef";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function readJson<T>(file: string): T[] {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}

function writeJson(file: string, rows: unknown[]) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(rows, null, 2));
}

export const fileStore: Store = {
  async findUserByEmail(email) {
    const e = email.toLowerCase();
    return (
      readJson<UserRecord>(USERS_FILE).find((u) => u.email.toLowerCase() === e) ||
      null
    );
  },

  async createUser(user: NewUser) {
    const users = readJson<UserRecord>(USERS_FILE);
    if (users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
      throw new DuplicateError("email");
    }
    const created: UserRecord = {
      _id: crypto.randomUUID(),
      ...user,
      createdAt: new Date().toISOString(),
    };
    users.push(created);
    writeJson(USERS_FILE, users);
    return created;
  },

  async createOrder(order: NewOrder) {
    const orders = readJson<Order>(ORDERS_FILE);
    const taken = new Set(orders.map((o) => o.ref));
    let ref = newOrderRef();
    while (taken.has(ref)) ref = newOrderRef();
    const now = new Date().toISOString();
    const created: Order = {
      _id: crypto.randomUUID(),
      ref,
      status: "awaiting_payment",
      createdAt: now,
      updatedAt: now,
      ...order,
    };
    orders.push(created);
    writeJson(ORDERS_FILE, orders);
    return created;
  },

  async getOrder(id) {
    return readJson<Order>(ORDERS_FILE).find((o) => o._id === id) || null;
  },

  async listOrders(filter) {
    return readJson<Order>(ORDERS_FILE)
      .filter((o) => !filter?.userId || o.userId === filter.userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async updateOrder(id: string, patch: OrderPatch, fromStatuses: OrderStatus[]) {
    const orders = readJson<Order>(ORDERS_FILE);
    const index = orders.findIndex((o) => o._id === id);
    if (index === -1 || !fromStatuses.includes(orders[index].status)) return null;
    if (patch.utr && orders.some((o) => o.utr === patch.utr && o._id !== id)) {
      throw new DuplicateError("utr");
    }
    const updated: any = { ...orders[index], updatedAt: new Date().toISOString() };
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) delete updated[key];
      else if (value !== undefined) updated[key] = value;
    }
    orders[index] = updated;
    writeJson(ORDERS_FILE, orders);
    return updated as Order;
  },
};
