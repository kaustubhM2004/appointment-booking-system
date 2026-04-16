const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(254),
  phone: z.string().regex(/^\d{10}$/),
  gender: z.enum(["Male", "Female", "Other"]),
  dob: z.string().min(4).max(32),
  age: z.number().int().min(18).max(150),
  password: z.string().min(6).max(200)
});

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200)
});

module.exports = { registerSchema, loginSchema };

