const express = require('express');
const { getEmployees } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/employees', protect, authorize('ADMIN'), getEmployees);

module.exports = router;
