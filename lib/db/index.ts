// Server-only storage entry point.
//   MONGODB_URI set  -> MongoDB (use this in production / on Vercel)
//   otherwise        -> JSON files in data/ (local development only)
import { ConfigError, Store } from "./types";

export * from "./types";

export async function getStore(): Promise<Store> {
  if (process.env.MONGODB_URI) {
    return (await import("./mongoStore")).mongoStore;
  }
  // Serverless file systems are read-only or wiped between requests, so the
  // file store would lose users and orders: refuse instead.
  if (process.env.VERCEL) {
    throw new ConfigError(
      "Database is not configured: set MONGODB_URI in the Vercel project's environment variables."
    );
  }
  return (await import("./fileStore")).fileStore;
}
