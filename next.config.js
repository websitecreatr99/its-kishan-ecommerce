/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ["en", "fa"],
    defaultLocale: "en",
    localeDetection: false,
  },
  images: {
    domains: ["cdn.sanity.io"],
  },
  // the "Admin" breadcrumb links here; the admin area is the orders page
  async redirects() {
    return [
      { source: "/admin", destination: "/admin/orders", permanent: false },
    ];
  },
  webpack: function (config, { isServer }) {
    if (!isServer) {
      // lib/localDb.ts is server-only; stub Node built-ins in browser bundles.
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    config.module.rules.push({
      test: /\.(eot|woff|woff2|ttf|svg|png|jpg|gif)$/,
      use: {
        loader: "url-loader",
        options: {
          limit: 100000,
          name: "[name].[ext]",
        },
      },
    });
    return config;
  },
};

module.exports = nextConfig;
