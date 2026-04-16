require("dotenv").config({ path: require("path").join(__dirname, "..", "..", ".env") });

const bcrypt = require("bcryptjs");
const { connectDb } = require("../config/db");
const User = require("../models/User");

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!email || !password) {
    throw new Error("Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env");
  }
  if (!jwtSecret) {
    throw new Error("Missing JWT_SECRET in .env");
  }

  await connectDb();

  const passwordHash = await bcrypt.hash(password, 10);

  const updated = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    {
      $set: {
        name: "Admin",
        email: email.toLowerCase(),
        phone: "0000000000",
        gender: "Other",
        dob: "1970-01-01",
        age: 99,
        role: "admin",
        passwordHash
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // eslint-disable-next-line no-console
  console.log("Admin ready:", { id: updated._id.toString(), email: updated.email, role: updated.role });
  process.exit(0);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

