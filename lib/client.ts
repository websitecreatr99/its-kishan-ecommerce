// Server-only data access (getStaticProps / API routes). GROQ queries are
// evaluated against the bundled product catalog in lib/catalog.ts.
// For product image URLs in components, use lib/imageUrl.ts.
import { query } from "./catalog";

export const client = {
  fetch: <T = any>(groq: string, params?: Record<string, unknown>): Promise<T> =>
    query<T>(groq, params),
};
