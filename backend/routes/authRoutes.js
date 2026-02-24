// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    register,
    login,
    getMe,
    logout
} = require('../controllers/authController');

// @route   POST /api/auth/register
// @desc    Register new admin
// @access  Public (disable in production after initial setup)
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Login admin
// @access  Public
router.post('/login', login);

// @route   GET /api/auth/me
// @desc    Get current admin
// @access  Private
router.get('/me', protect, getMe);

// @route   POST /api/auth/logout
// @desc    Logout admin
// @access  Private
router.post('/logout', protect, logout);

module.exports = router;