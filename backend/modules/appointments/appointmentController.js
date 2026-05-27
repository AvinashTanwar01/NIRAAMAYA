const Appointment = require('../../models/Appointment');
const crypto = require('crypto');

// Book new appointment (Patient only)
const bookAppointment = async (req, res) => {
    if (req.user.role !== 'Patient') {
        return res.status(403).json({ msg: "Access denied. Only patients can book appointments." });
    }

    const {
        doctorId, patientId, fullName, dateOfBirth, gender, phoneNo,
        appointmentTime, appointmentDate, patientSummary, appointmentType, meetingId
    } = req.body;

    console.log('Appointment body received:', req.body); // FIXED: log incoming booking body to make errors visible

    try {
        // Auto-generate UUID for video calls if not provided
        const generatedMeetingId = meetingId || (appointmentType === 'Video Call' ? crypto.randomUUID() : crypto.randomBytes(8).toString('hex'));

        const newAppointment = new Appointment({
            doctorId,
            patientId,
            fullName,
            dateOfBirth,
            gender,
            phoneNo,
            appointmentTime,
            appointmentDate,
            patientSummary,
            approval: null, // null = pending
            completionStatus: false, 
            appointmentType,
            meetingId: generatedMeetingId
        });

        await newAppointment.save();
        res.status(201).json(newAppointment);
    } catch (err) {
        console.error('Full appointment error:', err); // FIXED: log detailed error details to console
        res.status(500).json({ msg: 'Server error', detail: err.message }); // FIXED: return exact error detail
    }
};

// Get patient's active appointments (completionStatus: false)
const getPatientActiveAppointments = async (req, res) => {
    const { patientId } = req.params;
    try {
        const appointments = await Appointment.find({
            patientId,
            completionStatus: false
        });
        res.json(appointments || []);
    } catch (err) {
        console.error('Error active appointments:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get patient's completed appointments (completionStatus: true)
const getPatientCompletedAppointments = async (req, res) => {
    const { patientId } = req.params;
    try {
        const appointments = await Appointment.find({
            patientId,
            completionStatus: true
        });
        res.json(appointments || []);
    } catch (err) {
        console.error('Error historical appointments:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get doctor's appointments
const getDoctorAppointments = async (req, res) => {
    const { doctorId } = req.params;
    try {
        const appointments = await Appointment.find({ doctorId });
        res.json(appointments || []);
    } catch (err) {
        console.error('Error doctor appointments:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get all appointments (Admin only)
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({});
        res.json(appointments || []);
    } catch (err) {
        console.error('Error fetching all appointments:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get all completed appointments (Admin only)
const getCompletedAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ completionStatus: true });
        res.json(appointments || []);
    } catch (err) {
        console.error('Error fetching completed appointments:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Approve or reject appointment (Doctor/Admin)
const approveAppointment = async (req, res) => {
    if (req.user.role !== 'Doctor' && req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Only doctors and admins can alter appointments." });
    }
    const { meetingId } = req.params;
    const { approval } = req.body;

    try {
        const appointment = await Appointment.findOne({ meetingId }); 
        if (!appointment) {
            return res.status(404).json({ msg: 'Appointment not found' });
        }
        appointment.approval = approval;
        await appointment.save();
        res.json(appointment);
    } catch (err) {
        console.error('Approval error:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Mark appointment as complete (Doctor/Admin)
const completeAppointment = async (req, res) => {
    if (req.user.role !== 'Doctor' && req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Only doctors and admins can alter appointments." });
    }
    const { meetingId } = req.params;
    const { completionStatus } = req.body;

    try {
        const appointment = await Appointment.findOne({ meetingId }); 
        if (!appointment) {
            return res.status(404).json({ msg: 'Appointment not found' });
        }
        appointment.completionStatus = completionStatus;
        await appointment.save();
        res.json(appointment);
    } catch (err) {
        console.error('Completion error:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get booked time slots for a doctor on a specific date
const getBookedSlots = async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;
  try {
    const appointments = await Appointment.find({
      doctorId,
      appointmentDate: date,
      completionStatus: false,
      approval: { $ne: false }
    });
    const bookedSlots = appointments.map(a => a.appointmentTime);
    res.status(200).json({ bookedSlots });
  } catch (err) {
    console.error('Error fetching booked slots:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
    bookAppointment,
    getPatientActiveAppointments,
    getPatientCompletedAppointments,
    getDoctorAppointments,
    getAllAppointments,
    getCompletedAppointments,
    approveAppointment,
    completeAppointment,
    getBookedSlots
};
