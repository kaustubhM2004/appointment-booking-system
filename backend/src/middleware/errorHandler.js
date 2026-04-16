const { ZodError } = require("zod");
const { fail } = require("../utils/apiResponse");

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      path: i.path.join("."),
      message: i.message
    }));
    return fail(res, "VALIDATION_ERROR", "Request validation failed", 400, details);
  }

  if (err && err.name === "MongoServerError" && err.code === 11000) {
    return fail(res, "DUPLICATE_KEY", "Duplicate value", 409, err.keyValue);
  }

  if (err && err.name === "CastError") {
    return fail(res, "INVALID_ID", "Invalid resource id", 400);
  }

  // eslint-disable-next-line no-console
  console.error(err);
  return fail(res, "INTERNAL_ERROR", "Unexpected server error", 500);
}

module.exports = { errorHandler };

