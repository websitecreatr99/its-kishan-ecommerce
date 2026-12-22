import imageUrlBuilder from "@sanity/image-url";
import config from "./config";

// Data access: GROQ queries are evaluated against the local JSON data in
// lib/localDb.ts. The dynamic import keeps fs/groq-js out of browser bundles
// (client.fetch is only ever called from getStaticProps / API routes).
export const client = {
  fetch: async <T = any>(
    query: string,
    params?: Record<string, unknown>
  ): Promise<T> => {
    const db = await import("./localDb");
    return db.query<T>(query, params);
  },
};

// Product images are served from Sanity's public image CDN.
const builder = imageUrlBuilder({
  projectId: config.projectId,
  dataset: config.dataset,
});

export const urlFor = (source: any) => builder.image(source);
