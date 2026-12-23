/** @type {import('next-sitemap').IConfig} */

// SITE_URL wins; on Vercel fall back to the project's production domain.
const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

module.exports = {
  siteUrl,
  generateRobotsTxt: true,
};
