// Only allow same-site relative redirects (blocks "//evil.com" and "https://...").
export const safeRedirect = (redirect: unknown, fallback = "/") =>
  typeof redirect === "string" &&
  redirect.startsWith("/") &&
  !redirect.startsWith("//")
    ? redirect
    : fallback;
