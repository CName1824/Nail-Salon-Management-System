// backend/controllers/adminController.js
const Appointment = require('../models/Appointment');

// @desc    Get all appointments
// @route   GET /api/admin/appointments
// @access  Private
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate('serviceId', 'name price duration imageURL')
            .populate('staffId', 'name avatar email')
            .sort({ date: -1, startTime: -1 });

        res.status(200).json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching appointments',
            error: error.message
        });
    }
};

// @desc    Update appointment status
// @route   PATCH /api/admin/appointments/:id/status
// @access  Private
const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['Pending', 'Confirmed', 'Done', 'Cancelled', 'No-Show'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status value'
            });
        }

        const appointment = await Appointment.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        )
            .populate('serviceId', 'name price duration')
            .populate('staffId', 'name avatar');

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        const io = req.app.get('io');
        if (io) {
            io.to('admin-room').emit('appointment:updated', {
                message: 'Appointment status updated',
                appointment
            });
        }

        res.status(200).json({
            success: true,
            message: 'Appointment status updated successfully',
            data: appointment
        });
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating appointment status',
            error: error.message
        });
    }
};

// @desc    Delete appointment
// @route   DELETE /api/admin/appointments/:id
// @access  Private
const deleteAppointment = async (req, res) => {
    try {
        const { id } = req.params;

        const appointment = await Appointment.findByIdAndDelete(id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        const io = req.app.get('io');
        if (io) {
            io.to('admin-room').emit('appointment:deleted', {
                message: 'Appointment deleted',
                appointmentId: id
            });
        }

        res.status(200).json({
            success: true,
            message: 'Appointment deleted successfully',
            data: { id }
        });
    } catch (error) {
        console.error('Error deleting appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting appointment',
            error: error.message
        });
    }
};

// ⚠️ QUAN TRỌNG: Export theo kiểu này
module.exports = {
    getAllAppointments,
    updateAppointmentStatus,
    deleteAppointment
};