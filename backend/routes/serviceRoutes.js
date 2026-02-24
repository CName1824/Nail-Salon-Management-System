// backend/routes/serviceRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getAllServices,
    getService,
    createService,
    updateService,
    deleteService
} = require('../controllers/serviceController');

// All routes require authentication
router.use(protect);

// @route   GET /api/admin/services
// @desc    Get all services
// @access  Private
router.get('/', getAllServices);

// @route   POST /api/admin/services
// @desc    Create new service
// @access  Private
router.post('/', createService);

// @route   GET /api/admin/services/:id
// @desc    Get single service
// @access  Private
router.get('/:id', getService);

// @route   PATCH /api/admin/services/:id
// @desc    Update service
// @access  Private
router.patch('/:id', updateService);

// @route   DELETE /api/admin/services/:id
// @desc    Delete service
// @access  Private
router.delete('/:id', deleteService);

module.exports = router;