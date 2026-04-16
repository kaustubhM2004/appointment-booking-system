const { fail } = require("../utils/apiResponse");

function requireRole(role) {
  return function (req, res, next) {
    if (!req.user) return fail(res, "UNAUTHORIZED", "Unauthorized", 401);
    if (req.user.role !== role) return fail(res, "FORBIDDEN", "Forbidden", 403);
    return next();
  };
}

module.exports = { requireRole };

