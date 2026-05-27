const express = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const {
    savePrescription,
    getPrescription
} = require('./prescriptionController');

const router = express.Router();

router.post('/:meetingId', authMiddleware, savePrescription);
router.get('/:meetingId', authMiddleware, getPrescription);

module.exports = router;
