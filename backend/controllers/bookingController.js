// backend/controllers/bookingController.js
const Service = require('../models/Service');
const Staff = require('../models/Staff');
const Appointment = require('../models/Appointment');

// Helper function to calculate end time based on start time and duration
const calculateEndTime = (startTime, durationMinutes) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
};

// Helper function to convert time string to minutes
const timeToMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

// Helper function to check time slot overlap
const hasTimeOverlap = (start1, end1, start2, end2) => {
    const start1Min = timeToMinutes(start1);
    const end1Min = timeToMinutes(end1);
    const start2Min = timeToMinutes(start2);
    const end2Min = timeToMinutes(end2);

    return start1Min < end2Min && end1Min > start2Min;
};

// @desc    Get all active services
// @route   GET /api/booking/services
// @access  Public
exports.getAllServices = async (req, res) => {
    try {
        const services = await Service.find({ isActive: true }).sort({ name: 1 });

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

// @desc    Get staff by service
// @route   GET /api/booking/staff?serviceId=xxx
// @access  Public
exports.getStaffByService = async (req, res) => {
    try {
        const { serviceId } = req.query;

        if (!serviceId) {
            return res.status(400).json({
                success: false,
                message: 'Service ID is required'
            });
        }

        // Find active staff who have this service in their skills
        const staff = await Staff.find({
            isActive: true,
            skills: serviceId
        })
            .populate('skills', 'name price duration')
            .sort({ name: 1 });

        if (staff.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No staff available for this service'
            });
        }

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

// @desc    Check staff availability for a specific time slot
// @route   POST /api/booking/check-availability
// @access  Public
exports.checkAvailability = async (req, res) => {
    try {
        const { staffId, serviceId, date, startTime } = req.body;

        if (!staffId || !serviceId || !date || !startTime) {
            return res.status(400).json({
                success: false,
                message: 'Staff ID, Service ID, date, and start time are required'
            });
        }

        // Get service to check duration
        const service = await Service.findById(serviceId);
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        // Get staff to check work schedule
        const staff = await Staff.findById(staffId);
        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff member not found'
            });
        }

        const appointmentDate = new Date(date);
        const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' });

        // Check if staff works on this day
        if (!staff.isAvailableOnDay(dayName)) {
            return res.status(400).json({
                success: false,
                message: `Staff member does not work on ${dayName}`
            });
        }

        // Check if time is within working hours
        const workingHours = staff.getWorkingHours(dayName);
        const endTime = calculateEndTime(startTime, service.duration);

        if (timeToMinutes(startTime) < timeToMinutes(workingHours.startTime) ||
            timeToMinutes(endTime) > timeToMinutes(workingHours.endTime)) {
            return res.status(400).json({
                success: false,
                message: `Appointment time is outside working hours (${workingHours.startTime} - ${workingHours.endTime})`
            });
        }

        // Check for existing appointments (double-booking)
        const existingAppointments = await Appointment.find({
            staffId,
            date: {
                $gte: new Date(appointmentDate.setHours(0, 0, 0, 0)),
                $lte: new Date(appointmentDate.setHours(23, 59, 59, 999))
            },
            status: { $nin: ['Cancelled', 'No-Show'] }
        }).populate('serviceId', 'duration');

        // Check for time conflicts
        for (const appointment of existingAppointments) {
            const existingEndTime = calculateEndTime(appointment.startTime, appointment.serviceId.duration);

            if (hasTimeOverlap(startTime, endTime, appointment.startTime, existingEndTime)) {
                return res.status(400).json({
                    success: false,
                    message: 'This time slot is already booked. Please choose another time.'
                });
            }
        }

        res.status(200).json({
            success: true,
            message: 'Time slot is available',
            data: {
                available: true,
                endTime
            }
        });
    } catch (error) {
        console.error('Error checking availability:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking availability',
            error: error.message
        });
    }
};

// @desc    Create a new appointment
// @route   POST /api/booking/book
// @access  Public
exports.createAppointment = async (req, res) => {
    try {
        const { customerName, phone, email, serviceId, staffId, date, startTime, notes } = req.body;

        // Validate required fields
        if (!customerName || !phone || !serviceId || !staffId || !date || !startTime) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: customerName, phone, serviceId, staffId, date, startTime'
            });
        }

        // Get service to check duration
        const service = await Service.findById(serviceId);
        if (!service || !service.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Service not found or inactive'
            });
        }

        // Get staff to validate
        const staff = await Staff.findById(staffId);
        if (!staff || !staff.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Staff member not found or inactive'
            });
        }

        // Check if staff has this service skill
        if (!staff.skills.includes(serviceId)) {
            return res.status(400).json({
                success: false,
                message: 'Selected staff member cannot perform this service'
            });
        }

        const appointmentDate = new Date(date);

        // Prevent booking in the past
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (appointmentDate < today) {
            return res.status(400).json({
                success: false,
                message: 'Cannot book appointments in the past'
            });
        }

        const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' });

        // CRITICAL: Check staff availability on this day
        if (!staff.isAvailableOnDay(dayName)) {
            return res.status(400).json({
                success: false,
                message: `Staff member does not work on ${dayName}`
            });
        }

        // CRITICAL: Verify time is within working hours
        const workingHours = staff.getWorkingHours(dayName);
        const endTime = calculateEndTime(startTime, service.duration);

        if (timeToMinutes(startTime) < timeToMinutes(workingHours.startTime) ||
            timeToMinutes(endTime) > timeToMinutes(workingHours.endTime)) {
            return res.status(400).json({
                success: false,
                message: `Appointment time must be between ${workingHours.startTime} and ${workingHours.endTime}`
            });
        }

        // CRITICAL: Prevent double-booking - Check for conflicts
        const startOfDay = new Date(appointmentDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(appointmentDate);
        endOfDay.setHours(23, 59, 59, 999);

        const existingAppointments = await Appointment.find({
            staffId,
            date: { $gte: startOfDay, $lte: endOfDay },
            status: { $nin: ['Cancelled', 'No-Show'] }
        }).populate('serviceId', 'duration');

        // Check each existing appointment for time overlap
        for (const appointment of existingAppointments) {
            const existingEndTime = calculateEndTime(appointment.startTime, appointment.serviceId.duration);

            if (hasTimeOverlap(startTime, endTime, appointment.startTime, existingEndTime)) {
                return res.status(409).json({
                    success: false,
                    message: 'This time slot is already booked. Please choose another time.',
                    conflict: {
                        existingStart: appointment.startTime,
                        existingEnd: existingEndTime
                    }
                });
            }
        }

        // Create the appointment
        const appointment = await Appointment.create({
            customerName,
            phone,
            email,
            serviceId,
            staffId,
            date: appointmentDate,
            startTime,
            notes,
            status: 'Pending'
        });

        // Populate the appointment details
        const populatedAppointment = await Appointment.findById(appointment._id)
            .populate('serviceId', 'name price duration')
            .populate('staffId', 'name avatar');

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            data: populatedAppointment
        });
    } catch (error) {
        console.error('Error creating appointment:', error);

        // Handle duplicate key error (double-booking at database level)
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This time slot is already booked. Please choose another time.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error creating appointment',
            error: error.message
        });
    }
};