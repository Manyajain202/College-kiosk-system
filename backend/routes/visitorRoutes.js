const express = require('express');
const router = express.Router();
const controller = require('../controllers/visitorController');

router.post('/', controller.checkIn);
router.get('/', controller.listVisitors);

module.exports = router;
