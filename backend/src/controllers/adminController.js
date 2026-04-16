const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const { ok, fail } = require("../utils/apiResponse");

async function stats(req, res, next) {
  try {
    const [users, appointments, doctors] = await Promise.all([
      User.countDocuments({}),
      Appointment.countDocuments({}),
      Doctor.countDocuments({})
    ]);
    return ok(res, { users, appointments, doctors }, 200);
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await User.find({})
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .limit(2000);
    return ok(res, { users }, 200);
  } catch (err) {
    return next(err);
  }
}

async function listAppointments(req, res, next) {
  try {
    const { doctor, date, userId } = req.query;
    const filter = {};
    if (doctor) filter.doctor = doctor;
    if (date) filter.date = date;
    if (userId) filter.userId = userId;

    const appointments = await Appointment.find(filter)
      .sort({ createdAt: -1 })
      .limit(5000);
    return ok(res, { appointments }, 200);
  } catch (err) {
    return next(err);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const reason = typeof req.body?.reason === "string" ? req.body.reason : "";
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return fail(res, "NOT_FOUND", "Appointment not found", 404);

    if (appt.status !== "cancelled") {
      appt.status = "cancelled";
      appt.cancelReason = reason.trim();
      appt.cancelledAt = new Date();
      appt.cancelledBy = req.user?._id || null;
      await appt.save();
    }

    return ok(res, { cancelled: true, appointment: appt }, 200);
  } catch (err) {
    return next(err);
  }
}

async function listDoctors(req, res, next) {
  try {
    const { city, category, q } = req.query;
    const filter = {};
    if (city) filter.city = city;
    if (category) filter.category = category;
    if (q) filter.name = { $regex: String(q), $options: "i" };

    const doctors = await Doctor.find(filter).sort({ city: 1, category: 1, name: 1 }).limit(5000);
    return ok(res, { doctors }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = { stats, listUsers, listAppointments, cancelAppointment, listDoctors };

