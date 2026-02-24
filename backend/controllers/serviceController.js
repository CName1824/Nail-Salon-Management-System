// backend/controllers/serviceController.js
const Service = require('../models/Service');

// @desc    Get all services
// @route   GET /api/admin/services
// @access  Private
exports.getAllServices = async (req, res) => {
    try {
        const services = await Service.find().sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: services.length,
            data: services
        });
    } catch (error) {
        console.error('Error fetching services:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching services',
            error: error.message
        });
    }
};

// @desc    Get single service
// @route   GET /api/admin/services/:id
// @access  Private
exports.getService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        res.status(200).json({
            success: true,
            data: service
        });
    } catch (error) {
        console.error('Error fetching service:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching service',
            error: error.message
        });
    }
};

// @desc    Create service
// @route   POST /api/admin/services
// @access  Private
exports.createService = async (req, res) => {
    try {
        const { name, price, duration, imageURL } = req.body;

        // Validate required fields
        if (!name || !price || !duration) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, price, and duration'
            });
        }

        const service = await Service.create({
            name,
            price,
            duration,
            imageURL
        });

        // Emit socket event
        const io = req.app.get('io');
        io.to('admin-room').emit('service:created', {
            message: 'New service added',
            service
        });

        res.status(201).json({
            success: true,
            message: 'Service created successfully',
            data: service
        });
    } catch (error) {
        console.error('Error creating service:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating service',
            error: error.message
        });
    }
};

// @desc    Update service
// @route   PATCH /api/admin/services/:id
// @access  Private
exports.updateService = async (req, res) => {
    try {
        const { name, price, duration, imageURL, isActive } = req.body;

        const service = await Service.findByIdAndUpdate(
            req.params.id,
            { name, price, duration, imageURL, isActive },
            { new: true, runValidators: true }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        // Emit socket event
        const io = req.app.get('io');
        io.to('admin-room').emit('service:updated', {
            message: 'Service updated',
            service
        });

        res.status(200).json({
            success: true,
            message: 'Service updated successfully',
            data: service
        });
    } catch (error) {
        console.error('Error updating service:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating service',
            error: error.message
        });
    }
};

// @desc    Delete service
// @route   DELETE /api/admin/services/:id
// @access  Private
exports.deleteService = async (req, res) => {
    try {
        const service = await Service.findByIdAndDelete(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        // Emit socket event
        const io = req.app.get('io');
        io.to('admin-room').emit('service:deleted', {
            message: 'Service deleted',
            serviceId: req.params.id
        });

        res.status(200).json({
            success: true,
            message: 'Service deleted successfully',
            data: { id: req.params.id }
        });
    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting service',
            error: error.message
        });
    }
};