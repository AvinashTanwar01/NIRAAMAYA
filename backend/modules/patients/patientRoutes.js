const express = require('express');
const { getPublicPatientProfile } = require('./patientController');

const router = express.Router();

router.get('/public/:uniqueId', getPublicPatientProfile);

module.exports = router;
