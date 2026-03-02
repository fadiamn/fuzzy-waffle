const express = require('express');
const router = express.Router();

// Import the health check controller
const HealthController = require('../controllers/health.controller');

// Define the health check route
router.get('/', HealthController.healthCheck);

module.exports = router;
