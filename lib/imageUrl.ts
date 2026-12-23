import imageUrlBuilder from "@sanity/image-url";
import config from "./config";

// Product images come from two places, both safe to use in the browser:
//   { asset: { _ref } }  – original catalogue, served by Sanity's image CDN
//   { url: "/images/products/x.jpg" } – images stored in public/
const builder = imageUrlBuilder({
  projectId: config.projectId,
  dataset: config.dataset,
});

interface ImageUrl {
  width(w: number): ImageUrl;
  height(h: number): ImageUrl;
  url(): string;
}

const localImage = (src: string): ImageUrl => ({
  width: () => localImage(src),
  height: () => localImage(src),
  url: () => src,
});

export const urlFor = (source: any): ImageUrl =>
  typeof source?.url === "string" ? localImage(source.url) : builder.image(source);
