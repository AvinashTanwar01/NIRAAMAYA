const express = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const {
    getApprovedDoctors,
    getSingleDoctor,
    deleteDoctor,
    approveDoctor,
    getApprovedSpecializations
} = require('./doctorController');

const router = express.Router();

// Public doctor endpoints
router.get('/specializations', getApprovedSpecializations);
router.get('/', getApprovedDoctors);
router.get('/:doctorIdNo', getSingleDoctor);

// Admin-protected doctor endpoints
router.delete('/:doctorIdNo', authMiddleware, (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Only admins can perform this action." });
    }
    next();
}, deleteDoctor);

router.patch('/:doctorIdNo/approve', authMiddleware, (req, res, next) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied. Only admins can perform this action." });
    }
    next();
}, approveDoctor);

module.exports = router;
