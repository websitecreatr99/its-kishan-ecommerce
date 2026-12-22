import type { NextApiRequest, NextApiResponse } from "next";
import nc from "next-connect";
import { ConfigError } from "./db/types";

// next-connect handler with JSON errors: configuration problems are shown
// (they tell the site owner what to set); anything else is logged and hidden.
export const apiHandler = () =>
  nc<NextApiRequest, NextApiResponse>({
    onError(err: any, _req, res) {
      if (err instanceof ConfigError) {
        console.error(err.message);
        return res.status(500).send({ message: err.message });
      }
      console.error(err);
      res.status(500).send({ message: "Server_error" });
    },
    onNoMatch(req, res) {
      res.status(405).send({ message: "Method_not_allowed" });
    },
  });
