const { fail } = require("../utils/apiResponse");
const { verifyToken } = require("../utils/jwt");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return fail(res, "UNAUTHORIZED", "Missing or invalid Authorization header", 401);
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub).select("-passwordHash");
    if (!user) return fail(res, "UNAUTHORIZED", "Invalid token", 401);
    req.user = user;
    return next();
  } catch {
    return fail(res, "UNAUTHORIZED", "Invalid token", 401);
  }
}

module.exports = { requireAuth };

