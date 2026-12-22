import crypto from "crypto";

// Short, human-friendly order reference, e.g. ZS3F9A1C2B.
export const newOrderRef = () =>
  "ZS" + crypto.randomBytes(4).toString("hex").toUpperCase();
