const Appointment = require('../../models/Appointment');

// Save prescription for appointment (Doctor/Admin)
const savePrescription = async (req, res) => {
    if (req.user.role !== 'Doctor' && req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Only doctors and admins can save prescriptions." });
    }

    try {
        const appointment = await Appointment.findOne({ meetingId: req.params.meetingId });
        if (!appointment) {
            return res.status(404).json({ msg: 'Appointment not found' });
        }

        appointment.prescription = {
            problems: req.body.problems || '',
            medicines: Array.isArray(req.body.medicines) ? req.body.medicines : []
        };

        await appointment.save();
        res.status(200).json(appointment.prescription);
    } catch (err) {
        console.error('Error saving prescription:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get prescription for appointment
const getPrescription = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ meetingId: req.params.meetingId });
        if (!appointment) {
            return res.status(404).json({ msg: 'Appointment not found' });
        }

        res.json(appointment.prescription || { problems: '', medicines: [] });
    } catch (err) {
        console.error('Error fetching prescription:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

module.exports = {
    savePrescription,
    getPrescription
};
