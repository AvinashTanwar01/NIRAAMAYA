const express = require('express');
const multer = require('multer');
const { profileStorage } = require('../../config/cloudinary');
const authMiddleware = require('../../middleware/authMiddleware');
const Appointment = require('../../models/Appointment'); // for legacy custom queries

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
