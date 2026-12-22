import { NextApiRequest, NextApiResponse } from "next";
import nc from "next-connect";
import bcrypt from "bcryptjs";
import { client } from "../../../lib/client";
import { signToken, isAdminEmail } from "../../../utilities/auth";

const handler = nc();

handler.post(async (req: NextApiRequest, res: NextApiResponse) => {
  const user = await client.fetch(`*[_type == "user" && email == $email][0]`, {
    email: req.body.email,
  });
  if (user && bcrypt.compareSync(req.body.password, user.password)) {
    const isAdmin = !!user.isAdmin || isAdminEmail(user.email);
    const token = signToken({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin,
    });
    res.send({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin,
      token,
    });
  } else {
    res.status(401).send({ message: "Invalid_email_or_password" });
  }
});

export default handler;
