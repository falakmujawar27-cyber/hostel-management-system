const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
    {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room'},
    category: {
        type: String,
        enum: ['electrical', 'plumbing', 'furniture', 'internet', 'cleanliness', 'other'],
        default: 'other',
    },
    description: { type: String, required: [true, 'Complaint description is required'], trim: true, maxlength: 2000 },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium'},
    status: {
        type: String,
        enum: ['open', 'in-progress', 'resolved', 'rejected'],
        default: 'open',
    },
    adminRemarks:{
        type: String, trim: true, maxlength: 1000, default: ''
    },

},
{timestamps: true}

);

complaintSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);