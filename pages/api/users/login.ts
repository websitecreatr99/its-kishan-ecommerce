import bcrypt from "bcryptjs";
import { getStore } from "../../../lib/db";
import { apiHandler } from "../../../lib/apiHandler";
import { signToken, isAdminEmail } from "../../../utilities/auth";

const handler = apiHandler();

handler.post(async (req, res) => {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  const user = email ? await (await getStore()).findUserByEmail(email) : null;
  if (user && bcrypt.compareSync(password, user.password)) {
    const isAdmin = !!user.isAdmin || isAdminEmail(user.email);
    const info = { _id: user._id, name: user.name, email: user.email, isAdmin };
    res.send({ ...info, token: await signToken(info) });
  } else {
    res.status(401).send({ message: "Invalid_email_or_password" });
  }
});

export default handler;
