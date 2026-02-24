// backend/models/Staff.js
const mongoose = require('mongoose');

const workingHourSchema = new mongoose.Schema(
    {
        day: { type: String, required: true },
        startTime: { type: String, default: '09:00' },
        endTime: { type: String, default: '18:00' },
        isWorking: { type: Boolean, default: true }
    },
    { _id: false }
);

const staffSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Staff name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters']
        },
        avatar: {
            type: String,
            trim: true,
            default: ''
        },
        skills: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Service'
            }
        ],
        isActive: {
            type: Boolean,
            default: true
        },
        workingHours: [workingHourSchema]
    },
    {
        timestamps: true
    }
);

staffSchema.index({ name: 1 });
staffSchema.index({ isActive: 1 });
staffSchema.index({ skills: 1 });

// Instance method: check if staff works on a given day name (e.g., 'Monday')
staffSchema.methods.isAvailableOnDay = function (dayName) {
    if (!this.workingHours || this.workingHours.length === 0) return true;
    const entry = this.workingHours.find(w => w.day.toLowerCase() === dayName.toLowerCase());
    return entry ? !!entry.isWorking : false;
};

// Instance method: return working hours for a given day (defaults if missing)
staffSchema.methods.getWorkingHours = function (dayName) {
    if (!this.workingHours || this.workingHours.length === 0) {
        return { startTime: '09:00', endTime: '18:00' };
    }
    const entry = this.workingHours.find(w => w.day.toLowerCase() === dayName.toLowerCase());
    if (!entry) return { startTime: '09:00', endTime: '18:00' };
    return { startTime: entry.startTime || '09:00', endTime: entry.endTime || '18:00' };
};

module.exports = mongoose.model('Staff', staffSchema);