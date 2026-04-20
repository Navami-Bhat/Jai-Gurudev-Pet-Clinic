const express = require("express");
const {
  createAppointment,
  getAppointments,
  deleteAppointment
} = require("../controllers/appointmentController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", createAppointment);
router.get("/", auth, getAppointments);
router.delete("/:id", auth, deleteAppointment);

module.exports = router;
