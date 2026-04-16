const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctor: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true }, // frontend stores as yyyy-mm-dd string
    time: { type: String, required: true, trim: true }, // frontend stores as HH:mm
    status: {
      type: String,
      required: true,
      enum: ["booked", "cancelled"],
      default: "booked",
      index: true
    },
    cancelReason: { type: String, trim: true, default: "" },
    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

// prevent double-booking per doctor/date/time (across all users) for active bookings only
AppointmentSchema.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: "booked" } }
);

module.exports = mongoose.model("Appointment", AppointmentSchema);

