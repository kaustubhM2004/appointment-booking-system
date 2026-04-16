const Appointment = require("../models/Appointment");
const { ok, fail } = require("../utils/apiResponse");
const { createAppointmentSchema } = require("../validation/appointmentSchemas");

function daysDiffFromToday(dateStr) {
  const selected = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(selected.getTime())) return NaN;
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return (selected.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24);
}

async function create(req, res, next) {
  try {
    const payload = createAppointmentSchema.parse(req.body);

    // frontend rule: booking allowed only within next 7 days (including today)
    const diffDays = daysDiffFromToday(payload.date);
    if (!Number.isFinite(diffDays)) return fail(res, "VALIDATION_ERROR", "Invalid date", 400);
    if (diffDays < 0 || diffDays > 7) {
      return fail(res, "BOOKING_WINDOW", "Booking allowed only within next 7 days", 400);
    }

    const appt = await Appointment.create({
      userId: req.user._id,
      doctor: payload.doctor,
      city: payload.city,
      category: payload.category,
      date: payload.date,
      time: payload.time
    });

    return ok(res, { appointment: appt }, 201);
  } catch (err) {
    return next(err);
  }
}

async function list(req, res, next) {
  try {
    const appointments = await Appointment.find({ userId: req.user._id })
      .sort({ date: 1, time: 1 })
      .limit(1000);

    return ok(res, { appointments }, 200);
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const appt = await Appointment.findOne({ _id: req.params.id, userId: req.user._id });
    if (!appt) return fail(res, "NOT_FOUND", "Appointment not found", 404);

    if (appt.status !== "cancelled") {
      appt.status = "cancelled";
      appt.cancelReason = "";
      appt.cancelledAt = new Date();
      appt.cancelledBy = req.user?._id || null;
      await appt.save();
    }

    return ok(res, { cancelled: true, appointment: appt }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, list, remove };

