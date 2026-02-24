// backend/routes/staffRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getAllStaff,
    getStaff,
    createStaff,
    updateStaff,
    deleteStaff
} = require('../controllers/staffController');

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/staff
// @desc    Get all staff
// @access  Private
router.get('/', getAllStaff);

// @route   POST /api/admin/staff
// @desc    Create new staff
// @access  Private
router.post('/', createStaff);

// @route   GET /api/admin/staff/:id
// @desc    Get single staff
// @access  Private
router.get('/:id', getStaff);

// @route   PATCH /api/admin/staff/:id
// @desc    Update staff
// @access  Private
router.patch('/:id', updateStaff);

// @route   DELETE /api/admin/staff/:id
// @desc    Delete staff
// @access  Private
router.delete('/:id', deleteStaff);

module.exports = router;