// Server-only product catalog. data/products.json is imported (bundled into
// the build) rather than read from disk, so it is always present on
// serverless hosts such as Vercel. Queries are GROQ, evaluated in memory with
// groq-js, so the page queries written for Sanity keep working unchanged.
import { parse, evaluate } from "groq-js";
import products from "../data/products.json";

const dataset = (products as any[]).map((p) => ({ ...p, _type: "product" }));

export async function query<T = any>(
  groq: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const tree = parse(groq, { params });
  const value = await evaluate(tree, { dataset, params });
  return (await value.get()) as T;
}
