const express = require('express');
const router = express.Router();
const controller = require('../controllers/adminController');

router.post('/login', controller.login);
router.get('/dashboard', controller.dashboardStats);

module.exports = router;
