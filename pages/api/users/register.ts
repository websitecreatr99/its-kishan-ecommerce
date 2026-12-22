import { NextApiRequest, NextApiResponse } from "next";
import nc from "next-connect";
import bcrypt from "bcryptjs";
import { client } from "../../../lib/client";
import { createUser } from "../../../lib/localDb";
import { signToken, isAdminEmail } from "../../../utilities/auth";

const handler = nc();

handler.post(async (req: NextApiRequest, res: NextApiResponse) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).send({ message: "Name_email_and_password_required" });
  }

  const existUser = await client.fetch(
    `*[_type == "user" && email == $email][0]`,
    { email }
  );
  if (existUser) {
    return res.status(401).send({ message: "Email_already_exists" });
  }

  const userId = createUser({
    name,
    email,
    password: bcrypt.hashSync(password),
    isAdmin: false,
  });
  const user = { _id: userId, name, email, isAdmin: isAdminEmail(email) };
  const token = signToken(user);
  res.send({ ...user, token });
});

export default handler;
