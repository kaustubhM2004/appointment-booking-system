const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { ok, fail } = require("../utils/apiResponse");
const { signToken } = require("../utils/jwt");
const { registerSchema, loginSchema } = require("../validation/authSchemas");

function toPublicUser(userDoc) {
  return {
    id: userDoc._id.toString(),
    name: userDoc.name,
    email: userDoc.email,
    phone: userDoc.phone,
    gender: userDoc.gender,
    dob: userDoc.dob,
    age: userDoc.age,
    role: userDoc.role,
    createdAt: userDoc.createdAt,
    updatedAt: userDoc.updatedAt
  };
}

async function register(req, res, next) {
  try {
    const payload = registerSchema.parse(req.body);

    const existing = await User.findOne({ email: payload.email });
    if (existing) return fail(res, "EMAIL_IN_USE", "Email already registered", 409);

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await User.create({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      gender: payload.gender,
      dob: payload.dob,
      age: payload.age,
      role: "user",
      passwordHash
    });

    const token = signToken({ sub: user._id.toString() });
    return ok(res, { token, user: toPublicUser(user) }, 201);
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const payload = loginSchema.parse(req.body);

    const user = await User.findOne({ email: payload.email });
    if (!user) return fail(res, "INVALID_CREDENTIALS", "Invalid email or password", 401);

    const valid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!valid) return fail(res, "INVALID_CREDENTIALS", "Invalid email or password", 401);

    const token = signToken({ sub: user._id.toString() });
    return ok(res, { token, user: toPublicUser(user) }, 200);
  } catch (err) {
    return next(err);
  }
}

async function me(req, res) {
  return ok(res, { user: req.user }, 200);
}

module.exports = { register, login, me };

