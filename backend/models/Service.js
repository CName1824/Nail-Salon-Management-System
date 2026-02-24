// backend/models/Service.js
const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Service name is required'],
            trim: true,
            minlength: [2, 'Service name must be at least 2 characters'],
            maxlength: [100, 'Service name cannot exceed 100 characters']
        },
        price: {
            type: Number,
            required: [true, 'Service price is required'],
            min: [0, 'Price cannot be negative']
        },
        duration: {
            type: Number,
            required: [true, 'Service duration is required'],
            min: [15, 'Duration must be at least 15 minutes'],
            max: [480, 'Duration cannot exceed 8 hours']
        },
        imageURL: {
            type: String,
            trim: true,
            default: 'https://via.placeholder.com/300x200?text=Nail+Service'
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Index for faster queries
serviceSchema.index({ name: 1 });
serviceSchema.index({ isActive: 1 });

// Virtual for formatted price
serviceSchema.virtual('formattedPrice').get(function () {
    return `$${this.price.toFixed(2)}`;
});

// Virtual for duration in hours
serviceSchema.virtual('durationInHours').get(function () {
    return (this.duration / 60).toFixed(1);
});

module.exports = mongoose.model('Service', serviceSchema);