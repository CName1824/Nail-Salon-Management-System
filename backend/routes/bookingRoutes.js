// backend/routes/bookingRoutes.js
const express = require('express');
const router = express.Router();
const {
    getAllServices,
    getStaffByService,
    checkAvailability,
    createAppointment
} = require('../controllers/bookingController');

// @route   GET /api/booking/services
// @desc    Get all active services
// @access  Public
router.get('/services', getAllServices);

// @route   GET /api/booking/staff
// @desc    Get staff by service (query param: serviceId)
// @access  Public
router.get('/staff', getStaffByService);

// @route   POST /api/booking/check-availability
// @desc    Check if staff is available at requested time
// @access  Public
router.post('/check-availability', checkAvailability);

// @route   POST /api/booking/book
// @desc    Create a new appointment
// @access  Public
router.post('/book', createAppointment);

module.exports = router;