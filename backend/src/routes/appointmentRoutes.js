const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { create, list, remove } = require("../controllers/appointmentController");

const router = express.Router();

router.use(requireAuth);
router.post("/", create);
router.get("/", list);
router.delete("/:id", remove);

module.exports = router;

