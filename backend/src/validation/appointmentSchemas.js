const { z } = require("zod");

const createAppointmentSchema = z.object({
  doctor: z.string().min(1).max(200),
  city: z.string().min(1).max(120),
  category: z.string().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/)
});

module.exports = { createAppointmentSchema };

