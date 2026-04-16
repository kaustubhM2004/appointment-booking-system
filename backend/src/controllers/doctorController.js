const Doctor = require("../models/Doctor");
const { ok, fail } = require("../utils/apiResponse");

async function list(req, res, next) {
  try {
    const { city, category, q } = req.query;

    const filter = {};
    if (city) filter.city = city;
    if (category) filter.category = category;
    if (q) filter.name = { $regex: String(q), $options: "i" };

    const doctors = await Doctor.find(filter).sort({ city: 1, category: 1, name: 1 }).limit(500);
    return ok(res, { doctors }, 200);
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const doc = await Doctor.findById(req.params.id);
    if (!doc) return fail(res, "NOT_FOUND", "Doctor not found", 404);
    return ok(res, { doctor: doc }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = { list, getById };

