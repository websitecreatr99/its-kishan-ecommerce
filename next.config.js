/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ["en", "fa"],
    defaultLocale: "en",
    localeDetection: false,
  },
  images: {
    // product images come from Sanity's public image CDN
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  // the "Admin" breadcrumb links here; the admin area is the orders page
  async redirects() {
    return [
      { source: "/admin", destination: "/admin/orders", permanent: false },
    ];
  },
};

module.exports = nextConfig;
