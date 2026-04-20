const Appointment = require("../models/Appointment");

async function createAppointment(req, res) {
  try {
    const { name, phone, petType, date, message } = req.body;

    if (!name || !phone || !petType || !date || !message) {
      return res.status(400).json({ success: false, message: "All appointment fields are required." });
    }

    const appointment = await Appointment.create({
      name: name.trim(),
      phone: phone.trim(),
      petType: petType.trim(),
      date,
      message: message.trim()
    });

    return res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error while creating appointment." });
  }
}

async function getAppointments(req, res) {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error while fetching appointments." });
  }
}

async function deleteAppointment(req, res) {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found." });
    }

    return res.status(200).json({ success: true, data: appointment, message: "Appointment deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error while deleting appointment." });
  }
}

module.exports = {
  createAppointment,
  getAppointments,
  deleteAppointment
};
