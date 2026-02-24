// backend/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getAllAppointments,
    updateAppointmentStatus,
    deleteAppointment
} = require('../controllers/adminController');

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/appointments
// @desc    Get all appointments
// @access  Private (Admin only)
router.get('/', getAllAppointments);

// @route   PATCH /api/admin/appointments/:id/status
// @desc    Update appointment status
// @access  Private (Admin only)
router.patch('/:id/status', updateAppointmentStatus);

// @route   DELETE /api/admin/appointments/:id
// @desc    Delete appointment
// @access  Private (Admin only)
router.delete('/:id', deleteAppointment);

module.exports = router;