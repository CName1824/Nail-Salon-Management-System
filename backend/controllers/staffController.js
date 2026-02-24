// backend/controllers/staffController.js
const Staff = require('../models/Staff');

// @desc    Get all staff
// @route   GET /api/admin/staff
// @access  Private
exports.getAllStaff = async (req, res) => {
    try {
        const staff = await Staff.find()
            .populate('skills', 'name price duration')
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: staff.length,
            data: staff
        });
    } catch (error) {
        console.error('Error fetching staff:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching staff',
            error: error.message
        });
    }
};

// @desc    Get single staff
// @route   GET /api/admin/staff/:id
// @access  Private
exports.getStaff = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id)
            .populate('skills', 'name price duration');

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff not found'
            });
        }

        res.status(200).json({
            success: true,
            data: staff
        });
    } catch (error) {
        console.error('Error fetching staff:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching staff',
            error: error.message
        });
    }
};

// @desc    Create staff
// @route   POST /api/admin/staff
// @access  Private
exports.createStaff = async (req, res) => {
    try {
        const { name, avatar, bio, skills, workSchedule, email, phone } = req.body;

        // Validate required fields
        if (!name || !workSchedule) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name and work schedule'
            });
        }

        const staff = await Staff.create({
            name,
            avatar,
            bio,
            skills,
            workSchedule,
            email,
            phone
        });

        const populatedStaff = await Staff.findById(staff._id)
            .populate('skills', 'name price duration');

        // Emit socket event
        const io = req.app.get('io');
        io.to('admin-room').emit('staff:created', {
            message: 'New staff member added',
            staff: populatedStaff
        });

        res.status(201).json({
            success: true,
            message: 'Staff created successfully',
            data: populatedStaff
        });
    } catch (error) {
        console.error('Error creating staff:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating staff',
            error: error.message
        });
    }
};

// @desc    Update staff
// @route   PATCH /api/admin/staff/:id
// @access  Private
exports.updateStaff = async (req, res) => {
    try {
        const { name, avatar, bio, skills, workSchedule, email, phone, isActive } = req.body;

        const staff = await Staff.findByIdAndUpdate(
            req.params.id,
            { name, avatar, bio, skills, workSchedule, email, phone, isActive },
            { new: true, runValidators: true }
        ).populate('skills', 'name price duration');

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff not found'
            });
        }

        // Emit socket event
        const io = req.app.get('io');
        io.to('admin-room').emit('staff:updated', {
            message: 'Staff updated',
            staff
        });

        res.status(200).json({
            success: true,
            message: 'Staff updated successfully',
            data: staff
        });
    } catch (error) {
        console.error('Error updating staff:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating staff',
            error: error.message
        });
    }
};

// @desc    Delete staff
// @route   DELETE /api/admin/staff/:id
// @access  Private
exports.deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndDelete(req.params.id);

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff not found'
            });
        }

        // Emit socket event
        const io = req.app.get('io');
        io.to('admin-room').emit('staff:deleted', {
            message: 'Staff deleted',
            staffId: req.params.id
        });

        res.status(200).json({
            success: true,
            message: 'Staff deleted successfully',
            data: { id: req.params.id }
        });
    } catch (error) {
        console.error('Error deleting staff:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting staff',
            error: error.message
        });
    }
};