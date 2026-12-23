import { SignJWT, jwtVerify } from "jose";
import { IUser } from "../lib/types/user";
import { ConfigError } from "../lib/db/types";

// Login tokens are HS256 JWTs signed with JWT_SECRET (required in
// production). Tokens issued earlier with jsonwebtoken use the same format and
// stay valid.
function getSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV !== "production" ? "dev-only-insecure-secret" : "");
  if (!secret) {
    throw new ConfigError(
      "JWT_SECRET is not set: add it to the environment variables and redeploy."
    );
  }
  return new TextEncoder().encode(secret);
}

export const signToken = async (user: IUser): Promise<string> => {
  const { _id, name, email, isAdmin } = user;
  return new SignJWT({ _id, name, email, isAdmin })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
};

// Returns the user encoded in a "Bearer <token>" header, or null if invalid.
export const verifyAuthHeader = async (
  header?: string
): Promise<IUser | null> => {
  if (!header?.startsWith("Bearer ")) return null;
  try {
    const { payload } = await jwtVerify(header.slice(7), getSecret(), {
      algorithms: ["HS256"],
    });
    return payload as unknown as IUser;
  } catch (err) {
    if (err instanceof ConfigError) throw err;
    return null; // bad signature, expired, malformed
  }
};

// Emails listed in ADMIN_EMAILS (comma-separated) get admin rights at login.
export const isAdminEmail = (email?: string) =>
  !!email &&
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
