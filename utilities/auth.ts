import jwt from "jsonwebtoken";
import { IUser } from "../lib/types/user";

// Set JWT_SECRET in .env.local (required in production).
const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV !== "production" ? "dev-only-insecure-secret" : "");

export const signToken = (user: IUser) => {
  if (!JWT_SECRET) throw new Error("JWT_SECRET is not set");
  return jwt.sign(user, JWT_SECRET, {
    expiresIn: "30d",
  });
};

// Returns the user encoded in a "Bearer <token>" header, or null if invalid.
export const verifyAuthHeader = (header?: string): IUser | null => {
  if (!JWT_SECRET || !header?.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(header.slice(7), JWT_SECRET) as IUser;
  } catch {
    return null;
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
