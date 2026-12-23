import imageUrlBuilder from "@sanity/image-url";
import config from "./config";

// Product images are served from Sanity's public image CDN. Safe to use in
// the browser.
const builder = imageUrlBuilder({
  projectId: config.projectId,
  dataset: config.dataset,
});

export const urlFor = (source: any) => builder.image(source);
