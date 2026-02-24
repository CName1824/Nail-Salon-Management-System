// backend/models/Appointment.js
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
            minlength: [2, 'Customer name must be at least 2 characters'],
            maxlength: [100, 'Customer name cannot exceed 100 characters']
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
            validate: {
                validator: function (v) {
                    return /^[\d\s\-\+\(\)]+$/.test(v);
                },
                message: 'Please enter a valid phone number'
            }
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            validate: {
                validator: function (v) {
                    return !v || /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
                },
                message: 'Please enter a valid email address'
            }
        },
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
            required: [true, 'Service is required']
        },
        staffId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Staff',
            required: [true, 'Staff member is required']
        },
        date: {
            type: Date,
            required: [true, 'Appointment date is required'],
            validate: {
                validator: function (v) {
                    // ✅ FIX: So sánh chỉ ngày, bỏ qua giờ
                    const appointmentDate = new Date(v);
                    appointmentDate.setHours(0, 0, 0, 0);

                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    return appointmentDate >= today;
                },
                message: 'Appointment date cannot be in the past'
            }
        },
        startTime: {
            type: String,
            required: [true, 'Start time is required'],
            validate: {
                validator: function (v) {
                    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v);
                },
                message: 'Start time must be in HH:MM format (24-hour)'
            }
        },
        status: {
            type: String,
            enum: {
                values: ['Pending', 'Confirmed', 'Done', 'Cancelled', 'No-Show'],
                message: '{VALUE} is not a valid status'
            },
            default: 'Pending'
        },
        notes: {
            type: String,
            trim: true,
            maxlength: [500, 'Notes cannot exceed 500 characters'],
            default: ''
        },
        cancelReason: {
            type: String,
            trim: true,
            maxlength: [300, 'Cancel reason cannot exceed 300 characters']
        },
        reminderSent: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Compound indexes for efficient queries
appointmentSchema.index({ date: 1, startTime: 1 });
appointmentSchema.index({ staffId: 1, date: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ phone: 1 });

// Index to prevent double-booking
appointmentSchema.index({ staffId: 1, date: 1, startTime: 1 }, { unique: true });

// Virtual for formatted date
appointmentSchema.virtual('formattedDate').get(function () {
    return this.date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});

// Method to check if appointment is upcoming
appointmentSchema.methods.isUpcoming = function () {
    return this.date >= new Date() && this.status !== 'Cancelled' && this.status !== 'Done';
};

// Static method to find appointments by date range
appointmentSchema.statics.findByDateRange = function (startDate, endDate) {
    return this.find({
        date: {
            $gte: startDate,
            $lte: endDate
        }
    }).populate('serviceId staffId');
};

// ✅ BỎ pre-save hook này đi vì đã có validation ở trên
// appointmentSchema.pre('save', function(next) {
//   if (this.isNew && this.date < new Date()) {
//     next(new Error('Cannot create appointments in the past'));
//   }
//   next();
// });

module.exports = mongoose.model('Appointment', appointmentSchema);