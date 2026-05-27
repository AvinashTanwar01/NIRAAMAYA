const express = require('express');
const { interactWithMediBot } = require('./chatController');

const router = express.Router();

router.post('/', interactWithMediBot);

module.exports = router;
