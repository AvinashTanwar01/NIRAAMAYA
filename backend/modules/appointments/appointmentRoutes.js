const express = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const {
    bookAppointment,
    getPatientActiveAppointments,
    getPatientCompletedAppointments,
    getDoctorAppointments,
    getAllAppointments,
    getCompletedAppointments,
    approveAppointment,
    completeAppointment,
    getBookedSlots
} = require('./appointmentController');

const router = express.Router();

// Booking routes
router.post('/', authMiddleware, bookAppointment);

// Patient appointment views (upcoming and historical completed)
router.get('/patient/:patientId', authMiddleware, getPatientActiveAppointments);
router.get('/patient/:patientId/history', authMiddleware, getPatientCompletedAppointments);

// Doctor appointments list
router.get('/doctor/:doctorId', authMiddleware, getDoctorAppointments);

// Admin-wide appointment views
router.get('/all', authMiddleware, (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Admins only." });
    }
    next();
}, getAllAppointments);

router.get('/completed', authMiddleware, (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Admins only." });
    }
    next();
}, getCompletedAppointments);

// Doctor/Admin status update routes
router.patch('/:meetingId/approve', authMiddleware, approveAppointment);
router.patch('/:meetingId/complete', authMiddleware, completeAppointment);

router.get('/booked-slots/:doctorId', getBookedSlots);

module.exports = router;
