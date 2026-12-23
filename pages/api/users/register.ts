import bcrypt from "bcryptjs";
import { getStore, DuplicateError } from "../../../lib/db";
import { apiHandler } from "../../../lib/apiHandler";
import { signToken, isAdminEmail } from "../../../utilities/auth";

const handler = apiHandler();

handler.post(async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!name || !email || !password) {
    return res.status(400).send({ message: "Name_email_and_password_required" });
  }

  const store = await getStore();
  try {
    const created = await store.createUser({
      name,
      email,
      password: bcrypt.hashSync(password),
      isAdmin: false,
    });
    const user = {
      _id: created._id,
      name,
      email,
      isAdmin: isAdminEmail(email),
    };
    res.send({ ...user, token: await signToken(user) });
  } catch (err) {
    if (err instanceof DuplicateError) {
      return res.status(401).send({ message: "Email_already_exists" });
    }
    throw err;
  }
});

export default handler;
