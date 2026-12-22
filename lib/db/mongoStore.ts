// Production storage: MongoDB (e.g. a free MongoDB Atlas cluster).
// Configure MONGODB_URI (and optionally MONGODB_DB, default "zishop").
import crypto from "crypto";
import { MongoClient, MongoServerError, Db } from "mongodb";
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

// Reuse one client per server instance. On serverless hosts a function
// instance handles many requests, and in development the module reloads,
// so the connection is cached on globalThis.
type Cache = { client?: Promise<MongoClient>; indexes?: Promise<unknown> };
const cache: Cache = ((globalThis as any).__zishopMongo ||= {});

async function getDb(): Promise<Db> {
  if (!cache.client) {
    const client = new MongoClient(process.env.MONGODB_URI as string, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
    cache.client = client.connect().catch((err) => {
      cache.client = undefined; // retry on the next request
      throw err;
    });
  }
  const db = (await cache.client).db(process.env.MONGODB_DB || "zishop");
  if (!cache.indexes) {
    cache.indexes = Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db.collection("orders").createIndex({ ref: 1 }, { unique: true }),
      db.collection("orders").createIndex(
        { utr: 1 },
        { unique: true, partialFilterExpression: { utr: { $type: "string" } } }
      ),
      db.collection("orders").createIndex({ userId: 1, createdAt: -1 }),
      db.collection("orders").createIndex({ createdAt: -1 }),
    ]).catch((err) => {
      cache.indexes = undefined;
      throw err;
    });
  }
  await cache.indexes;
  return db;
}

const users = async () => (await getDb()).collection<UserRecord>("users");
const orders = async () => (await getDb()).collection<Order>("orders");

// Which unique index a duplicate-key error (E11000) came from.
function duplicateField(err: unknown): string | null {
  if (err instanceof MongoServerError && err.code === 11000) {
    return Object.keys(err.keyPattern || err.keyValue || {})[0] || "unknown";
  }
  return null;
}

export const mongoStore: Store = {
  async findUserByEmail(email) {
    return (await users()).findOne({ email: email.toLowerCase() });
  },

  async createUser(user: NewUser) {
    const created: UserRecord = {
      _id: crypto.randomUUID(),
      ...user,
      email: user.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    try {
      await (await users()).insertOne(created);
    } catch (err) {
      if (duplicateField(err) === "email") throw new DuplicateError("email");
      throw err;
    }
    return created;
  },

  async createOrder(order: NewOrder) {
    const collection = await orders();
    for (let attempt = 0; attempt < 5; attempt++) {
      const now = new Date().toISOString();
      const created: Order = {
        _id: crypto.randomUUID(),
        ref: newOrderRef(),
        status: "awaiting_payment",
        createdAt: now,
        updatedAt: now,
        ...order,
      };
      try {
        await collection.insertOne(created);
        return created;
      } catch (err) {
        if (duplicateField(err) !== "ref") throw err; // ref clash: try another
      }
    }
    throw new DuplicateError("ref");
  },

  async getOrder(id) {
    return (await orders()).findOne({ _id: id });
  },

  async listOrders(filter) {
    return (await orders())
      .find(filter?.userId ? { userId: filter.userId } : {})
      .sort({ createdAt: -1 })
      .toArray();
  },

  async updateOrder(id: string, patch: OrderPatch, fromStatuses: OrderStatus[]) {
    const $set: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    const $unset: Record<string, ""> = {};
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) $unset[key] = "";
      else if (value !== undefined) $set[key] = value;
    }
    try {
      return await (await orders()).findOneAndUpdate(
        { _id: id, status: { $in: fromStatuses } },
        Object.keys($unset).length ? { $set, $unset } : { $set },
        { returnDocument: "after" }
      );
    } catch (err) {
      if (duplicateField(err) === "utr") throw new DuplicateError("utr");
      throw err;
    }
  },
};
