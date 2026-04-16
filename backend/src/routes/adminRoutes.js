const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/requireRole");
const {
  stats,
  listUsers,
  listAppointments,
  cancelAppointment,
  listDoctors
} = require("../controllers/adminController");

const router = express.Router();

router.use(requireAuth);
router.use(requireRole("admin"));

router.get("/stats", stats);
router.get("/users", listUsers);
router.get("/appointments", listAppointments);
router.patch("/appointments/:id/cancel", cancelAppointment);
router.delete("/appointments/:id", cancelAppointment);
router.get("/doctors", listDoctors);

module.exports = router;

