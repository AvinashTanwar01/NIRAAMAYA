const express = require('express');
const multer = require('multer');
const { profileStorage } = require('../../config/cloudinary');
const authMiddleware = require('../../middleware/authMiddleware');
const Appointment = require('../../models/Appointment'); // for legacy custom queries
const User = require('../../models/User');

// Controller imports
const {
    signup,
    login,
    getProfile,
    uploadImage,
    updateHashUrl,
    getDoctorsList,
    getAllDoctorsForAdmin,
    updateProfile
} = require('./authController');

const {
    getApprovedDoctors,
    getSingleDoctor,
    deleteDoctor,
    getApprovedSpecializations
} = require('../doctors/doctorController');

const {
    bookAppointment,
    getPatientActiveAppointments,
    getPatientCompletedAppointments,
    getDoctorAppointments,
    getCompletedAppointments,
    approveAppointment,
    completeAppointment,
    getBookedSlots
} = require('../appointments/appointmentController');

const {
    savePrescription,
    getPrescription
} = require('../prescriptions/prescriptionController');

const {
    getPublicPatientProfile
} = require('../patients/patientController');

const router = express.Router();
const upload = multer({ storage: profileStorage });

// ==========================================
// Standard Auth Module Endpoints
// ==========================================
router.post('/signup', upload.single('image'), signup);
router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.post('/upload-image', upload.single('image'), uploadImage);
router.post('/hashurl/:uniqueId', updateHashUrl);
router.get('/doctors-list', getDoctorsList);
router.get('/admin/doctors', authMiddleware, getAllDoctorsForAdmin);
router.get('/notifications', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        let notifications = [];

        if (user.role === 'Patient') {
            const appointments = await Appointment.find({
                patientId: user.uniqueId
            }).sort({ _id: -1 }).limit(20);

            notifications = appointments.map(a => {
                let message = '';
                let type = 'info';
                if (a.approval === true && !a.completionStatus) {
                    message = `Your appointment on ${a.appointmentDate} at ${a.appointmentTime} has been approved`;
                    type = 'success';
                } else if (a.approval === false) {
                    message = `Your appointment on ${a.appointmentDate} has been rejected`;
                    type = 'error';
                } else if (a.completionStatus === true) {
                    message = `Appointment on ${a.appointmentDate} completed`;
                    type = 'completed';
                } else {
                    message = `Appointment scheduled for ${a.appointmentDate} at ${a.appointmentTime} - pending approval`;
                    type = 'pending';
                }
                return { message, type, date: a.appointmentDate, time: a.appointmentTime, meetingId: a.meetingId };
            });
        }

        if (user.role === 'Doctor') {
            const appointments = await Appointment.find({
                doctorId: user.doctorIdNo
            }).sort({ _id: -1 }).limit(20);

            notifications = appointments.map(a => {
                let message = '';
                let type = 'info';
                if (a.completionStatus === true) {
                    message = `Appointment with ${a.fullName} on ${a.appointmentDate} completed`;
                    type = 'completed';
                } else if (a.approval === true) {
                    message = `Upcoming appointment with ${a.fullName} on ${a.appointmentDate} at ${a.appointmentTime}`;
                    type = 'success';
                } else if (a.approval === false) {
                    message = `You rejected appointment from ${a.fullName} on ${a.appointmentDate}`;
                    type = 'error';
                } else {
                    message = `New appointment request from ${a.fullName} on ${a.appointmentDate} at ${a.appointmentTime}`;
                    type = 'pending';
                }
                return { message, type, date: a.appointmentDate, time: a.appointmentTime, meetingId: a.meetingId };
            });
        }

        res.json(notifications);
    } catch (err) {
        console.error('Notifications error:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});

// ==========================================
// Backwards Compatibility Endpoints
// ==========================================
router.get('/users', getDoctorsList);
router.get('/specializations', getApprovedSpecializations);
router.get('/booked-slots/:doctorId', getBookedSlots);

// Legacy Patient Public Profile
router.get('/patient-public/:uniqueId', getPublicPatientProfile);

// Legacy Doctor retrieval
router.get('/doctors/:doctorIdNo', getSingleDoctor);
router.get('/doctors', getApprovedDoctors);
router.delete('/doctors/:doctorIdNo', authMiddleware, (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied." });
    }
    next();
}, deleteDoctor);

// Legacy Appointments Booking and Listing
router.post('/appointments', authMiddleware, bookAppointment);
router.get('/myappointments/:patientId', getPatientActiveAppointments);
router.get('/myprofile/:patientId', getPatientCompletedAppointments);
router.get('/appointments/:doctorId', authMiddleware, getDoctorAppointments);
router.get('/adminprevious', getCompletedAppointments);

// Legacy active appointments across the platform
router.get('/ACTappointment', async (req, res) => {
    try {
        const appointments = await Appointment.find({ completionStatus: false });
        res.json(appointments || []);
    } catch (err) {
        console.error("ACTappointment error:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
});

// Legacy Approve & Complete
router.post('/approve/:meetingId', authMiddleware, approveAppointment);
router.post('/completion/:meetingId', authMiddleware, completeAppointment);

// Legacy Prescriptions
router.post('/prescription/:meetingId', authMiddleware, savePrescription);
router.get('/prescription/:meetingId', getPrescription);

module.exports = router;
