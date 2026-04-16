const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema(
  {
    city: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    name: { type: String, required: true, index: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    experience: { type: String, required: true },
    age: { type: Number, required: true },
    fees: { type: Number, required: true },
    timing: { type: String, required: true },
    place: { type: String, required: true },
    hospitalContact: { type: String, required: true },
    slotDuration: { type: Number, required: true }
  },
  { timestamps: true }
);

DoctorSchema.index({ city: 1, category: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Doctor", DoctorSchema);

