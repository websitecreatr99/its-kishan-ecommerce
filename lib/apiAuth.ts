import type { NextApiRequest, NextApiResponse } from "next";
import { IUser } from "./types/user";
import { verifyAuthHeader } from "../utilities/auth";

// Returns the logged-in user, or sends 401 and returns null.
export function requireUser(
  req: NextApiRequest,
  res: NextApiResponse
): (IUser & { _id: string }) | null {
  const user = verifyAuthHeader(req.headers.authorization);
  if (!user?._id) {
    res.status(401).send({ message: "Please_login" });
    return null;
  }
  return user as IUser & { _id: string };
}

// Returns the logged-in admin, or sends 401/403 and returns null.
export function requireAdmin(req: NextApiRequest, res: NextApiResponse) {
  const user = requireUser(req, res);
  if (!user) return null;
  if (!user.isAdmin) {
    res.status(403).send({ message: "Admins_only" });
    return null;
  }
  return user;
}
